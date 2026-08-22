'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { FileSpreadsheet, Plus, Trash2, Layers, Check, Shield, AlertCircle } from 'lucide-react';
import { ViewToggle } from '@/components/ui/view-toggle';

export default function FormsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Form Builder State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [fields, setFields] = useState<Array<{ label: string; type: string; required: boolean }>>([
    { label: 'Nom du serveur', type: 'TEXT', required: true },
    { label: 'Adresse IP', type: 'TEXT', required: true },
    { label: 'Mot de passe', type: 'PASSWORD', required: true },
  ]);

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
    },
  });

  const handleDeleteForm = async (id: string) => {
    if (confirm('Voulez-vous supprimer ce formulaire ?')) {
      await apiClient.delete(`/forms/${id}`);
      queryClient.invalidateQueries({ queryKey: ['dynamic-forms'] });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Formulaires Dynamiques
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Concevez vos modèles de fiches personnalisés avec validation automatique.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
          <button
            onClick={() => setIsModalOpen(true)}
            className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Formulaire</span>
          </button>
        </div>
      </div>

      {/* Forms Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {forms.map((f: any) => (
            <div key={f.id} className="airbnb-card p-5 bg-white flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-50 text-[#ff385c]">
                    {f.category?.name || 'Général'}
                  </span>
                  <span className="text-[10px] font-semibold text-gray-400">
                    v{f.version} • {f.fields?.length || 0} champs
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#222222] mb-1">{f.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-4">
                  {f.description || 'Aucune description'}
                </p>

                <div className="space-y-1 bg-gray-50 p-3 rounded-xl border border-gray-100 text-[11px]">
                  {f.fields?.slice(0, 3).map((field: any) => (
                    <div key={field.id} className="flex justify-between text-gray-600">
                      <span>{field.label}</span>
                      <span className="font-mono text-gray-400">{field.type}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => handleDeleteForm(f.id)}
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
                  <th className="px-4 py-3">Formulaire</th>
                  <th className="px-4 py-3">Catégorie</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Nombre de champs</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {forms.map((f: any) => (
                  <tr key={f.id} className="hover:bg-rose-50/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-bold text-[#222222]">{f.name}</p>
                        <p className="text-[10px] text-gray-400">{f.description || '—'}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-[#ff385c]">
                        {f.category?.name || 'Général'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-[11px]">
                      v{f.version}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {f.fields?.length || 0} champs
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteForm(f.id)}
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

      {/* Create Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#222222] mb-4">
              Créer un Formulaire Dynamique
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Nom du modèle
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Serveur Kubernetes"
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Catégorie
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
                >
                  <option value="">Sélectionnez une catégorie</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Field Builder */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700">
                    Champs du formulaire
                  </label>
                  <button
                    type="button"
                    onClick={addField}
                    className="text-xs font-bold text-[#ff385c] flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un champ
                  </button>
                </div>

                <div className="space-y-2">
                  {fields.map((field, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => updateField(idx, 'label', e.target.value)}
                        placeholder="Nom du champ"
                        className="flex-1 p-2 bg-white border border-gray-200 rounded-lg text-xs"
                      />
                      <select
                        value={field.type}
                        onChange={(e) => updateField(idx, 'type', e.target.value)}
                        className="p-2 bg-white border border-gray-200 rounded-lg text-xs"
                      >
                        <option value="TEXT">Texte</option>
                        <option value="PASSWORD">Mot de passe</option>
                        <option value="NUMBER">Nombre</option>
                        <option value="EMAIL">Email</option>
                        <option value="SELECT">Liste déroulante</option>
                        <option value="TEXTAREA">Zone de texte</option>
                      </select>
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

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="airbnb-btn-secondary text-xs"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => createFormMutation.mutate()}
                  className="airbnb-btn-primary text-xs"
                >
                  Créer le formulaire
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
