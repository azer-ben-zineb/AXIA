'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { ShieldAlert, Building, Users, KeyRound, CheckCircle, XCircle } from 'lucide-react';

export default function SuperAdminPage() {
  const queryClient = useQueryClient();

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ['admin-companies'],
    queryFn: async () => {
      const res: any = await apiClient.get('/admin/companies');
      return res.data || res;
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus }: { id: string; newStatus: string }) => {
      return apiClient.put(`/admin/companies/${id}/status`, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-companies'] });
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Voulez-vous supprimer définitivement cette entreprise et toutes ses données tenant ?')) {
      await apiClient.delete(`/admin/companies/${id}`);
      queryClient.invalidateQueries({ queryKey: ['admin-companies'] });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center font-bold shadow-md">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Administration Super Admin (Multi-Tenant)
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Supervision globale de l'ensemble des entreprises et des abonnements de la plateforme SaaS.
          </p>
        </div>
      </div>

      <div className="airbnb-card bg-white overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-gray-400">Chargement des entreprises...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3">Entreprise Tenant</th>
                <th className="px-5 py-3">Utilisateurs</th>
                <th className="px-5 py-3">Secrets Vault</th>
                <th className="px-5 py-3">Plan Actif</th>
                <th className="px-5 py-3">Statut Tenant</th>
                <th className="px-5 py-3 text-right">Actions Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {companies.map((c: any) => {
                const activeSub = c.subscriptions?.[0];

                return (
                  <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-[#222222]">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-gray-400" />
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 font-bold">
                      {c._count?.users || 0}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 font-bold">
                      {c._count?.recordEntries || 0}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-blue-700">
                        {activeSub?.plan?.name || 'Free'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {c.status === 'ACTIVE' ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() =>
                          toggleStatusMutation.mutate({
                            id: c.id,
                            newStatus: c.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                          })
                        }
                        className="text-xs font-bold text-amber-600 hover:text-amber-800"
                      >
                        {c.status === 'ACTIVE' ? 'Suspendre' : 'Réactiver'}
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="text-xs font-bold text-red-600 hover:text-red-800"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
