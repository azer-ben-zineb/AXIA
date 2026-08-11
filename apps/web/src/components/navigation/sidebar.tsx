'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  KeyRound,
  FileSpreadsheet,
  FolderTree,
  Tag,
  Folder,
  History,
  CreditCard,
  Users,
  Building,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
  { href: '/dashboard/records', label: 'Coffre-fort', icon: KeyRound },
  { href: '/dashboard/forms', label: 'Formulaires Dynamiques', icon: FileSpreadsheet },
  { href: '/dashboard/categories', label: 'Catégories', icon: FolderTree },
  { href: '/dashboard/tags', label: 'Tags', icon: Tag },
  { href: '/dashboard/folders', label: 'Dossiers', icon: Folder },
  { href: '/dashboard/history', label: 'Journal de Sécurité', icon: History },
  { href: '/dashboard/subscriptions', label: 'Abonnement', icon: CreditCard },
  { href: '/dashboard/users', label: 'Équipe & Accès', icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside className="w-64 bg-white border-r border-gray-100 min-h-[calc(100vh-65px)] p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        {/* Main Nav Section */}
        <div>
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-3 px-3">
            Espace de Travail
          </p>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-full text-xs transition-all ${
                    isActive
                      ? 'bg-[#fff0f3] text-[#ff385c] font-bold shadow-sm'
                      : 'text-gray-600 hover:text-[#222222] hover:bg-gray-50 font-medium'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-[#ff385c]' : 'text-gray-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Super Admin Section */}
        {user?.role === 'SUPER_ADMIN' && (
          <div>
            <p className="text-[10px] uppercase font-bold text-rose-500 tracking-wider mb-3 px-3">
              Administration SaaS
            </p>

            <Link
              href="/dashboard/admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-full text-xs transition-all ${
                pathname === '/dashboard/admin'
                  ? 'bg-rose-500 text-white font-bold shadow-md'
                  : 'text-rose-600 hover:bg-rose-50 font-medium'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Super Admin Panel</span>
            </Link>
          </div>
        )}
      </div>

      {/* Bottom Tenant Profile Card */}
      <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-700">
          <Building className="w-4 h-4 text-[#ff385c]" />
        </div>
        <div className="overflow-hidden">
          <p className="text-xs font-bold text-[#222222] truncate">
            {user?.name || 'Entreprise'}
          </p>
          <p className="text-[10px] text-gray-400 font-medium truncate">
            Multi-Tenant Isolation Active
          </p>
        </div>
      </div>
    </aside>
  );
}
