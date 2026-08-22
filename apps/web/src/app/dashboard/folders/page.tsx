'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Folder, Plus, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { ViewToggle } from '@/components/ui/view-toggle';

export default function FoldersPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data: folders = [] } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const res: any = await apiClient.get('/folders');
      return res.data || res;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiClient.post('/folders', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      setIsModalOpen(false);
      setName('');
      setErrorMessage(null);
    },
    onError: (err: any) => {
      setErrorMessage(err.response?.data?.message || err.message || 'Une erreur est survenue');
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce dossier ?')) {
      try {
        await apiClient.delete(`/folders/${id}`);
        queryClient.invalidateQueries({ queryKey: ['folders'] });
      } catch (err: any) {
        alert(err.response?.data?.message || err.message || 'Erreur de suppression');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Gestion des Dossiers
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Classez vos secrets par sous-systèmes (Infrastructure, Frontend, Finance, Production).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
          <button
            onClick={() => setIsModalOpen(true)}
            className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Dossier</span>
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {folders.map((f: any) => (
            <div key={f.id} className="airbnb-card p-4 bg-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Folder className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#222222]">{f.name}</p>
                  <p className="text-[10px] text-gray-400 font-medium">
                    {f._count?.recordEntries || 0} secrets rangés
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleDelete(f.id)}
                className="text-gray-400 hover:text-red-500 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="airbnb-card bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Nom du Dossier</th>
                  <th className="px-4 py-3">Contenu</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {folders.map((f: any) => (
                  <tr key={f.id} className="hover:bg-rose-50/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                          <Folder className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-[#222222]">{f.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700">
                        {f._count?.recordEntries || 0} secrets rangés
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(f.id)}
                        className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-[#222222]">Nouveau Dossier</h3>

            {user?.role === 'SUPER_ADMIN' ? (
              <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-100 rounded-2xl text-xs text-amber-700 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Les dossiers doivent appartenir à une entreprise. Veuillez vous connecter avec un compte administrateur d'entreprise (ex: <code>alice@techcorp.com</code>) pour créer des dossiers.
                </span>
              </div>
            ) : errorMessage ? (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-xs font-semibold text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {user?.role !== 'SUPER_ADMIN' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Nom du dossier</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Infrastructure Production"
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setErrorMessage(null);
                }}
                className="airbnb-btn-secondary text-xs"
              >
                {user?.role === 'SUPER_ADMIN' ? 'Fermer' : 'Annuler'}
              </button>
              {user?.role !== 'SUPER_ADMIN' && (
                <button
                  onClick={() => createMutation.mutate()}
                  disabled={createMutation.isPending}
                  className="airbnb-btn-primary text-xs"
                >
                  {createMutation.isPending ? 'Création...' : 'Créer'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
