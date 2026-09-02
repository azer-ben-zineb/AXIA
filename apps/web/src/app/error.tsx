'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home, LayoutDashboard } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled Application Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-100 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background Decorative Gradient Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full flex flex-col items-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
        {/* Animated Badge Icon */}
        <div className="w-20 h-20 rounded-3xl bg-amber-500 text-white flex items-center justify-center shadow-2xl shadow-amber-500/30">
          <AlertTriangle className="w-10 h-10 stroke-[1.75]" />
        </div>

        {/* Error Typography */}
        <div className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight text-[#222222]">
            Une erreur inattendue est survenue
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
            Le système a rencontré une difficulté temporaire lors du traitement de votre requête. Vos données dans le coffre-fort restent parfaitement sécurisées.
          </p>
        </div>

        {/* Error Details (if available) */}
        {error.message && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] font-mono text-amber-800 max-w-md w-full text-left overflow-x-auto">
            {error.message}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="airbnb-btn-primary flex items-center gap-2 text-xs py-2.5 px-5 shadow-lg shadow-rose-500/20"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Réessayer</span>
          </button>

          <Link
            href="/dashboard"
            className="airbnb-btn-secondary flex items-center gap-2 text-xs py-2.5 px-4"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Tableau de bord</span>
          </Link>

          <Link
            href="/"
            className="airbnb-btn-secondary flex items-center gap-2 text-xs py-2.5 px-4"
          >
            <Home className="w-4 h-4" />
            <span>Accueil</span>
          </Link>
        </div>

        <p className="text-[11px] text-gray-400 pt-4 font-mono">
          AzerDataVolt &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
