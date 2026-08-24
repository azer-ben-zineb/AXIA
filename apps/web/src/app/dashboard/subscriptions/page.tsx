'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { CreditCard, Check, Zap, ShieldCheck, Sparkles, Building2 } from 'lucide-react';

export default function SubscriptionsPage() {
  const queryClient = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');

  const { data: plans = [] } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => {
      const res: any = await apiClient.get('/subscriptions/plans');
      return res.data || res;
    },
  });

  const { data: currentSub } = useQuery({
    queryKey: ['current-subscription'],
    queryFn: async () => {
      const res: any = await apiClient.get('/subscriptions/current');
      return res.data || res;
    },
  });

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      return apiClient.post('/subscriptions/subscribe', {
        planId: selectedPlan.id,
        paymentMethod,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      setIsPaymentModalOpen(false);
      setSelectedPlan(null);
    },
  });

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-black text-[#222222] tracking-tight">
          Abonnements & Tarification
        </h1>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Faites évoluer votre coffre-fort selon la taille et les exigences de votre organisation.
        </p>
      </div>

      {/* Active Subscription Banner */}
      {currentSub && (
        <div className="airbnb-card p-6 bg-gradient-to-r from-gray-900 to-gray-800 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Abonnement Actif</span>
            </div>
            <h3 className="text-xl font-black">
              Plan {currentSub.plan?.name}
            </h3>
            <p className="text-xs text-gray-300 mt-1">
              Prix: {currentSub.plan?.price === 0 ? 'Gratuit' : `${currentSub.plan?.price}€ / mois`}
            </p>
          </div>

          <span className="px-4 py-2 rounded-full bg-white/10 text-xs font-bold uppercase tracking-wider">
            {currentSub.status}
          </span>
        </div>
      )}

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan: any) => {
          const isCurrent = currentSub?.planId === plan.id;
          const isProOrBusiness = plan.tier === 'PRO' || plan.tier === 'BUSINESS';

          return (
            <div
              key={plan.id}
              className={`airbnb-card !overflow-visible p-6 bg-white flex flex-col justify-between relative mt-3 ${
                isProOrBusiness ? 'border-2 border-[#ff385c] shadow-lg' : ''
              }`}
            >
              {isProOrBusiness && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#ff385c] text-white shadow-md z-20 whitespace-nowrap">
                  {plan.tier === 'PRO' ? 'Recommandé' : 'Populaire'}
                </span>
              )}

              <div>
                <h3 className="text-lg font-black text-[#222222]">{plan.name}</h3>
                <div className="my-3">
                  {plan.tier === 'PRO' ? (
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-3xl font-black text-[#222222]">
                        {Math.round(plan.price * 0.8)}€
                      </span>
                      <span className="text-sm font-bold text-gray-400 line-through">
                        {plan.price}€
                      </span>
                      <span className="text-xs font-black text-white bg-emerald-500 px-2 py-0.5 rounded-full">
                        -20%
                      </span>
                      <span className="text-xs text-gray-400 font-medium">/ mois</span>
                    </div>
                  ) : (
                    <>
                      <span className="text-3xl font-black text-[#222222]">
                        {plan.price === 0 ? '0€' : `${plan.price}€`}
                      </span>
                      <span className="text-xs text-gray-400 font-medium"> / mois</span>
                    </>
                  )}
                </div>

                <div className="space-y-2.5 pt-4 border-t border-gray-100 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      Max Utilisateurs:{' '}
                      <strong>{plan.limits?.maxUsers === -1 ? 'Illimité' : plan.limits?.maxUsers}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      Max Formulaires:{' '}
                      <strong>{plan.limits?.maxForms === -1 ? 'Illimité' : plan.limits?.maxForms}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      Max Secrets:{' '}
                      <strong>{plan.limits?.maxRecords === -1 ? 'Illimité' : plan.limits?.maxRecords}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                {isCurrent ? (
                  <button disabled className="w-full py-2.5 rounded-full bg-gray-100 text-gray-400 text-xs font-bold">
                    Plan Actuel
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedPlan(plan);
                      setIsPaymentModalOpen(true);
                    }}
                    className="w-full airbnb-btn-primary text-xs"
                  >
                    Sélectionner
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Simulated Payment Modal */}
      {isPaymentModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-[#ff385c] flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#222222]">
                  Paiement & Abonnement
                </h3>
                <p className="text-xs text-gray-400">
                  Plan {selectedPlan.name} • {selectedPlan.price}€ / mois
                </p>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Abonnement choisi:</span>
                <span className="font-bold text-[#222222]">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Montant total:</span>
                <span className="font-bold text-[#ff385c]">{selectedPlan.price}€</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Période:</span>
                <span className="font-bold text-gray-700">30 jours renouvelables</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Mode de Paiement (Simulé)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
              >
                <option value="CREDIT_CARD">💳 Carte Bancaire Visa/Mastercard</option>
                <option value="SEPA_DEBIT">🏦 Prélèvement SEPA Entreprise</option>
                <option value="BANK_TRANSFER">📄 Virement Bancaire sur Facture</option>
              </select>
            </div>

            <div className="pt-3 flex justify-end gap-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="airbnb-btn-secondary text-xs"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => subscribeMutation.mutate()}
                disabled={subscribeMutation.isPending}
                className="airbnb-btn-primary text-xs"
              >
                {subscribeMutation.isPending ? 'Paiement en cours...' : 'Confirmer et Payer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
