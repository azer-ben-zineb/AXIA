'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Users,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building,
  Mail,
  Shield,
  Clock,
  Crown,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';

export default function AdminUsersDirectoryPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const { data: responseData, isLoading } = useQuery({
    queryKey: ['admin-global-users', page, limit, search, roleFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);

      const res: any = await apiClient.get(`/admin/users?${params.toString()}`);
      return res;
    },
  });

  const usersList = Array.isArray(responseData)
    ? responseData
    : responseData?.data || [];
  const meta = responseData?.meta || { total: usersList.length, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#460479] to-[#2d024e] text-white flex items-center justify-center shadow-md">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#222222] tracking-tight">
              Annuaire Global des Utilisateurs
            </h1>
            <p className="text-xs text-[#717171] font-medium">
              Vue consolidée de l'ensemble des comptes utilisateurs à travers tous les tenants.
            </p>
          </div>
        </div>

        {/* Role Filters */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#ebebeb]">
          {[
            { key: '', label: 'Tous' },
            { key: 'SUPER_ADMIN', label: 'Super Admins' },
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
                  ? 'bg-[#460479] text-white shadow-sm'
                  : 'text-[#717171] hover:text-[#222222] hover:bg-[#f7f7f7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-[#717171] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Rechercher par nom, email ou entreprise..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement de l'annuaire global...
          </div>
        ) : usersList.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucun utilisateur trouvé.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Utilisateur (A-Z)</span>
                    {sortBy === 'name' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('company')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Entreprise Rattachée</span>
                    {sortBy === 'company' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('role')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Rôle RBAC</span>
                    {sortBy === 'role' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Statut</span>
                    {sortBy === 'status' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('createdAt')}
                  className="px-5 py-3.5 cursor-pointer hover:text-[#222222] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Date de création</span>
                    {sortBy === 'createdAt' ? (
                      sortOrder === 'asc' ? (
                        <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {usersList.map((u: any) => {
                const isSuperAdmin = u.role === 'SUPER_ADMIN';

                return (
                  <tr key={u.id} className="hover:bg-[#f7f7f7] transition-colors">
                    <td className="px-5 py-4 font-bold text-[#222222]">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                            isSuperAdmin
                              ? 'bg-purple-100 text-[#460479]'
                              : 'bg-rose-50 text-[#ff385c]'
                          }`}
                        >
                          {isSuperAdmin ? <Crown className="w-4 h-4" /> : u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-[#222222]">{u.name}</p>
                          <p className="text-[11px] text-[#717171] font-normal">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {u.company ? (
                        <div className="flex items-center gap-1.5 font-semibold text-[#484848]">
                          <Building className="w-3.5 h-3.5 text-[#717171]" />
                          <span>{u.company.name}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#460479] font-bold">
                          ★ Plateforme (Super Admin)
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-purple-100 text-[#460479]'
                            : u.role === 'ADMIN'
                            ? 'bg-rose-100 text-[#ff385c]'
                            : u.role === 'MANAGER'
                            ? 'bg-indigo-100 text-indigo-800'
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

                    <td className="px-5 py-4 text-[#717171] text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                );
              })}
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
    </div>
  );
}
