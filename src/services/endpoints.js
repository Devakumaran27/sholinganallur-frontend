/**
 * RouteWise AI API Endpoints Registry
 * Centralized endpoint constants matching FastAPI backend routes.
 */

export const ENDPOINTS = {
  HEALTH: '/health',
  BUS_STOPS: {
    LIST: '/api/v1/stops',
    DETAILS: (stopId) => `/api/v1/stops/${stopId}`,
    NEARBY: '/api/v1/stops/nearby',
  },
  JOURNEY: {
    DIRECT: '/api/v1/journey/direct',
    PLAN: '/api/v1/journey/plan',
    ROUTES: '/api/v1/routes',
  },
  CHAT: {
    ASK: '/api/v1/chat/ask',
    SEND_MESSAGE: '/api/v1/chat/ask',
    HISTORY: '/api/v1/chat/history',
  },
  VOICE: {
    TRANSCRIBE: '/api/v1/voice/transcribe',
    SYNTHESIZE: '/api/v1/voice/synthesize',
  },
  CROWD: {
    HOLIDAYS: '/api/v1/crowd/holidays',
    EVENTS: '/api/v1/crowd/events',
    ANALYZE: '/api/v1/crowd/analyze',
    STREAM: '/api/v1/crowd/analyze/stream',
    ADVISOR: '/api/v1/crowd/analyze',
    ALERTS: '/api/v1/crowd/events',
  },
  PLUGINS: {
    LIST: '/api/v1/plugins',
    GITHUB_CONNECT: '/api/v1/plugins/github/connect',
    GITHUB_STATUS: '/api/v1/plugins/github/status',
    GITHUB_DISCONNECT: '/api/v1/plugins/github/disconnect',
    GITHUB_REPOSITORIES: '/api/v1/plugins/github/repositories',
    GITHUB_REPO_DETAILS: (owner, repo) => `/api/v1/plugins/github/repositories/${owner}/${repo}`,
    GITHUB_REPO_FILES: (owner, repo) => `/api/v1/plugins/github/repositories/${owner}/${repo}/files`,
    GITHUB_REPO_FILE: (owner, repo) => `/api/v1/plugins/github/repositories/${owner}/${repo}/file`,
    GITHUB_REPO_BRANCHES: (owner, repo) => `/api/v1/plugins/github/repositories/${owner}/${repo}/branches`,
    GITHUB_REPO_ISSUES: (owner, repo) => `/api/v1/plugins/github/repositories/${owner}/${repo}/issues`,
    GITHUB_REPO_PULLS: (owner, repo) => `/api/v1/plugins/github/repositories/${owner}/${repo}/pulls`,
  },
};

export default ENDPOINTS;

