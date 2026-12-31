import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Server,
  Smartphone,
  Lock,
  Percent,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const FeeBreakdownModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { calculateFee } = useMarketplace();
  const [testAmount, setTestAmount] = useState<number | ''>(15000);

  const amount = typeof testAmount === 'number' ? testAmount : 0;
  const { platformFeeRwf, sellerPayoutRwf } = calculateFee(amount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Illustrative Fee Calculator</h3>
              <p className="text-[11px] text-slate-400">
                Example only — no fee is currently charged
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Mission statement */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/70 text-xs text-slate-300 space-y-2 leading-relaxed">
            <p>
              This calculator shows an example <strong className="text-amber-400">5% fee</strong> for planning only. The marketplace has no connected payment provider and does not charge or collect this fee.
            </p>
            <p className="text-slate-400 text-[11px]">
              Do not treat a listing or simulated status as escrow protection. Use the marketplace for discovery and verify goods and prices in person.
            </p>
          </div>

          {/* Allocation Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Example allocation (not currently collected)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div className="text-sm font-extrabold text-amber-400">2.5%</div>
                <div className="font-semibold text-white text-[11px]">MTN MoMo Gateway</div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Would require MTN payment processing and verified server callbacks.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="text-sm font-extrabold text-emerald-400">1.5%</div>
                <div className="font-semibold text-white text-[11px]">Campus Escrow &amp; ID</div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Would require a real identity and escrow service.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold">
                  <Server className="w-4 h-4" />
                </div>
                <div className="text-sm font-extrabold text-blue-400">1.0%</div>
                <div className="font-semibold text-white text-[11px]">Server &amp; PWA Sync</div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Would require production hosting and media storage.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Calculator */}
          <div className="p-4 rounded-2xl bg-slate-800/90 border border-amber-400/30 space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-amber-400" />
              <span>Interactive Fee Calculator</span>
            </h4>

            <div>
              <label htmlFor="fee-calculator-amount" className="mb-1 block text-xs text-slate-300">
                Enter selling price (RWF):
              </label>
              <div className="relative">
                <input
                  id="fee-calculator-amount"
                  aria-label="Selling price in Rwandan francs"
                  type="number"
                  min="0"
                  max="1000000000"
                  step="1"
                  inputMode="numeric"
                  value={testAmount}
                  onChange={(event) => setTestAmount(event.target.value === '' ? '' : Number(event.target.value))}
                  className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 pr-14 text-right font-mono text-sm font-bold text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  RWF
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-700 grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-emerald-400 font-semibold block">
                  Example 5% Fee:
                </span>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  {platformFeeRwf.toLocaleString()} RWF
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-amber-400 font-semibold block">
                  Example Net Amount:
                </span>
                <span className="text-sm font-mono font-bold text-amber-400">
                  {sellerPayoutRwf.toLocaleString()} RWF
                </span>
              </div>
            </div>
          </div>

        </div>

        <div className="p-4 bg-slate-850 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
