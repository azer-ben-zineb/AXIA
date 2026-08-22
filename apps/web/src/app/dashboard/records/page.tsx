'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { RecordCard } from '@/components/ui/record-card';
import { VaultSearchBar } from '@/components/ui/vault-search-bar';
import { CategoryFilterChips } from '@/components/ui/category-filter-chips';
import { ViewToggle } from '@/components/ui/view-toggle';
import { PasswordGeneratorModal } from '@/components/ui/password-generator';
import { Plus, X, Shield, Key, AlertCircle, Trash2, Folder, Tag, Sparkles } from 'lucide-react';

export default function RecordsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPasswordGenOpen, setIsPasswordGenOpen] = useState(false);
  const [activePasswordField, setActivePasswordField] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Form creation modal state
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [recordTitle, setRecordTitle] = useState('');
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [validationError, setValidationError] = useState<string | null>(null);

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res: any = await apiClient.get('/categories');
      return res.data || res;
    },
  });

  // Fetch Available Dynamic Forms
  const { data: forms = [] } = useQuery({
    queryKey: ['dynamic-forms'],
    queryFn: async () => {
      const res: any = await apiClient.get('/forms');
      return res.data || res;
    },
  });

  // Fetch Records with filters
  const { data: recordsData, isLoading } = useQuery({
    queryKey: ['records', searchQuery, selectedCategoryId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (selectedCategoryId) params.append('categoryId', selectedCategoryId);

      const res: any = await apiClient.get(`/records?${params.toString()}`);
      return res.data || res;
    },
  });

  const records = recordsData?.records || [];

  // Selected form definition for dynamic field rendering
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

  const handleDeleteRecord = async (id: string) => {
    if (confirm('Voulez-vous vraiment supprimer cet enregistrement ?')) {
      await apiClient.delete(`/records/${id}`);
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Coffre-fort Numérique
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Accédez en toute sécurité à vos serveurs, clés SSH, comptes bancaires et tokens API.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Secret</span>
          </button>
        </div>
      </div>

      {/* Floating Vault Search Bar */}
      <VaultSearchBar
        onSearch={(query, categoryId) => {
          setSearchQuery(query);
          if (categoryId !== undefined) setSelectedCategoryId(categoryId);
        }}
        categories={categories}
        initialQuery={searchQuery}
        initialCategory={selectedCategoryId}
      />

      {/* Category Filter Chips */}
      <CategoryFilterChips
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={(id) => setSelectedCategoryId(id)}
      />

      {/* Vault Records Display */}
      {isLoading ? (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-3"}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="airbnb-card p-6 bg-white animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-6 bg-gray-200 rounded w-2/3" />
              <div className="h-20 bg-gray-100 rounded-xl" />
            </div>
          ))}
        </div>
      ) : records.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {records.map((r: any) => (
              <RecordCard
                key={r.id}
                id={r.id}
                title={r.title}
                categoryName={r.form?.category?.name}
                categoryColor={r.form?.category?.color}
                folderName={r.folder?.name}
                tags={r.tags?.map((t: any) => t.tag)}
                values={r.values || {}}
                updatedAt={r.updatedAt}
                onDelete={() => handleDeleteRecord(r.id)}
              />
            ))}
          </div>
        ) : (
          /* List View Table */
          <div className="airbnb-card bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Titre & Catégorie</th>
                    <th className="px-4 py-3">Dossier</th>
                    <th className="px-4 py-3">Tags</th>
                    <th className="px-4 py-3">Modifié le</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {records.map((r: any) => (
                    <tr key={r.id} className="hover:bg-rose-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: r.form?.category?.color || '#3b82f6' }}
                          />
                          <div>
                            <p className="font-bold text-[#222222]">{r.title}</p>
                            <p className="text-[10px] text-gray-400">
                              {r.form?.category?.name || 'Général'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {r.folder?.name ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-bold">
                            <Folder className="w-3 h-3" />
                            {r.folder.name}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-[10px]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {r.tags && r.tags.length > 0 ? (
                            r.tags.map((t: any) => (
                              <span
                                key={t.tag.id}
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                                style={{ backgroundColor: t.tag.color || '#ef4444' }}
                              >
                                {t.tag.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-400 text-[10px]">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-[11px]">
                        {new Date(r.updatedAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDeleteRecord(r.id)}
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
        )
      ) : (
        <div className="airbnb-card p-12 bg-white text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#ff385c] flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#222222]">
            Aucun enregistrement trouvé
          </h3>
          <p className="text-xs text-gray-400 max-w-sm">
            Essayez de modifier votre recherche ou créez un nouveau secret dans le coffre-fort.
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="airbnb-btn-primary text-xs"
          >
            Ajouter un secret
          </button>
        </div>
      )}

      {/* Dynamic Create Record Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#ff385c] flex items-center justify-center font-bold">
                  <Key className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-[#222222]">
                  Nouveau Secret Vault
                </h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {validationError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* Form Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Type de Formulaire Dynamique
                </label>
                <select
                  value={selectedFormId}
                  onChange={(e) => {
                    setSelectedFormId(e.target.value);
                    setFormValues({});
                  }}
                  className="w-full p-3 border border-gray-200 rounded-2xl text-xs text-[#222222] font-semibold focus:outline-none focus:border-[#ff385c]"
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

              {/* Record Title */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Titre du Secret
                </label>
                <input
                  type="text"
                  required
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  placeholder="ex: srv-prod-01 — Serveur Web Principal"
                  className="w-full p-3 border border-gray-200 rounded-2xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>

              {/* Dynamically Rendered Form Fields */}
              {activeForm && activeForm.fields && activeForm.fields.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Champs requis ({activeForm.name})
                  </p>

                  {activeForm.fields.map((field: any) => {
                    const isPasswordField = field.type === 'PASSWORD' || field.label.toLowerCase().includes('password') || field.label.toLowerCase().includes('mot de passe');
                    // Find an email from form values if entered (e.g. Host email, user email)
                    const contextualEmail = Object.entries(formValues).find(([k, v]) => 
                      typeof v === 'string' && v.includes('@')
                    )?.[1] as string | undefined;

                    return (
                      <div key={field.id}>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-semibold text-gray-700">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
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
                              <span>Générer ({contextualEmail ? 'depuis email' : 'sécurisé'})</span>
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
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs text-[#222222]"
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
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs text-[#222222]"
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
                            className={`w-full p-2.5 border border-gray-200 rounded-xl text-xs text-[#222222] ${
                              field.type === 'PASSWORD' ? 'font-mono bg-gray-50/50' : ''
                            }`}
                            required={field.required}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <PasswordGeneratorModal
                email={Object.entries(formValues).find(([k, v]) => typeof v === 'string' && v.includes('@'))?.[1] as string | undefined}
                isOpen={isPasswordGenOpen}
                onClose={() => setIsPasswordGenOpen(false)}
                onApply={(pwd) => {
                  if (activePasswordField) {
                    setFormValues((prev) => ({ ...prev, [activePasswordField]: pwd }));
                  }
                }}
              />

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="airbnb-btn-secondary text-xs"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={createRecordMutation.isPending}
                  className="airbnb-btn-primary text-xs"
                >
                  {createRecordMutation.isPending ? 'Enregistrement...' : 'Enregistrer le secret'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
