'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, LogOut, Settings, Building, ChevronDown, Crown } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export function Navbar() {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <header className="sticky top-0 z-30 bg-[#ffffff]/80 backdrop-blur-md border-b border-[#ebebeb] px-6 py-3.5 transition-all">
      <div className="flex items-center justify-between w-full">
        {/* Workspace Breadcrumb & Tenant Indicator */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isSuperAdmin ? 'bg-[#460479] animate-pulse' : 'bg-emerald-500 animate-pulse'
              }`}
            />
            <span className="text-xs font-bold text-[#222222]">
              {isSuperAdmin
                ? 'Super Administration Globale'
                : user?.name
                ? `Espace ${user.name}`
                : 'Espace Sécurisé'}
            </span>
          </div>
          <span className="text-[#dddddd] text-xs">/</span>
          <span className="text-[11px] text-[#717171] font-medium">
            Chiffrement AES-GCM & Argon2id
          </span>
        </div>

        {/* Right Action Icons & User Dropdown */}
        <div className="flex items-center gap-4">
          {/* Notifications Button */}
          <Link
            href="/dashboard/notifications"
            className="relative p-2 rounded-full text-[#717171] hover:text-[#222222] hover:bg-[#f7f7f7] transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ff385c]" />
          </Link>

          {/* User Profile Pill Menu */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 p-1.5 pl-3 border border-[#dddddd] rounded-full hover:shadow-md transition-all bg-white"
              >
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-[#222222] line-clamp-1">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-[#717171] font-medium capitalize">
                    {user.role.toLowerCase().replace('_', ' ')}
                  </p>
                </div>
                <div
                  className={`w-7 h-7 rounded-full ${
                    isSuperAdmin
                      ? 'bg-purple-100 text-[#460479]'
                      : 'bg-rose-50 text-[#ff385c]'
                  } flex items-center justify-center font-bold text-xs`}
                >
                  {isSuperAdmin ? <Crown className="w-3.5 h-3.5" /> : user.name.charAt(0).toUpperCase()}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#717171] mr-1" />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#ebebeb] rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-[#ebebeb]">
                    <p className="text-xs font-bold text-[#222222]">{user.name}</p>
                    <p className="text-[11px] text-[#717171] truncate">{user.email}</p>
                  </div>

                  {!isSuperAdmin && (
                    <Link
                      href="/dashboard/company"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#484848] hover:bg-[#f7f7f7] transition-colors"
                    >
                      <Building className="w-4 h-4 text-[#717171]" />
                      Mon Entreprise
                    </Link>
                  )}

                  <Link
                    href="/dashboard/settings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#484848] hover:bg-[#f7f7f7] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#717171]" />
                    Profil & Paramètres
                  </Link>

                  <div className="border-t border-[#ebebeb] my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 font-semibold hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 shadow-sm"
            >
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
