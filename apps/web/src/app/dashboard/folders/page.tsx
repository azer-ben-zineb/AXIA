'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Folder, Plus, Trash2 } from 'lucide-react';

export default function FoldersPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');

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
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce dossier ?')) {
      await apiClient.delete(`/folders/${id}`);
      queryClient.invalidateQueries({ queryKey: ['folders'] });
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

        <button
          onClick={() => setIsModalOpen(true)}
          className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Dossier</span>
        </button>
      </div>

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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-[#222222]">Nouveau Dossier</h3>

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

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setIsModalOpen(false)} className="airbnb-btn-secondary text-xs">
                Annuler
              </button>
              <button onClick={() => createMutation.mutate()} className="airbnb-btn-primary text-xs">
                Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
