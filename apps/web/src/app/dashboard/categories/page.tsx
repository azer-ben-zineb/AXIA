'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { FolderTree, Plus, Trash2, Folder } from 'lucide-react';

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [description, setDescription] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res: any = await apiClient.get('/categories');
      return res.data || res;
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async () => {
      return apiClient.post('/categories', { name, color, description });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsModalOpen(false);
      setName('');
      setDescription('');
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Voulez-vous supprimer cette catégorie ?')) {
      await apiClient.delete(`/categories/${id}`);
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Catégories & Arborescence
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Organisez vos coffres-forts par domaines techniques et services.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle Catégorie</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {categories.map((cat: any) => (
          <div key={cat.id} className="airbnb-card p-5 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: cat.color || '#3b82f6' }}
                >
                  <Folder className="w-4 h-4" />
                </span>

                {cat.children && cat.children.length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600">
                    {cat.children.length} sous-catégories
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-[#222222] mb-1">{cat.name}</h3>
              <p className="text-xs text-gray-500">{cat.description || 'Aucune description'}</p>

              {cat.children && cat.children.length > 0 && (
                <div className="mt-3 space-y-1 pt-3 border-t border-gray-100">
                  {cat.children.map((sub: any) => (
                    <div key={sub.id} className="text-xs text-gray-600 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                      <span>{sub.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => handleDelete(cat.id)}
                className="text-xs font-bold text-red-500 hover:text-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-[#222222]">Nouvelle Catégorie</h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nom</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Serveurs Web"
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

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes explicatives..."
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setIsModalOpen(false)} className="airbnb-btn-secondary text-xs">
                Annuler
              </button>
              <button onClick={() => createCategoryMutation.mutate()} className="airbnb-btn-primary text-xs">
                Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
