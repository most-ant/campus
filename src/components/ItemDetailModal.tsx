import React, { useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { MarketplaceItem } from '../types';
import { CAMPUSES } from '../data/campuses';
import { useAuth } from '../context/AuthContext';

interface ItemDetailModalProps {
  item: MarketplaceItem | null;
  onClose: () => void;
  onPayMomo: (item: MarketplaceItem) => void;
  onViewSeller: (sellerId: string) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  onClose,
  onPayMomo,
  onViewSeller,
}) => {
  const { currentUser } = useAuth();
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);

  if (!item) return null;

  const campus = CAMPUSES.find((c) => c.id === item.campusId);
  const discountPercent =
    item.originalRetailRwf > item.priceRwf
      ? Math.round(((item.originalRetailRwf - item.priceRwf) / item.originalRetailRwf) * 100)
      : null;

  const isMyListing = currentUser?.id === item.sellerId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 overflow-hidden my-6">
        {/* Header bar */}
        <div className="px-6 py-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              {item.category.replace('_', ' ')}
            </span>
            {item.courseCode && (
              <span className="text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30">
                {item.courseCode}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Image gallery */}
          <div className="space-y-3">
            <div className="relative h-64 sm:h-80 w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
              <img
                src={item.images[selectedImgIndex] || item.images[0]}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-xs font-bold text-slate-200 border border-slate-700">
                  {item.condition}
                </span>
                {discountPercent && discountPercent > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-black shadow-md">
                    {discountPercent}% below reference
                  </span>
                )}
              </div>
            </div>

            {item.images.length > 1 && (
              <div className="flex gap-2">
                {item.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImgIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                      selectedImgIndex === idx ? 'border-amber-400' : 'border-slate-800 opacity-60'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title and Campus Meta */}
          <div>
            <h2 className="text-xl font-extrabold text-white leading-snug">{item.title}</h2>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1 font-semibold text-amber-300 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{item.campusId === 'public' ? 'Public listing - Rwanda-wide' : campus?.name || 'Rwandan campus'}</span>
              </span>
              <span className="flex items-center gap-1 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>Listed {new Date(item.createdAt).toLocaleDateString()}</span>
              </span>
            </div>
          </div>

          {/* Student price compared with seller-provided market reference */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-850 border border-slate-700 p-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Seller's asking price</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-amber-400">
                    {item.priceRwf.toLocaleString()}
                  </span>
                  <span className="text-sm font-bold text-amber-300">RWF</span>
                </div>
              </div>

              {item.originalRetailRwf > item.priceRwf && (
                <div className="text-right">
                  <span className="text-xs text-slate-400">Seller's new-market reference</span>
                  <div className="text-sm line-through text-slate-500 font-medium">
                    {item.originalRetailRwf.toLocaleString()} RWF
                  </div>
                  <div className="text-xs font-bold text-emerald-400">
                    You save {(item.originalRetailRwf - item.priceRwf).toLocaleString()} RWF!
                  </div>
                </div>
              )}
            </div>
            <p className="border-t border-slate-700/80 pt-3 text-[11px] text-slate-400 leading-relaxed">
                Compare the seller-provided new-market reference before buying. Check the real market price and condition in person; this reference has not been independently verified.
              </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Item Condition &amp; Student Notes
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
              {item.description}
            </p>
          </div>

          {/* Safe Campus Meetup Point */}
          <div className="rounded-2xl bg-amber-400/10 border border-amber-400/30 p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-white">
                {item.campusId === 'public' ? 'Suggested Public Meetup / Area' : 'Suggested Campus Meetup Point'}
              </h5>
              <p className="text-xs text-amber-300 font-semibold mt-0.5">{item.suggestedMeetup}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                {item.campusId === 'public'
                  ? 'Agree on a safe, public place and meet in daylight for the handover.'
                  : 'Meet in daylight inside official university public grounds for safe peer-to-peer handover.'}
              </p>
            </div>
          </div>

          {/* Seller Profile Card & Rating */}
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={item.seller.avatar}
                  alt={item.seller.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-amber-400/40"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{item.seller.name}</h4>
                  </div>
                  <p className="text-xs text-slate-400">{item.seller.major}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onViewSeller(item.sellerId);
                }}
                className="text-xs text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
              >
                View Full Profile
              </button>
            </div>

            <p className="border-t border-slate-700/60 pt-2 text-[11px] text-slate-400">
              {item.seller.reputation.completedDeals} listing{item.seller.reputation.completedDeals === 1 ? '' : 's'} marked sold. Ratings are not connected.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-850 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled
            title="Buyer-seller messaging is not connected yet"
            className="flex-1 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-2 disabled:cursor-not-allowed"
          >
            <MessageSquare className="w-4 h-4 text-amber-400" />
            <span>Messaging unavailable</span>
          </button>

          {item.status === 'available' ? (
            <button
              onClick={() => {
                onClose();
                onPayMomo(item);
              }}
              disabled={isMyListing}
              className={`flex-1 py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-amber-400/20 transition active:scale-98 cursor-pointer ${
                isMyListing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-[#FFCC00] hover:bg-[#ffdb33] text-[#002B49]'
              }`}
            >
              <span>Payment setup pending</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          ) : item.status === 'completed' ? (
            <div className="px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs text-center">
              Sold out
            </div>
          ) : (
            <div className="px-4 py-3 rounded-2xl bg-amber-400/20 border border-amber-400/40 text-amber-300 font-bold text-xs text-center">
              Reserved
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
