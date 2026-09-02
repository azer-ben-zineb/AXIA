'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Users,
  Plus,
  Trash2,
  Edit2,
  Mail,
  Phone,
  Search,
  CheckCircle2,
  XCircle,
  UserPlus,
  AlertCircle,
  Clock,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

type UserSortField = 'name' | 'email' | 'role' | 'status';
type SortOrder = 'asc' | 'desc';

export default function UsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortField, setSortField] = useState<UserSortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Request Employee Modal (For ADMIN)
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [candidateRole, setCandidateRole] = useState('USER');
  const [requestSuccessMessage, setRequestSuccessMessage] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  // Edit User modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('USER');
  const [editError, setEditError] = useState<string | null>(null);

  // Delete modal state
  const [deletingUser, setDeletingUser] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Fetch Users
  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ['users', page, limit, search, roleFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);

      const res: any = await apiClient.get(`/users?${params.toString()}`);
      return res.data || res;
    },
  });

  const rawUsers = usersResponse?.users || usersResponse?.data || [];
  const meta = usersResponse?.meta || { total: rawUsers.length, page: 1, limit: 10, totalPages: 1 };

  // Fetch Company / Subscription info to display user limits
  const { data: companyData } = useQuery({
    queryKey: ['my-company'],
    queryFn: async () => {
      const res: any = await apiClient.get('/companies/current');
      return res.data || res;
    },
  });

  const activeSub = companyData?.subscriptions?.[0];
  const maxUsers = activeSub?.plan?.limits?.maxUsers ?? 10;
  const currentUsersCount = meta.total || rawUsers.length;

  const handleSort = (field: UserSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const users = useMemo(() => {
    return [...rawUsers].sort((a: any, b: any) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '', 'fr', { sensitivity: 'base' });
          break;
        case 'email':
          comparison = (a.email || '').localeCompare(b.email || '', 'fr', { sensitivity: 'base' });
          break;
        case 'role':
          comparison = (a.role || '').localeCompare(b.role || '', 'fr', { sensitivity: 'base' });
          break;
        case 'status':
          comparison = (a.status || '').localeCompare(b.status || '', 'fr', { sensitivity: 'base' });
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [rawUsers, sortField, sortOrder]);

  // Submit Employee Request Mutation
  const requestEmployeeMutation = useMutation({
    mutationFn: async () => {
      return apiClient.post('/employee-requests', {
        name: candidateName,
        email: candidateEmail,
        phone: candidatePhone || undefined,
        role: candidateRole,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      setRequestSuccessMessage(
        `Votre demande pour ${candidateName} (${candidateEmail}) a été transmise au Super Administrateur. Dès validation, un lien d'activation sécurisé (1h) lui sera envoyé.`
      );
      setCandidateName('');
      setCandidateEmail('');
      setCandidatePhone('');
      setCandidateRole('USER');
      setRequestError(null);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message;
      setRequestError(
        Array.isArray(msg)
          ? msg.join(', ')
          : msg || err.message || 'Erreur lors de la soumission de la demande de collaborateur.'
      );
    },
  });

  // Edit User Mutation
  const updateUserMutation = useMutation({
    mutationFn: async () => {
      return apiClient.put(`/users/${editingUser.id}`, {
        name: editName,
        email: editEmail,
        phone: editPhone,
        role: editRole,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsEditModalOpen(false);
      setEditingUser(null);
      setEditError(null);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message;
      setEditError(
        Array.isArray(msg) ? msg.join(', ') : msg || err.message || 'Erreur lors de la modification du collaborateur.'
      );
    },
  });

  // Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsDeleteModalOpen(false);
      setDeletingUser(null);
    },
  });

  const handleOpenEditModal = (u: any) => {
    setEditingUser(u);
    setEditName(u.name || '');
    setEditEmail(u.email || '');
    setEditPhone(u.phone || '');
    setEditRole(u.role || 'USER');
    setEditError(null);
    setIsEditModalOpen(true);
  };

  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';

  const renderSortIcon = (field: UserSortField) => {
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
            Gestion de l'Équipe & Collaborateurs
          </h1>
          <p className="text-xs text-[#717171] font-medium">
            Gérez les accès des membres de votre organisation conformément aux quotas de votre abonnement.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setRequestSuccessMessage(null);
              setRequestError(null);
              setIsRequestModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 flex items-center gap-2 shadow-md shadow-[#ff385c]/20 active:scale-95 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Demander l'ajout d'un Collaborateur</span>
          </button>
        )}
      </div>

      {/* Quota Alert Banner */}
      <div className="bg-white p-4 rounded-3xl border border-[#ebebeb] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#222222]">
              Utilisateurs : {currentUsersCount} / {maxUsers === -1 ? 'Illimités' : `${maxUsers} autorisés`}
            </p>
            <p className="text-[11px] text-[#717171]">
              Forfait actuel : <span className="font-bold text-[#ff385c] uppercase">{activeSub?.plan?.name || 'Pro'}</span>
            </p>
          </div>
        </div>

        {/* Mini progress bar */}
        {maxUsers !== -1 && (
          <div className="w-full sm:w-48 bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all ${
                currentUsersCount >= maxUsers ? 'bg-[#c13515]' : 'bg-gradient-to-r from-[#ff385c] to-[#e00b41]'
              }`}
              style={{ width: `${Math.min(100, (currentUsersCount / maxUsers) * 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 bg-white p-3.5 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
          <Search className="w-4 h-4 text-[#717171] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Rechercher un membre par nom ou email..."
            className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#ebebeb] shrink-0">
          {[
            { key: '', label: 'Tous' },
            { key: 'ADMIN', label: 'Admins' },
            { key: 'MANAGER', label: 'Managers' },
            { key: 'USER', label: 'Utilisateurs' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setRoleFilter(tab.key);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                roleFilter === tab.key
                  ? 'bg-gradient-to-r from-[#ff385c] to-[#e00b41] text-white shadow-sm'
                  : 'text-[#717171] hover:text-[#222222] hover:bg-[#f7f7f7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table (List View Only) */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des collaborateurs...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun collaborateur trouvé pour ces critères.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('name')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Collaborateur (A-Z / Z-A)"
                  >
                    <span>Collaborateur</span>
                    {renderSortIcon('name')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('email')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Email"
                  >
                    <span>Email & Téléphone</span>
                    {renderSortIcon('email')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('role')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Rôle"
                  >
                    <span>Rôle RBAC</span>
                    {renderSortIcon('role')}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('status')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors group focus:outline-none uppercase font-bold text-[10px]"
                    title="Trier par Statut"
                  >
                    <span>Statut</span>
                    {renderSortIcon('status')}
                  </button>
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {users.map((u: any) => (
                <tr key={u.id} className="hover:bg-[#fff0f3]/40 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#222222]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#fff0f3] text-[#ff385c] font-bold text-xs flex items-center justify-center border border-[#ffd1da]">
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-[#222222]">{u.name}</p>
                        {u.id === currentUser?.id && (
                          <span className="text-[10px] text-[#ff385c] font-semibold">
                            (Vous)
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-[#484848]">{u.email}</p>
                    {u.phone && <p className="text-[11px] text-[#717171]">{u.phone}</p>}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'ADMIN'
                          ? 'bg-rose-100 text-[#ff385c]'
                          : u.role === 'MANAGER'
                          ? 'bg-purple-100 text-[#460479]'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        u.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {u.status === 'ACTIVE' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {u.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right space-x-2">
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => handleOpenEditModal(u)}
                          className="px-3 py-1.5 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] transition-colors inline-flex items-center gap-1 border border-[#dddddd]"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Modifier</span>
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => {
                              setDeletingUser(u);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 rounded-full text-red-600 hover:bg-red-50 transition-colors inline-flex items-center"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

      {/* Request Employee Modal (Company Admin -> Super Admin Approval Workflow) */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fadeIn border border-[#ebebeb]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center font-bold">
                <UserPlus className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#222222]">Demande d'Ajout de Collaborateur</h3>
            </div>

            <p className="text-xs text-[#717171] leading-relaxed">
              Cette demande sera transmise au <strong>Super Administrateur AzerDataVolt</strong>. Après validation selon les quotas de votre abonnement, un lien d'activation sécurisé (1h) sera envoyé.
            </p>

            {requestSuccessMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{requestSuccessMessage}</span>
              </div>
            )}

            {requestError && (
              <div className="p-3 bg-[#fff0f3] border border-[#ffd1da] rounded-2xl text-xs text-[#c13515] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{requestError}</span>
              </div>
            )}

            {!requestSuccessMessage && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  requestEmployeeMutation.mutate();
                }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">Nom et Prénom *</label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="ex: Alexandre Dumas"
                    className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">Email professionnel *</label>
                  <input
                    type="email"
                    required
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    placeholder="alexandre@techcorp.com"
                    className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">Téléphone (optionnel)</label>
                  <input
                    type="text"
                    value={candidatePhone}
                    onChange={(e) => setCandidatePhone(e.target.value)}
                    placeholder="+33 6 12 34 56 78"
                    className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">Rôle Attribué</label>
                  <select
                    value={candidateRole}
                    onChange={(e) => setCandidateRole(e.target.value)}
                    className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                  >
                    <option value="USER">UTILISATEUR (Coffre-fort & Profil)</option>
                    <option value="MANAGER">MANAGER (Gestion modèles, catégories & coffre-fort)</option>
                    <option value="ADMIN">ADMINISTRATEUR (Gestion complète de l'entreprise)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-[#ebebeb]">
                  <button
                    type="button"
                    onClick={() => setIsRequestModalOpen(false)}
                    className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={requestEmployeeMutation.isPending || !candidateName.trim() || !candidateEmail.trim()}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
                  >
                    {requestEmployeeMutation.isPending ? 'Soumission...' : 'Soumettre la Demande'}
                  </button>
                </div>
              </form>
            )}

            {requestSuccessMessage && (
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41]"
                >
                  Fermer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fadeIn border border-[#ebebeb]">
            <h3 className="text-base font-bold text-[#222222]">Modifier le Collaborateur</h3>

            {editError && (
              <div className="p-3 bg-[#fff0f3] border border-[#ffd1da] rounded-2xl text-xs text-[#c13515] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateUserMutation.mutate();
              }}
              className="space-y-3"
            >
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
                <label className="block text-xs font-bold text-[#222222] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] mb-1">Téléphone</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] mb-1">Rôle RBAC</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full p-2.5 border border-[#dddddd] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#ff385c]"
                >
                  <option value="USER">USER</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#ebebeb]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] border border-[#dddddd]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={updateUserMutation.isPending}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 disabled:opacity-50 shadow-md shadow-[#ff385c]/20"
                >
                  {updateUserMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deletingUser && deleteUserMutation.mutate(deletingUser.id)}
        title={`Retirer ${deletingUser?.name} de l'organisation ?`}
        message="Cette action désactivera le compte du collaborateur et révoquera immédiatement tous ses accès au coffre-fort."
        confirmText="Confirmer le retrait"
        variant="danger"
        isLoading={deleteUserMutation.isPending}
      />
    </div>
  );
}
