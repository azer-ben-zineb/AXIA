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
  Shield,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
  { href: '/dashboard/records', label: 'Coffre-fort', icon: KeyRound },
  { href: '/dashboard/forms', label: 'Formulaires', icon: FileSpreadsheet },
  { href: '/dashboard/categories', label: 'Catégories', icon: FolderTree },
  { href: '/dashboard/tags', label: 'Tags', icon: Tag },
  { href: '/dashboard/folders', label: 'Dossiers', icon: Folder },
  { href: '/dashboard/history', label: 'Journal d\'Audit', icon: History },
  { href: '/dashboard/subscriptions', label: 'Abonnement', icon: CreditCard },
  { href: '/dashboard/users', label: 'Équipe & Accès', icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 bg-[#92174D] text-white flex flex-col justify-between py-6 select-none shrink-0 relative z-20 min-h-screen">
      
      {/* Brand Header */}
      <div className="px-6 mb-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white text-[#92174D] flex items-center justify-center shadow-lg">
            <Shield className="w-5 h-5 fill-current stroke-none" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white leading-tight">
              AXIA<span className="text-pink-200">Vault</span>
            </h1>
            <p className="text-[10px] text-pink-200/70 font-mono tracking-wider uppercase">
              Coffre-fort SaaS
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation Links with Inverted Curved Morphing Effect */}
      <div className="flex-1 overflow-y-auto py-2 space-y-1">
        <p className="text-[10px] uppercase font-bold text-pink-200/60 tracking-wider mb-2 px-6">
          Navigation
        </p>

        <nav>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <div
                key={item.href}
                className="relative block ml-[14px]"
              >
                {isActive && (
                  <>
                    {/* Top Inverted Corner Curve */}
                    <span className="absolute -top-[16px] right-0 h-[16px] w-full bg-[#f8f9fc] pointer-events-none before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-br-[22px] before:bg-[#92174D]" />
                    {/* Bottom Inverted Corner Curve */}
                    <span className="absolute -bottom-[16px] right-0 h-[16px] w-full bg-[#f8f9fc] pointer-events-none before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-tr-[22px] before:bg-[#92174D]" />
                  </>
                )}

                <Link
                  href={item.href}
                  className={`relative flex items-center gap-3 text-[13px] font-semibold py-3 px-[18px] rounded-l-[22px] transition-all duration-200 ${
                    isActive
                      ? 'text-[#92174D] bg-[#f8f9fc] font-bold shadow-[-4px_0_12px_rgba(0,0,0,0.05)]'
                      : 'text-pink-100/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isActive ? 'text-[#92174D] scale-110' : 'text-pink-200/70'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Super Admin section if applicable */}
        {user?.role === 'SUPER_ADMIN' && (
          <div className="pt-4 mt-4 border-t border-white/10">
            <p className="text-[10px] uppercase font-bold text-pink-200/70 tracking-wider mb-2 px-6">
              Administration
            </p>
            <div className="relative block ml-[14px]">
              {pathname === '/dashboard/admin' && (
                <>
                  <span className="absolute -top-[16px] right-0 h-[16px] w-full bg-[#f8f9fc] pointer-events-none before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-br-[22px] before:bg-[#92174D]" />
                  <span className="absolute -bottom-[16px] right-0 h-[16px] w-full bg-[#f8f9fc] pointer-events-none before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-tr-[22px] before:bg-[#92174D]" />
                </>
              )}
              <Link
                href="/dashboard/admin"
                className={`relative flex items-center gap-3 text-[13px] font-semibold py-3 px-[18px] rounded-l-[22px] transition-all duration-200 ${
                  pathname === '/dashboard/admin'
                    ? 'text-[#92174D] bg-[#f8f9fc] font-bold shadow-[-4px_0_12px_rgba(0,0,0,0.05)]'
                    : 'text-pink-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Super Admin</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Tenant info & Logout */}
      <div className="px-5 pt-4 mt-auto border-t border-white/15 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-white shrink-0">
            <Building className="w-4 h-4 text-white" />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">
              {user?.name || 'Utilisateur'}
            </p>
            <p className="text-[10px] text-pink-200/70 font-mono truncate">
              {user?.role || 'Membre'}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          title="Déconnexion"
          className="p-2 rounded-xl text-pink-200 hover:text-white hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
