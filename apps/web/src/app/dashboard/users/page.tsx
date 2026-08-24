'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Users, Plus, Trash2, Shield, Mail, Phone, Lock, Sparkles } from 'lucide-react';
import { ViewToggle } from '@/components/ui/view-toggle';
import { PasswordGeneratorModal } from '@/components/ui/password-generator';

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPasswordGenOpen, setIsPasswordGenOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [phone, setPhone] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res: any = await apiClient.get('/users');
      return res.data || res;
    },
  });

  const users = usersData?.users || [];

  const createUserMutation = useMutation({
    mutationFn: async () => {
      return apiClient.post('/users', { name, email, password, role, phone });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsModalOpen(false);
      setName('');
      setEmail('');
      setPassword('');
    },
  });

  const handleDelete = async (id: string) => {
    if (confirm('Voulez-vous supprimer ce membre de l\'équipe ?')) {
      await apiClient.delete(`/users/${id}`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight">
            Gestion des Utilisateurs & Rôles
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Invitez vos collaborateurs et définissez leurs permissions (Admin, Manager, User).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
          <button
            onClick={() => setIsModalOpen(true)}
            className="airbnb-btn-primary flex items-center gap-2 text-xs shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Inviter un Membre</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-xs text-gray-400">Chargement des membres...</div>
      ) : viewMode === 'list' ? (
        <div className="airbnb-card bg-white overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3">Nom</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Rôle RBAC</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {users.map((u: any) => (
                <tr key={u.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-[#222222]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-rose-50 text-[#ff385c] font-bold text-xs flex items-center justify-center">
                        {u.name?.charAt(0)}
                      </div>
                      <span>{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'ADMIN'
                          ? 'bg-rose-100 text-[#ff385c]'
                          : u.role === 'MANAGER'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View Cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {users.map((u: any) => (
            <div key={u.id} className="airbnb-card p-5 bg-white flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100 text-[#ff385c] font-black text-sm flex items-center justify-center">
                    {u.name?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#222222]">{u.name}</h3>
                    <p className="text-xs text-gray-500 truncate max-w-[160px]">{u.email}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(u.id)}
                  className="text-gray-400 hover:text-red-500 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-400 font-medium">Rôle</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    u.role === 'ADMIN'
                      ? 'bg-rose-100 text-[#ff385c]'
                      : u.role === 'MANAGER'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {u.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-[#222222]">Inviter un Utilisateur</h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nom complet</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Marie Curie"
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="marie@entreprise.com"
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-gray-700">Mot de passe temporaire</label>
                <button
                  type="button"
                  onClick={() => setIsPasswordGenOpen(true)}
                  className="text-[11px] font-bold text-[#ff385c] hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Générer ({email ? 'depuis email' : 'sécurisé'})</span>
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            <PasswordGeneratorModal
              email={email}
              isOpen={isPasswordGenOpen}
              onClose={() => setIsPasswordGenOpen(false)}
              onApply={(pwd) => setPassword(pwd)}
            />

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Rôle RBAC</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
              >
                <option value="USER">UTILISATEUR (Accès lecture/écriture limité)</option>
                <option value="MANAGER">MANAGER (Gestion des coffres & formulaires)</option>
                <option value="ADMIN">ADMIN (Accès administrateur complet)</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setIsModalOpen(false)} className="airbnb-btn-secondary text-xs">
                Annuler
              </button>
              <button onClick={() => createUserMutation.mutate()} className="airbnb-btn-primary text-xs">
                Créer l'utilisateur
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
