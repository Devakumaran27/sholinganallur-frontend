import React, { useState } from 'react';
import { Github, Loader2 } from 'lucide-react';
import { signInWithGoogle, signInWithDiscord, signInWithGitHub } from '../../services/authService.js';

export default function SocialAuthButtons({ onError, redirectPath = '/' }) {
  const [loadingProvider, setLoadingProvider] = useState(null);

  const handleOAuth = async (providerName, signInFn) => {
    try {
      setLoadingProvider(providerName);
      if (onError) onError(null);

      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const redirectUrl = redirectPath && redirectPath !== '/'
        ? `${origin}${redirectPath}`
        : origin;

      await signInFn({ redirectTo: redirectUrl });
    } catch (err) {
      if (onError) {
        onError(err.message || `Failed to initiate ${providerName} login. Please try again.`);
      }
      setLoadingProvider(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-3 text-slate-400 font-medium tracking-wider">
            Or continue with
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Google OAuth Button */}
        <button
          type="button"
          disabled={Boolean(loadingProvider)}
          onClick={() => handleOAuth('Google', signInWithGoogle)}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm hover:shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
          title="Sign in with Google"
        >
          {loadingProvider === 'Google' ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
          )}
          <span>Google</span>
        </button>

        {/* Discord OAuth Button */}
        <button
          type="button"
          disabled={Boolean(loadingProvider)}
          onClick={() => handleOAuth('Discord', signInWithDiscord)}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm hover:shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
          title="Sign in with Discord"
        >
          {loadingProvider === 'Discord' ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
          ) : (
            <svg className="w-4 h-4 text-[#5865F2] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
          )}
          <span>Discord</span>
        </button>

        {/* GitHub OAuth Button */}
        <button
          type="button"
          disabled={Boolean(loadingProvider)}
          onClick={() => handleOAuth('GitHub', signInWithGitHub)}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm hover:shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
          title="Sign in with GitHub"
        >
          {loadingProvider === 'GitHub' ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
          ) : (
            <Github className="w-4 h-4 text-slate-900" />
          )}
          <span>GitHub</span>
        </button>
      </div>
    </div>
  );
}
