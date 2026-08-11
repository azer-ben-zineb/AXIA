'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Shield, Bell, User as UserIcon, LogOut, Settings, Building, ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export function Navbar() {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 px-6 py-3 transition-all">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Brand Logo */}
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Shield className="w-6 h-6 fill-current stroke-none" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-[#222222]">
              AXIA<span className="text-[#ff385c]">Vault</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider text-gray-400 font-bold ml-1.5 px-1.5 py-0.5 rounded bg-gray-100">
              SaaS Vault
            </span>
          </div>
        </Link>

        {/* Right Action Icons & User Dropdown */}
        <div className="flex items-center gap-4">
          {/* Notifications Button */}
          <Link
            href="/dashboard/notifications"
            className="relative p-2.5 rounded-full text-gray-500 hover:text-[#222222] hover:bg-gray-100 transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#ff385c]" />
          </Link>

          {/* User Profile Pill Menu */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 p-1.5 pl-3 border border-gray-200 rounded-full hover:shadow-md transition-all bg-white"
              >
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-[#222222] line-clamp-1">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-gray-400 font-medium capitalize">
                    {user.role.toLowerCase().replace('_', ' ')}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-100 to-pink-200 text-[#ff385c] flex items-center justify-center font-bold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 mr-1" />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-xs font-bold text-[#222222]">{user.name}</p>
                    <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                  </div>

                  <Link
                    href="/dashboard/company"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Building className="w-4 h-4 text-gray-400" />
                    Mon Entreprise
                  </Link>

                  <Link
                    href="/dashboard/settings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-gray-400" />
                    Paramètres
                  </Link>

                  <div className="border-t border-gray-100 my-1" />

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
            <Link href="/login" className="airbnb-btn-primary text-xs">
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
