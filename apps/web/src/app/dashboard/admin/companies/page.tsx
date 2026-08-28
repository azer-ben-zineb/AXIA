'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Building2,
  Search,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Building,
  Power,
  Trash2,
  Users,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

export default function AdminCompaniesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Plan override modal state
  const [editingCompany, setEditingCompany] = useState<any>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);

  // Status toggle confirmation
  const [statusCompany, setStatusCompany] = useState<any>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  // Delete confirmation
  const [deletingCompany, setDeletingCompany] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Fetch plans for override
  const { data: plansData } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => {
      const res: any = await apiClient.get('/subscriptions/plans');
      return res.data || res;
    },
  });
  const plans = plansData || [];

  // Fetch companies
  const { data: responseData, isLoading } = useQuery({
    queryKey: ['admin-companies', page, limit, search, statusFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res: any = await apiClient.get(`/admin/companies?${params.toString()}`);
      return res;
    },
  });

  const companies = Array.isArray(responseData)
    ? responseData
    : responseData?.data || [];
  const meta = responseData?.meta || { total: companies.length, page: 1, limit: 10, totalPages: 1 };

  // Status Toggle Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiClient.put(`/admin/companies/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsStatusModalOpen(false);
      setStatusCompany(null);
    },
  });

  // Plan Override Mutation
  const updatePlanMutation = useMutation({
    mutationFn: async ({ id, planId }: { id: string; planId: string }) => {
      return apiClient.put(`/admin/companies/${id}/subscription`, { planId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsPlanModalOpen(false);
      setEditingCompany(null);
    },
  });

  // Delete Mutation
  const deleteCompanyMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/admin/companies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsDeleteModalOpen(false);
      setDeletingCompany(null);
    },
  });

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#460479] to-[#2d024e] text-white flex items-center justify-center shadow-md">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#222222] tracking-tight">
              Gestion Multi-Tenant des Entreprises
            </h1>
            <p className="text-xs text-[#717171] font-medium">
              Supervision globale, suspension de comptes et modification forcée des forfaits.
            </p>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#ebebeb]">
          {[
            { key: '', label: 'Toutes' },
            { key: 'ACTIVE', label: 'Actives' },
            { key: 'SUSPENDED', label: 'Suspendues' },
            { key: 'PENDING', label: 'En attente' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === tab.key
                  ? 'bg-[#460479] text-white shadow-sm'
                  : 'text-[#717171] hover:text-[#222222] hover:bg-[#f7f7f7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-[#717171] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Rechercher une entreprise par nom, email ou domaine..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* Companies Table (List View Only) */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des entreprises...
          </div>
        ) : companies.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucune entreprise trouvée pour ces critères.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Entreprise (A-Z)</span>
                    {sortBy === 'name' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('plan')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Forfait Actif</span>
                    {sortBy === 'plan' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('members')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Membres</span>
                    {sortBy === 'members' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('vault')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Coffre-fort</span>
                    {sortBy === 'vault' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Statut</span>
                    {sortBy === 'status' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th className="px-5 py-3.5 text-right">Actions Super Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {companies.map((c: any) => {
                const sub = c.subscriptions?.[0];
                const isSuspended = c.status === 'SUSPENDED';

                return (
                  <tr key={c.id} className="hover:bg-[#f7f7f7] transition-colors">
                    <td className="px-5 py-4 font-bold text-[#222222]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#460479] flex items-center justify-center shrink-0 border border-purple-100">
                          <Building className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-[#222222]">{c.name}</p>
                          <p className="text-[11px] text-[#717171] font-normal">{c.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 text-[#460479] border border-purple-200">
                        {sub?.plan?.name || 'Free'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#484848]">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Users className="w-3.5 h-3.5 text-[#717171]" />
                        <span>{c._count?.users ?? 0}</span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[#484848] font-semibold">
                      {c._count?.records ?? 0} fiches
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          c.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'SUSPENDED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.status === 'ACTIVE' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        {c.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingCompany(c);
                          setSelectedPlanId(sub?.planId || plans[0]?.id);
                          setIsPlanModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors inline-flex items-center gap-1 border border-[#dddddd]"
                        title="Changer de forfait"
                      >
                        <CreditCard className="w-3 h-3" />
                        <span>Forfait</span>
                      </button>

                      <button
                        onClick={() => {
                          setStatusCompany(c);
                          setIsStatusModalOpen(true);
                        }}
                        className={`p-1.5 rounded-full transition-colors inline-flex items-center ${
                          isSuspended
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-amber-600 hover:bg-amber-50'
                        }`}
                        title={isSuspended ? 'Réactiver l\'entreprise' : 'Suspendre l\'entreprise'}
                      >
                        <Power className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          setDeletingCompany(c);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-1.5 rounded-full text-red-600 hover:bg-red-50 transition-colors inline-flex items-center"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          totalPages={meta.totalPages}
          onPageChange={setPage}
          onLimitChange={setLimit}
          allowedLimits={[10, 50, 100]}
        />
      </div>

      {/* Plan Override Modal */}
      {isPlanModalOpen && editingCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ebebeb] space-y-4">
            <h3 className="text-lg font-bold text-[#222222]">
              Modifier le Forfait de "{editingCompany.name}"
            </h3>
            <p className="text-xs text-[#717171] font-medium">
              Sélectionnez le nouveau plan d'abonnement à appliquer immédiatement.
            </p>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Nouveau Forfait</label>
              <select
                value={selectedPlanId}
                onChange={(e) => setSelectedPlanId(e.target.value)}
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs font-bold text-[#222222]"
              >
                {plans.map((p: any) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.price} €/mois) — Max {p.limits?.maxUsers || '∞'} users
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-3 flex justify-end gap-2.5 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] rounded-full border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={updatePlanMutation.isPending}
                onClick={() =>
                  updatePlanMutation.mutate({
                    id: editingCompany.id,
                    planId: selectedPlanId,
                  })
                }
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#460479] hover:bg-[#310255] shadow-md transition-colors"
              >
                {updatePlanMutation.isPending ? 'Mise à jour...' : 'Appliquer le Forfait'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Status Toggle */}
      <ConfirmationModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        onConfirm={() =>
          statusCompany &&
          updateStatusMutation.mutate({
            id: statusCompany.id,
            status: statusCompany.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED',
          })
        }
        title={
          statusCompany?.status === 'SUSPENDED'
            ? `Réactiver "${statusCompany?.name}" ?`
            : `Suspendre "${statusCompany?.name}" ?`
        }
        message={
          statusCompany?.status === 'SUSPENDED'
            ? "L'ensemble des collaborateurs de cette entreprise retrouveront immédiatement l'accès à leur coffre-fort."
            : "Tous les collaborateurs de cette entreprise seront temporairement bloqués lors de la connexion."
        }
        confirmText={statusCompany?.status === 'SUSPENDED' ? 'Réactiver' : 'Suspendre'}
        variant={statusCompany?.status === 'SUSPENDED' ? 'success' : 'warning'}
        isLoading={updateStatusMutation.isPending}
      />

      {/* Confirmation Modal: Delete */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingCompany && deleteCompanyMutation.mutate(deletingCompany.id)}
        title={`Supprimer définitivement "${deletingCompany?.name}" ?`}
        message="Cette action est IRRÉVERSIBLE. Toutes les fiches chiffrées, comptes utilisateurs et catégories de cette entreprise seront définitivement effacés."
        confirmText="Supprimer l'Entreprise"
        variant="danger"
        isLoading={deleteCompanyMutation.isPending}
      />
    </div>
  );
}
