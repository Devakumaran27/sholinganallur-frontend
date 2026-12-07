import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';

/**
 * RouteWise AI - ProtectedRoute Component
 * Guards access to authenticated transit features (Journey Planner, AI Chat, Voice Assistant, Crowd Advisor).
 *
 * Behavior:
 * - If session restoration is in progress (isLoading === true): renders branded RouteWise loader.
 * - If unauthenticated (!isAuthenticated): redirects to /login with state: { from: location } and replace: true.
 * - If authenticated: renders child components or nested <Outlet />.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Prevent flash of login screen or premature redirect while initial session is restoring
  if (isLoading) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-4 shadow-sm">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">Verifying Transit Authorization</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Checking your RouteWise credentials and corridor access permissions...
        </p>
      </div>
    );
  }

  // Redirect unauthenticated commuters to login, preserving destination in navigation state
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authorized commuter: render protected element or nested routes
  return children ? children : <Outlet />;
}
