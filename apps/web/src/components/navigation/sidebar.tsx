'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  KeyRound,
  FileSpreadsheet,
  FolderTree,
  History,
  CreditCard,
  Users,
  Building,
  Shield,
  LogOut,
  UserCheck,
  Building2,
  FileCheck,
  Bell,
  Settings,
  Crown,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const getNavItems = () => {
    if (!user) return [];

    if (user.role === 'SUPER_ADMIN') {
      return [
        { href: '/dashboard/admin', label: 'Vue d\'ensemble', icon: LayoutDashboard },
        { href: '/dashboard/admin/companies', label: 'Entreprises', icon: Building2 },
        { href: '/dashboard/admin/subscription-requests', label: 'Demandes d\'abonnement', icon: FileCheck },
        { href: '/dashboard/admin/employee-requests', label: 'Demandes d\'utilisateurs', icon: UserCheck },
        { href: '/dashboard/admin/users', label: 'Utilisateurs', icon: Users },
        { href: '/dashboard/admin/subscriptions', label: 'Abonnements', icon: CreditCard },
        { href: '/dashboard/admin/audit', label: 'Audit Global', icon: History },
        { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
        { href: '/dashboard/settings', label: 'Profil', icon: Settings },
      ];
    }

    if (user.role === 'ADMIN') {
      return [
        { href: '/dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
        { href: '/dashboard/company', label: 'Entreprise', icon: Building },
        { href: '/dashboard/users', label: 'Équipe', icon: Users },
        { href: '/dashboard/categories', label: 'Catégorie', icon: FolderTree },
        { href: '/dashboard/forms', label: 'Formulaire', icon: FileSpreadsheet },
        { href: '/dashboard/records', label: 'Coffre-fort', icon: KeyRound },
        { href: '/dashboard/history', label: 'Audit', icon: History },
        { href: '/dashboard/settings', label: 'Gestion de profil', icon: Settings },
      ];
    }

    if (user.role === 'MANAGER') {
      return [
        { href: '/dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
        { href: '/dashboard/users', label: 'Équipe', icon: Users },
        { href: '/dashboard/categories', label: 'Catégorie', icon: FolderTree },
        { href: '/dashboard/forms', label: 'Formulaire', icon: FileSpreadsheet },
        { href: '/dashboard/records', label: 'Coffre-fort', icon: KeyRound },
        { href: '/dashboard/settings', label: 'Gestion de profil', icon: Settings },
      ];
    }

    // USER Role
    return [
      { href: '/dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
      { href: '/dashboard/records', label: 'Coffre-fort', icon: KeyRound },
      { href: '/dashboard/settings', label: 'Gestion de profil', icon: Settings },
    ];
  };

  const navItems = getNavItems();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <aside
      className={`w-64 ${
        isSuperAdmin
          ? 'bg-gradient-to-b from-[#460479] to-[#2d024e]'
          : 'bg-gradient-to-b from-[#ff385c] to-[#e00b41]'
      } text-white flex flex-col justify-between py-6 select-none shrink-0 relative z-20 min-h-screen transition-all shadow-xl`}
    >
      {/* Brand Header */}
      <div className="px-6 mb-6">
        <Link
          href={isSuperAdmin ? '/dashboard/admin' : '/dashboard'}
          className="flex items-center gap-3"
        >
          <div
            className={`w-10 h-10 rounded-2xl bg-white ${
              isSuperAdmin ? 'text-[#460479]' : 'text-[#ff385c]'
            } flex items-center justify-center shadow-lg`}
          >
            {isSuperAdmin ? <Crown className="w-5 h-5" /> : <Shield className="w-5 h-5 fill-current stroke-none" />}
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white leading-tight">
              AXIA<span className={isSuperAdmin ? 'text-purple-200' : 'text-pink-100'}>Vault</span>
            </h1>
            <p
              className={`text-[10px] ${
                isSuperAdmin ? 'text-purple-200/80' : 'text-white/80'
              } font-mono tracking-wider uppercase`}
            >
              {isSuperAdmin ? 'Super Administration' : 'Coffre-fort SaaS'}
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation Links with Inverted Curved Morphing Effect */}
      <div className="flex-1 overflow-y-auto py-2 space-y-1">
        <p
          className={`text-[10px] uppercase font-bold ${
            isSuperAdmin ? 'text-purple-200/70' : 'text-white/70'
          } tracking-wider mb-2 px-6`}
        >
          Navigation {isSuperAdmin && 'Globale'}
        </p>

        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <div key={item.href} className="relative block ml-[14px]">
                {isActive && (
                  <>
                    {/* Top Inverted Corner Curve */}
                    <span
                      className={`absolute -top-[16px] right-0 h-[16px] w-full bg-[#f7f7f7] pointer-events-none before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-br-[22px] ${
                        isSuperAdmin ? 'before:bg-[#460479]' : 'before:bg-[#ff385c]'
                      }`}
                    />
                    {/* Bottom Inverted Corner Curve */}
                    <span
                      className={`absolute -bottom-[16px] right-0 h-[16px] w-full bg-[#f7f7f7] pointer-events-none before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-tr-[22px] ${
                        isSuperAdmin ? 'before:bg-[#2d024e]' : 'before:bg-[#e00b41]'
                      }`}
                    />
                  </>
                )}

                <Link
                  href={item.href}
                  className={`relative flex items-center gap-3 text-[13px] font-semibold py-3 px-[18px] rounded-l-[22px] transition-all duration-200 ${
                    isActive
                      ? isSuperAdmin
                        ? 'text-[#460479] bg-[#f7f7f7] font-bold shadow-[-4px_0_12px_rgba(0,0,0,0.05)]'
                        : 'text-[#ff385c] bg-[#f7f7f7] font-bold shadow-[-4px_0_12px_rgba(0,0,0,0.05)]'
                      : isSuperAdmin
                      ? 'text-purple-100/90 hover:text-white hover:bg-white/10'
                      : 'text-white/90 hover:text-white hover:bg-white/15'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isActive
                        ? isSuperAdmin
                          ? 'text-[#460479] scale-110'
                          : 'text-[#ff385c] scale-110'
                        : isSuperAdmin
                        ? 'text-purple-200/80'
                        : 'text-white/80'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </div>
            );
          })}
        </nav>
      </div>

      {/* User / Tenant info & Logout */}
      <div className="px-5 pt-4 mt-auto border-t border-white/20 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
            {isSuperAdmin ? <Crown className="w-4 h-4 text-amber-300" /> : <Building className="w-4 h-4 text-white" />}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">
              {user?.name || 'Utilisateur'}
            </p>
            <p
              className={`text-[10px] ${
                isSuperAdmin ? 'text-purple-200' : 'text-white/80'
              } font-mono truncate`}
            >
              {user?.role}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          title="Déconnexion"
          className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
