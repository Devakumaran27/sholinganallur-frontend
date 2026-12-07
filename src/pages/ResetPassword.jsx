import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowRight, ShieldAlert } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import { updatePassword, getSession, onAuthStateChange } from '../services/authService';

/**
 * Extracts authentication errors that Supabase attaches to redirect URLs.
 * Checks both query parameters (?error=...&error_description=...) and
 * hash fragments (#error=...&error_description=...).
 *
 * @returns {string|null} Sanitized error message or null if no error found
 */
function parseUrlAuthError() {
  if (typeof window === 'undefined') return null;

  try {
    // 1. Check query parameters
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('error') || searchParams.get('error_description')) {
      const desc = searchParams.get('error_description') || searchParams.get('error');
      return desc.replace(/\+/g, ' ');
    }

    // 2. Check hash fragment
    if (window.location.hash) {
      const hashClean = window.location.hash.startsWith('#')
        ? window.location.hash.substring(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hashClean);
      if (hashParams.get('error') || hashParams.get('error_description')) {
        const desc = hashParams.get('error_description') || hashParams.get('error');
        return desc.replace(/\+/g, ' ');
      }
    }
  } catch (_e) {
    // Ignore URL parsing errors
  }

  return null;
}

/**
 * Validates whether the URL contains an explicit implicit recovery hash.
 * Requires type=recovery in the hash fragment.
 * An access_token alone must NEVER establish recovery eligibility.
 *
 * @returns {boolean} True only if the hash explicitly declares type=recovery
 */
function hasImplicitRecoveryHash() {
  if (typeof window === 'undefined' || !window.location.hash) return false;

  try {
    const hashClean = window.location.hash.startsWith('#')
      ? window.location.hash.substring(1)
      : window.location.hash;
    const hashParams = new URLSearchParams(hashClean);
    // Explicitly require type=recovery. Never accept access_token alone.
    return hashParams.get('type') === 'recovery';
  } catch (_e) {
    return false;
  }
}

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Recovery session state
  const [isVerifyingSession, setIsVerifyingSession] = useState(true);
  const [isRecoverySessionReady, setIsRecoverySessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    let authSubscription = null;
    let fallbackTimer = null;

    async function initializeRecoveryVerification() {
      // 1. Check for errors passed in redirect URL by Supabase (e.g. otp_expired)
      const urlError = parseUrlAuthError();
      if (urlError) {
        if (isMounted) {
          const isExpired =
            urlError.toLowerCase().includes('expired') ||
            urlError.toLowerCase().includes('invalid') ||
            urlError.toLowerCase().includes('otp');

          setSessionError(
            isExpired
              ? 'This password reset link has expired or has already been used. Please request a new link.'
              : urlError
          );
          setIsVerifyingSession(false);
        }
        return;
      }

      // 2. Subscribe to onAuthStateChange to capture the authoritative PASSWORD_RECOVERY event.
      // In Supabase Auth, PASSWORD_RECOVERY is the official, definitive event for password recovery.
      // Ordinary sign-ins (SIGNED_IN, INITIAL_SESSION) are rejected to prevent ordinary sessions
      // or OAuth callbacks from bypassing recovery verification.
      try {
        const { data } = onAuthStateChange((event, currentSession) => {
          if (!isMounted) return;

          if (event === 'PASSWORD_RECOVERY') {
            if (currentSession) {
              setIsRecoverySessionReady(true);
              setSessionError(null);
              setIsVerifyingSession(false);
            }
          }
        });

        authSubscription = data?.subscription ?? null;
      } catch (_subErr) {
        // Safe handling if listener cannot be registered
      }

      // 3. Fallback check for implicit flow where type=recovery was explicitly present in the hash
      // and the session was already restored. Requires explicit type=recovery (never access_token alone).
      if (hasImplicitRecoveryHash()) {
        try {
          const currentSession = await getSession();
          if (currentSession && isMounted) {
            setIsRecoverySessionReady(true);
            setSessionError(null);
            setIsVerifyingSession(false);
            return;
          }
        } catch (_sessErr) {
          // Continue to fallback timer
        }
      }

      // 4. Fallback timer: give async URL processing up to 1.5s to emit PASSWORD_RECOVERY
      fallbackTimer = setTimeout(async () => {
        if (!isMounted) return;

        // If PASSWORD_RECOVERY did not fire, reject direct visits and ordinary sessions
        setIsRecoverySessionReady(false);
        setSessionError(
          'No active password recovery session found. Please use the reset link sent to your email.'
        );
        setIsVerifyingSession(false);
      }, 1500);
    }

    initializeRecoveryVerification();

    return () => {
      isMounted = false;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
      if (authSubscription && typeof authSubscription.unsubscribe === 'function') {
        authSubscription.unsubscribe();
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!password) {
      setError('Please enter a new password.');
      return;
    }
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    try {
      setLoading(true);

      // Verify that an active session exists before attempting update
      const currentSession = await getSession();
      if (!currentSession) {
        throw new Error('Your password recovery session has expired. Please request a new reset email.');
      }

      await updatePassword(password);
      setSuccess(true);
    } catch (err) {
      let message = err.message || 'Failed to update password. Your recovery link may have expired.';
      if (message.toLowerCase().includes('session missing')) {
        message = 'Your password recovery session has expired. Please request a new reset email.';
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // 1. Loading state while verifying recovery credentials
  if (isVerifyingSession) {
    return (
      <AuthLayout
        title="Verifying reset link"
        subtitle="Validating your password recovery credentials..."
      >
        <div className="py-10 flex flex-col items-center justify-center space-y-4 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-800">
              Establishing Secure Recovery Session
            </h4>
            <p className="text-xs text-slate-400 max-w-xs">
              Connecting with RouteWise authentication to verify your token...
            </p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  // 2. Error state when recovery link is invalid, expired, or missing
  if (!isRecoverySessionReady) {
    return (
      <AuthLayout
        title="Invalid or expired link"
        subtitle="We were unable to verify your password recovery link."
      >
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">
              Recovery Link Expired
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              {sessionError || 'This password reset link is invalid, expired, or has already been used.'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <Link
              to="/forgot-password"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
            >
              <span>Request New Reset Link</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/login"
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 hover:underline transition"
            >
              Return to Sign In
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  // 3. Success state after password update
  if (success) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="Your password has been successfully updated."
      >
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">
              Security Credentials Updated
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              Your RouteWise AI account password has been changed. You can now use your new password to sign in.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <Link
              to="/login"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
            >
              <span>Sign In with New Password</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  // 4. Verified recovery session: render password update form
  return (
    <AuthLayout
      title="Create new password"
      subtitle="Your recovery link was verified. Please choose a strong password with at least 8 characters."
    >
      {/* Error Alert */}
      {error && (
        <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-rose-700 text-xs sm:text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
          <div className="flex-1 font-medium leading-relaxed">{error}</div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* New Password */}
        <div>
          <label htmlFor="reset-new-password" class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
            New password (min. 8 characters)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="reset-new-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="reset-confirm-password" class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
            Confirm new password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="reset-confirm-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-md shadow-slate-900/10 hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-teal-400" />
              <span>Updating password...</span>
            </>
          ) : (
            <span>Update Password</span>
          )}
        </button>
      </form>

      {/* Back to Login */}
      <div className="mt-6 text-center text-xs text-slate-500">
        Back to{' '}
        <Link to="/login" className="font-bold text-teal-600 hover:text-teal-700 hover:underline">
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
