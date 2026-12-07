import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  MapPin,
  AlertTriangle,
  Sparkles,
  Info,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Clock,
  CheckCircle2,
  Radio,
  ExternalLink,
  Key,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import CalendarificApiKeyModal from '../components/crowd/CalendarificApiKeyModal';
import {
  analyzeCrowdRisk,
  fetchEvents,
  streamCrowdRisk,
} from '../services/crowdService';

const CHENNAI_HUBS = [
  'Sholinganallur Junction & OMR IT Corridor',
  'T. Nagar (Panagal Park & Ranganathan St)',
  'Marina Beach Promenade & Kamarajar Salai',
  'Chepauk (M.A. Chidambaram Stadium)',
  'Mylapore & Luz Corner',
  'Tambaram Transit Interchange',
  'Guindy & Kathipara Junction',
];

const PRESET_EVENT_DATES = [
  { label: 'Today / Normal Day', date: new Date().toISOString().split('T')[0] },
  { label: 'Pongal Season (Jan 17)', date: '2026-01-17' },
  { label: 'Deepavali Shopping (Nov 7)', date: '2026-11-07' },
  { label: 'Chepauk Match Day (Apr 20)', date: '2026-04-20' },
  { label: 'Aadi Clearance (Aug 2)', date: '2026-08-02' },
];

export default function CrowdAdvisor() {
  const [selectedDate, setSelectedDate] = useState('2026-11-15');
  const [origin, setOrigin] = useState('Sholinganallur');
  const [destination, setDestination] = useState(CHENNAI_HUBS[1]);
  const [corridor, setCorridor] = useState('OMR IT Corridor');
  const [timeOfDay, setTimeOfDay] = useState('09:30');
  const [streamingEnabled, setStreamingEnabled] = useState(true);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  // Data states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [aiAdvisory, setAiAdvisory] = useState('');
  const [llmProvider, setLlmProvider] = useState('');
  const [eventsList, setEventsList] = useState([]);
  const [abortStream, setAbortStream] = useState(null);

  // Load cataloged events whenever date changes
  useEffect(() => {
    let active = true;
    async function loadEvents() {
      try {
        const data = await fetchEvents({ date: selectedDate });
        if (active && data?.events) {
          setEventsList(data.events);
        }
      } catch (err) {
        console.warn('Failed to load events for date:', err);
      }
    }
    loadEvents();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  // Execute crowd analysis (synchronous or streaming)
  const handleAnalyze = async () => {
    if (abortStream) {
      abortStream();
      setAbortStream(null);
    }

    setLoading(true);
    setError(null);
    setAssessment(null);
    setAiAdvisory('');
    setLlmProvider('');

    const payload = {
      date: selectedDate,
      origin: origin.trim() || 'Sholinganallur',
      destination: destination.trim() || 'T. Nagar',
      corridor: corridor.trim() || 'OMR',
      time_of_day: timeOfDay.trim() || undefined,
    };

    if (streamingEnabled) {
      const cancel = streamCrowdRisk(payload, {
        onAssessment: (asm) => {
          setAssessment(asm);
        },
        onDelta: (textChunk) => {
          setAiAdvisory((prev) => prev + textChunk);
        },
        onComplete: (finalData) => {
          setAssessment(finalData.risk_assessment);
          setAiAdvisory(finalData.ai_advisory || '');
          setLlmProvider(finalData.llm_provider_used || 'gemini');
          setLoading(false);
        },
        onError: (err) => {
          console.error('Streaming error:', err);
          setError(err.message || 'Stream connection failed. Falling back to standard query.');
          setLoading(false);
        },
      });
      setAbortStream(() => cancel);
    } else {
      try {
        const result = await analyzeCrowdRisk(payload);
        setAssessment(result.risk_assessment);
        setAiAdvisory(result.ai_advisory || '');
        setLlmProvider(result.llm_provider_used || 'gemini');
      } catch (err) {
        console.error('Analyze error:', err);
        setError(err.response?.data?.detail || err.message || 'Failed to analyze crowd risk.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Helper for risk badge variant
  const getRiskColor = (cat) => {
    switch (cat) {
      case 'VERY_HIGH':
        return {
          bg: 'bg-rose-50 border-rose-200',
          badge: 'bg-rose-100 text-rose-800 border-rose-300',
          text: 'text-rose-900',
          title: 'Very High Risk',
          bar: 'bg-rose-600',
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-50 border-orange-200',
          badge: 'bg-orange-100 text-orange-800 border-orange-300',
          text: 'text-orange-900',
          title: 'High Risk',
          bar: 'bg-orange-500',
        };
      case 'MODERATE':
        return {
          bg: 'bg-amber-50 border-amber-200',
          badge: 'bg-amber-100 text-amber-800 border-amber-300',
          text: 'text-amber-900',
          title: 'Moderate Risk',
          bar: 'bg-amber-500',
        };
      case 'LOW':
      default:
        return {
          bg: 'bg-emerald-50 border-emerald-200',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          text: 'text-emerald-900',
          title: 'Low Risk',
          bar: 'bg-emerald-500',
        };
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <PageHeader
        title="Event & Festival Crowd Advisor"
        description="Deterministic crowd-risk indicators and AI travel guidance for Chennai corridors and Sholinganallur routes."
        badge={<StatusBadge variant="success">Active (Phase 8)</StatusBadge>}
        actions={
          <button
            type="button"
            onClick={() => setIsApiKeyModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition shadow-sm"
          >
            <Key className="w-4 h-4 text-amber-600" />
            <span>Get Calendarific API Key</span>
          </button>
        }
      />

      {/* Mandatory Regulatory Disclaimer Banner */}
      <div className="rounded-2xl bg-amber-50/90 border border-amber-200/90 p-4 sm:p-5 flex items-start gap-3.5 shadow-sm text-amber-900">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <p className="font-bold tracking-tight">Estimated Advisory Notice</p>
          <p className="text-amber-800/90 leading-relaxed">
            These are estimated crowd-risk indicators based on available event and transport information.
            They are not live crowd measurements or CCTV sensor feeds.
          </p>
        </div>
      </div>

      {/* Criteria Selection Panel */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Plan Journey Advisory</h3>
            <p className="text-xs text-slate-500">
              Select your travel date and corridor to calculate deterministic transit congestion indicators.
            </p>
          </div>

          {/* Quick preset chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_EVENT_DATES.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedDate(preset.date)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  selectedDate === preset.date
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-600" />
              <span>Journey Date</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition shadow-sm font-medium"
            />
          </div>

          {/* Origin Stop / Hub */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Origin Hub</span>
            </label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Sholinganallur"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition shadow-sm font-medium"
            />
          </div>

          {/* Destination Hub */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              <span>Destination Area</span>
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition shadow-sm font-medium truncate"
            >
              {CHENNAI_HUBS.map((hub, idx) => (
                <option key={idx} value={hub}>
                  {hub}
                </option>
              ))}
            </select>
          </div>

          {/* Travel Time */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Travel Time</span>
            </label>
            <input
              type="time"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition shadow-sm font-medium"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={streamingEnabled}
              onChange={(e) => setStreamingEnabled(e.target.checked)}
              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <Radio className="w-3.5 h-3.5 text-indigo-600" />
            <span>Enable Real-Time SSE Token Streaming</span>
          </label>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 disabled:opacity-50 transition shadow-sm"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Assessing Risk...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-purple-300" />
                <span>Analyze Crowd Risk</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Results View */}
      {assessment && (
        <div className="space-y-6">
          {/* Main Risk Indicator Card */}
          {(() => {
            const colors = getRiskColor(assessment.risk_category);
            return (
              <div
                className={`rounded-3xl p-6 sm:p-8 border shadow-sm space-y-6 ${colors.bg}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/60">
                  <div className="flex items-center gap-2.5">
                    <TrendingUp className="w-6 h-6 text-slate-800" />
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Deterministic Risk Assessment
                      </span>
                      <h4 className="text-xl font-extrabold text-slate-900">
                        {colors.title}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${colors.badge}`}
                    >
                      {assessment.risk_category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-white border border-slate-200 text-slate-800">
                      Score: {assessment.risk_score.toFixed(2)} / 1.00
                    </span>
                  </div>
                </div>

                {/* Risk Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Corridor Passenger Pressure Index</span>
                    <span>{(assessment.risk_score * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-700 ease-out rounded-full ${colors.bar}`}
                      style={{ width: `${Math.max(8, assessment.risk_score * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Explanation */}
                <div className="p-4 rounded-2xl bg-white/90 border border-slate-200/80 space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Deterministic Explanation
                  </span>
                  <p className="text-sm text-slate-800 leading-relaxed font-medium">
                    {assessment.explanation}
                  </p>
                </div>

                {/* Contributing Factors & Suggested Precautions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Factors */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-indigo-600" />
                      <span>Contributing Factors</span>
                    </h5>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                      {assessment.contributing_factors.map((factor, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0" />
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Precautions */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Suggested Commuter Precautions</span>
                    </h5>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                      {assessment.suggested_travel_precautions.map((prec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0" />
                          <span>{prec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* AI Travel Advisory Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h4 className="text-base font-bold text-slate-900">
                  RouteWise Intelligent Travel Advisory
                </h4>
              </div>
              {llmProvider && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                  Provider: {llmProvider.toUpperCase()}
                </span>
              )}
            </div>

            <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
              {aiAdvisory || (loading ? 'Formulating commuter travel advisory...' : 'No narrative generated.')}
            </div>
          </div>
        </div>
      )}

      {/* Cataloged Events for this Date */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-base font-bold text-slate-900">
              Cataloged Events & Observances ({eventsList.length})
            </h4>
            <p className="text-xs text-slate-500">
              Verified festivals, regional holidays, and local Chennai crowd catalysts for {selectedDate}.
            </p>
          </div>
        </div>

        {eventsList.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-sm">
            No specific regional holidays or special Chennai sports/shopping catalysts recorded for this date.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {eventsList.map((evt) => (
              <div
                key={evt.event_id}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-2.5 hover:border-slate-300 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="text-sm font-bold text-slate-900 leading-snug">
                    {evt.event_name}
                  </h5>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 capitalize shrink-0">
                    {evt.event_category}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{evt.event_location}</span>
                  </div>
                  {evt.expected_attendance_category && (
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Projected Volume: <strong>{evt.expected_attendance_category}</strong>
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">
                    Source: {evt.data_source === 'calendarific_api' ? 'Calendarific API' : 'Chennai Curated Database'}
                  </span>
                  <span>Confidence: {(evt.confidence_level * 100).toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Calendarific API Key Help Modal */}
      <CalendarificApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
    </div>
  );
}
