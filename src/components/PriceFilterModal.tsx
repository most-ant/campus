import React, { useState } from 'react';
import { X, SlidersHorizontal, Check } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const PriceFilterModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { priceRange, setPriceRange, selectedCondition, setSelectedCondition } = useMarketplace();
  const [customMaxPrice, setCustomMaxPrice] = useState<number | ''>(priceRange[1]);

  const QUICK_BUDGETS = [
    { label: 'All Prices', min: 0, max: 150000 },
    { label: 'Under 5,000 RWF (Budget / Notes)', min: 0, max: 5000 },
    { label: '5,000 - 15,000 RWF (Lab tools & books)', min: 5000, max: 15000 },
    { label: '15,000 - 35,000 RWF (Calculators & Dorm)', min: 15000, max: 35000 },
    { label: '35,000+ RWF (Tech & Monitors)', min: 35000, max: 150000 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 overflow-hidden my-6">
        <div className="px-5 py-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Filter by Price &amp; Budget</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-300 block mb-2">Student Budget Presets:</label>
            <div className="space-y-1.5">
              {QUICK_BUDGETS.map((b, i) => {
                const isSelected = priceRange[0] === b.min && priceRange[1] === b.max;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setPriceRange([b.min, b.max]);
                      setCustomMaxPrice(b.max);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400/20 text-amber-300 font-bold border border-amber-400/40'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                    }`}
                  >
                    <span>{b.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <label htmlFor="custom-max-price" className="font-bold text-slate-300 block mb-2">
              Custom Max Price (RWF):
            </label>
            <div className="relative">
              <input
                id="custom-max-price"
                aria-label="Custom maximum price in Rwandan francs"
                type="number"
                min="0"
                max="1000000000"
                step="1"
                inputMode="numeric"
                value={customMaxPrice}
                onChange={(event) => {
                  const value = event.target.value === '' ? '' : Number(event.target.value);
                  setCustomMaxPrice(value);
                  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
                    setPriceRange([Math.min(priceRange[0], value), value]);
                  }
                }}
                className="w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2.5 pr-14 font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                RWF
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              Apply Filter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
