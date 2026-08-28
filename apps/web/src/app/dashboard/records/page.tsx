'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { VaultSearchBar } from '@/components/ui/vault-search-bar';
import { CategoryFilterChips } from '@/components/ui/category-filter-chips';
import { PasswordGeneratorModal } from '@/components/ui/password-generator';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';
import {
  Plus,
  X,
  Shield,
  Key,
  AlertCircle,
  Trash2,
  Edit2,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  ArrowUpDown,
} from 'lucide-react';

export default function RecordsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPasswordGenOpen, setIsPasswordGenOpen] = useState(false);
  const [activePasswordField, setActivePasswordField] = useState<string | null>(null);

  // Form creation modal state
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [recordTitle, setRecordTitle] = useState('');
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [validationError, setValidationError] = useState<string | null>(null);

  // Edit record modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [editRecordTitle, setEditRecordTitle] = useState('');
  const [editFormValues, setEditFormValues] = useState<Record<string, any>>({});
  const [editValidationError, setEditValidationError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Value copy & reveal state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [revealedRecords, setRevealedRecords] = useState<Record<string, boolean>>({});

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
    : categoriesResponse?.data || [];

  // Fetch Available Dynamic Forms
  const { data: formsResponse } = useQuery({
    queryKey: ['dynamic-forms'],
    queryFn: async () => {
      const res: any = await apiClient.get('/forms');
      return res;
    },
  });
  const forms = Array.isArray(formsResponse)
    ? formsResponse
    : formsResponse?.data || [];

  // Fetch Records with server-side pagination, sorting, search
  const { data: recordsResponse, isLoading } = useQuery({
    queryKey: ['records', page, limit, searchQuery, selectedCategoryId, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategoryId) params.append('categoryId', selectedCategoryId);

      const res: any = await apiClient.get(`/records?${params.toString()}`);
      return res;
    },
  });

  const records = Array.isArray(recordsResponse)
    ? recordsResponse
    : Array.isArray(recordsResponse?.data)
    ? recordsResponse.data
    : recordsResponse?.records || [];
  const meta = recordsResponse?.meta || { total: records.length, page: 1, limit: 10, totalPages: 1 };

  const activeForm = forms.find((f: any) => f.id === selectedFormId);

  // Create Record Mutation
  const createRecordMutation = useMutation({
    mutationFn: async (payload: any) => {
      return apiClient.post('/records', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsCreateModalOpen(false);
      setRecordTitle('');
      setFormValues({});
      setSelectedFormId('');
      setValidationError(null);
    },
    onError: (err: any) => {
      setValidationError(
        err.response?.data?.message || err.message || 'Erreur lors de la création',
      );
    },
  });

  // Edit Record Mutation
  const updateRecordMutation = useMutation({
    mutationFn: async (payload: any) => {
      return apiClient.put(`/records/${editingRecord?.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsEditModalOpen(false);
      setEditingRecord(null);
      setEditRecordTitle('');
      setEditFormValues({});
      setEditValidationError(null);
    },
    onError: (err: any) => {
      setEditValidationError(
        err.response?.data?.message || err.message || 'Erreur lors de la modification',
      );
    },
  });

  // Delete Mutation
  const deleteRecordMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/records/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsDeleteModalOpen(false);
      setDeletingRecordId(null);
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!selectedFormId) {
      setValidationError('Veuillez sélectionner un formulaire');
      return;
    }
    if (!recordTitle) {
      setValidationError('Veuillez saisir un titre');
      return;
    }

    createRecordMutation.mutate({
      title: recordTitle,
      formId: selectedFormId,
      values: formValues,
    });
  };

  const handleOpenEditModal = (record: any) => {
    setEditingRecord(record);
    setEditRecordTitle(record.title || '');
    setEditFormValues(record.values || {});
    setEditValidationError(null);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEditValidationError(null);

    if (!editRecordTitle) {
      setEditValidationError('Veuillez saisir un titre');
      return;
    }

    updateRecordMutation.mutate({
      title: editRecordTitle,
      values: editFormValues,
    });
  };

  const handleCopyValue = (val: string, keyName: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Coffre-fort Numérique
          </h1>
          <p className="text-xs text-[#717171] font-medium">
            Gestion sécurisée de vos secrets, identifiants serveurs, comptes bancaires et configurations.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 flex items-center gap-2 shadow-md shadow-[#ff385c]/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Secret</span>
        </button>
      </div>

      {/* Floating Vault Search Bar */}
      <VaultSearchBar
        onSearch={(query, categoryId) => {
          setSearchQuery(query);
          if (categoryId !== undefined) setSelectedCategoryId(categoryId);
          setPage(1);
        }}
        categories={categories}
        initialQuery={searchQuery}
        initialCategory={selectedCategoryId}
      />

      {/* Category Filter Chips */}
      <CategoryFilterChips
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={(id) => {
          setSelectedCategoryId(id);
          setPage(1);
        }}
      />

      {/* Vault Records List View Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des secrets du coffre-fort...
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center">
              <Shield className="w-6 h-6 stroke-none fill-current" />
            </div>
            <h3 className="text-base font-bold text-[#222222]">
              Aucun secret trouvé
            </h3>
            <p className="text-xs text-[#717171] max-w-sm">
              Modifiez votre recherche ou ajoutez un nouveau secret dans votre coffre-fort d'entreprise.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 shadow-sm"
            >
              Ajouter un secret
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
                <tr>
                  <th
                    onClick={() => toggleSort('title')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222]"
                  >
                    <div className="flex items-center gap-1">
                      <span>Titre & Modèle</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-5 py-3.5">Catégorie</th>
                  <th className="px-5 py-3.5">Aperçu des Valeurs Chiffrées</th>
                  <th
                    onClick={() => toggleSort('updatedAt')}
                    className="px-5 py-3.5 cursor-pointer hover:text-[#222222]"
                  >
                    <div className="flex items-center gap-1">
                      <span>Dernière Modification</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebebeb] font-medium">
                {records.map((r: any) => {
                  const valuesObj = r.values || {};
                  const valueEntries = Object.entries(valuesObj).slice(0, 3);
                  const isRevealed = revealedRecords[r.id];

                  return (
                    <tr key={r.id} className="hover:bg-[#fff0f3]/40 transition-colors">
                      <td className="px-5 py-4 font-bold text-[#222222]">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: r.form?.category?.color || '#ff385c' }}
                          />
                          <div>
                            <p className="font-bold text-[#222222]">{r.title}</p>
                            <p className="text-[11px] text-[#717171] font-normal">
                              {r.form?.name || 'Formulaire'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#f7f7f7] text-[#484848] border border-[#ebebeb]">
                          {r.form?.category?.name || 'Général'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-[#484848]">
                        <div className="flex flex-wrap items-center gap-2 max-w-md">
                          {valueEntries.map(([k, v]: [string, any], idx) => {
                            const valStr = String(v ?? '');
                            const isSensitive =
                              k.toLowerCase().includes('password') ||
                              k.toLowerCase().includes('mot de passe') ||
                              k.toLowerCase().includes('pin') ||
                              k.toLowerCase().includes('secret');
                            const displayVal = isSensitive && !isRevealed ? '••••••••' : valStr;

                            return (
                              <div
                                key={idx}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#f7f7f7] border border-[#dddddd] rounded-lg text-[11px]"
                              >
                                <span className="text-[#717171] font-semibold">{k}:</span>
                                <span className="font-mono font-medium truncate max-w-[120px] text-[#222222]">
                                  {displayVal}
                                </span>
                                <button
                                  onClick={() => handleCopyValue(valStr, `${r.id}-${k}`)}
                                  className="text-[#717171] hover:text-[#222222] ml-0.5"
                                  title="Copier la valeur"
                                >
                                  {copiedKey === `${r.id}-${k}` ? (
                                    <Check className="w-3 h-3 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            );
                          })}

                          <button
                            onClick={() =>
                              setRevealedRecords((prev) => ({
                                ...prev,
                                [r.id]: !prev[r.id],
                              }))
                            }
                            className="p-1 text-[#717171] hover:text-[#222222]"
                            title={isRevealed ? 'Masquer' : 'Révéler les secrets'}
                          >
                            {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[#717171] text-[11px]">
                        {new Date(r.updatedAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      <td className="px-5 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(r)}
                          className="px-3 py-1.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors inline-flex items-center gap-1 border border-[#dddddd]"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Modifier</span>
                        </button>
                        <button
                          onClick={() => {
                            setDeletingRecordId(r.id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.5 rounded-full text-red-600 hover:bg-red-50 transition-colors inline-flex items-center"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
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

      {/* Dynamic Create Record Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#ebebeb] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center font-bold">
                  <Key className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[#222222]">
                  Nouveau Secret Coffre-fort
                </h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-full text-[#717171] hover:bg-[#f7f7f7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {validationError && (
              <div className="mb-4 p-3 rounded-xl bg-[#fff0f3] border border-[#ffd1da] text-xs text-[#c13515] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#c13515] shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {forms.length === 0 ? (
                <div className="p-4 bg-[#fff0f3] border border-[#ffd1da] rounded-2xl text-xs text-[#222222] space-y-2">
                  <p className="font-bold text-[#c13515]">Aucun modèle de formulaire disponible</p>
                  <p className="text-[#484848] text-[11px] leading-relaxed">
                    Pour créer un secret dans le coffre-fort, vous devez d'abord définir au moins un modèle de formulaire dynamique (ex: Serveur Linux, Compte Bancaire, Clé API...).
                  </p>
                  <Link
                    href="/dashboard/forms"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-[#ff385c] hover:bg-[#e00b41] transition-colors"
                  >
                    <span>Créer un Modèle de Formulaire</span>
                  </Link>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Modèle de Formulaire *
                  </label>
                  <select
                    value={selectedFormId}
                    onChange={(e) => {
                      setSelectedFormId(e.target.value);
                      setFormValues({});
                    }}
                    className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] font-semibold focus:outline-none focus:border-[#ff385c]"
                    required
                  >
                    <option value="">Sélectionnez un modèle (Serveur, Banque, SMTP...)</option>
                    {forms.map((f: any) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.category?.name || 'Général'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#222222] mb-1">
                  Titre du Secret *
                </label>
                <input
                  type="text"
                  required
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  placeholder="ex: srv-prod-01 — Serveur Web Principal"
                  className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>

              {activeForm && activeForm.fields && activeForm.fields.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-[#ebebeb]">
                  <p className="text-xs font-bold text-[#717171] uppercase tracking-wider">
                    Champs ({activeForm.name})
                  </p>

                  {activeForm.fields.map((field: any) => {
                    const isPasswordField =
                      field.type === 'PASSWORD' ||
                      field.label.toLowerCase().includes('password') ||
                      field.label.toLowerCase().includes('mot de passe');

                    return (
                      <div key={field.id}>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-semibold text-[#222222]">
                            {field.label} {field.required && <span className="text-[#ff385c]">*</span>}
                          </label>

                          {isPasswordField && (
                            <button
                              type="button"
                              onClick={() => {
                                setActivePasswordField(field.label);
                                setIsPasswordGenOpen(true);
                              }}
                              className="text-[10px] font-bold text-[#ff385c] hover:underline flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Générateur</span>
                            </button>
                          )}
                        </div>

                        {field.type === 'SELECT' ? (
                          <select
                            value={formValues[field.label] || ''}
                            onChange={(e) =>
                              setFormValues((prev) => ({
                                ...prev,
                                [field.label]: e.target.value,
                              }))
                            }
                            className="w-full p-2 border border-[#dddddd] rounded-xl text-xs text-[#222222]"
                            required={field.required}
                          >
                            <option value="">Choisir une option...</option>
                            {field.options?.map((opt: any) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'TEXTAREA' || field.type === 'MARKDOWN' ? (
                          <textarea
                            rows={3}
                            value={formValues[field.label] || ''}
                            onChange={(e) =>
                              setFormValues((prev) => ({
                                ...prev,
                                [field.label]: e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className="w-full p-2 border border-[#dddddd] rounded-xl text-xs text-[#222222]"
                            required={field.required}
                          />
                        ) : (
                          <input
                            type={
                              field.type === 'PASSWORD'
                                ? 'text'
                                : field.type === 'NUMBER'
                                ? 'number'
                                : field.type === 'EMAIL'
                                ? 'email'
                                : 'text'
                            }
                            value={formValues[field.label] ?? ''}
                            onChange={(e) =>
                              setFormValues((prev) => ({
                                ...prev,
                                [field.label]:
                                  field.type === 'NUMBER'
                                    ? Number(e.target.value)
                                    : e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className={`w-full p-2 border border-[#dddddd] rounded-xl text-xs text-[#222222] ${
                              field.type === 'PASSWORD' ? 'font-mono bg-[#f7f7f7]' : ''
                            }`}
                            required={field.required}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#ebebeb]">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={createRecordMutation.isPending}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
                >
                  {createRecordMutation.isPending ? 'Enregistrement...' : 'Enregistrer le secret'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Edit Record Modal */}
      {isEditModalOpen && editingRecord && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#ebebeb] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center font-bold">
                  <Key className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[#222222]">
                  Modifier le Secret
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingRecord(null);
                }}
                className="p-1.5 rounded-full text-[#717171] hover:bg-[#f7f7f7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editValidationError && (
              <div className="mb-4 p-3 rounded-xl bg-[#fff0f3] border border-[#ffd1da] text-xs text-[#c13515] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#c13515] shrink-0" />
                <span>{editValidationError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#222222] mb-1">
                  Titre du Secret *
                </label>
                <input
                  type="text"
                  required
                  value={editRecordTitle}
                  onChange={(e) => setEditRecordTitle(e.target.value)}
                  className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>

              {editingRecord.form?.fields && editingRecord.form.fields.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-[#ebebeb]">
                  <p className="text-xs font-bold text-[#717171] uppercase tracking-wider">
                    Champs ({editingRecord.form.name})
                  </p>

                  {editingRecord.form.fields.map((field: any) => {
                    const isPasswordField =
                      field.type === 'PASSWORD' ||
                      field.label.toLowerCase().includes('password') ||
                      field.label.toLowerCase().includes('mot de passe');

                    return (
                      <div key={field.id}>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-semibold text-[#222222]">
                            {field.label} {field.required && <span className="text-[#ff385c]">*</span>}
                          </label>

                          {isPasswordField && (
                            <button
                              type="button"
                              onClick={() => {
                                setActivePasswordField(field.label);
                                setIsPasswordGenOpen(true);
                              }}
                              className="text-[10px] font-bold text-[#ff385c] hover:underline flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Générateur</span>
                            </button>
                          )}
                        </div>

                        {field.type === 'SELECT' ? (
                          <select
                            value={editFormValues[field.label] || ''}
                            onChange={(e) =>
                              setEditFormValues((prev) => ({
                                ...prev,
                                [field.label]: e.target.value,
                              }))
                            }
                            className="w-full p-2 border border-[#dddddd] rounded-xl text-xs text-[#222222]"
                            required={field.required}
                          >
                            <option value="">Choisir une option...</option>
                            {field.options?.map((opt: any) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'TEXTAREA' || field.type === 'MARKDOWN' ? (
                          <textarea
                            rows={3}
                            value={editFormValues[field.label] || ''}
                            onChange={(e) =>
                              setEditFormValues((prev) => ({
                                ...prev,
                                [field.label]: e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className="w-full p-2 border border-[#dddddd] rounded-xl text-xs text-[#222222]"
                            required={field.required}
                          />
                        ) : (
                          <input
                            type={
                              field.type === 'PASSWORD'
                                ? 'text'
                                : field.type === 'NUMBER'
                                ? 'number'
                                : field.type === 'EMAIL'
                                ? 'email'
                                : 'text'
                            }
                            value={editFormValues[field.label] ?? ''}
                            onChange={(e) =>
                              setEditFormValues((prev) => ({
                                ...prev,
                                [field.label]:
                                  field.type === 'NUMBER'
                                    ? Number(e.target.value)
                                    : e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className={`w-full p-2 border border-[#dddddd] rounded-xl text-xs text-[#222222] ${
                              field.type === 'PASSWORD' ? 'font-mono bg-[#f7f7f7]' : ''
                            }`}
                            required={field.required}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#ebebeb]">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingRecord(null);
                  }}
                  className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={updateRecordMutation.isPending}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
                >
                  {updateRecordMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Generator Modal */}
      <PasswordGeneratorModal
        isOpen={isPasswordGenOpen}
        onClose={() => setIsPasswordGenOpen(false)}
        onApply={(pwd) => {
          if (activePasswordField) {
            if (editingRecord) {
              setEditFormValues((prev) => ({ ...prev, [activePasswordField]: pwd }));
            } else {
              setFormValues((prev) => ({ ...prev, [activePasswordField]: pwd }));
            }
          }
        }}
      />

      {/* Confirmation Modal: Delete Record */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingRecordId && deleteRecordMutation.mutate(deletingRecordId)}
        title="Supprimer ce secret du coffre-fort ?"
        message="Cette action est irréversible. Les identifiants et valeurs chiffrées associées à cette fiche seront définitivement supprimés."
        confirmText="Supprimer"
        variant="danger"
        isLoading={deleteRecordMutation.isPending}
      />
    </div>
  );
}
