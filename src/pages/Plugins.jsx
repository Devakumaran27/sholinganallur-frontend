import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Puzzle,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  FolderGit2,
  GitBranch,
  FileCode,
  FileText,
  AlertTriangle,
  Folder,
  ArrowRight,
  RefreshCw,
  Search,
  X,
  Lock,
  GitPullRequest,
  SlidersHorizontal,
  ChevronRight,
  Database,
  Eye,
} from 'lucide-react';
import {
  fetchPlugins,
  connectGitHub,
  disconnectGitHub,
  fetchGitHubRepositories,
  fetchRepositoryFiles,
  fetchFileContents,
  fetchBranches,
  fetchIssues,
  fetchPullRequests,
} from '../services/pluginService';

// GitHub Brand SVG Logo
const GitHubLogo = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

export default function Plugins() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Core state
  const [plugins, setPlugins] = useState({ available: [], installed: [] });
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error' | 'info', title, message }
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Modals & drawers
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [showRepoBrowser, setShowRepoBrowser] = useState(false);

  // Repository inspection state
  const [repos, setRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [repoTab, setRepoTab] = useState('files'); // 'files' | 'branches' | 'issues' | 'pulls'
  const [repoFiles, setRepoFiles] = useState([]);
  const [repoBranches, setRepoBranches] = useState([]);
  const [repoIssues, setRepoIssues] = useState([]);
  const [repoPulls, setRepoPulls] = useState([]);
  const [fileDetails, setFileDetails] = useState(null);
  const [loadingTab, setLoadingTab] = useState(false);

  // Load plugins data
  const loadPlugins = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPlugins();
      setPlugins(data);
    } catch (err) {
      console.error('Failed to load plugins:', err);
      setFeedback({
        type: 'error',
        title: 'Unable to Load Plugins',
        message: err.response?.data?.detail || err.message || 'Failed to connect to the backend.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle OAuth callback parameters on mount
  useEffect(() => {
    const statusParam = searchParams.get('status');
    const pluginParam = searchParams.get('plugin');
    const usernameParam = searchParams.get('username');
    const messageParam = searchParams.get('message');
    const reasonParam = searchParams.get('reason');

    if (statusParam === 'success' && pluginParam === 'github') {
      setFeedback({
        type: 'success',
        title: 'GitHub Connected Successfully',
        message: `Your GitHub account ${usernameParam ? `@${usernameParam}` : ''} is now authorized and ready for AI workflows.`,
      });
      // Clean query params
      setSearchParams({}, { replace: true });
    } else if (statusParam === 'cancelled') {
      setFeedback({
        type: 'info',
        title: 'Authorization Cancelled',
        message: reasonParam ? decodeURIComponent(reasonParam) : 'GitHub connection was cancelled by the user.',
      });
      setSearchParams({}, { replace: true });
    } else if (statusParam === 'error') {
      setFeedback({
        type: 'error',
        title: 'Connection Failed',
        message: messageParam ? decodeURIComponent(messageParam) : 'Failed to complete GitHub authorization.',
      });
      setSearchParams({}, { replace: true });
    }

    loadPlugins();
  }, [loadPlugins, searchParams, setSearchParams]);

  // Initiate GitHub OAuth
  const handleConnect = async () => {
    try {
      setConnecting(true);
      setFeedback(null);
      const { authorization_url } = await connectGitHub();
      if (authorization_url) {
        window.location.href = authorization_url;
      } else {
        throw new Error('Authorization URL was not provided by the server.');
      }
    } catch (err) {
      console.error('Failed to initiate GitHub authorization:', err);
      setFeedback({
        type: 'error',
        title: 'Connection Error',
        message: err.response?.data?.detail || err.message || 'Failed to start GitHub authorization.',
      });
      setConnecting(false);
    }
  };

  // Disconnect GitHub
  const handleDisconnect = async () => {
    try {
      setDisconnecting(true);
      await disconnectGitHub();
      setShowDisconnectModal(false);
      setShowRepoBrowser(false);
      setSelectedRepo(null);
      setFeedback({
        type: 'info',
        title: 'GitHub Disconnected',
        message: 'Your GitHub credentials have been securely revoked and removed.',
      });
      await loadPlugins();
    } catch (err) {
      console.error('Failed to disconnect GitHub:', err);
      setFeedback({
        type: 'error',
        title: 'Disconnection Failed',
        message: err.response?.data?.detail || err.message || 'Could not disconnect GitHub integration.',
      });
    } finally {
      setDisconnecting(false);
    }
  };

  // Open repository browser
  const handleOpenRepoBrowser = async () => {
    setShowRepoBrowser(true);
    try {
      setLoadingRepos(true);
      const repoList = await fetchGitHubRepositories();
      setRepos(repoList);
      if (repoList.length > 0 && !selectedRepo) {
        handleSelectRepo(repoList[0]);
      }
    } catch (err) {
      console.error('Failed to load repositories:', err);
      setFeedback({
        type: 'error',
        title: 'Repository Load Failed',
        message: 'Could not fetch repositories from GitHub.',
      });
    } finally {
      setLoadingRepos(false);
    }
  };

  // Select a repository to inspect
  const handleSelectRepo = async (repo) => {
    setSelectedRepo(repo);
    setFileDetails(null);
    setRepoFiles([]);
    setRepoBranches([]);
    setRepoIssues([]);
    setRepoPulls([]);
    await loadRepoTabData(repo, repoTab);
  };

  // Load tab-specific data for selected repo
  const loadRepoTabData = async (repo, tab) => {
    if (!repo) return;
    try {
      setLoadingTab(true);
      const [owner, name] = repo.full_name.split('/');
      if (tab === 'files') {
        const files = await fetchRepositoryFiles(owner, name);
        setRepoFiles(files);
      } else if (tab === 'branches') {
        const branches = await fetchBranches(owner, name);
        setRepoBranches(branches);
      } else if (tab === 'issues') {
        const issues = await fetchIssues(owner, name);
        setRepoIssues(issues);
      } else if (tab === 'pulls') {
        const pulls = await fetchPullRequests(owner, name);
        setRepoPulls(pulls);
      }
    } catch (err) {
      console.error(`Failed to load ${tab}:`, err);
    } finally {
      setLoadingTab(false);
    }
  };

  // Change repo tab
  const handleTabChange = (newTab) => {
    setRepoTab(newTab);
    if (selectedRepo) {
      loadRepoTabData(selectedRepo, newTab);
    }
  };

  // View file contents
  const handleViewFile = async (file) => {
    if (!selectedRepo) return;
    const [owner, name] = selectedRepo.full_name.split('/');
    try {
      setLoadingTab(true);
      const details = await fetchFileContents(owner, name, file.path);
      setFileDetails(details);
    } catch (err) {
      console.error('Failed to read file:', err);
    } finally {
      setLoadingTab(false);
    }
  };

  // Filter plugins
  const filterList = (list) => {
    return list.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === 'All' ||
        (activeCategory === 'Installed' && p.installed) ||
        p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  };

  const filteredInstalled = filterList(plugins.installed || []);
  const filteredAvailable = filterList(plugins.available || []);

  const isGitHubInstalled = (plugins.installed || []).some((p) => p.id === 'github');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Top Header Banner */}
      <div className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/30">
                  Plugin Store
                </span>
                <span className="text-xs text-slate-400">• ChatGPT-Style Extensible Tools</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
                <Puzzle className="w-7 h-7 text-teal-400" />
                Plugins & Integrations
              </h1>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                Supercharge RouteWise AI workflows with external developer repositories, verified datasets, and
                contextual MCP tools.
              </p>
            </div>

            {/* Refresh / Actions */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={loadPlugins}
                disabled={loading}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Search & Categories Bar */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-800/60">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search plugins by name, capability, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-900 border border-slate-700/80 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {['All', 'Installed', 'Developer Tools'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    activeCategory === cat
                      ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                      : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Feedback Alert Banner */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl border flex items-start justify-between gap-3 transition ${
              feedback.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                : feedback.type === 'error'
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                : 'bg-teal-950/40 border-teal-500/40 text-teal-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : feedback.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className="text-sm font-semibold">{feedback.title}</h4>
                <p className="text-xs mt-0.5 opacity-90">{feedback.message}</p>
              </div>
            </div>
            <button
              onClick={() => setFeedback(null)}
              className="text-slate-400 hover:text-slate-200 p-1"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-800" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-800 rounded w-1/3" />
                    <div className="h-3 bg-slate-800 rounded w-2/3" />
                  </div>
                </div>
                <div className="h-16 bg-slate-800/60 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Section: Installed Plugins */}
        {!loading && filteredInstalled.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-teal-400" />
                Installed Plugins
                <span className="text-xs font-normal text-slate-400">
                  ({filteredInstalled.length})
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredInstalled.map((plugin) => (
                <div
                  key={plugin.id}
                  className="rounded-2xl bg-slate-900 border border-slate-700/80 p-6 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-slate-600 transition"
                >
                  {/* Card Background Glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

                  {/* Top Info */}
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-white shadow-sm">
                          {plugin.id === 'github' ? <GitHubLogo className="w-7 h-7" /> : <Puzzle className="w-7 h-7 text-teal-400" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-white tracking-tight">
                              {plugin.name}
                            </h3>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/40">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Installed
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                            Official Integration • v{plugin.version}
                          </p>
                        </div>
                      </div>

                      {/* Connection pill with avatar */}
                      {plugin.metadata?.username && (
                        <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                          {plugin.metadata?.avatar_url ? (
                            <img
                              src={plugin.metadata.avatar_url}
                              alt={plugin.metadata.username}
                              className="w-4 h-4 rounded-full"
                            />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-slate-700" />
                          )}
                          <span className="font-mono text-[11px] text-teal-300">
                            @{plugin.metadata.username}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-4">
                      {plugin.description}
                    </p>

                    {/* Capabilities Tags */}
                    <div className="space-y-1.5 mb-6">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Active Capabilities
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {plugin.capabilities.map((cap) => (
                          <span
                            key={cap}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/60"
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                    <button
                      onClick={handleOpenRepoBrowser}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-sm transition"
                    >
                      <FolderGit2 className="w-4 h-4" />
                      <span>Browse Repositories</span>
                    </button>

                    <button
                      onClick={() => setShowDisconnectModal(true)}
                      className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/40 transition"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: Available Plugins */}
        {!loading && filteredAvailable.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Puzzle className="w-5 h-5 text-teal-400" />
                Available Plugins
                <span className="text-xs font-normal text-slate-400">
                  ({filteredAvailable.length})
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredAvailable.map((plugin) => (
                <div
                  key={plugin.id}
                  className="rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between shadow-md hover:border-slate-700 transition"
                >
                  {/* Top Info */}
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-white shadow-sm">
                          {plugin.id === 'github' ? <GitHubLogo className="w-7 h-7" /> : <Puzzle className="w-7 h-7 text-teal-400" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-white tracking-tight">
                              {plugin.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-950/60 text-teal-300 border border-teal-500/30">
                              {plugin.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                            Verified Developer Tool • v{plugin.version}
                          </p>
                        </div>
                      </div>

                      {/* Add Button */}
                      <button
                        onClick={handleConnect}
                        disabled={connecting}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-sm transition disabled:opacity-50"
                      >
                        {connecting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <span>Add</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-4">
                      {plugin.description}
                    </p>

                    {/* Security Callout */}
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5 mb-5">
                      <Lock className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-200">Secure GitHub App OAuth: </span>
                        Tokens are encrypted at rest with Fernet (AES-128-CBC + HMAC-SHA256). Isolated to your account with zero credential sharing.
                      </div>
                    </div>

                    {/* Capabilities Chips */}
                    <div className="space-y-1.5 mb-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Capabilities Included
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {plugin.capabilities.map((cap) => (
                          <span
                            key={cap}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60"
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty Search State */}
        {!loading && filteredInstalled.length === 0 && filteredAvailable.length === 0 && (
          <div className="py-16 text-center rounded-2xl bg-slate-900 border border-slate-800 p-8 space-y-3">
            <Search className="w-8 h-8 text-slate-500 mx-auto" />
            <h3 className="text-base font-semibold text-white">No plugins found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No plugins match your search query "{searchQuery}". Try clearing the search or category filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-2 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Disconnect Confirmation Modal */}
      {showDisconnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-950/60 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Disconnect GitHub?</h3>
                <p className="text-xs text-slate-400">This will revoke repository access.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Disconnecting will remove your encrypted GitHub credentials from RouteWise. AI tools will no longer be able to browse repositories or inspect code for your account until you reconnect.
            </p>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDisconnectModal(false)}
                disabled={disconnecting}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition shadow-sm"
              >
                {disconnecting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Disconnecting...</span>
                  </>
                ) : (
                  <span>Confirm Disconnect</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Repository Browser Modal */}
      {showRepoBrowser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-5xl h-[85vh] rounded-2xl bg-slate-900 border border-slate-800 flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-white">
                  <GitHubLogo className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    GitHub Repository Explorer
                    <span className="text-[10px] px-2 py-0.5 rounded font-semibold bg-teal-950 text-teal-400 border border-teal-500/30">
                      MCP Scoped
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Inspect files, branches, issues, and PRs via RouteWise GitHub tools
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowRepoBrowser(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Sidebar (Repos) + Main Viewer */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Repositories Sidebar List */}
              <div className="w-full md:w-72 border-r border-slate-800 p-4 overflow-y-auto space-y-2 bg-slate-950/50">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Authorized Repositories ({repos.length})
                </div>

                {loadingRepos && (
                  <div className="text-xs text-slate-500 py-4 flex items-center gap-2 justify-center">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading repositories...</span>
                  </div>
                )}

                {!loadingRepos && repos.length === 0 && (
                  <div className="text-xs text-slate-500 py-4 text-center">
                    No repositories found for this account.
                  </div>
                )}

                {repos.map((repo) => (
                  <button
                    key={repo.id}
                    onClick={() => handleSelectRepo(repo)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition flex items-start justify-between gap-2 ${
                      selectedRepo?.id === repo.id
                        ? 'bg-slate-800 text-teal-300 border border-slate-700 font-semibold'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    <div className="truncate">
                      <div className="truncate text-white font-medium">{repo.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{repo.full_name}</div>
                    </div>
                    {repo.private ? (
                      <span className="text-[9px] px-1 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        Private
                      </span>
                    ) : (
                      <span className="text-[9px] px-1 py-0.5 rounded bg-teal-950/60 text-teal-400 border border-teal-500/30">
                        Public
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Main Repo Content Viewer */}
              <div className="flex-1 flex flex-col overflow-hidden bg-slate-900">
                {selectedRepo ? (
                  <>
                    {/* Repo Sub-Header */}
                    <div className="px-6 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-900/60">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <FolderGit2 className="w-4 h-4 text-teal-400" />
                          {selectedRepo.full_name}
                        </h4>
                        <p className="text-[11px] text-slate-400 truncate max-w-lg mt-0.5">
                          {selectedRepo.description || 'No description provided.'}
                        </p>
                      </div>

                      {/* View on GitHub link */}
                      <a
                        href={selectedRepo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-400 transition"
                      >
                        <span>Open on GitHub</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="px-6 border-b border-slate-800 flex items-center gap-4 text-xs font-medium">
                      {[
                        { id: 'files', label: 'Files', icon: Folder },
                        { id: 'branches', label: 'Branches', icon: GitBranch },
                        { id: 'issues', label: 'Issues', icon: AlertCircle },
                        { id: 'pulls', label: 'Pull Requests', icon: GitPullRequest },
                      ].map((t) => {
                        const Icon = t.icon;
                        return (
                          <button
                            key={t.id}
                            onClick={() => handleTabChange(t.id)}
                            className={`py-3 flex items-center gap-1.5 border-b-2 transition ${
                              repoTab === t.id
                                ? 'border-teal-400 text-teal-300 font-semibold'
                                : 'border-transparent text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Tab Content Display */}
                    <div className="flex-1 p-6 overflow-y-auto space-y-4">
                      {loadingTab && (
                        <div className="text-center py-12 text-xs text-slate-400 flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
                          <span>Fetching repository data...</span>
                        </div>
                      )}

                      {/* 1. Files Tab */}
                      {!loadingTab && repoTab === 'files' && (
                        <div className="space-y-4">
                          {fileDetails ? (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <button
                                  onClick={() => setFileDetails(null)}
                                  className="text-xs text-teal-400 hover:underline flex items-center gap-1"
                                >
                                  ← Back to files list
                                </button>
                                <span className="text-[11px] font-mono text-slate-400">
                                  {fileDetails.path} ({fileDetails.size} bytes)
                                </span>
                              </div>
                              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto max-h-96">
                                <pre>{fileDetails.decoded_text || '(Binary or empty content)'}</pre>
                              </div>
                            </div>
                          ) : (
                            <div className="divide-y divide-slate-800/80 rounded-xl bg-slate-950/60 border border-slate-800 overflow-hidden">
                              {repoFiles.length === 0 ? (
                                <div className="p-4 text-center text-xs text-slate-500">
                                  No files accessible in root.
                                </div>
                              ) : (
                                repoFiles.map((file) => (
                                  <div
                                    key={file.sha}
                                    className="p-3 flex items-center justify-between hover:bg-slate-850 text-xs transition"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      {file.type === 'dir' ? (
                                        <Folder className="w-4 h-4 text-teal-400" />
                                      ) : (
                                        <FileText className="w-4 h-4 text-slate-400" />
                                      )}
                                      <span className="font-mono text-slate-200">{file.name}</span>
                                    </div>
                                    {file.type === 'file' && (
                                      <button
                                        onClick={() => handleViewFile(file)}
                                        className="text-[11px] text-teal-400 hover:text-teal-300 font-medium px-2 py-1 rounded bg-slate-800 border border-slate-700/60 transition"
                                      >
                                        View Content
                                      </button>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 2. Branches Tab */}
                      {!loadingTab && repoTab === 'branches' && (
                        <div className="divide-y divide-slate-800/80 rounded-xl bg-slate-950/60 border border-slate-800 overflow-hidden">
                          {repoBranches.length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-500">
                              No branches found.
                            </div>
                          ) : (
                            repoBranches.map((b) => (
                              <div key={b.name} className="p-3 flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <GitBranch className="w-4 h-4 text-teal-400" />
                                  <span className="font-mono font-medium text-slate-200">
                                    {b.name}
                                  </span>
                                </div>
                                <span className="font-mono text-[10px] text-slate-500">
                                  {b.commit?.sha?.substring(0, 7)}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* 3. Issues Tab */}
                      {!loadingTab && repoTab === 'issues' && (
                        <div className="space-y-2">
                          {repoIssues.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500 rounded-xl bg-slate-950/40 border border-slate-800">
                              No open issues found for this repository.
                            </div>
                          ) : (
                            repoIssues.map((issue) => (
                              <div
                                key={issue.id}
                                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                              >
                                <div>
                                  <div className="font-semibold text-slate-200 flex items-center gap-2">
                                    <AlertCircle className="w-3.5 h-3.5 text-teal-400" />
                                    <span>{issue.title}</span>
                                    <span className="text-[10px] text-slate-500">
                                      #{issue.number}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-400 mt-1">
                                    Opened by @{issue.user?.login} • State: {issue.state}
                                  </p>
                                </div>
                                <a
                                  href={issue.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-slate-400 hover:text-teal-400 p-1"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* 4. Pull Requests Tab */}
                      {!loadingTab && repoTab === 'pulls' && (
                        <div className="space-y-2">
                          {repoPulls.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500 rounded-xl bg-slate-950/40 border border-slate-800">
                              No open pull requests found for this repository.
                            </div>
                          ) : (
                            repoPulls.map((pr) => (
                              <div
                                key={pr.id}
                                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                              >
                                <div>
                                  <div className="font-semibold text-slate-200 flex items-center gap-2">
                                    <GitPullRequest className="w-3.5 h-3.5 text-teal-400" />
                                    <span>{pr.title}</span>
                                    <span className="text-[10px] text-slate-500">#{pr.number}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-400 mt-1">
                                    By @{pr.user?.login} • {pr.head?.ref} → {pr.base?.ref}
                                  </p>
                                </div>
                                <a
                                  href={pr.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-slate-400 hover:text-teal-400 p-1"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                    <FolderGit2 className="w-12 h-12 text-slate-600 mb-2" />
                    <p className="text-xs">Select a repository from the left pane to explore.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
