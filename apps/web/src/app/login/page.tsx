'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(
        err.response?.data?.error?.[0] ||
          err.response?.data?.message ||
          'Email ou mot de passe incorrect',
      );
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Login Handler
  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    setLoading(true);
    try {
      await login(demoEmail, demoPass);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la connexion démo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Logo */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] text-white shadow-lg mb-4">
          <Shield className="w-9 h-9 fill-current stroke-none" />
        </div>
        <h2 className="text-3xl font-black text-[#222222] tracking-tight">
          AXIA<span className="text-[#ff385c]">Vault</span>
        </h2>
        <p className="mt-2 text-sm text-gray-500 font-medium">
          Plateforme SaaS de Gestion Sécurisée des Informations Sensibles
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-gray-100 sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 text-xs text-red-600 font-medium">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Adresse Email
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@entreprise.com"
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-full text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Mot de passe
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-full text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full airbnb-btn-primary py-3 flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              {loading ? (
                'Connexion en cours...'
              ) : (
                <>
                  <span>Se Connecter</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Shortcuts */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 text-center mb-3">
              Comptes Démo (1-Click Login)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('superadmin@axiavault.com', 'SuperAdmin@123')
                }
                className="p-2 text-left bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl transition-colors"
              >
                <p className="text-xs font-bold text-rose-700">👑 Super Admin</p>
                <p className="text-[10px] text-rose-500 truncate">Global SaaS</p>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('alice@techcorp.com', 'Password@123')
                }
                className="p-2 text-left bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-xl transition-colors"
              >
                <p className="text-xs font-bold text-blue-700">🏢 TechCorp Admin</p>
                <p className="text-[10px] text-blue-500 truncate">Business Plan</p>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('francois@financegroup.com', 'Password@123')
                }
                className="p-2 text-left bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-xl transition-colors"
              >
                <p className="text-xs font-bold text-emerald-700">🏦 Finance Admin</p>
                <p className="text-[10px] text-emerald-500 truncate">Pro Plan</p>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('isabelle@startupio.com', 'Password@123')
                }
                className="p-2 text-left bg-amber-50 hover:bg-amber-100 border border-amber-100 rounded-xl transition-colors"
              >
                <p className="text-xs font-bold text-amber-700">🚀 Startup Admin</p>
                <p className="text-[10px] text-amber-500 truncate">Free Plan</p>
              </button>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Pas encore de compte ?{' '}
          <Link
            href="/register"
            className="font-bold text-[#ff385c] hover:underline"
          >
            Créer un coffre-fort d'entreprise
          </Link>
        </p>
      </div>
    </div>
  );
}
