'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, ArrowRight, AlertCircle, Crown, Building2, UserCog, User } from 'lucide-react';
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
        err.response?.data?.message ||
          'Email ou mot de passe incorrect, ou compte inactif.',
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
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] text-white shadow-lg shadow-[#ff385c]/25 mb-4">
          <Shield className="w-8 h-8 fill-current stroke-none" />
        </div>
        <h2 className="text-3xl font-black text-[#222222] tracking-tight">
          AXIA<span className="text-[#ff385c]">Vault</span>
        </h2>
        <p className="mt-1 text-xs text-[#717171] font-medium">
          Accès sécurisé à votre coffre-fort d'entreprise
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-[#ebebeb] sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-[#fff0f3] border border-[#ffd1da] flex items-start gap-3 text-xs text-[#c13515] font-medium">
              <AlertCircle className="w-4 h-4 text-[#c13515] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Adresse Email
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@entreprise.com"
                  className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Mot de passe
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c] transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center text-[#484848] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 text-[#ff385c] focus:ring-[#ff385c] border-[#dddddd] rounded"
                />
                <span className="ml-2">Se souvenir de moi</span>
              </label>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 shadow-md shadow-[#ff385c]/25 transition-all disabled:opacity-50 active:scale-98"
              >
                {loading ? (
                  'Connexion en cours...'
                ) : (
                  <>
                    <span>Se connecter</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Logins */}
          <div className="mt-6 pt-6 border-t border-[#ebebeb]">
            <p className="text-[10px] font-bold text-[#717171] uppercase tracking-wider text-center mb-3">
              Comptes Démo (Connexion Rapide)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('superadmin@axiavault.com', 'SuperAdmin@123')}
                className="p-2.5 border border-purple-200 bg-purple-50/70 rounded-xl text-[11px] font-bold text-[#460479] hover:bg-purple-100 transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Super Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@techcorp.com', 'Password@123')}
                className="p-2.5 border border-[#dddddd] bg-[#f7f7f7] rounded-xl text-[11px] font-bold text-[#222222] hover:bg-[#fff0f3] hover:text-[#ff385c] hover:border-[#ff385c] transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Admin Entreprise</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('manager@techcorp.com', 'Password@123')}
                className="p-2.5 border border-[#dddddd] bg-[#f7f7f7] rounded-xl text-[11px] font-bold text-[#222222] hover:bg-[#fff0f3] hover:text-[#ff385c] hover:border-[#ff385c] transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <UserCog className="w-3.5 h-3.5" />
                <span>Manager</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('user@techcorp.com', 'Password@123')}
                className="p-2.5 border border-[#dddddd] bg-[#f7f7f7] rounded-xl text-[11px] font-bold text-[#222222] hover:bg-[#fff0f3] hover:text-[#ff385c] hover:border-[#ff385c] transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <User className="w-3.5 h-3.5" />
                <span>Utilisateur</span>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-[#717171] font-medium">
            Pas encore d'espace entreprise ?{' '}
            <Link href="/subscribe" className="font-bold text-[#ff385c] hover:underline">
              Demander un abonnement
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
