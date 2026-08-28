'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  History,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building,
  User,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';

export default function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [sortBy, setSortBy] = useState<string>('timestamp');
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
    queryKey: ['admin-global-audit', page, limit, search, actionFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search) params.append('search', search);
      if (actionFilter) params.append('action', actionFilter);

      const res: any = await apiClient.get(`/admin/audit?${params.toString()}`);
      return res;
    },
  });

  const logs = Array.isArray(responseData)
    ? responseData
    : responseData?.data || [];
  const meta = responseData?.meta || { total: logs.length, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#460479] to-[#2d024e] text-white flex items-center justify-center shadow-md">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#222222] tracking-tight">
              Journal d'Audit & Sécurité Global
            </h1>
            <p className="text-xs text-[#717171] font-medium">
              Traçabilité inaltérable de chaque événement et tentative d'accès à l'échelle de la plateforme.
            </p>
          </div>
        </div>

        {/* Action Filters */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#ebebeb]">
          {[
            { key: '', label: 'Tous' },
            { key: 'LOGIN', label: 'Connexions' },
            { key: 'CREATE', label: 'Créations' },
            { key: 'UPDATE', label: 'Modifications' },
            { key: 'DELETE', label: 'Suppressions' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActionFilter(tab.key);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                actionFilter === tab.key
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
          placeholder="Rechercher par utilisateur, entité ou adresse IP..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement du journal d'audit global...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun événement d'audit trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
                <tr>
                  <th
                    onClick={() => handleSort('timestamp')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Horodatage</span>
                      {sortBy === 'timestamp' ? (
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
                    onClick={() => handleSort('user')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Auteur (A-Z)</span>
                      {sortBy === 'user' ? (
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
                    onClick={() => handleSort('action')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Action</span>
                      {sortBy === 'action' ? (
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
                    onClick={() => handleSort('entity')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Entité</span>
                      {sortBy === 'entity' ? (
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
                  <th className="px-5 py-3.5">Adresse IP</th>
                  <th
                    onClick={() => handleSort('result')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Résultat</span>
                      {sortBy === 'result' ? (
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
                {logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-[#f7f7f7] transition-colors">
                    <td className="px-5 py-4 text-[#717171] font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>

                    <td className="px-5 py-4 font-bold text-[#222222]">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#717171]" />
                        <span>{log.user?.name || log.user?.email || 'Système'}</span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[#484848]">
                      {log.company?.name || '—'}
                    </td>

                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#f7f7f7] text-[#222222] border border-[#ebebeb] font-mono">
                        {log.action}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#484848] font-medium">
                      {log.entity}
                    </td>

                    <td className="px-5 py-4 font-mono text-[#717171] text-[11px]">
                      {log.ip || '127.0.0.1'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          log.result === 'SUCCESS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {log.result === 'SUCCESS' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        {log.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
