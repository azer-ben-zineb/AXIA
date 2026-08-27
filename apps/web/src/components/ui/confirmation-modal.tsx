'use client';

import React from 'react';
import { AlertTriangle, Info, CheckCircle2, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info' | 'success';
  isLoading?: boolean;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  variant = 'danger',
  isLoading = false,
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          icon: <AlertTriangle className="w-6 h-6 text-[#ff385c]" />,
          iconBg: 'bg-[#fff0f3] text-[#ff385c]',
          confirmBtn:
            'bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 text-white shadow-md shadow-[#ff385c]/25',
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-6 h-6 text-amber-600" />,
          iconBg: 'bg-amber-50 text-amber-600',
          confirmBtn: 'bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20',
        };
      case 'success':
        return {
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
          iconBg: 'bg-emerald-50 text-emerald-600',
          confirmBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20',
        };
      case 'info':
      default:
        return {
          icon: <Info className="w-6 h-6 text-[#460479]" />,
          iconBg: 'bg-purple-50 text-[#460479]',
          confirmBtn: 'bg-[#460479] hover:bg-[#310255] text-white shadow-md shadow-[#460479]/20',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ebebeb] space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${styles.iconBg}`}>
              {styles.icon}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#222222] leading-snug">
                {title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 rounded-full text-[#717171] hover:text-[#222222] hover:bg-[#f7f7f7] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#717171] leading-relaxed font-medium">
          {message}
        </p>

        <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#ebebeb]">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-xs font-bold text-[#484848] hover:bg-[#f7f7f7] rounded-full border border-[#dddddd] transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-5 py-2.5 text-xs font-bold rounded-full transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50 ${styles.confirmBtn}`}
          >
            {isLoading ? 'Action en cours...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
