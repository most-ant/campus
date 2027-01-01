import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { CampusFilterBar } from './components/CampusFilterBar';
import { ItemCard } from './components/ItemCard';
import { ItemDetailModal } from './components/ItemDetailModal';
import { CreateListingModal } from './components/CreateListingModal';
import { SellerProfileModal } from './components/SellerProfileModal';
import { PriceFilterModal } from './components/PriceFilterModal';
import { UserProfileModal } from './components/UserProfileModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GoogleSignInModal } from './components/GoogleSignInModal';
import { ChatModal } from './components/ChatModal';
import { ChatInboxModal } from './components/ChatInboxModal';
import { MarketplaceConversationSummary } from './lib/chatApi';
import { MarketplaceItem } from './types';
import {
  Sparkles,
  ArrowRight,
  RotateCcw,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

const MarketplaceContent: React.FC = () => {
  const {
    filteredItems,
    likedItemIds,
    isLoading: listingsLoading,
    dataError,
    clearDataError,
  } = useMarketplace();
  const {
    currentUser,
    cloudMode,
    isLoading: authLoading,
    authError,
    clearAuthError,
  } = useAuth();

  // Modal States
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [chattingConversation, setChattingConversation] = useState<MarketplaceConversationSummary | null>(null);
  const [isChatInboxOpen, setIsChatInboxOpen] = useState(false);
  const [isCreateListingOpen, setIsCreateListingOpen] = useState(false);
  const [isPriceFilterOpen, setIsPriceFilterOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [viewingSellerId, setViewingSellerId] = useState<string | null>(
    () => new URLSearchParams(window.location.search).get('seller')
  );

  // Mobile Bottom Tab State
  const [currentTab, setCurrentTab] = useState<'home' | 'saved' | 'profile'>('home');
  const [isLightMode, setIsLightMode] = useState(
    () => localStorage.getItem('campustrade_theme') === 'light'
  );

  useEffect(() => {
    localStorage.setItem('campustrade_theme', isLightMode ? 'light' : 'dark');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', isLightMode ? '#f8fafc' : '#002B49');
  }, [isLightMode]);

  const handleOpenCreateListing = () => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    setIsCreateListingOpen(true);
  };

  const handleChatWithSeller = (item: MarketplaceItem) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    if (item.sellerId === currentUser.id) return;
    setChattingConversation({
      listingId: item.id,
      listingTitle: item.title,
      listingPriceRwf: item.priceRwf,
      otherUserName: item.seller.name,
    });
  };

  const handleOpenProfile = () => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    setIsProfileOpen(true);
  };

  const closeSellerProfile = () => {
    setViewingSellerId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('seller');
    window.history.replaceState({}, '', url);
  };

  const handleOpenSaved = () => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    setCurrentTab('saved');
  };

  return (
    <div data-theme={isLightMode ? 'light' : 'dark'} className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pb-24 md:pb-8">
      {/* Offline Status */}
      <OfflineIndicator />

      {/* Main Top Navigation */}
      <Navbar
        onOpenCreateListing={handleOpenCreateListing}
        onOpenProfile={handleOpenProfile}
        onOpenSaved={handleOpenSaved}
        onOpenChats={() => {
          if (currentUser) setIsChatInboxOpen(true);
          else setIsAuthOpen(true);
        }}
        isLightMode={isLightMode}
        onToggleTheme={() => setIsLightMode((value) => !value)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex-1 w-full space-y-6">
        {authError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            <span>{authError}</span>
            <button onClick={clearAuthError} className="font-bold underline">Dismiss</button>
          </div>
        )}
        {dataError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            <span>{dataError}</span>
            <button onClick={clearDataError} className="font-bold underline">Dismiss</button>
          </div>
        )}
        {cloudMode && authLoading && !currentUser && (
          <p role="status" className="text-sm text-slate-400">Checking your secure sign-in…</p>
        )}
        {!cloudMode && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className={`text-sm font-bold ${isLightMode ? 'text-amber-900' : 'text-amber-200'}`}>
                Accounts and listings are not connected yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Connect Supabase and Google sign-in to create your account and publish real stock. This preview does not use sample accounts or products.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="shrink-0 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Account setup
            </button>
          </div>
        )}

        {/* Student marketplace */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#002B49] via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Rwanda Campus Peer-to-Peer Exchange</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                Buy &amp; Sell University Tools at <span className="text-amber-400">Student Prices</span>.
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Compare student listings against seller-provided new-market prices, browse by campus, and chat with product owners to arrange a safe meetup. Payments are arranged directly between buyers and sellers; CampusTrade does not process them.
              </p>

              {/* Trust Pills */}
              <div className="pt-2 flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  <strong className="text-amber-300">Chat directly with sellers</strong>
                </span>

                <span className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Prices are shown; no payments handled here</span>
                </span>
              </div>
            </div>

            {/* Quick Action Box */}
            <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex flex-col gap-3 min-w-[240px] shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Listings shown:</span>
                <span className="font-mono font-bold text-amber-400">{filteredItems.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Compare prices:</span>
                <span className="font-mono font-bold text-emerald-400">Market vs student</span>
              </div>
              <button
                onClick={handleOpenCreateListing}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md shadow-amber-400/20 transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>List an Item</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>

        {/* Categories, Campuses, Condition Filters */}
        <CampusFilterBar onOpenAdvancedFilter={() => setIsPriceFilterOpen(true)} />

        {/* Listings Grid */}
        {listingsLoading ? (
          <div role="status" className="py-16 text-center rounded-3xl bg-slate-900/40 border border-slate-800 text-sm text-slate-400">
            Loading public listings…
          </div>
        ) : (currentTab === 'saved'
          ? filteredItems.filter((item) => likedItemIds.includes(item.id))
          : filteredItems
        ).length === 0 ? (
          <div className="py-12 sm:py-16 px-5 text-center rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {currentTab === 'saved'
                  ? 'No saved items yet'
                  : cloudMode ? 'Be the first to list' : 'The marketplace is getting ready'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {currentTab === 'saved'
                  ? 'Tap the heart on a listing to keep it here for later.'
                  : cloudMode
                    ? 'There are no active listings yet. Add your stock when you are ready, with clear photos, condition, and honest pricing.'
                    : 'Connect Supabase and Google sign-in to create your account, then add real products from your stock. This preview does not display sample listings.'}
              </p>
            </div>
            <button
              onClick={() => {
                if (currentTab === 'saved') setCurrentTab('home');
                else if (cloudMode) handleOpenCreateListing();
                else setIsAuthOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/40 text-xs font-bold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {currentTab === 'saved' ? 'Explore listings' : cloudMode ? 'List your first item' : 'Set up accounts'}
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {(currentTab === 'saved'
              ? filteredItems.filter((item) => likedItemIds.includes(item.id))
              : filteredItems
            ).map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onSelectItem={(item) => setSelectedItem(item)}
                onChat={(item) => handleChatWithSeller(item)}
                onViewSeller={(sellerId) => setViewingSellerId(sellerId)}
                onRequireAuth={() => setIsAuthOpen(true)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Mobile Native App Bottom Navigation */}
      <BottomNav
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenCreateListing={handleOpenCreateListing}
        onOpenProfile={handleOpenProfile}
        onOpenSaved={handleOpenSaved}
      />

      {/* Item Detail Modal */}
      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onChat={(item) => {
            setSelectedItem(null);
            handleChatWithSeller(item);
          }}
          onRequireAuth={() => setIsAuthOpen(true)}
          onViewSeller={(sellerId) => {
            setSelectedItem(null);
            setViewingSellerId(sellerId);
          }}
        />
      )}

      {isChatInboxOpen && (
        <ChatInboxModal
          onClose={() => setIsChatInboxOpen(false)}
          onOpenConversation={(conversation) => {
            setIsChatInboxOpen(false);
            setChattingConversation(conversation);
          }}
        />
      )}
      {chattingConversation && (
        <ChatModal
          conversation={chattingConversation}
          onClose={() => setChattingConversation(null)}
        />
      )}

      {/* Create Listing Modal */}
      {isCreateListingOpen && (
        <CreateListingModal
          onClose={() => setIsCreateListingOpen(false)}
          onSuccess={(itemId) => {
            // Can open new item detail
          }}
        />
      )}

      {/* Seller Profile Modal */}
      {viewingSellerId && (
        <SellerProfileModal
          sellerId={viewingSellerId}
          onClose={closeSellerProfile}
          onSelectItem={(item) => {
            setViewingSellerId(null);
            setSelectedItem(item);
          }}
        />
      )}

      {/* Price Filter Modal */}
      {isPriceFilterOpen && (
        <PriceFilterModal onClose={() => setIsPriceFilterOpen(false)} />
      )}

      {/* User Profile & Student Verification Modal */}
      {isProfileOpen && (
        <UserProfileModal onClose={() => setIsProfileOpen(false)} />
      )}

      {isAuthOpen && <GoogleSignInModal onClose={() => setIsAuthOpen(false)} />}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MarketplaceProvider>
        <MarketplaceContent />
      </MarketplaceProvider>
    </AuthProvider>
  );
}
