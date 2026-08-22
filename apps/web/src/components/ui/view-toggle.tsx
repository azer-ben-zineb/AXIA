'use client';

import React from 'react';
import { LayoutGrid, List } from 'lucide-react';

interface ViewToggleProps {
  viewMode: 'grid' | 'list';
  onViewChange: (mode: 'grid' | 'list') => void;
}

export function ViewToggle({ viewMode, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex items-center bg-gray-100 p-1 rounded-2xl border border-gray-200 shrink-0">
      <button
        type="button"
        onClick={() => onViewChange('grid')}
        title="Vue Grille"
        className={`p-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
          viewMode === 'grid'
            ? 'bg-white text-[#ff385c] shadow-sm'
            : 'text-gray-500 hover:text-[#222222]'
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
        <span className="hidden sm:inline">Grille</span>
      </button>

      <button
        type="button"
        onClick={() => onViewChange('list')}
        title="Vue Liste"
        className={`p-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
          viewMode === 'list'
            ? 'bg-white text-[#ff385c] shadow-sm'
            : 'text-gray-500 hover:text-[#222222]'
        }`}
      >
        <List className="w-4 h-4" />
        <span className="hidden sm:inline">Liste</span>
      </button>
    </div>
  );
}
