/**
 * Service module for Crowd Advisor API integration.
 * Communicates with FastAPI backend endpoints:
 * - GET  /api/v1/crowd/holidays
 * - GET  /api/v1/crowd/events
 * - POST /api/v1/crowd/analyze
 * - POST /api/v1/crowd/analyze/stream
 */
import api from './api';
import ENDPOINTS from './endpoints';
import { getSession } from './authService';

/**
 * Fetch Tamil Nadu holidays and observances.
 *
 * @param {Object} options
 * @param {number} options.year - Calendar year (e.g. 2026)
 * @param {number} [options.month] - Optional month (1-12)
 * @returns {Promise<{total: number, year: number, region: string, holidays: Array, cached: boolean}>}
 */
export async function fetchHolidays({ year, month } = {}) {
  const params = { year: year || new Date().getFullYear() };
  if (month) {
    params.month = month;
  }
  const response = await api.get(ENDPOINTS.CROWD.HOLIDAYS, { params });
  return response.data;
}

/**
 * Fetch combined Chennai local festivals and corridor events.
 *
 * @param {Object} options
 * @param {string} [options.date] - Optional date YYYY-MM-DD
 * @param {number} [options.month] - Optional month (1-12)
 * @param {number} [options.year] - Optional year
 * @param {string} [options.location] - Optional location filter
 * @returns {Promise<{total: number, query_date: string, events: Array}>}
 */
export async function fetchEvents({ date, month, year, location } = {}) {
  const params = {};
  if (date) params.date = date;
  if (month) params.month = month;
  if (year) params.year = year;
  if (location) params.location = location;

  const response = await api.get(ENDPOINTS.CROWD.EVENTS, { params });
  return response.data;
}

/**
 * Perform synchronous deterministic risk analysis with optional LLM advisory.
 *
 * @param {Object} payload
 * @param {string} payload.date - Target date formatted as YYYY-MM-DD
 * @param {string} [payload.origin] - Trip origin
 * @param {string} [payload.destination] - Trip destination
 * @param {string} [payload.corridor] - Transit corridor
 * @param {string} [payload.time_of_day] - Time of travel
 * @returns {Promise<{request_params: Object, risk_assessment: Object, ai_advisory: string, llm_provider_used: string}>}
 */
export async function analyzeCrowdRisk(payload) {
  const response = await api.post(ENDPOINTS.CROWD.ANALYZE, payload);
  return response.data;
}

/**
 * Stream crowd-risk analysis using authenticated Server-Sent Events (SSE).
 *
 * @param {Object} payload - Query parameters (date, origin, destination, corridor)
 * @param {Object} callbacks
 * @param {Function} callbacks.onDelta - Called with streamed text chunks
 * @param {Function} callbacks.onAssessment - Called with deterministic risk assessment
 * @param {Function} callbacks.onComplete - Called with full final analysis payload
 * @param {Function} callbacks.onError - Called on error
 * @returns {Function} Abort function to cancel the stream
 */
export function streamCrowdRisk(payload, { onDelta, onAssessment, onComplete, onError }) {
  const controller = new AbortController();

  (async () => {
    try {
      const session = await getSession();
      const token = session?.access_token || '';

      const configuredBaseUrl =
        (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
        (typeof process !== 'undefined' && process.env?.VITE_API_BASE_URL) ||
        'http://127.0.0.1:8000';

      const url = `${configuredBaseUrl.replace(/\/$/, '')}${ENDPOINTS.CROWD.STREAM}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const block of lines) {
          if (!block.trim()) continue;

          let eventType = 'message';
          let eventData = '';

          const blockLines = block.split('\n');
          for (const line of blockLines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              eventData = line.slice(6).trim();
            }
          }

          if (eventData) {
            try {
              const parsed = JSON.parse(eventData);
              if (eventType === 'delta' && onDelta) {
                onDelta(parsed.text || '');
              } else if (eventType === 'assessment' && onAssessment) {
                onAssessment(parsed);
              } else if (eventType === 'complete' && onComplete) {
                onComplete(parsed);
              } else if (eventType === 'error' && onError) {
                onError(new Error(parsed.message || parsed.error || 'Stream error'));
              }
            } catch (err) {
              console.warn('[CrowdStream] Error parsing SSE data block:', err);
            }
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError' && onError) {
        onError(err);
      }
    }
  })();

  return () => controller.abort();
}
