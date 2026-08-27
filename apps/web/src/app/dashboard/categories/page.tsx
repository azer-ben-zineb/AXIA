'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  FolderTree,
  Plus,
  Trash2,
  Edit2,
  Folder,
  AlertCircle,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  // Create modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#ff385c');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('#ff385c');
  const [editDescription, setEditDescription] = useState('');
  const [editErrorMessage, setEditErrorMessage] = useState<string | null>(null);

  // Delete confirmation modal state
  const [deletingCategory, setDeletingCategory] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res: any = await apiClient.get('/categories');
      return res.data || res;
    },
  });

  const filteredCategories = categories.filter((c: any) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
  );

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
      setErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Une erreur est survenue lors de la création'
      );
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async () => {
      return apiClient.put(`/categories/${editingCategory.id}`, {
        name: editName,
        color: editColor,
        description: editDescription,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsEditModalOpen(false);
      setEditingCategory(null);
      setEditErrorMessage(null);
    },
    onError: (err: any) => {
      setEditErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Une erreur est survenue lors de la modification'
      );
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsDeleteModalOpen(false);
      setDeletingCategory(null);
    },
  });

  const handleOpenEdit = (cat: any) => {
    setEditingCategory(cat);
    setEditName(cat.name || '');
    setEditColor(cat.color || '#ff385c');
    setEditDescription(cat.description || '');
    setEditErrorMessage(null);
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Catégories & Arborescence
          </h1>
          <p className="text-xs text-[#717171] font-medium">
            Organisez vos coffres-forts et formulaires par domaines techniques et services.
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMessage(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 flex items-center gap-2 shadow-md shadow-[#ff385c]/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle Catégorie</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-[#717171] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une catégorie..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* List View Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des catégories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucune catégorie trouvée.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Catégorie</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Formulaires Rattachés</th>
                <th className="px-5 py-3.5">Sous-catégories</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {filteredCategories.map((cat: any) => (
                <tr key={cat.id} className="hover:bg-[#fff0f3]/40 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#222222]">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: cat.color || '#ff385c' }}
                      />
                      <span>{cat.name}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-[#717171] max-w-xs truncate">
                    {cat.description || '—'}
                  </td>

                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#fff0f3] text-[#ff385c] border border-[#ffd1da]">
                      {cat._count?.dynamicForms || 0} formulaires
                    </span>
                  </td>

                  <td className="px-5 py-4 text-[#717171]">
                    {cat.children && cat.children.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {cat.children.map((sub: any) => (
                          <span
                            key={sub.id}
                            className="px-2 py-0.5 rounded-md bg-[#f7f7f7] text-[#484848] text-[10px] border border-[#ebebeb]"
                          >
                            {sub.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td className="px-5 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(cat)}
                      className="px-3 py-1.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors inline-flex items-center gap-1 border border-[#dddddd]"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Modifier</span>
                    </button>
                    <button
                      onClick={() => {
                        setDeletingCategory(cat);
                        setIsDeleteModalOpen(true);
                      }}
                      className="p-1.5 rounded-full text-red-600 hover:bg-red-50 transition-colors inline-flex items-center"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fadeIn border border-[#ebebeb]">
            <h3 className="text-base font-bold text-[#222222]">Nouvelle Catégorie</h3>

            {errorMessage && (
              <div className="flex items-center gap-2 p-3 bg-[#fff0f3] border border-[#ffd1da] rounded-xl text-xs font-semibold text-[#c13515]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Nom *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Serveurs Web & Bases de Données"
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Couleur d'accentuation</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 p-1 border border-[#dddddd] rounded-xl cursor-pointer"
                />
                <span className="text-xs font-mono text-[#717171]">{color}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes explicatives..."
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] rounded-full border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => createCategoryMutation.mutate()}
                disabled={!name.trim() || createCategoryMutation.isPending}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 transition-colors shadow-md shadow-[#ff385c]/25"
              >
                {createCategoryMutation.isPending ? 'Création...' : 'Créer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fadeIn border border-[#ebebeb]">
            <h3 className="text-base font-bold text-[#222222]">Modifier la Catégorie</h3>

            {editErrorMessage && (
              <div className="flex items-center gap-2 p-3 bg-[#fff0f3] border border-[#ffd1da] rounded-xl text-xs font-semibold text-[#c13515]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editErrorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Nom *</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Couleur d'accentuation</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  className="w-10 h-10 p-1 border border-[#dddddd] rounded-xl cursor-pointer"
                />
                <span className="text-xs font-mono text-[#717171]">{editColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Description</label>
              <textarea
                rows={2}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] rounded-full border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => updateCategoryMutation.mutate()}
                disabled={!editName.trim() || updateCategoryMutation.isPending}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 transition-colors shadow-md shadow-[#ff385c]/25"
              >
                {updateCategoryMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete Category */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingCategory && deleteCategoryMutation.mutate(deletingCategory.id)}
        title={`Supprimer la catégorie "${deletingCategory?.name}" ?`}
        message="Cette action supprimera cette catégorie. Les formulaires rattachés ne seront pas supprimés mais n'auront plus de catégorie assignée."
        confirmText="Supprimer la Catégorie"
        variant="danger"
        isLoading={deleteCategoryMutation.isPending}
      />
    </div>
  );
}
