'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Shield, ArrowRight, Lock, Key, Users, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      {/* Header */}
      <header className="border-b border-gray-100 py-4 px-8 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] flex items-center justify-center text-white shadow-md">
            <Shield className="w-6 h-6 fill-current stroke-none" />
          </div>
          <span className="text-xl font-black text-[#222222]">
            AXIA<span className="text-[#ff385c]">Vault</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="airbnb-btn-secondary text-xs">
            Se Connecter
          </Link>
          <Link href="/register" className="airbnb-btn-primary text-xs">
            Créer un coffre
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 max-w-5xl mx-auto text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-rose-50 text-[#ff385c] border border-rose-100 mb-6">
          <Shield className="w-4 h-4" />
          Coffre-Fort Numérique SaaS Universel
        </span>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#222222] leading-tight mb-6">
          La gestion ultra-sécurisée de toutes vos informations sensibles.
        </h1>
        <p className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto mb-8 font-medium">
          AXIAVault centralise vos mots de passe, clés SSH, secrets API, comptes bancaires et configurations serveurs avec un moteur de formulaires sur-mesure et une isolation multi-tenant stricte.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="airbnb-btn-primary text-sm py-3.5 px-8 flex items-center gap-2 shadow-lg"
          >
            <span>Accéder au Coffre (Démo)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 bg-[#f7f7f7] border-t border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="airbnb-card p-6 bg-white">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#ff385c] flex items-center justify-center mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#222222] mb-2">
              Formulaires Dynamiques
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
              Créez vos propres types de fiches (Serveurs, Banques, SMTP, Clés API) avec 17 types de champs et validations personnalisées.
            </p>
          </div>

          <div className="airbnb-card p-6 bg-white">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#222222] mb-2">
              Chiffrement & Sécurité Argon2
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
              Authentification Argon2id, tokens JWT tournants, liste noire Redis et traçabilité complète de chaque action d'utilisateur.
            </p>
          </div>

          <div className="airbnb-card p-6 bg-white">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#222222] mb-2">
              Isolation Multi-Tenant Stricte
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
              Garantie d'isolation hermétique entre entreprises avec contrôles RBAC granulaires (Admin, Manager, User, Super Admin).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
