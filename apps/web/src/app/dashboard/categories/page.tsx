'use client';

import React, { useState, useMemo } from 'react';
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
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

type SortField = 'name' | 'description' | 'forms' | 'subcategories';
type SortOrder = 'asc' | 'desc';

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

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

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedAndFilteredCategories = useMemo(() => {
    const filtered = categories.filter((c: any) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
    );

    return [...filtered].sort((a: any, b: any) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '', 'fr', { sensitivity: 'base' });
          break;
        case 'description':
          comparison = (a.description || '').localeCompare(b.description || '', 'fr', { sensitivity: 'base' });
          break;
        case 'forms':
          comparison = (a._count?.dynamicForms || 0) - (b._count?.dynamicForms || 0);
          break;
        case 'subcategories':
          comparison = (a.children?.length || 0) - (b.children?.length || 0);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [categories, search, sortField, sortOrder]);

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

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
    );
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

      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full bg-white p-3.5 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
          <Search className="w-4 h-4 text-[#717171] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une catégorie par nom ou description..."
            className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-3xl border border-[#ebebeb] shadow-sm shrink-0 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-1.5 text-xs text-[#717171] font-bold">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#ff385c]" />
            <span>Trier par :</span>
          </div>
          <select
            value={`${sortField}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortField(field as SortField);
              setSortOrder(order as SortOrder);
            }}
            className="px-3 py-1 rounded-full border border-[#dddddd] bg-[#f7f7f7] text-[#222222] font-bold text-xs focus:outline-none focus:border-[#ff385c]"
          >
            <option value="name-asc">Catégorie (A → Z)</option>
            <option value="name-desc">Catégorie (Z → A)</option>
            <option value="description-asc">Description (A → Z)</option>
            <option value="forms-desc">Formulaires Rattachés (Plus grand)</option>
            <option value="forms-asc">Formulaires Rattachés (Moins élevé)</option>
            <option value="subcategories-desc">Sous-catégories (Nombre)</option>
          </select>
        </div>
      </div>

      {/* List View Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des catégories...
          </div>
        ) : sortedAndFilteredCategories.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucune catégorie trouvée.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('name')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Catégorie (A-Z / Z-A)"
                  >
                    <span>Catégorie</span>
                    {renderSortIcon('name')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('description')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Description"
                  >
                    <span>Description</span>
                    {renderSortIcon('description')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('forms')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par nombre de Formulaires"
                  >
                    <span>Formulaires Rattachés</span>
                    {renderSortIcon('forms')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('subcategories')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Sous-catégories"
                  >
                    <span>Sous-catégories</span>
                    {renderSortIcon('subcategories')}
                  </button>
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {sortedAndFilteredCategories.map((cat: any) => (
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
                placeholder="ex: Infrastructure & Cloud"
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Couleur</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 p-0 border border-[#dddddd] rounded-xl cursor-pointer"
                />
                <span className="text-xs font-mono text-[#717171]">{color}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ex: Serveurs, clusters Kubernetes, bases de données..."
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!name.trim() || createCategoryMutation.isPending}
                onClick={() => createCategoryMutation.mutate()}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
              >
                {createCategoryMutation.isPending ? 'Création...' : 'Créer la catégorie'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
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
              <label className="block text-xs font-bold text-[#222222] mb-1">Couleur</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  className="w-10 h-10 p-0 border border-[#dddddd] rounded-xl cursor-pointer"
                />
                <span className="text-xs font-mono text-[#717171]">{editColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Description</label>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!editName.trim() || updateCategoryMutation.isPending}
                onClick={() => updateCategoryMutation.mutate()}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
              >
                {updateCategoryMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingCategory && deleteCategoryMutation.mutate(deletingCategory.id)}
        title={`Supprimer la catégorie "${deletingCategory?.name}" ?`}
        message="Cette action est irréversible. Les formulaires rattachés perdront leur catégorie parente."
        confirmText="Supprimer définitivement"
        variant="danger"
        isLoading={deleteCategoryMutation.isPending}
      />
    </div>
  );
}
