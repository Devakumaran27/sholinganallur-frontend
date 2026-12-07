import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between relative overflow-hidden py-8 px-4 sm:px-6 lg:px-8">
      {/* Decorative gradient blur background elements */}
      <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-96 h-96 rounded-full bg-indigo-400/10 blur-3xl pointer-events-none" />

      {/* Top Header / Back Link */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition py-1.5 px-3 rounded-lg hover:bg-slate-100"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Transit Dashboard</span>
        </Link>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>MTC Chennai GTFS</span>
        </div>
      </div>

      {/* Main Card Container */}
      <div className="max-w-md w-full mx-auto my-auto py-6 z-10">
        {/* RouteWise AI Logo & Branding */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5 group mb-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-900 text-teal-400 flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <Bus className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                  RouteWise AI
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  MTC
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Sholinganallur Corridor</p>
            </div>
          </Link>

          {title && (
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Card Body */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-slate-200/80">
          {children}
        </div>
      </div>

      {/* Footer info */}
      <div className="max-w-md w-full mx-auto text-center text-xs text-slate-400 z-10 pt-4">
        <p>© 2026 RouteWise AI • Sholinganallur Corridor Transit Intelligence</p>
      </div>
    </div>
  );
}
