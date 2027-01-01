import React, { useState } from 'react';
import { X, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { CAMPUSES } from '../data/campuses';

export const UserProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser, updateProfile } = useAuth();
  const { items } = useMarketplace();

  const [majorEdit, setMajorEdit] = useState(currentUser?.major || '');
  const [isEditing, setIsEditing] = useState(false);
  const [profileLinkMessage, setProfileLinkMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  if (!currentUser) return null;

  const campus = CAMPUSES.find((c) => c.id === currentUser.campusId);
  const myItems = items.filter((i) => i.sellerId === currentUser.id);

  const handleSaveProfile = async () => {
    setProfileError('');
    try {
      await updateProfile({
        major: majorEdit,
      });
      setIsEditing(false);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Could not save profile changes.');
    }
  };

  const handleShareProfile = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('seller', currentUser.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setProfileLinkMessage('Public profile link copied');
    } catch {
      setProfileLinkMessage('Could not copy link. Copy this URL from your browser after opening your public profile.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        <div className="px-6 py-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white">Your Campus Account</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* Header user card */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-400/50"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-base font-black text-white truncate">{currentUser.name}</h4>
              </div>
              <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
              <p className="text-xs text-amber-400 font-semibold mt-1">
                {campus?.name || 'Rwandan Campus'}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-800/50 p-3">
            <div>
              <p className="text-xs font-bold text-white">Share your seller profile</p>
              <p className="text-[11px] text-slate-400">
                Visitors can see your public profile and active listings.
              </p>
              {profileLinkMessage && <p role="status" className="text-[11px] text-emerald-400 mt-1">{profileLinkMessage}</p>}
            </div>
            <button
              type="button"
              onClick={handleShareProfile}
              className="shrink-0 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Copy profile link
            </button>
          </div>

          {/* Profile details */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-white">Profile details</h4>
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3 h-3" />
                <span>{isEditing ? 'Cancel' : 'Edit'}</span>
              </button>
            </div>
            {isEditing ? (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Degree / Course</label>
                  <input
                    type="text"
                    value={majorEdit}
                    onChange={(e) => setMajorEdit(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                {profileError && <p role="alert" className="text-xs text-rose-400">{profileError}</p>}
                <button
                  onClick={handleSaveProfile}
                  className="w-full py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  Save Changes
                </button>
              </div>
            ) : (
              <p className="pt-1 text-xs text-slate-400">{currentUser.major}</p>
            )}
          </div>

          {/* Listings count snapshot */}
          <div className="grid grid-cols-1 gap-3 text-center text-xs">
            <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-800">
              <span className="text-lg font-black text-amber-400">{myItems.length}</span>
              <span className="text-[11px] text-slate-400 block">Your active listings</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
