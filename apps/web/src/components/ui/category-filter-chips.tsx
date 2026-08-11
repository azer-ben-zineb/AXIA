'use client';

import React from 'react';
import {
  Server,
  Landmark,
  Mail,
  Globe,
  AppWindow,
  KeyRound,
  Shield,
  FolderSync,
  Cloud,
  Webhook,
  Key,
  Layers,
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  Server,
  Landmark,
  Mail,
  Globe,
  AppWindow,
  KeyRound,
  Shield,
  FolderSync,
  Cloud,
  Webhook,
  Key,
  Layers,
};

interface CategoryFilterChipsProps {
  categories: Array<{
    id: string;
    name: string;
    icon?: string;
    color?: string;
  }>;
  selectedCategoryId?: string;
  onSelectCategory: (categoryId?: string) => void;
}

export function CategoryFilterChips({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: CategoryFilterChipsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      {/* "All Categories" Pill */}
      <button
        type="button"
        onClick={() => onSelectCategory(undefined)}
        className={`airbnb-chip whitespace-nowrap transition-all ${
          !selectedCategoryId ? 'active-primary shadow-sm' : ''
        }`}
      >
        <Layers className="w-4 h-4" />
        <span>Tous les coffres</span>
      </button>

      {/* Category Pills */}
      {categories.map((cat) => {
        const IconComponent = ICON_MAP[cat.icon || ''] || Shield;
        const isSelected = selectedCategoryId === cat.id;

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`airbnb-chip whitespace-nowrap transition-all ${
              isSelected ? 'active-primary shadow-sm' : ''
            }`}
          >
            <IconComponent
              className="w-4 h-4"
              style={{ color: isSelected ? '#ff385c' : cat.color || '#666666' }}
            />
            <span>{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
