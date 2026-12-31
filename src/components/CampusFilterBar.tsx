import React from 'react';
import {
  BookOpen,
  Laptop,
  Compass,
  Home,
  FileText,
  PenTool,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ItemCategory, ItemCondition } from '../types';

const CATEGORIES: { id: ItemCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'all', label: 'All Items', icon: Layers },
  { id: 'textbooks', label: 'Textbooks', icon: BookOpen },
  { id: 'electronics', label: 'Tech & Calculators', icon: Laptop },
  { id: 'lab_tools', label: 'Lab & Drafting Tools', icon: Compass },
  { id: 'dorm', label: 'Dorm Essentials', icon: Home },
  { id: 'summaries', label: 'Past Papers & Notes', icon: FileText },
  { id: 'stationery', label: 'Stationery', icon: PenTool },
];

export const CampusFilterBar: React.FC<{
  onOpenAdvancedFilter: () => void;
}> = ({ onOpenAdvancedFilter }) => {
  const {
    selectedCategory,
    setSelectedCategory,
    selectedCondition,
    setSelectedCondition,
    sortBy,
    setSortBy,
    filteredItems,
  } = useMarketplace();

  return (
    <div className="space-y-3">
      {/* Category Horizontal Scroll Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20 font-bold scale-[1.02]'
                  : 'bg-slate-800/80 hover:bg-slate-850 text-slate-300 border border-slate-700/80 hover:border-slate-600'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Condition, sorting, and price controls */}
      <div className="flex flex-col gap-2.5 pt-1 text-xs text-slate-300">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {/* Condition selector */}
          <select
            aria-label="Filter by item condition"
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value as ItemCondition | 'all')}
            className="min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-[11px] text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400 sm:py-1"
          >
            <option value="all">Any Condition</option>
            <option value="Brand New">Brand New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair / Well-Used">Fair / Well-Used</option>
          </select>

          {/* Sort By selector */}
          <select
            aria-label="Sort listings"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recommended' | 'price_low' | 'price_high' | 'newest')}
            className="min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-[11px] text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400 sm:py-1"
          >
            <option value="recommended">Featured / Match</option>
            <option value="price_low">Price: Low to High (Budget)</option>
            <option value="price_high">Price: High to Low</option>
            <option value="newest">Recently Listed</option>
          </select>

          {/* Filter Modal trigger */}
          <button
            onClick={onOpenAdvancedFilter}
            className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-[11px] text-slate-300 transition hover:bg-slate-750 sm:py-1"
            title="Filter by Price range & more"
          >
            <SlidersHorizontal className="w-3 h-3 text-amber-400" />
            <span className="hidden sm:inline">Price</span>
          </button>

          <span className="col-span-2 text-right text-[11px] font-medium text-slate-400 sm:col-span-1 sm:pl-1">
            <strong className="text-white">{filteredItems.length}</strong> items
          </span>
        </div>
      </div>
    </div>
  );
};
