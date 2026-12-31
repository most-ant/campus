import React, { useState } from 'react';
import {
  Star,
  MapPin,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Clock,
  Heart,
} from 'lucide-react';
import { MarketplaceItem } from '../types';
import { CAMPUSES } from '../data/campuses';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';

interface ItemCardProps {
  item: MarketplaceItem;
  onSelectItem: (item: MarketplaceItem) => void;
  onPayMomo: (item: MarketplaceItem) => void;
  onViewSeller: (sellerId: string) => void;
  onRequireAuth: () => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onSelectItem,
  onPayMomo,
  onViewSeller,
  onRequireAuth,
}) => {
  const { likedItemIds, toggleFavorite, markItemSold } = useMarketplace();
  const { currentUser, cloudMode } = useAuth();
  const [isMarkingSold, setIsMarkingSold] = useState(false);
  const [saleError, setSaleError] = useState('');

  const campus = CAMPUSES.find((c) => c.id === item.campusId);
  const locationName = item.campusId === 'public' ? 'Public / Rwanda-wide' : campus?.shortName || 'Campus';
  const discountPercent =
    item.originalRetailRwf > item.priceRwf
      ? Math.round(((item.originalRetailRwf - item.priceRwf) / item.originalRetailRwf) * 100)
      : null;

  const isMyListing = currentUser?.id === item.sellerId;
  const isFavorite = likedItemIds.includes(item.id);

  return (
    <div className="group relative rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/50 transition-all duration-200 overflow-hidden flex flex-col shadow-lg hover:shadow-2xl hover:shadow-amber-500/5">
      {/* Top Image & Badges */}
      <div
        onClick={() => onSelectItem(item)}
        className="relative h-36 w-full overflow-hidden bg-slate-900 cursor-pointer sm:h-48"
      >
        <img
          src={item.images[0] || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

        {/* Condition & Discount badges top */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md text-[10px] font-bold text-slate-200 border border-slate-700">
            {item.condition}
          </span>
          {discountPercent && discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold shadow-sm">
              {discountPercent}% below reference
            </span>
          )}
        </div>

        {/* Status indicator */}
        <div className="absolute top-2.5 right-2.5">
          {item.status === 'in_escrow' ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center gap-1 shadow-md animate-pulse">
              <Clock className="w-3 h-3" />
              Reserved
            </span>
          ) : item.status === 'completed' ? (
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold border border-slate-700">
              Sold Out
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold backdrop-blur-md">
              Available
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label={isFavorite ? `Remove ${item.title} from saved items` : `Save ${item.title}`}
          aria-pressed={isFavorite}
          onClick={(event) => {
            event.stopPropagation();
            if (!currentUser) onRequireAuth();
            else void toggleFavorite(item.id);
          }}
          className="absolute top-12 right-2.5 w-9 h-9 rounded-full bg-slate-950/85 text-white flex items-center justify-center border border-white/20 hover:text-rose-300 transition"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-400 text-rose-400' : ''}`} />
        </button>

        {/* Campus & Course Code on bottom of image */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs text-white">
          <span className="flex items-center gap-1 text-[11px] font-semibold bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md border border-slate-800">
            <MapPin className="w-3 h-3 text-amber-400" />
            <span>{locationName}</span>
          </span>
          {item.courseCode && (
            <span className="text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-md border border-amber-400/30">
              {item.courseCode}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div>
          <h3
            onClick={() => onSelectItem(item)}
            className="text-sm font-bold text-white line-clamp-2 hover:text-amber-300 cursor-pointer transition"
          >
            {item.title}
          </h3>

          <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Asking price and seller-provided market reference */}
        <div className="mt-3 pt-3 border-t border-slate-700/60">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-extrabold text-amber-400 tracking-tight">
                  {item.priceRwf.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-amber-300">RWF</span>
              </div>
              {item.originalRetailRwf > item.priceRwf && (
                <div className="text-[10px] text-slate-400 line-through">
                  Seller's new-market reference: {item.originalRetailRwf.toLocaleString()} RWF
                </div>
              )}
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400">Student asking price</span>
            </div>
          </div>

          {/* Seller Snapshot */}
          <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-700/40 text-xs">
            <button
              onClick={() => onViewSeller(item.sellerId)}
              className="flex items-center gap-2 group/seller cursor-pointer text-left"
            >
              <img
                src={item.seller.avatar}
                alt={item.seller.name}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-600 group-hover/seller:ring-amber-400 transition"
              />
              <div className="truncate max-w-[120px]">
                <span className="font-semibold text-slate-300 group-hover/seller:text-amber-300 block truncate text-[11px]">
                  {item.seller.name}
                </span>
                <span className="text-[9px] text-slate-400 block truncate">
                  {item.seller.major}
                </span>
              </div>
            </button>

            {cloudMode ? (
            <span className="text-[10px] text-slate-400">
              {item.seller.reputation.completedDeals} sold
            </span>
            ) : (
              <div className="flex items-center gap-1 text-amber-400 font-bold text-[11px]">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{item.seller.reputation.averageRating.toFixed(1)}</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  ({item.seller.reputation.totalReviews})
                </span>
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled
              title="Buyer-seller messaging is not connected yet"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-700/70 px-2 py-2 text-[10px] font-semibold text-slate-300 disabled:cursor-not-allowed"
            >
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
              <span>Chat unavailable</span>
            </button>

            {isMyListing && item.status === 'available' ? (
              <button
                type="button"
                disabled={isMarkingSold}
                onClick={async () => {
                  setSaleError('');
                  setIsMarkingSold(true);
                  try {
                    await markItemSold(item.id);
                  } catch (error) {
                    setSaleError(error instanceof Error ? error.message : 'Could not mark this item sold.');
                  } finally {
                    setIsMarkingSold(false);
                  }
                }}
                className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2 py-2 text-[10px] font-bold text-emerald-300 disabled:cursor-wait disabled:opacity-60"
              >
                {isMarkingSold ? 'Updating…' : 'Mark as sold'}
              </button>
            ) : item.status === 'available' ? (
              <button
                onClick={() => onPayMomo(item)}
                disabled={isMyListing}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer ${
                  isMyListing
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-400/20'
                }`}
              >
                <span className="text-[11px]">Payment info</span>
                <ArrowRight className="w-3 h-3 stroke-[2.5]" />
              </button>
            ) : item.status === 'in_escrow' ? (
              <button
                onClick={() => onSelectItem(item)}
                className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold cursor-pointer"
              >
                <span>View Escrow</span>
              </button>
            ) : (
              <button
                disabled
                className="flex items-center justify-center py-2 px-2 rounded-xl bg-slate-800 text-slate-500 text-xs font-medium cursor-not-allowed"
              >
                Sold
              </button>
            )}
          </div>
          {saleError && <p role="alert" className="mt-2 text-[10px] text-rose-400">{saleError}</p>}
        </div>
      </div>
    </div>
  );
};
