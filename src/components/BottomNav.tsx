import React from 'react';
import { Heart, Home, Plus, UserCircle } from 'lucide-react';

interface BottomNavProps {
  currentTab: 'home' | 'saved' | 'profile';
  setCurrentTab: (tab: 'home' | 'saved' | 'profile') => void;
  onOpenCreateListing: () => void;
  onOpenProfile: () => void;
  onOpenSaved: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  setCurrentTab,
  onOpenCreateListing,
  onOpenProfile,
  onOpenSaved,
}) => {
  return (
    <nav aria-label="Main navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center justify-around shadow-2xl">
      <button
        type="button"
        aria-current={currentTab === 'home' ? 'page' : undefined}
        onClick={() => setCurrentTab('home')}
        className={`flex flex-col items-center gap-1 transition ${
          currentTab === 'home' ? 'text-amber-400 font-bold' : 'text-slate-400'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px]">Explore</span>
      </button>

      <button
        type="button"
        aria-current={currentTab === 'saved' ? 'page' : undefined}
        onClick={onOpenSaved}
        className={`flex flex-col items-center gap-1 transition ${
          currentTab === 'saved' ? 'text-amber-400 font-bold' : 'text-slate-400'
        }`}
      >
        <Heart className={`w-5 h-5 ${currentTab === 'saved' ? 'fill-current' : ''}`} />
        <span className="text-[10px]">Saved</span>
      </button>

      {/* Floating Sell Material Button */}
      <button
        onClick={onOpenCreateListing}
        type="button"
        className="-mt-5 flex flex-col items-center group cursor-pointer"
      >
        <div className="w-12 h-12 rounded-full bg-amber-400 group-hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-400/30 transition active:scale-95">
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </div>
        <span className="text-[10px] font-bold text-amber-400 mt-0.5">Sell</span>
      </button>

      <button
        type="button"
        aria-current={currentTab === 'profile' ? 'page' : undefined}
        onClick={() => {
          setCurrentTab('profile');
          onOpenProfile();
        }}
        className={`flex flex-col items-center gap-1 transition ${
          currentTab === 'profile' ? 'text-amber-400 font-bold' : 'text-slate-400'
        }`}
      >
        <UserCircle className="w-5 h-5" />
        <span className="text-[10px]">Profile</span>
      </button>
    </nav>
  );
};
