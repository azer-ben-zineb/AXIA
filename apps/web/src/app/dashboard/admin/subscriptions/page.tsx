'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  CreditCard,
  Search,
  CheckCircle2,
  Building,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';

export default function AdminSubscriptionsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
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

  const { data: responseData, isLoading } = useQuery({
    queryKey: ['admin-global-subscriptions', page, limit, search, planFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search) params.append('search', search);
      if (planFilter) params.append('plan', planFilter);

      const res: any = await apiClient.get(`/admin/subscriptions?${params.toString()}`);
      return res;
    },
  });

  const subscriptions = Array.isArray(responseData)
    ? responseData
    : responseData?.data || [];
  const meta = responseData?.meta || { total: subscriptions.length, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#460479] to-[#2d024e] text-white flex items-center justify-center shadow-md">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#222222] tracking-tight">
              Abonnements & Forfaits Globaux
            </h1>
            <p className="text-xs text-[#717171] font-medium">
              Suivi consolidé de l'ensemble des contrats, renouvellements et revenus SaaS.
            </p>
          </div>
        </div>

        {/* Plan Filters */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#ebebeb]">
          {[
            { key: '', label: 'Tous' },
            { key: 'FREE', label: 'Free' },
            { key: 'PRO', label: 'Pro' },
            { key: 'BUSINESS', label: 'Business' },
            { key: 'ENTERPRISE', label: 'Enterprise' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setPlanFilter(tab.key);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                planFilter === tab.key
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
          placeholder="Rechercher par entreprise..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des abonnements...
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun abonnement trouvé.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th
                  onClick={() => handleSort('company')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Entreprise (A-Z)</span>
                    {sortBy === 'company' ? (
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
                    <span>Forfait & Tarif</span>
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
                <th className="px-5 py-3.5">Paiement</th>
                <th
                  onClick={() => handleSort('endDate')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Validité</span>
                    {sortBy === 'endDate' ? (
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
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {subscriptions.map((s: any) => (
                <tr key={s.id} className="hover:bg-[#f7f7f7] transition-colors">
                  <td className="px-5 py-4 font-bold text-[#222222]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#460479] flex items-center justify-center shrink-0 border border-purple-100">
                        <Building className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-[#222222]">{s.company?.name || 'Entreprise'}</p>
                        <p className="text-[11px] text-[#717171] font-normal">{s.company?.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 text-[#460479] border border-purple-200">
                        {s.plan?.name || 'Forfait'}
                      </span>
                      <span className="font-bold text-[#222222]">
                        {s.plan?.price ?? 0} €/mois
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-[#484848]">
                    <span className="px-2.5 py-1 rounded-lg bg-[#f7f7f7] border border-[#ebebeb] text-[11px] font-mono">
                      {s.paymentMethod || 'Carte Bancaire'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-[#717171]">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-[#717171]" />
                      <span>
                        Jusqu'au {new Date(s.endDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3 h-3" />
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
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
    </div>
  );
}
