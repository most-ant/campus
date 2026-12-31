import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Ellipsis,
  Heart,
  LogOut,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sun,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { CAMPUSES } from '../data/campuses';
import { PWAInstallButton } from './PWAInstallButton';
import type { CampusId } from '../types';

interface NavbarProps {
  onOpenCreateListing: () => void;
  onOpenFeeBreakdown: () => void;
  onOpenProfile: () => void;
  onOpenSaved: () => void;
  isLightMode: boolean;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCreateListing,
  onOpenFeeBreakdown,
  onOpenProfile,
  onOpenSaved,
  isLightMode,
  onToggleTheme,
  onOpenAuth,
}) => {
  const { currentUser, cloudMode, isLoading, logout } = useAuth();
  const { searchQuery, setSearchQuery, selectedCampus, setSelectedCampus } = useMarketplace();
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCampusMenu, setShowCampusMenu] = useState(false);
  const campusMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const currentCampus = CAMPUSES.find((campus) => campus.id === selectedCampus);

  const closeMoreMenu = () => setShowMoreMenu(false);

  useEffect(() => {
    const closeMenusOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (!campusMenuRef.current?.contains(target)) setShowCampusMenu(false);
      if (!moreMenuRef.current?.contains(target)) setShowMoreMenu(false);
    };
    const closeMenusOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowCampusMenu(false);
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('pointerdown', closeMenusOnOutsideClick);
    document.addEventListener('keydown', closeMenusOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeMenusOnOutsideClick);
      document.removeEventListener('keydown', closeMenusOnEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex min-h-14 items-center gap-2 sm:min-h-16 sm:gap-3">
          <a href="/" aria-label="CampusTrade home" className="flex shrink-0 items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 font-black text-slate-950 shadow-sm sm:h-10 sm:w-10">
              CT
              <span className="absolute -bottom-1 -right-1 rounded-full bg-slate-900 px-1 text-[8px] font-black text-amber-300">RW</span>
            </span>
            <span className="hidden sm:block">
              <span className="block text-sm font-extrabold tracking-tight text-white">CampusTrade</span>
              <span className="block text-[10px] text-slate-400">Rwanda student marketplace</span>
            </span>
          </a>

          <div className="relative min-w-0" ref={campusMenuRef}>
            <button
              type="button"
              aria-expanded={showCampusMenu}
              onClick={() => setShowCampusMenu((open) => !open)}
              className="flex max-w-[145px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 sm:max-w-[180px]"
            >
              <Building2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="truncate">
                {currentCampus?.shortName || (selectedCampus === 'public' ? 'Public / Rwanda-wide' : 'All campuses')}
              </span>
              <ChevronDown aria-hidden="true" className="h-3 w-3 shrink-0 text-slate-400" />
            </button>

            {showCampusMenu && (
              <div className="absolute left-0 z-50 mt-2 max-h-[min(70vh,28rem)] w-[min(18rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 py-2 text-xs shadow-2xl">
                  <p className="border-b border-slate-800 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Browse by campus</p>
                  <button
                    type="button"
                    onClick={() => { setSelectedCampus('all'); setShowCampusMenu(false); }}
                    className={`w-full px-3 py-2.5 text-left hover:bg-slate-800 ${selectedCampus === 'all' ? 'font-bold text-amber-300' : 'text-slate-300'}`}
                  >
                    All campuses
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedCampus('public'); setShowCampusMenu(false); }}
                    className={`w-full px-3 py-2.5 text-left hover:bg-slate-800 ${selectedCampus === 'public' ? 'font-bold text-amber-300' : 'text-slate-300'}`}
                  >
                    Public / Rwanda-wide
                  </button>
                  {CAMPUSES.map((campus) => (
                    <button
                      type="button"
                      key={campus.id}
                      onClick={() => { setSelectedCampus(campus.id as CampusId); setShowCampusMenu(false); }}
                      className={`flex w-full flex-col px-3 py-2.5 text-left hover:bg-slate-800 ${selectedCampus === campus.id ? 'font-bold text-amber-300' : 'text-slate-300'}`}
                    >
                      <span>{campus.name}</span>
                      <span className="mt-0.5 text-[10px] text-slate-400">{campus.location}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="relative hidden min-w-0 max-w-xl flex-1 md:block">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search marketplace listings"
              placeholder="Search products, course codes…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenCreateListing}
              className="hidden items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm hover:bg-amber-300 md:flex"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Sell an item
            </button>
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                aria-label="More options"
                aria-expanded={showMoreMenu}
                onClick={() => setShowMoreMenu((open) => !open)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                <Ellipsis aria-hidden="true" className="h-5 w-5" />
              </button>
              {showMoreMenu && (
                <div className="absolute right-0 z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-700 bg-slate-900 p-2 text-sm shadow-2xl">
                    <div className="border-b border-slate-800 px-3 py-3">
                      {currentUser ? (
                        <>
                          <p className="truncate font-bold text-white">{currentUser.name}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-400">{currentUser.email}</p>
                        </>
                      ) : (
                        <p className="font-semibold text-slate-200">
                          {isLoading ? 'Checking your account…' : 'Browsing as a guest'}
                        </p>
                      )}
                    </div>
                    {currentUser ? (
                      <>
                        <button
                          type="button"
                          onClick={() => { onOpenProfile(); closeMoreMenu(); }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-200 hover:bg-slate-800"
                        >
                          <UserCircle className="h-4 w-4 text-amber-400" />
                          Your profile and payout details
                        </button>
                        <button
                          type="button"
                          onClick={() => { void logout(); closeMoreMenu(); }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-200 hover:bg-slate-800"
                        >
                          <LogOut className="h-4 w-4 text-slate-400" />
                          Sign out
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { onOpenAuth(); closeMoreMenu(); }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-bold text-amber-300 hover:bg-slate-800"
                      >
                        <UserCircle className="h-4 w-4" />
                        {cloudMode ? 'Sign in or create account' : 'Account setup'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { onOpenSaved(); closeMoreMenu(); }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-200 hover:bg-slate-800"
                    >
                      <Heart className="h-4 w-4 text-rose-400" />
                      Saved items
                    </button>
                    <button
                      type="button"
                      onClick={onToggleTheme}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-200 hover:bg-slate-800"
                    >
                      {isLightMode ? <Moon className="h-4 w-4 text-amber-300" /> : <Sun className="h-4 w-4 text-amber-300" />}
                      Switch to {isLightMode ? 'dark' : 'light'} mode
                    </button>
                    <div className="px-3 py-2">
                      <PWAInstallButton variant="compact" />
                    </div>
                    <button
                      type="button"
                      onClick={() => { onOpenFeeBreakdown(); closeMoreMenu(); }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-300 hover:bg-slate-800"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Illustrative fee example
                    </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pb-2.5 md:hidden">
          <div className="relative">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search marketplace listings"
              placeholder="Search products, books, course codes…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
