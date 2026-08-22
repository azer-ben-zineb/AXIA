'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { FolderTree, Plus, Trash2, Folder, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { ViewToggle } from '@/components/ui/view-toggle';

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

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
      setErrorMessage(null);
    },
    onError: (err: any) => {
      setErrorMessage(err.response?.data?.message || err.message || 'Une erreur est survenue lors de la création');
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Voulez-vous supprimer cette catégorie ?')) {
      try {
        await apiClient.delete(`/categories/${id}`);
        queryClient.invalidateQueries({ queryKey: ['categories'] });
      } catch (err: any) {
        alert(err.response?.data?.message || err.message || 'Erreur lors de la suppression');
      }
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

        <div className="flex items-center gap-3">
          <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
          <button
            onClick={() => setIsModalOpen(true)}
            className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle Catégorie</span>
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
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
      ) : (
        /* List View */
        <div className="airbnb-card bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Catégorie</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Formulaires associés</th>
                  <th className="px-4 py-3">Sous-catégories</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {categories.map((cat: any) => (
                  <tr key={cat.id} className="hover:bg-rose-50/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color || '#3b82f6' }}
                        />
                        <span className="font-bold text-[#222222]">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {cat.description || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-[#ff385c]">
                        {cat._count?.dynamicForms || 0} formulaires
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {cat.children && cat.children.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {cat.children.map((sub: any) => (
                            <span key={sub.id} className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[10px]">
                              {sub.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(cat.id)}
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
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-[#222222]">Nouvelle Catégorie</h3>

            {user?.role === 'SUPER_ADMIN' ? (
              <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-100 rounded-2xl text-xs text-amber-700 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  En tant que Super Administrateur, vous n'êtes pas associé à une entreprise. Les catégories doivent appartenir à un tenant (entreprise). Veuillez vous connecter avec un compte administrateur d'entreprise (ex: <code>alice@techcorp.com</code>) pour créer des catégories.
                </span>
              </div>
            ) : errorMessage ? (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-xs font-semibold text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {user?.role !== 'SUPER_ADMIN' && (
              <>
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
              </>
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
                  onClick={() => createCategoryMutation.mutate()}
                  disabled={createCategoryMutation.isPending}
                  className="airbnb-btn-primary text-xs"
                >
                  {createCategoryMutation.isPending ? 'Création...' : 'Créer'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
