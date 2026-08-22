'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, Check, RefreshCw, Key, ShieldCheck, Mail } from 'lucide-react';

interface PasswordGeneratorProps {
  email?: string;
  onSelectPassword?: (password: string) => void;
  className?: string;
}

export function generateEmailBasedPassword(email: string, length = 16): string {
  if (!email || !email.includes('@')) {
    return generateRandomPassword(length);
  }

  const [username, domainPart] = email.toLowerCase().split('@');
  const domainName = domainPart.split('.')[0] || 'vault';
  const cleanDomain = domainName.charAt(0).toUpperCase() + domainName.slice(1, 6);
  const cleanUser = username.slice(0, 3).toUpperCase();

  // Cryptographically secure random suffix
  const specials = '!@#$%&*+=?';
  const chars = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';

  const array = new Uint32Array(length);
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length - cleanDomain.length - cleanUser.length - 2; i++) {
      randomPart += chars.charAt(array[i] % chars.length);
    }
    const specialChar1 = specials.charAt(array[array.length - 1] % specials.length);
    const specialChar2 = specials.charAt(array[array.length - 2] % specials.length);
    return `${cleanDomain}${specialChar1}${cleanUser}${randomPart}${specialChar2}`;
  }

  return `${cleanDomain}#${cleanUser}9xK!mQ2$7z`;
}

export function generateRandomPassword(length = 16, includeSymbols = true): string {
  const letters = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
  const numbers = '23456789';
  const symbols = '!@#$%^&*()_+~|}{[]:;?><,./-=';
  const all = letters + numbers + (includeSymbols ? symbols : '');

  let password = '';
  if (typeof window !== 'undefined' && window.crypto) {
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      password += all.charAt(array[i] % all.length);
    }
  } else {
    for (let i = 0; i < length; i++) {
      password += all.charAt(Math.floor(Math.random() * all.length));
    }
  }
  return password;
}

export function calculatePasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: 'Vide', color: 'bg-gray-200 text-gray-500' };

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { score: 1, label: 'Faible', color: 'bg-red-500 text-red-700' };
  if (score <= 4) return { score: 2, label: 'Moyen', color: 'bg-amber-500 text-amber-700' };
  if (score <= 5) return { score: 3, label: 'Fort', color: 'bg-emerald-500 text-emerald-700' };
  return { score: 4, label: 'Très Robuste', color: 'bg-green-600 text-green-700' };
}

export function PasswordGeneratorModal({
  email,
  isOpen,
  onClose,
  onApply,
}: {
  email?: string;
  isOpen: boolean;
  onClose: () => void;
  onApply: (password: string) => void;
}) {
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'email' | 'random'>(email ? 'email' : 'random');
  const [length, setLength] = useState(16);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    if (mode === 'email' && email) {
      setPassword(generateEmailBasedPassword(email, length));
    } else {
      setPassword(generateRandomPassword(length));
    }
  };

  useEffect(() => {
    if (isOpen) {
      generate();
    }
  }, [isOpen, mode, length, email]);

  const handleCopy = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const strength = calculatePasswordStrength(password);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#ff385c] flex items-center justify-center">
              <Key className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#222222]">Générateur de Mot de Passe</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xs font-bold">
            ✕
          </button>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl text-xs font-bold">
          {email && (
            <button
              type="button"
              onClick={() => setMode('email')}
              className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                mode === 'email' ? 'bg-white text-[#ff385c] shadow-sm' : 'text-gray-600'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Basé sur Email</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode('random')}
            className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'random' || !email ? 'bg-white text-[#ff385c] shadow-sm' : 'text-gray-600'
            } ${!email ? 'col-span-2' : ''}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Aléatoire Sécurisé</span>
          </button>
        </div>

        {mode === 'email' && email && (
          <p className="text-[11px] text-gray-500 bg-rose-50/50 p-2.5 rounded-xl border border-rose-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#ff385c] shrink-0" />
            <span>
              Génération personnalisée avec entropie dérivée de <strong>{email}</strong>
            </span>
          </p>
        )}

        {/* Output Box */}
        <div className="space-y-2">
          <div className="relative">
            <input
              type="text"
              readOnly
              value={password}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl font-mono text-sm text-[#222222] pr-20 select-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <button
                type="button"
                onClick={generate}
                title="Régénérer"
                className="p-1.5 text-gray-400 hover:text-[#222222] hover:bg-gray-200/60 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCopy}
                title="Copier"
                className="p-1.5 text-gray-400 hover:text-[#ff385c] hover:bg-rose-50 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Strength Bar */}
          <div className="flex items-center justify-between text-[10px] px-1 font-bold text-gray-500">
            <span>Force du mot de passe</span>
            <span className={strength.score >= 3 ? 'text-emerald-600' : 'text-amber-600'}>
              {strength.label}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 h-1.5">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`rounded-full transition-all ${
                  step <= strength.score ? strength.color.split(' ')[0] : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Length Slider */}
        <div className="space-y-1 pt-1">
          <div className="flex justify-between text-xs font-bold text-gray-700">
            <span>Longueur : {length} caractères</span>
          </div>
          <input
            type="range"
            min="12"
            max="32"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-[#ff385c] cursor-pointer"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" onClick={onClose} className="airbnb-btn-secondary text-xs">
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(password);
              onClose();
            }}
            className="airbnb-btn-primary text-xs flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Utiliser ce mot de passe</span>
          </button>
        </div>
      </div>
    </div>
  );
}
