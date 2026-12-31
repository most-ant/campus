import React from 'react';
import { AlertTriangle, LockKeyhole, Smartphone, X } from 'lucide-react';
import { MarketplaceItem } from '../types';

interface MomoPaymentModalProps {
  item: MarketplaceItem | null;
  onClose: () => void;
}

export const MomoPaymentModal: React.FC<MomoPaymentModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 overflow-hidden"
      >
        <div className="bg-[#FFCC00] text-[#002B49] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone className="w-6 h-6" />
            <div>
              <h2 id="checkout-title" className="font-extrabold text-base">MTN MoMo checkout</h2>
              <p className="text-xs font-medium">Secure payment is not available yet</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-black/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-800 p-3">
            <img src={item.images[0]} alt="" className="w-14 h-14 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{item.title}</p>
              <p className="text-xs text-slate-400">Seller: {item.seller.name}</p>
              <p className="text-sm font-extrabold text-amber-400">{item.priceRwf.toLocaleString()} RWF</p>
            </div>
          </div>

          <div role="alert" className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Checkout is not connected
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              No payment has been requested or made. Do not enter or share your MoMo PIN on this site.
              A verified server-side MTN payment integration is required before checkout can be enabled.
            </p>
          </div>

          <div className="flex items-start gap-2 text-xs text-slate-400">
            <LockKeyhole className="w-4 h-4 text-slate-300 shrink-0" />
            <p>
              Buyer-seller messaging and secure checkout are not connected yet. Do not treat any off-site
              transfer as escrow-protected.
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm transition"
          >
            Back to listing
          </button>
        </div>
      </section>
    </div>
  );
};
