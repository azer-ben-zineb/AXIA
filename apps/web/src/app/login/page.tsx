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
      setError(
        err.response?.data?.error?.[0] ||
          err.response?.data?.message ||
          'Erreur lors de la connexion démo',
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Logo */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#92174D] to-[#ff385c] text-white shadow-lg mb-4">
          <Shield className="w-9 h-9 fill-current stroke-none" />
        </div>
        <h2 className="text-3xl font-black text-[#222222] tracking-tight">
          AXIA<span className="text-[#92174D]">Vault</span>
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
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-full text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:border-[#92174D] focus:ring-1 focus:ring-[#92174D] transition-all"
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
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-full text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:border-[#92174D] focus:ring-1 focus:ring-[#92174D] transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-[#92174D] focus:ring-[#92174D] border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-gray-600 font-medium">
                  Se souvenir de moi
                </label>
              </div>

              <div className="text-xs">
                <a href="#" className="font-bold text-[#92174D] hover:underline">
                  Mot de passe oublié ?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-full shadow-sm text-xs font-bold text-white bg-gradient-to-r from-[#92174D] to-[#ff385c] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#92174D] transition-all"
              >
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>
            </div>
          </form>

          {/* Quick Demo Logins */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider text-center mb-3">
              Comptes Démo Rapides
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('superadmin@axiavault.com', 'SuperAdmin@123')}
                className="p-2 border border-gray-200 rounded-xl text-[10px] font-bold text-gray-700 hover:bg-pink-50 hover:text-[#92174D] hover:border-[#92174D] transition-all"
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('alice@techcorp.com', 'Password@123')}
                className="p-2 border border-gray-200 rounded-xl text-[10px] font-bold text-gray-700 hover:bg-pink-50 hover:text-[#92174D] hover:border-[#92174D] transition-all"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('charlie@techcorp.com', 'Password@123')}
                className="p-2 border border-gray-200 rounded-xl text-[10px] font-bold text-gray-700 hover:bg-pink-50 hover:text-[#92174D] hover:border-[#92174D] transition-all"
              >
                User
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-gray-500 font-medium">
            Vous n'avez pas encore de compte ?{' '}
            <Link href="/register" className="font-bold text-[#92174D] hover:underline">
              Créer une entreprise
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
