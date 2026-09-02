'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Shield,
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  UserCheck,
  Building,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';

function ActivateContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [tokenInfo, setTokenInfo] = useState<{
    email: string;
    name: string;
    role: string;
    companyName?: string;
  } | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [validatingToken, setValidatingToken] = useState(true);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenError('Aucun jeton d\'activation fourni dans l\'URL.');
      setValidatingToken(false);
      return;
    }

    const fetchTokenInfo = async () => {
      try {
        const res: any = await apiClient.get(`/auth/activation-info/${token}`);
        const data = res.data || res;
        setTokenInfo(data);
      } catch (err: any) {
        setTokenError(
          err.response?.data?.message ||
            'Ce lien d\'activation est invalide ou a expiré (durée de validité : 1 heure).',
        );
      } finally {
        setValidatingToken(false);
      }
    };

    fetchTokenInfo();
  }, [token]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (password.length < 8) {
      setSubmitError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setSubmitError('Les mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/auth/activate', {
        token,
        password,
        confirmPassword,
      });

      setActivated(true);
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.message ||
          'Une erreur est survenue lors de l\'activation de votre compte.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (validatingToken) {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#ff385c] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-[#717171]">
            Vérification de votre lien d'activation...
          </p>
        </div>
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-[#fff0f3] text-[#c13515] flex items-center justify-center mx-auto mb-4 border border-[#ffd1da] shadow-sm">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-[#222222] tracking-tight">
            Lien d'activation expiré ou invalide
          </h2>
          <p className="mt-2 text-xs text-[#717171] font-medium leading-relaxed">
            {tokenError}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/login"
              className="w-full py-3 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 transition-all shadow-md shadow-[#ff385c]/25"
            >
              Retour à la page de connexion
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (activated) {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-black text-[#222222] tracking-tight">
            Compte activé avec succès !
          </h2>
          <p className="mt-2 text-xs text-[#717171] font-medium leading-relaxed">
            Votre mot de passe a été configuré. Vous pouvez maintenant vous connecter à votre coffre-fort sécurisé.
          </p>
          <div className="mt-8">
            <Link
              href="/login"
              className="w-full py-3 px-6 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 transition-all shadow-md shadow-[#ff385c]/25 flex items-center justify-center gap-2"
            >
              <span>Se Connecter</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] flex items-center justify-center text-white shadow-md shadow-[#ff385c]/20 mx-auto mb-4">
          <Shield className="w-6 h-6 fill-current stroke-none" />
        </div>
        <h2 className="text-2xl font-black text-[#222222] tracking-tight">
          Activez votre compte <span className="text-[#ff385c]">AzerDataVolt</span>
        </h2>
        <p className="mt-1 text-xs text-[#717171] font-medium">
          Définissez votre mot de passe pour finaliser l'ouverture de votre espace
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-[#ebebeb] sm:px-8">
          {/* Identity Card */}
          {tokenInfo && (
            <div className="mb-6 p-4 rounded-2xl bg-[#f7f7f7] border border-[#ebebeb] text-xs space-y-1.5">
              <div className="flex items-center gap-2 text-[#222222] font-bold">
                <UserCheck className="w-4 h-4 text-[#ff385c]" />
                <span>{tokenInfo.name} ({tokenInfo.email})</span>
              </div>
              {tokenInfo.companyName && (
                <div className="flex items-center gap-2 text-[#717171] font-medium">
                  <Building className="w-3.5 h-3.5" />
                  <span>Entreprise : {tokenInfo.companyName}</span>
                </div>
              )}
              <div className="text-[11px] text-[#717171]">
                Rôle attribué : <span className="font-semibold text-[#222222]">{tokenInfo.role}</span>
              </div>
            </div>
          )}

          {submitError && (
            <div className="mb-6 p-4 rounded-2xl bg-[#fff0f3] border border-[#ffd1da] flex items-start gap-3 text-xs text-[#c13515] font-medium">
              <AlertCircle className="w-4 h-4 text-[#c13515] shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleActivate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Nouveau mot de passe (min. 8 caractères)
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-11 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#717171] hover:text-[#222222]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Confirmer le mot de passe
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 shadow-md shadow-[#ff385c]/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4 active:scale-98"
            >
              {submitting ? (
                'Activation du compte...'
              ) : (
                <>
                  <span>Activer mon Compte</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ActivatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-[#717171]">Chargement...</div>}>
      <ActivateContent />
    </Suspense>
  );
}
