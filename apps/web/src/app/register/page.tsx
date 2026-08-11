'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Building, User, Mail, Lock, Phone, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAuth } = useAuth();

  const [companyName, setCompanyName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    try {
      await registerAuth({
        companyName,
        name,
        email,
        phone,
        password,
        confirmPassword,
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(
        err.response?.data?.error?.[0] ||
          err.response?.data?.message ||
          'Erreur lors de la création du compte',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] text-white shadow-lg mb-4">
          <Shield className="w-9 h-9 fill-current stroke-none" />
        </div>
        <h2 className="text-3xl font-black text-[#222222] tracking-tight">
          Créer votre espace <span className="text-[#ff385c]">AXIAVault</span>
        </h2>
        <p className="mt-2 text-sm text-gray-500 font-medium">
          Inscrivez votre entreprise et sécurisez vos identifiants en minutes
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-gray-100 sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 text-xs text-red-600 font-medium">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Nom de l'entreprise
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Building className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="ex: Acme Corp"
                  className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Nom et Prénom de l'Administrateur
              </label>
              <div className="relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Jean Dupont"
                  className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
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
                    placeholder="admin@acme.com"
                    className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Téléphone (optionnel)
                </label>
                <div className="relative rounded-full shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+33 6 12 34 56 78"
                    className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Mot de passe
                </label>
                <div className="relative rounded-full shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Confirmer le mot de passe
                </label>
                <div className="relative rounded-full shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full airbnb-btn-primary py-3 flex items-center justify-center gap-2 text-xs uppercase tracking-wider mt-4"
            >
              {loading ? (
                'Création du coffre...'
              ) : (
                <>
                  <span>Créer mon entreprise</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Déjà un compte ?{' '}
          <Link
            href="/login"
            className="font-bold text-[#ff385c] hover:underline"
          >
            Connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
