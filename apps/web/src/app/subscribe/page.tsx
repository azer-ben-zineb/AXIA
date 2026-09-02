'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Shield,
  Building,
  User,
  Mail,
  Phone,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  Globe,
  MapPin,
  Check,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';

const PLANS = [
  {
    tier: 'FREE',
    name: 'Free',
    price: '0 €/mois',
    description: 'Jusqu\'à 3 utilisateurs & 5 formulaires',
  },
  {
    tier: 'PRO',
    name: 'Pro',
    price: '29.99 €/mois',
    description: 'Jusqu\'à 10 utilisateurs & 25 formulaires (Populaire)',
  },
  {
    tier: 'BUSINESS',
    name: 'Business',
    price: '79.99 €/mois',
    description: 'Jusqu\'à 50 utilisateurs & audit logs complets',
  },
  {
    tier: 'ENTERPRISE',
    name: 'Enterprise',
    price: '199.99 €/mois',
    description: 'Utilisateurs illimités & accompagnement dédié',
  },
];

function SubscribeContent() {
  const searchParams = useSearchParams();
  const initialPlan = searchParams.get('plan') || 'PRO';

  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);

  // Company info
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');

  // Subscriber admin info
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');

  // Simulated billing info
  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'BANK_TRANSFER'>('CREDIT_CARD');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('123');
  const [iban, setIban] = useState('FR76 3000 4000 0100 0000 0000 042');
  const [vatNumber, setVatNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialPlan) setSelectedPlan(initialPlan);
  }, [initialPlan]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await apiClient.post('/subscription-requests', {
        companyName,
        subscriberName,
        email: subscriberEmail,
        phone,
        planTier: selectedPlan,
        billingInfo: {
          paymentMethod,
          cardLast4: paymentMethod === 'CREDIT_CARD' ? cardNumber.slice(-4) || '4242' : undefined,
          iban: paymentMethod === 'BANK_TRANSFER' ? iban : undefined,
          vatNumber,
          address,
          website,
        },
      });

      setSubmitted(true);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Une erreur est survenue lors de la soumission de votre demande.',
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-black text-[#222222] tracking-tight">
            Demande d'abonnement soumise !
          </h2>
          <p className="mt-3 text-xs text-[#717171] font-medium leading-relaxed">
            Votre demande pour l'entreprise <span className="font-bold text-[#222222]">{companyName}</span> (Forfait {selectedPlan}) a été enregistrée avec succès.
          </p>

          <div className="mt-6 bg-white p-6 rounded-3xl border border-[#ebebeb] text-left space-y-3 shadow-sm text-xs">
            <div className="flex items-center gap-2 text-[#ff385c] font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Prochaines étapes :</span>
            </div>
            <p className="text-[#484848] leading-relaxed">
              1. Un <strong>Super Administrateur AzerDataVolt</strong> examine vos informations d'entreprise.
            </p>
            <p className="text-[#484848] leading-relaxed">
              2. Dès approbation, un <strong>lien d'activation sécurisé valable 1 heure</strong> sera envoyé à l'adresse <strong>{subscriberEmail}</strong>.
            </p>
            <p className="text-[#484848] leading-relaxed">
              3. Vous définirez votre mot de passe d'administrateur et accéderez immédiatement à votre coffre-fort.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/"
              className="w-full py-3 rounded-full text-xs font-bold text-[#484848] bg-white border border-[#dddddd] hover:bg-[#f7f7f7] transition-colors"
            >
              Retour à l'accueil
            </Link>
            <Link
              href="/login"
              className="w-full py-3 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 transition-all shadow-md shadow-[#ff385c]/25"
            >
              Page de Connexion
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] flex items-center justify-center text-white shadow-md shadow-[#ff385c]/20">
            <Shield className="w-5 h-5 fill-current stroke-none" />
          </div>
          <span className="text-xl font-black text-[#222222] tracking-tight">
            AXIA<span className="text-[#ff385c]">Vault</span>
          </span>
        </Link>
        <h2 className="text-2xl font-black text-[#222222] tracking-tight">
          Demande d'abonnement & création d'espace
        </h2>
        <p className="mt-1 text-xs text-[#717171] font-medium">
          Renseignez les informations de votre entreprise pour validation par le Super Admin
        </p>

        {/* Stepper progress indicator */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {[
            { num: 1, label: 'Forfait' },
            { num: 2, label: 'Entreprise' },
            { num: 3, label: 'Administrateur' },
            { num: 4, label: 'Facturation' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => s.num < step && setStep(s.num)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                step === s.num
                  ? 'bg-gradient-to-r from-[#ff385c] to-[#e00b41] text-white shadow-sm'
                  : step > s.num
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-[#ebebeb] text-[#717171] cursor-not-allowed'
              }`}
            >
              <span>{s.num}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-[#ebebeb] sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-[#fff0f3] border border-[#ffd1da] flex items-start gap-3 text-xs text-[#c13515] font-medium">
              <AlertCircle className="w-4 h-4 text-[#c13515] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* STEP 1: Plan Selection */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#222222] mb-3">Sélectionnez votre forfait</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PLANS.map((plan) => (
                    <div
                      key={plan.tier}
                      onClick={() => setSelectedPlan(plan.tier)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        selectedPlan === plan.tier
                          ? 'border-[#ff385c] bg-[#fff0f3] shadow-sm'
                          : 'border-[#dddddd] hover:border-[#717171] bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-[#222222]">{plan.name}</span>
                        {selectedPlan === plan.tier && (
                          <div className="w-4 h-4 rounded-full bg-[#ff385c] text-white flex items-center justify-center shadow-xs">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                      <div className="text-base font-black text-[#222222] mt-1">{plan.price}</div>
                      <p className="text-[11px] text-[#717171] font-medium mt-1 leading-snug">
                        {plan.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 transition-all shadow-md shadow-[#ff385c]/25 flex items-center gap-2"
                  >
                    <span>Continuer vers Entreprise</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Company Information */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#222222] mb-3">Informations de l'entreprise</h3>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Nom de l'entreprise *
                  </label>
                  <div className="relative rounded-full shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                      <Building className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="ex: Acme Innovation SAS"
                      className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c] focus:ring-1 focus:ring-[#ff385c]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#222222] mb-1">
                      Numéro TVA / SIRET (optionnel)
                    </label>
                    <input
                      type="text"
                      value={vatNumber}
                      onChange={(e) => setVatNumber(e.target.value)}
                      placeholder="FR12345678901"
                      className="block w-full px-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#222222] mb-1">
                      Site Internet (optionnel)
                    </label>
                    <div className="relative rounded-full shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                        <Globe className="h-4 w-4" />
                      </div>
                      <input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://acme.com"
                        className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Adresse du siège
                  </label>
                  <div className="relative rounded-full shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="10 Rue de la Paix, 75002 Paris"
                      className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Retour</span>
                  </button>
                  <button
                    type="button"
                    disabled={!companyName.trim()}
                    onClick={() => setStep(3)}
                    className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 transition-all shadow-md shadow-[#ff385c]/25 flex items-center gap-2"
                  >
                    <span>Continuer vers Administrateur</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Administrator Contact */}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#222222] mb-3">
                  Administrateur Responsable du Compte
                </h3>
                <p className="text-xs text-[#717171] font-medium">
                  Le lien d'activation sécurisé (valable 1 heure) sera envoyé à cet email.
                </p>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Nom et Prénom *
                  </label>
                  <div className="relative rounded-full shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={subscriberName}
                      onChange={(e) => setSubscriberName(e.target.value)}
                      placeholder="ex: Jean Dupont"
                      className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#222222] mb-1">
                      Email professionnel *
                    </label>
                    <div className="relative rounded-full shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                        <Mail className="h-4 w-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={subscriberEmail}
                        onChange={(e) => setSubscriberEmail(e.target.value)}
                        placeholder="jean.dupont@acme.com"
                        className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#222222] mb-1">
                      Téléphone
                    </label>
                    <div className="relative rounded-full shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#717171]">
                        <Phone className="h-4 w-4" />
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+33 6 12 34 56 78"
                        className="block w-full pl-11 pr-4 py-2.5 border border-[#dddddd] rounded-full text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Retour</span>
                  </button>
                  <button
                    type="button"
                    disabled={!subscriberName.trim() || !subscriberEmail.trim()}
                    onClick={() => setStep(4)}
                    className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 transition-all shadow-md shadow-[#ff385c]/25 flex items-center gap-2"
                  >
                    <span>Continuer vers Facturation</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Simulated Banking & Submission */}
            {step === 4 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#222222] mb-3">
                  Informations de Paiement & Facturation (Simulation)
                </h3>

                <div className="flex items-center gap-4 mb-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#222222] cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'CREDIT_CARD'}
                      onChange={() => setPaymentMethod('CREDIT_CARD')}
                      className="accent-[#ff385c]"
                    />
                    <span>Carte Bancaire</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#222222] cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'BANK_TRANSFER'}
                      onChange={() => setPaymentMethod('BANK_TRANSFER')}
                      className="accent-[#ff385c]"
                    />
                    <span>Prélèvement SEPA / IBAN</span>
                  </label>
                </div>

                {paymentMethod === 'CREDIT_CARD' ? (
                  <div className="space-y-3 bg-[#f7f7f7] p-4 rounded-2xl border border-[#ebebeb]">
                    <div>
                      <label className="block text-[11px] font-bold text-[#717171] mb-1">
                        Numéro de carte (simulé)
                      </label>
                      <div className="relative rounded-full">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#717171]">
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="block w-full pl-10 pr-4 py-2 border border-[#dddddd] rounded-full text-xs font-mono text-[#222222] bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#717171] mb-1">
                          Expiration
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="block w-full px-4 py-2 border border-[#dddddd] rounded-full text-xs font-mono text-[#222222] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#717171] mb-1">
                          CVC
                        </label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          className="block w-full px-4 py-2 border border-[#dddddd] rounded-full text-xs font-mono text-[#222222] bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#f7f7f7] p-4 rounded-2xl border border-[#ebebeb]">
                    <label className="block text-[11px] font-bold text-[#717171] mb-1">
                      IBAN Entreprise (simulé)
                    </label>
                    <input
                      type="text"
                      value={iban}
                      onChange={(e) => setIban(e.target.value)}
                      className="block w-full px-4 py-2 border border-[#dddddd] rounded-full text-xs font-mono text-[#222222] bg-white"
                    />
                  </div>
                )}

                {/* Summary box */}
                <div className="p-4 rounded-2xl bg-[#fff0f3] border border-[#ffd1da] text-xs space-y-1.5 text-[#484848]">
                  <div className="flex justify-between font-bold">
                    <span>Forfait sélectionné :</span>
                    <span className="text-[#ff385c] font-extrabold">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Entreprise :</span>
                    <span className="font-semibold text-[#222222]">{companyName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Admin destinataire :</span>
                    <span className="font-semibold text-[#222222]">{subscriberEmail}</span>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Retour</span>
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 shadow-lg shadow-[#ff385c]/25 disabled:opacity-50 transition-all flex items-center gap-2 active:scale-98"
                  >
                    {loading ? (
                      'Soumission en cours...'
                    ) : (
                      <>
                        <span>Soumettre ma Demande</span>
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-[#717171] font-medium">
          Déjà un compte actif ?{' '}
          <Link href="/login" className="font-bold text-[#ff385c] hover:underline">
            Connexion
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SubscribePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-[#717171]">Chargement...</div>}>
      <SubscribeContent />
    </Suspense>
  );
}
