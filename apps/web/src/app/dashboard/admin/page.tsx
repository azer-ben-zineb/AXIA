'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Crown,
  Building2,
  FileCheck,
  UserCheck,
  Users,
  KeyRound,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function SuperAdminOverviewPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res: any = await apiClient.get('/admin/stats');
      return res.data || res;
    },
  });

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#1e1b4b] text-amber-300 flex items-center justify-center shadow-lg shadow-indigo-950/20">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              Tableau de Bord Super Administrateur
            </h1>
            <p className="text-xs text-gray-500 font-medium">
              Gouvernance multi-tenant globale, validations des souscriptions et supervision de la plateforme.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
            <Sparkles className="w-3.5 h-3.5" />
            Super Admin Portal
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-3xl bg-white border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Entreprises Actives
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {isLoading ? '...' : `${stats?.activeCompanies || 0} / ${stats?.totalCompanies || 0}`}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-amber-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
              Demandes d'Abonnement
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {isLoading ? '...' : stats?.pendingSubscriptionRequests || 0}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-blue-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Demandes d'Employés
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {isLoading ? '...' : stats?.pendingEmployeeRequests || 0}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Utilisateurs Globaux
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {isLoading ? '...' : stats?.totalUsers || 0}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pending Subscriptions Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500 text-white shadow-sm">
                En Attente d'Examen
              </span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">
              Demandes de Souscription Entreprise
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              Vérifiez les informations des entreprises candidates, validez leur souscription et générez le lien d'activation sécurisé (1h) pour le premier Administrateur.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-amber-200/50 flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800">
              {stats?.pendingSubscriptionRequests || 0} demande(s) en attente
            </span>
            <Link
              href="/dashboard/admin/subscription-requests"
              className="px-4 py-2 rounded-full text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>Examiner les demandes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Pending Employee Requests Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border border-blue-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-600 text-white shadow-sm">
                Création d'Employés
              </span>
              <UserCheck className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">
              Demandes d'Ajout d'Utilisateurs
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              Les administrateurs d'entreprise sollicitent l'accès pour de nouveaux collaborateurs. Validez dans la limite des quotas d'abonnement.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-blue-200/50 flex items-center justify-between">
            <span className="text-xs font-bold text-blue-800">
              {stats?.pendingEmployeeRequests || 0} demande(s) en attente
            </span>
            <Link
              href="/dashboard/admin/employee-requests"
              className="px-4 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>Traiter les demandes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
