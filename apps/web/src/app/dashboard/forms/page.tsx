'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

export default function FormsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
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
  const { data: forms = [], isLoading } = useQuery({
    queryKey: ['dynamic-forms'],
    queryFn: async () => {
      const res: any = await apiClient.get('/forms');
      return res.data || res;
    },
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res: any = await apiClient.get('/categories');
      return res.data || res;
    },
  });

  const filteredForms = forms.filter((f: any) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    (f.description && f.description.toLowerCase().includes(search.toLowerCase())) ||
    (f.category?.name && f.category.name.toLowerCase().includes(search.toLowerCase()))
  );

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
      return apiClient.post('/forms', {
        name,
        description,
        categoryId: categoryId || categories[0]?.id,
        fields: fields.map((f, idx) => ({ ...f, order: idx })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dynamic-forms'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsModalOpen(false);
      setName('');
      setDescription('');
      setFormError(null);
    },
    onError: (err: any) => {
      setFormError(
        err.response?.data?.message ||
          err.message ||
          'Erreur lors de la création du modèle de formulaire'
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

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-[#717171] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un formulaire ou une catégorie..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* Forms List View Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des formulaires...
          </div>
        ) : filteredForms.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun formulaire trouvé.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Modèle de Formulaire</th>
                <th className="px-5 py-3.5">Catégorie</th>
                <th className="px-5 py-3.5">Version</th>
                <th className="px-5 py-3.5">Champs Définis</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {filteredForms.map((f: any) => (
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

                  <td className="px-5 py-4 text-right">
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

      {/* Create Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-fadeIn space-y-4 border border-[#ebebeb]">
            <h3 className="text-base font-bold text-[#222222]">
              Créer un Modèle de Formulaire Dynamique
            </h3>

            {formError && (
              <div className="p-3 rounded-xl bg-[#fff0f3] border border-[#ffd1da] text-xs text-[#c13515] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#c13515] shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Nom du modèle *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Serveur Kubernetes & Cluster Prod"
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Catégorie *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] font-semibold"
              >
                <option value="">Sélectionnez une catégorie...</option>
                {categories.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes explicatives sur l'usage de ce modèle..."
                className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
              />
            </div>

            {/* Dynamic Fields Builder */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-[#222222]">
                  Champs du formulaire ({fields.length})
                </label>
                <button
                  type="button"
                  onClick={addField}
                  className="text-xs font-bold text-[#ff385c] flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter un champ</span>
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto p-1">
                {fields.map((field, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-[#f7f7f7] p-2.5 rounded-xl border border-[#ebebeb]"
                  >
                    <input
                      type="text"
                      required
                      value={field.label}
                      onChange={(e) => updateField(idx, 'label', e.target.value)}
                      placeholder="Nom du champ (ex: Port SSH)"
                      className="flex-1 p-2 bg-white border border-[#dddddd] rounded-lg text-xs text-[#222222]"
                    />
                    <select
                      value={field.type}
                      onChange={(e) => updateField(idx, 'type', e.target.value)}
                      className="p-2 bg-white border border-[#dddddd] rounded-lg text-xs text-[#222222] font-semibold"
                    >
                      <option value="TEXT">Texte</option>
                      <option value="PASSWORD">Mot de passe / Secret</option>
                      <option value="NUMBER">Nombre</option>
                      <option value="EMAIL">Email</option>
                      <option value="TEXTAREA">Zone de texte</option>
                    </select>
                    <label className="flex items-center gap-1 text-[11px] font-semibold text-[#484848] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(idx, 'required', e.target.checked)}
                        className="accent-[#ff385c]"
                      />
                      <span>Requis</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeField(idx)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] rounded-full border border-[#dddddd]"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!name.trim() || createFormMutation.isPending}
                onClick={() => createFormMutation.mutate()}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 transition-colors shadow-md shadow-[#ff385c]/25"
              >
                {createFormMutation.isPending ? 'Création...' : 'Créer le Formulaire'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete Form */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingForm && deleteFormMutation.mutate(deletingForm.id)}
        title={`Supprimer le modèle "${deletingForm?.name}" ?`}
        message="Cette action supprimera la définition de ce formulaire. Les enregistrements de coffre-fort existants utilisant ce formulaire conserveront leurs valeurs."
        confirmText="Supprimer le Modèle"
        variant="danger"
        isLoading={deleteFormMutation.isPending}
      />
    </div>
  );
}
