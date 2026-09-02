'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Shield, ArrowRight, Lock, Key, Users, CheckCircle, Check, Star, Zap, Sparkles } from 'lucide-react';
import Link from 'next/link';

const PLANS = [
  {
    tier: 'FREE',
    name: 'Free',
    price: '0 €',
    period: '/ mois',
    description: 'Pour découvrir la plateforme et tester les formulaires sur mesure.',
    features: [
      'Jusqu\'à 3 utilisateurs',
      '5 formulaires dynamiques',
      '50 fiches coffre-fort',
      '100 Mo de stockage',
      'Validation Super Admin sous 24h',
    ],
    highlight: false,
    cta: 'Commencer Gratuitement',
  },
  {
    tier: 'PRO',
    name: 'Pro',
    price: '29.99 €',
    period: '/ mois',
    description: 'Idéal pour les PME et équipes techniques en pleine croissance.',
    features: [
      'Jusqu\'à 10 utilisateurs',
      '25 formulaires dynamiques',
      '500 fiches coffre-fort',
      '1 Go de stockage sécurisé',
      'Historique et export des données',
      'Activation prioritaire (1 heure)',
    ],
    highlight: true,
    badge: 'Populaire',
    cta: 'Souscrire au Forfait Pro',
  },
  {
    tier: 'BUSINESS',
    name: 'Business',
    price: '79.99 €',
    period: '/ mois',
    description: 'Sécurité renforcée et conformité pour les organisations exigeantes.',
    features: [
      'Jusqu\'à 50 utilisateurs',
      '100 formulaires dynamiques',
      '5 000 fiches coffre-fort',
      '10 Go de stockage sécurisé',
      'Logs d\'audit de conformité complets',
      'Support technique prioritaire',
    ],
    highlight: false,
    cta: 'Souscrire au Forfait Business',
  },
  {
    tier: 'ENTERPRISE',
    name: 'Enterprise',
    price: '199.99 €',
    period: '/ mois',
    description: 'Capacités illimitées et support dédié pour grands comptes.',
    features: [
      'Utilisateurs illimités',
      'Formulaires et fiches illimités',
      'Stockage dédié haute capacité',
      'SSO & intégrations sur-mesure',
      'Account Manager dédié 24/7',
    ],
    highlight: false,
    cta: 'Demander le Forfait Enterprise',
  },
];

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#222222]">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-[#ebebeb] py-4 px-6 sm:px-12 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] flex items-center justify-center text-white shadow-md shadow-[#ff385c]/25">
              <Shield className="w-5 h-5 fill-current stroke-none" />
            </div>
            <span className="text-xl font-black text-[#222222] tracking-tight">
              AXIA<span className="text-[#ff385c]">Vault</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-full text-xs font-bold text-[#484848] hover:text-[#222222] hover:bg-[#f7f7f7] border border-[#dddddd] transition-all"
            >
              Connexion
            </Link>
            <Link
              href="/subscribe"
              className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 transition-all shadow-md shadow-[#ff385c]/25 active:scale-95"
            >
              Demander un Abonnement
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-[#fff0f3] text-[#ff385c] border border-[#ffd1da] mb-6 shadow-xs">
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>Plateforme SaaS Multi-Tenant Entreprise</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#222222] leading-tight mb-6">
          Le coffre-fort numérique intelligent de votre entreprise.
        </h1>
        <p className="text-base sm:text-lg text-[#717171] max-w-2xl mx-auto mb-8 font-medium leading-relaxed">
          Centralisez mots de passe, accès serveurs, comptes bancaires et clés d'API avec une isolation stricte, gouvernée par approbation Super Admin et formulaires dynamiques.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/subscribe"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 flex items-center justify-center gap-2 shadow-lg shadow-[#ff385c]/25 active:scale-95 transition-all"
          >
            <span>Souscrire un Forfait</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full text-sm font-bold text-[#484848] bg-white border border-[#dddddd] hover:bg-[#f7f7f7] hover:border-[#717171] flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <span>Accéder à mon Espace</span>
          </Link>
        </div>
      </section>

      {/* Subscription Plans Section */}
      <section className="py-16 px-6 max-w-7xl mx-auto bg-[#f7f7f7] rounded-3xl border border-[#ebebeb] my-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-[#222222] tracking-tight">
            Forfaits & Abonnements
          </h2>
          <p className="text-xs sm:text-sm text-[#717171] font-medium mt-2">
            Choisissez l'offre adaptée à la taille de votre organisation. Activation après validation Super Admin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.tier}
              className={`bg-white rounded-3xl p-6 border transition-all flex flex-col justify-between ${
                plan.highlight
                  ? 'border-[#ff385c] shadow-xl shadow-[#ff385c]/10 ring-2 ring-[#ff385c]/30 relative'
                  : 'border-[#ebebeb] shadow-sm hover:shadow-md hover:border-[#dddddd]'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#ff385c] to-[#e00b41] text-white text-[10px] uppercase tracking-wider font-extrabold px-3.5 py-1 rounded-full shadow-md shadow-[#ff385c]/25">
                  {plan.badge}
                </span>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-black text-[#222222]">{plan.name}</h3>
                  {plan.highlight && <Sparkles className="w-4 h-4 text-[#ff385c]" />}
                </div>
                <p className="text-xs text-[#717171] min-h-[36px] font-medium leading-relaxed">
                  {plan.description}
                </p>

                <div className="my-6">
                  <span className="text-3xl font-black text-[#222222]">{plan.price}</span>
                  <span className="text-xs text-[#717171] font-medium ml-1">{plan.period}</span>
                </div>

                <div className="space-y-2.5 mb-8 border-t border-[#ebebeb] pt-6">
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-[#484848] font-medium">
                      <Check className="w-4 h-4 text-[#ff385c] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href={`/subscribe?plan=${plan.tier}`}
                className={`w-full py-3 rounded-full text-xs font-bold text-center transition-all block ${
                  plan.highlight
                    ? 'bg-gradient-to-r from-[#ff385c] to-[#e00b41] text-white hover:opacity-95 shadow-md shadow-[#ff385c]/25 active:scale-98'
                    : 'bg-[#f7f7f7] text-[#222222] hover:bg-[#fff0f3] hover:text-[#ff385c] hover:border-[#ff385c] border border-[#dddddd]'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-3xl bg-[#f7f7f7] border border-[#ebebeb]">
            <div className="w-12 h-12 rounded-2xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center mb-4 border border-[#ffd1da]">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#222222] mb-2">Formulaires Dynamiques</h3>
            <p className="text-xs text-[#717171] leading-relaxed font-medium">
              Structurez vos accès personnalisés (Serveurs, Banques, SMTP, Clés API) avec un moteur de formulaires souple et typé.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#f7f7f7] border border-[#ebebeb]">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#222222] mb-2">Sécurité & Tokens 1 Heure</h3>
            <p className="text-xs text-[#717171] leading-relaxed font-medium">
              Activation sécurisée par liens à usage unique (1h), hachage Argon2id, et audit exhaustif de chaque opération.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#f7f7f7] border border-[#ebebeb]">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-100">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#222222] mb-2">Gouvernance Multi-Tenant</h3>
            <p className="text-xs text-[#717171] leading-relaxed font-medium">
              Contrôle strict des quotas, validation centrale des créations d'employés et isolation totale des données d'entreprise.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-[#717171] border-t border-[#ebebeb] bg-white">
        © {new Date().getFullYear()} AzerDataVolt SaaS. Tous droits réservés.
      </footer>
    </div>
  );
}
