import React, { useEffect, useRef } from 'react';
import {
  Key,
  ExternalLink,
  X,
  ShieldAlert,
  CheckCircle2,
  BookOpen,
  Lock,
} from 'lucide-react';

export default function CalendarificApiKeyModal({ isOpen, onClose }) {
  const modalRef = useRef(null);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendarific-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto flex flex-col transition-all transform scale-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-inner">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="calendarific-modal-title"
                className="text-lg font-bold text-slate-900 tracking-tight"
              >
                Get Calendarific API Key
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Official holiday intelligence for Chennai & Tamil Nadu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Security Advisory Warning */}
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3.5 text-rose-900">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <p className="font-bold tracking-tight">Security Requirement</p>
              <p className="text-rose-800/90 leading-relaxed">
                Never enter, paste, or commit API keys into frontend code, browser forms,
                or public repositories. Calendarific credentials must reside exclusively
                in your backend environment file.
              </p>
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Step-by-Step Registration Guide
            </h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <div className="text-xs text-slate-700 space-y-0.5">
                  <p className="font-bold text-slate-900">Visit the Calendarific Website</p>
                  <p>
                    Navigate to{' '}
                    <a
                      href="https://calendarific.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      calendarific.com
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div className="text-xs text-slate-700 space-y-0.5">
                  <p className="font-bold text-slate-900">Create an Account</p>
                  <p>
                    Click <span className="font-semibold text-slate-800">"Get Started Free"</span> or{' '}
                    <span className="font-semibold text-slate-800">"Sign Up"</span> to complete account registration.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <div className="text-xs text-slate-700 space-y-0.5">
                  <p className="font-bold text-slate-900">Confirm Email & Sign In</p>
                  <p>
                    Confirm your registration email, then sign in to your Calendarific account.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  4
                </span>
                <div className="text-xs text-slate-700 space-y-0.5">
                  <p className="font-bold text-slate-900">Open Account Dashboard</p>
                  <p>
                    Access your account dashboard to view your assigned personal API key.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  5
                </span>
                <div className="text-xs text-slate-700 space-y-0.5">
                  <p className="font-bold text-slate-900">Locate & Copy API Key</p>
                  <p>
                    Copy your API key from your account dashboard area.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  6
                </span>
                <div className="text-xs text-slate-700 space-y-1">
                  <p className="font-bold text-slate-900">Configure Securely on the Backend</p>
                  <p>Add the copied key to your backend configuration file:</p>
                  <pre className="p-2 bg-slate-900 text-emerald-400 rounded-xl text-[11px] font-mono select-all">
                    CALENDARIFIC_API_KEY=your_copied_api_key_here
                  </pre>
                  <p className="text-[11px] text-slate-500">
                    Restart your FastAPI server after updating the backend environment.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick External Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href="https://calendarific.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-sm"
            >
              <span>Open Calendarific Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a
              href="https://calendarific.com/api-documentation"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-500" />
              <span>API Documentation</span>
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 pt-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/60 rounded-b-3xl">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Educational instructions only • No client-side storage</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
