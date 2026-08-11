'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Tag as TagIcon, Plus, Trash2 } from 'lucide-react';

export default function TagsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#ef4444');

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const res: any = await apiClient.get('/tags');
      return res.data || res;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiClient.post('/tags', { name, color });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setIsModalOpen(false);
      setName('');
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce tag ?')) {
      await apiClient.delete(`/tags/${id}`);
      queryClient.invalidateQueries({ queryKey: ['tags'] });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Gestion des Tags
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Étiquetez vos secrets (Production, Client, Urgent, Cloud) pour un filtrage instantané.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Tag</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {tags.map((t: any) => (
          <div key={t.id} className="airbnb-card p-4 bg-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-full"
                style={{ backgroundColor: t.color || '#ef4444' }}
              />
              <span className="text-sm font-bold text-[#222222]">{t.name}</span>
            </div>

            <button
              onClick={() => handleDelete(t.id)}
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
            <h3 className="text-lg font-bold text-[#222222]">Nouveau Tag</h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nom</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Production"
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Couleur</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-10 p-1 border border-gray-200 rounded-xl cursor-pointer"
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
