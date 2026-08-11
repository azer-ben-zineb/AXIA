'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/context/auth-context';
import {
  KeyRound,
  FileSpreadsheet,
  FolderTree,
  Users,
  CreditCard,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function DashboardHomePage() {
  const { user } = useAuth();

  const { data: statsData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res: any = await apiClient.get('/dashboard/stats');
      return res.data || res;
    },
  });

  const stats = statsData || {};
  const sub = stats.subscription || {};

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#ff385c] to-[#e00b41] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>Multi-Tenant Vault • Isolation Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Bienvenue, {user?.name} 👋
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1 font-medium">
              Gérez et protégez les identifiants et secrets de votre entreprise en toute sérénité.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/dashboard/records"
              className="px-5 py-2.5 rounded-full bg-white text-[#ff385c] font-bold text-xs shadow-md hover:bg-gray-50 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Secret</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="airbnb-card p-5 bg-white flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Enregistrements
            </p>
            <h3 className="text-2xl font-black text-[#222222] mt-1">
              {isLoading ? '...' : stats.recordsCount ?? 0}
            </h3>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">
              Secrets chiffrés
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#ff385c] flex items-center justify-center">
            <KeyRound className="w-6 h-6" />
          </div>
        </div>

        <div className="airbnb-card p-5 bg-white flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Formulaires
            </p>
            <h3 className="text-2xl font-black text-[#222222] mt-1">
              {isLoading ? '...' : stats.formsCount ?? 0}
            </h3>
            <p className="text-[11px] text-blue-600 font-semibold mt-1">
              Types sur-mesure
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
        </div>

        <div className="airbnb-card p-5 bg-white flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Catégories
            </p>
            <h3 className="text-2xl font-black text-[#222222] mt-1">
              {isLoading ? '...' : stats.categoriesCount ?? 0}
            </h3>
            <p className="text-[11px] text-purple-600 font-semibold mt-1">
              Sous-dossiers actifs
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <FolderTree className="w-6 h-6" />
          </div>
        </div>

        <div className="airbnb-card p-5 bg-white flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Membres Équipe
            </p>
            <h3 className="text-2xl font-black text-[#222222] mt-1">
              {isLoading ? '...' : stats.usersCount ?? 0}
            </h3>
            <p className="text-[11px] text-amber-600 font-semibold mt-1">
              Accès sous contrôle
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Subscription & Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Subscription Plan Card */}
        <div className="airbnb-card p-6 bg-white md:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#ff385c]" />
                <h3 className="text-base font-bold text-[#222222]">
                  Plan d'Abonnement Actif
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-emerald-100 text-emerald-700">
                {sub.planName || 'Plan Offert'}
              </span>
            </div>

            <p className="text-xs text-gray-500 font-medium mb-4">
              Votre abonnement définit les limites de stockage, le nombre de formulaires dynamiques et les droits de vote de l'équipe.
            </p>

            <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-gray-600">Enregistrements Vault</span>
                  <span className="text-[#ff385c]">
                    {stats.recordsCount ?? 0} / {sub.limits?.maxRecords === -1 ? 'Illimité' : sub.limits?.maxRecords || 500}
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#ff385c] rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        ((stats.recordsCount || 0) / (sub.limits?.maxRecords || 500)) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium">
              Statut: <strong className="text-emerald-600 capitalize">{sub.status || 'Actif'}</strong>
            </span>
            <Link
              href="/dashboard/subscriptions"
              className="text-xs font-bold text-[#ff385c] hover:underline flex items-center gap-1"
            >
              <span>Changer de Forfait</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="airbnb-card p-6 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-[#222222]">
                Raccourcis Rapides
              </h3>
            </div>

            <div className="space-y-2">
              <Link
                href="/dashboard/forms"
                className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 hover:bg-rose-50 hover:text-[#ff385c] border border-gray-100 text-xs font-bold text-gray-700 transition-all"
              >
                <span>Créer Formulaire Linux / Banque</span>
                <Plus className="w-4 h-4" />
              </Link>

              <Link
                href="/dashboard/categories"
                className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 hover:bg-rose-50 hover:text-[#ff385c] border border-gray-100 text-xs font-bold text-gray-700 transition-all"
              >
                <span>Ajouter une Catégorie</span>
                <Plus className="w-4 h-4" />
              </Link>

              <Link
                href="/dashboard/history"
                className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 hover:bg-rose-50 hover:text-[#ff385c] border border-gray-100 text-xs font-bold text-gray-700 transition-all"
              >
                <span>Voir le Journal de Sécurité</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
