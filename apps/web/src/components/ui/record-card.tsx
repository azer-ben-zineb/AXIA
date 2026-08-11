'use client';

import React, { useState } from 'react';
import {
  Shield,
  Key,
  Server,
  Landmark,
  Mail,
  Copy,
  Check,
  Eye,
  EyeOff,
  MoreVertical,
  Calendar,
  Folder,
  Tag as TagIcon,
} from 'lucide-react';

interface RecordCardProps {
  id: string;
  title: string;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  folderName?: string;
  tags?: Array<{ id: string; name: string; color: string }>;
  values: Record<string, any>;
  updatedAt?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function RecordCard({
  title,
  categoryName = 'Général',
  categoryColor = '#3b82f6',
  folderName,
  tags = [],
  values,
  updatedAt,
  onEdit,
  onDelete,
}: RecordCardProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [revealedFields, setRevealedFields] = useState<Record<string, boolean>>({});

  const handleCopy = (fieldKey: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const toggleReveal = (fieldKey: string) => {
    setRevealedFields((prev) => ({ ...prev, [fieldKey]: !prev[fieldKey] }));
  };

  // Extract primary key fields to show on preview card (e.g. IP, Host, Username)
  const displayFields = Object.entries(values || {}).slice(0, 4);

  return (
    <div className="airbnb-card p-5 relative group flex flex-col justify-between h-full bg-white transition-all duration-200">
      <div>
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: categoryColor }}
          >
            <Shield className="w-3.5 h-3.5" />
            {categoryName}
          </span>

          {folderName && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
              <Folder className="w-3 h-3" />
              {folderName}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-[#222222] group-hover:text-[#ff385c] transition-colors line-clamp-1 mb-3">
          {title}
        </h3>

        {/* Form Values Preview Grid */}
        <div className="space-y-2 mb-4 bg-gray-50/80 p-3 rounded-xl border border-gray-100 text-xs">
          {displayFields.length > 0 ? (
            displayFields.map(([key, val]) => {
              const isPassword =
                key.toLowerCase().includes('password') ||
                key.toLowerCase().includes('mot de passe') ||
                key.toLowerCase().includes('pin') ||
                key.toLowerCase().includes('secret');

              const isRevealed = revealedFields[key];
              const stringVal = String(val ?? '');

              return (
                <div key={key} className="flex items-center justify-between gap-2">
                  <span className="text-gray-500 font-medium truncate max-w-[40%]">
                    {key}:
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-gray-800">
                    <span>
                      {isPassword && !isRevealed ? '••••••••' : stringVal}
                    </span>

                    {isPassword && (
                      <button
                        type="button"
                        onClick={() => toggleReveal(key)}
                        className="text-gray-400 hover:text-gray-700 p-0.5"
                      >
                        {isRevealed ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(key, stringVal)}
                      className="text-gray-400 hover:text-[#ff385c] p-0.5 transition-colors"
                      title="Copier"
                    >
                      {copiedField === key ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <span className="text-gray-400 italic">Aucune donnée enregistrée</span>
          )}
        </div>
      </div>

      {/* Footer & Tags */}
      <div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {tags.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                style={{ backgroundColor: `${t.color}15`, color: t.color }}
              >
                <TagIcon className="w-2.5 h-2.5" />
                {t.name}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>
              {updatedAt
                ? new Date(updatedAt).toLocaleDateString('fr-FR')
                : 'Récemment'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                onClick={onEdit}
                className="text-gray-600 hover:text-[#ff385c] font-semibold transition-colors"
              >
                Modifier
              </button>
            )}
            {onDelete && (
              <button
                onClick={onDelete}
                className="text-red-500 hover:text-red-700 font-semibold transition-colors"
              >
                Supprimer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
