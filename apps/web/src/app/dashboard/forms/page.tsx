'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Edit2,
  Search,
  AlertCircle,
  Layers,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

type SortField = 'name' | 'category' | 'version' | 'fields';
type SortOrder = 'asc' | 'desc';

export default function FormsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Builder State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [fields, setFields] = useState<Array<{ label: string; type: string; required: boolean }>>([
    { label: 'Nom du serveur / service', type: 'TEXT', required: true },
    { label: 'Adresse IP / URL', type: 'TEXT', required: true },
    { label: 'Identifiant / Utilisateur', type: 'TEXT', required: true },
    { label: 'Mot de passe', type: 'PASSWORD', required: true },
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete modal state
  const [deletingForm, setDeletingForm] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Fetch Forms
  const { data: formsResponse, isLoading } = useQuery({
    queryKey: ['dynamic-forms'],
    queryFn: async () => {
      const res: any = await apiClient.get('/forms');
      return res;
    },
  });
  const forms = Array.isArray(formsResponse)
    ? formsResponse
    : Array.isArray(formsResponse?.data)
    ? formsResponse.data
    : formsResponse?.forms || [];

  // Fetch Categories
  const { data: categoriesResponse } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res: any = await apiClient.get('/categories');
      return res;
    },
  });
  const categories = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : Array.isArray(categoriesResponse?.data)
    ? categoriesResponse.data
    : categoriesResponse?.categories || [];

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedAndFilteredForms = useMemo(() => {
    const filtered = forms.filter((f: any) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      (f.description && f.description.toLowerCase().includes(search.toLowerCase())) ||
      (f.category?.name && f.category.name.toLowerCase().includes(search.toLowerCase()))
    );

    return [...filtered].sort((a: any, b: any) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '', 'fr', { sensitivity: 'base' });
          break;
        case 'category':
          comparison = (a.category?.name || '').localeCompare(b.category?.name || '', 'fr', { sensitivity: 'base' });
          break;
        case 'version':
          comparison = (a.version || 0) - (b.version || 0);
          break;
        case 'fields':
          comparison = (a.fields?.length || 0) - (b.fields?.length || 0);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [forms, search, sortField, sortOrder]);

  const addField = () => {
    setFields((prev) => [...prev, { label: '', type: 'TEXT', required: false }]);
  };

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const updateField = (index: number, key: string, value: any) => {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, [key]: value } : f)),
    );
  };

  const createFormMutation = useMutation({
    mutationFn: async () => {
      const selectedCategory = categoryId || categories[0]?.id;
      if (!selectedCategory) {
        throw new Error('Veuillez sélectionner ou créer une catégorie d\'abord.');
      }
      return apiClient.post('/forms', {
        name,
        description,
        categoryId: selectedCategory,
        fields: fields.map((f, idx) => ({ ...f, order: idx })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dynamic-forms'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsModalOpen(false);
      setName('');
      setDescription('');
      setCategoryId('');
      setFormError(null);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message;
      setFormError(
        Array.isArray(msg)
          ? msg.join(', ')
          : msg || err.message || 'Erreur lors de la création du modèle de formulaire'
      );
    },
  });

  const deleteFormMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/forms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dynamic-forms'] });
      setIsDeleteModalOpen(false);
      setDeletingForm(null);
    },
  });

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
            Modèles de Formulaires Dynamiques
          </h1>
          <p className="text-xs text-[#717171] font-medium">
            Concevez vos gabarits de fiches de coffre-fort avec typage de données et champs requis.
          </p>
        </div>

        <button
          onClick={() => {
            setFormError(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 flex items-center gap-2 shadow-md shadow-[#ff385c]/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Modèle</span>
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
            placeholder="Rechercher un formulaire ou une catégorie..."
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
            <option value="name-asc">Nom (A → Z)</option>
            <option value="name-desc">Nom (Z → A)</option>
            <option value="category-asc">Catégorie (A → Z)</option>
            <option value="version-desc">Version (Plus récente)</option>
            <option value="fields-desc">Nombre de champs (Plus grand)</option>
            <option value="fields-asc">Nombre de champs (Plus petit)</option>
          </select>
        </div>
      </div>

      {/* Forms List View Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des formulaires...
          </div>
        ) : sortedAndFilteredForms.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun formulaire trouvé.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('name')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Nom (A-Z / Z-A)"
                  >
                    <span>Modèle de Formulaire</span>
                    {renderSortIcon('name')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('category')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Catégorie"
                  >
                    <span>Catégorie</span>
                    {renderSortIcon('category')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('version')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Version"
                  >
                    <span>Version</span>
                    {renderSortIcon('version')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('fields')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par nombre de Champs"
                  >
                    <span>Champs Définis</span>
                    {renderSortIcon('fields')}
                  </button>
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {sortedAndFilteredForms.map((f: any) => (
                <tr key={f.id} className="hover:bg-[#fff0f3]/40 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#222222]">
                    <div>
                      <p className="font-bold text-[#222222]">{f.name}</p>
                      <p className="text-[11px] text-[#717171] font-normal">{f.description || '—'}</p>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#fff0f3] text-[#ff385c] border border-[#ffd1da]">
                      {f.category?.name || 'Général'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-[#717171] font-mono text-[11px]">
                    v{f.version}
                  </td>

                  <td className="px-5 py-4 text-[#484848]">
                    <div className="flex flex-wrap gap-1 max-w-md">
                      {f.fields?.map((field: any) => (
                        <span
                          key={field.id}
                          className="px-2 py-0.5 rounded-md bg-[#f7f7f7] text-[#484848] text-[10px] border border-[#ebebeb]"
                        >
                          {field.label} ({field.type})
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right space-x-2">
                    <button
                      onClick={() => {
                        setDeletingForm(f);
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

      {/* Form Builder Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4 animate-fadeIn border border-[#ebebeb]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center font-bold">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#222222]">Nouveau Modèle de Formulaire</h3>
            </div>

            {formError && (
              <div className="flex items-center gap-2 p-3 bg-[#fff0f3] border border-[#ffd1da] rounded-xl text-xs font-semibold text-[#c13515]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Nom du formulaire *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Serveur Linux Dédié, Compte Bancaire, Clé API..."
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ex: Identifiants root, clés SSH, ports et configurations"
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">Catégorie associée *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] font-semibold focus:outline-none focus:border-[#ff385c]"
                required
              >
                <option value="">Sélectionnez une catégorie (Infrastructure, Finances...)</option>
                {categories.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Fields Builder */}
            <div className="space-y-3 pt-3 border-t border-[#ebebeb]">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-[#222222]">Champs du Formulaire</label>
                <button
                  type="button"
                  onClick={addField}
                  className="px-3 py-1 bg-[#fff0f3] text-[#ff385c] rounded-full text-xs font-bold hover:bg-[#ffe5ea] transition-colors inline-flex items-center gap-1 border border-[#ffd1da]"
                >
                  <Plus className="w-3 h-3" />
                  <span>Ajouter un champ</span>
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {fields.map((field, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2.5 bg-[#f7f7f7] rounded-2xl border border-[#ebebeb]"
                  >
                    <input
                      type="text"
                      placeholder="Libellé du champ (ex: Mot de passe)"
                      value={field.label}
                      onChange={(e) => updateField(idx, 'label', e.target.value)}
                      className="flex-1 p-1.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] bg-white focus:outline-none focus:border-[#ff385c]"
                      required
                    />

                    <select
                      value={field.type}
                      onChange={(e) => updateField(idx, 'type', e.target.value)}
                      className="p-1.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] bg-white focus:outline-none focus:border-[#ff385c]"
                    >
                      <option value="TEXT">Texte simple</option>
                      <option value="PASSWORD">Mot de passe / Secret</option>
                      <option value="NUMBER">Nombre</option>
                      <option value="EMAIL">Email</option>
                      <option value="URL">URL / Lien</option>
                      <option value="TEXTAREA">Zone de texte (Multi-lignes)</option>
                    </select>

                    <label className="flex items-center gap-1 text-xs text-[#484848] font-bold cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(idx, 'required', e.target.checked)}
                        className="rounded text-[#ff385c] focus:ring-[#ff385c]"
                      />
                      <span>Requis</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => removeField(idx)}
                      disabled={fields.length <= 1}
                      className="p-1 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!name.trim() || createFormMutation.isPending}
                onClick={() => createFormMutation.mutate()}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
              >
                {createFormMutation.isPending ? 'Enregistrement...' : 'Créer le modèle'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingForm && deleteFormMutation.mutate(deletingForm.id)}
        title={`Supprimer le modèle "${deletingForm?.name}" ?`}
        message="Cette action supprimera le gabarit. Les données des coffres-forts existants restent conservées."
        confirmText="Supprimer définitivement"
        variant="danger"
        isLoading={deleteFormMutation.isPending}
      />
    </div>
  );
}
