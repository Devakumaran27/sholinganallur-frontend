import axios from 'axios';
import { getSession } from './authService.js';

const isProduction =
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.PROD)) ||
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

const configuredBaseUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  (typeof process !== 'undefined' && process.env?.VITE_API_BASE_URL) ||
  '';

// In production builds, log an explicit warning if backend URL is missing
if (isProduction && !configuredBaseUrl) {
  console.error(
    '[RouteWise API] CRITICAL CONFIGURATION ERROR: VITE_API_BASE_URL is not set in this production build. ' +
    'API calls cannot resolve to localhost in production. Please configure VITE_API_BASE_URL in your deployment platform.'
  );
}

const api = axios.create({
  baseURL: configuredBaseUrl || (isProduction ? '' : 'http://127.0.0.1:8000'),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Protected backend API endpoints requiring Supabase JWT authentication.
 */
const PROTECTED_ENDPOINTS = [
  '/api/v1/journey/direct',
  '/api/v1/chat/ask',
  '/api/v1/rag/search',
  '/api/v1/crowd',
  '/api/v1/plugins',
];

/**
 * Helper to determine if a requested endpoint requires JWT authentication.
 *
 * @param {string} url - Request URL or path
 * @returns {boolean} True if endpoint is protected
 */
export function isProtectedEndpoint(url) {
  if (!url || typeof url !== 'string') {
    return false;
  }
  return PROTECTED_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

// Request interceptor: attaches Bearer token to protected backend endpoints
api.interceptors.request.use(
  async (config) => {
    // In production, prevent silent broken requests if backend URL was omitted at build time
    if (isProduction && !configuredBaseUrl) {
      throw new Error(
        '[RouteWise API] VITE_API_BASE_URL is not configured for this production deployment. ' +
        'Please configure your backend URL in deployment settings.'
      );
    }

    // Only check and attach token for protected endpoints
    if (isProtectedEndpoint(config.url)) {
      // Do not overwrite an existing Authorization header if already supplied
      const existingAuth =
        config.headers?.Authorization ||
        config.headers?.authorization ||
        (typeof config.headers?.get === 'function' && config.headers.get('Authorization'));

      if (!existingAuth) {
        try {
          const session = await getSession();
          if (session?.access_token) {
            if (config.headers && typeof config.headers.set === 'function') {
              config.headers.set('Authorization', `Bearer ${session.access_token}`);
            } else {
              config.headers = config.headers || {};
              config.headers.Authorization = `Bearer ${session.access_token}`;
            }
          }
        } catch (_error) {
          // If session retrieval fails or client is unconfigured, proceed without token.
          // The backend will respond with 401 Unauthorized as expected.
        }
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor placeholder for future centralized error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
