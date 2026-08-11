'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { History, Shield, User, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

export default function HistoryPage() {
  const [page, setPage] = useState(1);

  const { data: historyData, isLoading } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn: async () => {
      const res: any = await apiClient.get(`/history?page=${page}&limit=20`);
      return res.data || res;
    },
  });

  const logs = historyData?.logs || [];
  const meta = historyData?.meta || {};

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-black text-[#222222] tracking-tight flex items-center gap-2.5">
          <History className="w-6 h-6 text-[#ff385c]" />
          <span>Journal de Sécurité & Traçabilité</span>
        </h1>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Historique inaltérable de chaque connexion, modification et accès aux secrets.
        </p>
      </div>

      <div className="airbnb-card bg-white overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-gray-400">Chargement du journal...</div>
        ) : logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[10px]">
                <tr>
                  <th className="px-5 py-3">Horodatage</th>
                  <th className="px-5 py-3">Utilisateur</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Entité</th>
                  <th className="px-5 py-3">Adresse IP</th>
                  <th className="px-5 py-3">Résultat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-5 py-3.5 text-gray-500 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-5 py-3.5 text-[#222222] font-bold">
                      {log.user?.name || log.user?.email || 'Système'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-gray-100 text-gray-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 capitalize">
                      {log.entity?.toLowerCase().replace('_', ' ')}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-gray-400 text-[11px]">
                      {log.ip || '127.0.0.1'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          log.result === 'SUCCESS'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {log.result === 'SUCCESS' ? (
                          <CheckCircle className="w-3 h-3" />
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
        ) : (
          <div className="p-12 text-center text-xs text-gray-400">
            Aucun événement enregistré pour le moment.
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">
              Page {meta.page} sur {meta.totalPages} ({meta.total} événements)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="airbnb-btn-secondary text-xs py-1 px-3 disabled:opacity-40"
              >
                Précédent
              </button>
              <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="airbnb-btn-secondary text-xs py-1 px-3 disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
