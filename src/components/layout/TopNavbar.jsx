import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, ShieldCheck, ChevronRight, User, LogOut, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../services/authService';

const PAGE_META = {
  '/': {
    title: 'Dashboard Overview',
    breadcrumb: 'System Overview & GTFS Dataset',
  },
  '/stops': {
    title: 'Bus Stops Explorer',
    breadcrumb: 'Sholinganallur Corridor Stations',
  },
  '/journey': {
    title: 'Journey Planner',
    breadcrumb: 'MTC Route Schedules & Timetables',
  },
  '/chat': {
    title: 'RouteWise AI Chat',
    breadcrumb: 'RAG-Grounded Transit Intelligence',
  },
  '/voice': {
    title: 'Voice Assistant',
    breadcrumb: 'Tamil / Tanglish Speech Assistant',
  },
  '/crowd-advisor': {
    title: 'Crowd Advisor',
    breadcrumb: 'Festival & Event Crowd Intelligence',
  },
};

export default function TopNavbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const currentMeta = PAGE_META[location.pathname] || {
    title: 'RouteWise AI',
    breadcrumb: 'Public Transit Dashboard',
  };

  const handleSignOut = async () => {
    try {
      setLoggingOut(true);
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  // Derive user display name and initials
  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    (user?.email ? user.email.split('@')[0] : 'Transit User');

  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Breadcrumb */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <span>RouteWise</span>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-slate-600 font-medium">{currentMeta.breadcrumb}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            {currentMeta.title}
          </h2>
        </div>
      </div>

      {/* Right: Operational Status & Auth / User Profile */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Dataset Status Tag */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="font-semibold text-slate-700">Verified GTFS Data</span>
          <span className="text-[11px] text-slate-400">|</span>
          <span className="text-[11px] font-medium text-slate-500">MTC Chennai</span>
        </div>

        {/* Authenticated User or Sign In Links */}
        {isAuthenticated ? (
          <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 sm:border-l sm:border-slate-200">
            {/* User Avatar & Info */}
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center font-bold text-xs shadow-sm"
                title={user?.email || displayName}
              >
                {initials || 'RW'}
              </div>
              <div className="hidden sm:block text-left max-w-[130px]">
                <div className="text-xs font-bold text-slate-800 leading-tight truncate" title={displayName}>
                  {displayName}
                </div>
                <div className="text-[11px] text-slate-400 leading-tight truncate" title={user?.email || ''}>
                  {user?.email || 'Authenticated'}
                </div>
              </div>
            </div>

            {/* Logout Action Button */}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={loggingOut}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition text-xs font-semibold flex items-center gap-1.5"
              title="Sign out of RouteWise"
            >
              {loggingOut ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 pl-2 sm:pl-3 sm:border-l sm:border-slate-200">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition"
            >
              <LogIn className="w-3.5 h-3.5 text-teal-400" />
              <span>Sign In</span>
            </Link>

            <Link
              to="/signup"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              <span>Sign Up</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
