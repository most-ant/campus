import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Share2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { CAMPUSES } from '../data/campuses';
import { MarketplaceItem } from '../types';
import { fetchPublicProfile } from '../lib/marketplaceApi';

interface SellerProfileModalProps {
  sellerId: string | null;
  onClose: () => void;
  onSelectItem: (item: MarketplaceItem) => void;
}

export const SellerProfileModal: React.FC<SellerProfileModalProps> = ({
  sellerId,
  onClose,
  onSelectItem,
}) => {
  const { getUserById, cloudMode } = useAuth();
  const { items } = useMarketplace();
  const [shareMessage, setShareMessage] = useState('');
  const [remoteProfile, setRemoteProfile] = useState<ReturnType<typeof getUserById>>(undefined);
  const [profileError, setProfileError] = useState('');
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  useEffect(() => {
    if (!cloudMode || !sellerId) return;
    let active = true;
    setRemoteProfile(undefined);
    setIsLoadingProfile(true);
    setProfileError('');
    void fetchPublicProfile(sellerId)
      .then((profile) => {
        if (active) {
          setRemoteProfile(profile || undefined);
          if (!profile) setProfileError('This profile was not found.');
        }
      })
      .catch((error: unknown) => {
        if (active) setProfileError(error instanceof Error ? error.message : 'Could not load this profile.');
      })
      .finally(() => {
        if (active) setIsLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, [cloudMode, sellerId]);

  if (!sellerId) return null;

  const user = getUserById(sellerId) || items.find((item) => item.sellerId === sellerId)?.seller || remoteProfile;
  if (!user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
        <div role="dialog" aria-modal="true" className="rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center">
          <p className="text-sm text-white">{isLoadingProfile ? 'Loading public profile…' : 'This profile is not available.'}</p>
          {(profileError || !cloudMode) && (
            <p className="mt-2 text-xs text-slate-400">{profileError || 'Public profiles need a shared account service to work across devices.'}</p>
          )}
          {!isLoadingProfile && <button onClick={onClose} className="mt-4 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950">Close</button>}
        </div>
      </div>
    );
  }

  const campus = CAMPUSES.find((c) => c.id === user.campusId);
  const sellerItems = items.filter((i) => i.sellerId === user.id && i.status === 'available');
  const handleShareProfile = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('seller', user.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setShareMessage('Profile link copied');
    } catch {
      setShareMessage('Could not copy link. Allow clipboard access and try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 overflow-hidden my-6">
        {/* Banner with Rwandan Campus pattern */}
        <div className="h-28 bg-gradient-to-r from-[#002B49] via-[#003b63] to-[#00233b] relative px-6 flex items-end justify-between border-b border-slate-800">
          <div className="absolute top-3 right-3">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-950/60 hover:bg-slate-950 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Profile Card Header */}
        <div className="px-6 pb-4 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 -mt-12">
            <div className="flex items-end gap-3.5">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-slate-900 border-2 border-amber-400/50 shadow-xl"
              />
              <div className="mb-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-white">{user.name}</h3>
                </div>
                <p className="text-xs text-slate-400 font-medium">{user.major}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleShareProfile}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
          {shareMessage && <p role="status" className="mt-2 text-[11px] text-emerald-400">{shareMessage}</p>}

          {/* Meta bar */}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span className="flex items-center gap-1 text-amber-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>{campus?.name || 'Rwandan Campus'}</span>
            </span>
            <span>•</span>
            <span className="text-slate-400">{user.yearOfStudy}</span>
            <span>•</span>
            <span className="text-slate-400">{user.joinedDate}</span>
            <span>•</span>
            <span className="text-emerald-400">{user.reputation.completedDeals} listings sold</span>
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">Available items</h4>
              <span className="text-xs text-slate-400">{sellerItems.length}</span>
            </div>
            <div className="mt-3 max-h-72 space-y-3 overflow-y-auto">
              <>
                {sellerItems.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">
                    No active items listed right now.
                  </p>
                ) : (
                  sellerItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        onClose();
                        onSelectItem(item);
                      }}
                      className="p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between gap-3 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-white line-clamp-1">{item.title}</h4>
                          <span className="text-[10px] text-slate-400">{item.condition}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-amber-400">
                          {item.priceRwf.toLocaleString()} RWF
                        </span>
                        <div className="text-[9px] text-emerald-400">
                          {item.campusId === 'public' ? 'Public / Rwanda-wide' : 'Campus listing'}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
