/**
 * RouteWise AI - Authentication Context & Provider
 * Centralized authentication state management powered by Supabase.
 *
 * Manages:
 * - user: Authenticated user object or null
 * - session: Current active Supabase session or null
 * - isLoading: Boolean indicating if initial session restoration is in progress
 * - isAuthenticated: Boolean flag derived from presence of active session and user
 */
import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChange } from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    let authSubscription = null;

    try {
      // Synchronously register the auth-state listener.
      // In Supabase v2, onAuthStateChange synchronously establishes the subscription
      // and emits the INITIAL_SESSION event with the persisted session (or null).
      // Subsequent events (SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, USER_UPDATED)
      // seamlessly update state without competing asynchronous calls.
      const { data } = onAuthStateChange((_event, currentSession) => {
        if (!isMounted) return;

        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setIsLoading(false);
      });

      authSubscription = data?.subscription ?? null;
    } catch (_error) {
      // Safe fallback if Supabase client is unconfigured or subscription fails
      if (isMounted) {
        setSession(null);
        setUser(null);
        setIsLoading(false);
      }
    }

    // Guaranteed synchronous cleanup for React 18 StrictMode and component unmount
    return () => {
      isMounted = false;
      if (authSubscription && typeof authSubscription.unsubscribe === 'function') {
        authSubscription.unsubscribe();
      }
    };
  }, []);

  const value = {
    user,
    session,
    isLoading,
    isAuthenticated: Boolean(session && user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
