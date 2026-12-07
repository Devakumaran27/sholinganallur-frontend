/**
 * RouteWise Plugins & GitHub Integration Service
 * Manages plugin discovery, GitHub OAuth flow initiation, status inspection,
 * repository browsing, and disconnection.
 */

import api from './api.js';
import ENDPOINTS from './endpoints.js';

/**
 * Fetch available and installed plugins for the authenticated user.
 */
export async function fetchPlugins() {
  const response = await api.get(ENDPOINTS.PLUGINS.LIST);
  return response.data;
}

/**
 * Initiate GitHub OAuth connection.
 * Returns { authorization_url, state }.
 */
export async function connectGitHub() {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_CONNECT);
  return response.data;
}

/**
 * Get GitHub integration connection status.
 */
export async function getGitHubStatus() {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_STATUS);
  return response.data;
}

/**
 * Disconnect GitHub integration and revoke stored credentials.
 */
export async function disconnectGitHub() {
  const response = await api.delete(ENDPOINTS.PLUGINS.GITHUB_DISCONNECT);
  return response.data;
}

/**
 * Fetch user's accessible GitHub repositories.
 */
export async function fetchGitHubRepositories() {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPOSITORIES);
  return response.data;
}

/**
 * Fetch details for a specific repository.
 */
export async function fetchRepositoryDetails(owner, repo) {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPO_DETAILS(owner, repo));
  return response.data;
}

/**
 * List files and directories at path.
 */
export async function fetchRepositoryFiles(owner, repo, path = '') {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPO_FILES(owner, repo), {
    params: { path },
  });
  return response.data;
}

/**
 * Read and decode file contents.
 */
export async function fetchFileContents(owner, repo, path, ref = null) {
  const params = { path };
  if (ref) params.ref = ref;
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPO_FILE(owner, repo), {
    params,
  });
  return response.data;
}

/**
 * List repository branches.
 */
export async function fetchBranches(owner, repo) {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPO_BRANCHES(owner, repo));
  return response.data;
}

/**
 * List repository issues.
 */
export async function fetchIssues(owner, repo, state = 'open') {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPO_ISSUES(owner, repo), {
    params: { state },
  });
  return response.data;
}

/**
 * List repository pull requests.
 */
export async function fetchPullRequests(owner, repo, state = 'open') {
  const response = await api.get(ENDPOINTS.PLUGINS.GITHUB_REPO_PULLS(owner, repo), {
    params: { state },
  });
  return response.data;
}

export default {
  fetchPlugins,
  connectGitHub,
  getGitHubStatus,
  disconnectGitHub,
  fetchGitHubRepositories,
  fetchRepositoryDetails,
  fetchRepositoryFiles,
  fetchFileContents,
  fetchBranches,
  fetchIssues,
  fetchPullRequests,
};
