'use client';

import React, { useState } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';

interface VaultSearchBarProps {
  onSearch: (query: string, categoryId?: string) => void;
  categories?: Array<{ id: string; name: string }>;
  initialQuery?: string;
  initialCategory?: string;
}

export function VaultSearchBar({
  onSearch,
  categories = [],
  initialQuery = '',
  initialCategory = '',
}: VaultSearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSearch(query, selectedCategory || undefined);
  };

  const handleClear = () => {
    setQuery('');
    setSelectedCategory('');
    onSearch('', undefined);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white border border-gray-200 rounded-full p-2 pl-6 shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-3 w-full max-w-3xl mx-auto"
    >
      {/* Search Input */}
      <div className="flex-1 flex items-center gap-3">
        <Search className="w-5 h-5 text-[#ff385c]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un serveur, compte bancaire, SMTP, clé API..."
          className="w-full text-sm text-[#222222] placeholder-gray-400 bg-transparent focus:outline-none font-medium"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="h-6 w-px bg-gray-200 hidden sm:block" />

      {/* Category Dropdown */}
      <div className="relative hidden md:flex items-center">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="appearance-none bg-transparent pr-8 pl-3 text-xs font-semibold text-gray-700 focus:outline-none cursor-pointer"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 pointer-events-none" />
      </div>

      {/* Action Button */}
      <button
        type="submit"
        className="airbnb-btn-primary flex items-center justify-center p-3 rounded-full text-white shadow-md hover:shadow-lg transition-all"
      >
        <Search className="w-4 h-4" />
      </button>
    </form>
  );
}
