'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { History, Shield, User, Clock, CheckCircle2, AlertTriangle, Search } from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');

  const { data: historyData, isLoading } = useQuery({
    queryKey: ['audit-logs', page, limit, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) params.append('search', search);

      const res: any = await apiClient.get(`/history?${params.toString()}`);
      return res.data || res;
    },
  });

  const logs = historyData?.logs || historyData?.data || [];
  const meta = historyData?.meta || { total: logs.length, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] text-white flex items-center justify-center shadow-md shadow-[#ff385c]/20">
          <History className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Journal de Sécurité & Traçabilité
          </h1>
          <p className="text-xs text-[#717171] font-medium">
            Historique inaltérable de chaque connexion, modification et accès aux secrets de votre entreprise.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement du journal d'audit...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun événement enregistré pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Horodatage</th>
                  <th className="px-5 py-3.5">Utilisateur</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entité</th>
                  <th className="px-5 py-3.5">Adresse IP</th>
                  <th className="px-5 py-3.5">Résultat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebebeb] font-medium">
                {logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-[#fff0f3]/40 transition-colors">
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
                    <td className="px-5 py-4 text-[#222222] font-bold">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#717171]" />
                        <span>{log.user?.name || log.user?.email || 'Système'}</span>
                      </div>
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
