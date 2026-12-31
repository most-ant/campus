import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  MarketplaceItem,
  ItemCategory,
  ItemCondition,
  CampusId,
} from '../types';
import { isValidMtnNumber, useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';
import {
  createPublicListing,
  fetchFavoriteListingIds,
  fetchPublicListings,
  removeFavorite,
  markPublicListingSold,
  saveFavorite,
} from '../lib/marketplaceApi';

export interface FeeBreakdown {
  itemPriceRwf: number;
  platformFeeRwf: number; // 5%
  sellerPayoutRwf: number; // 95%
  feePercentage: number;
}

interface MarketplaceContextType {
  items: MarketplaceItem[];
  filteredItems: MarketplaceItem[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: ItemCategory;
  setSelectedCategory: (cat: ItemCategory) => void;
  selectedCampus: CampusId | 'public' | 'all';
  setSelectedCampus: (campus: CampusId | 'public' | 'all') => void;
  selectedCondition: ItemCondition | 'all';
  setSelectedCondition: (cond: ItemCondition | 'all') => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  sortBy: 'recommended' | 'price_low' | 'price_high' | 'newest';
  setSortBy: (sort: 'recommended' | 'price_low' | 'price_high' | 'newest') => void;

  // Items Actions
  addItem: (
    item: Omit<MarketplaceItem, 'id' | 'createdAt' | 'status' | 'seller' | 'images'> & { images: File[] }
  ) => Promise<MarketplaceItem>;
  getItemById: (id: string) => MarketplaceItem | undefined;
  likedItemIds: string[];
  toggleFavorite: (itemId: string) => Promise<void>;
  markItemSold: (itemId: string) => Promise<void>;
  isLoading: boolean;
  dataError: string | null;
  clearDataError: () => void;

  // Fee calculation
  calculateFee: (priceRwf: number) => FeeBreakdown;

}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const isCloudMode = supabase !== null;
  const [isLoading, setIsLoading] = useState(isCloudMode);
  const [dataError, setDataError] = useState<string | null>(null);

  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [favoritesByUser, setFavoritesByUser] = useState<Record<string, string[]>>({});

  useEffect(() => {
    for (const key of [
      'campustrade_items',
      'campustrade_reviews',
      'campustrade_conversations',
      'campustrade_messages',
      'campustrade_favorites',
    ]) {
      localStorage.removeItem(key);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    setIsLoading(true);
    void fetchPublicListings()
      .then((nextItems) => {
        if (active) setItems(nextItems);
      })
      .catch((error: unknown) => {
        if (active) setDataError(error instanceof Error ? error.message : 'Could not load listings.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!supabase || !currentUser) {
      setFavoritesByUser({});
      return;
    }
    let active = true;
    void fetchFavoriteListingIds(currentUser.id)
      .then((ids) => {
        if (active) setFavoritesByUser({ [currentUser.id]: ids });
      })
      .catch((error: unknown) => {
        if (active) setDataError(error instanceof Error ? error.message : 'Could not load saved listings.');
      });
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory>('all');
  const [selectedCampus, setSelectedCampus] = useState<CampusId | 'public' | 'all'>('all');
  const [selectedCondition, setSelectedCondition] = useState<ItemCondition | 'all'>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 150000]);
  const [sortBy, setSortBy] = useState<'recommended' | 'price_low' | 'price_high' | 'newest'>('recommended');

  // Illustrative fee calculation
  const calculateFee = (priceRwf: number): FeeBreakdown => {
    const platformFeeRwf = Math.round(priceRwf * 0.05);
    const sellerPayoutRwf = priceRwf - platformFeeRwf;
    return {
      itemPriceRwf: priceRwf,
      platformFeeRwf,
      sellerPayoutRwf,
      feePercentage: 5,
    };
  };

  // Add Item
  const addItem = async (
    itemData: Omit<MarketplaceItem, 'id' | 'createdAt' | 'status' | 'seller' | 'images'> & { images: File[] }
  ) => {
    if (!currentUser) throw new Error('Sign in before creating a listing.');
    if (!isValidMtnNumber(currentUser.momoNumber)) {
      throw new Error('Add a valid MTN Rwanda payout number to your profile before listing.');
    }
    if (itemData.originalRetailRwf <= 0 || itemData.priceRwf >= itemData.originalRetailRwf) {
      throw new Error('Selling price must be lower than the typical new-market price.');
    }
    if (!supabase) throw new Error('Public listings require Supabase configuration.');
    setDataError(null);
    try {
      const newItem = await createPublicListing(itemData, currentUser);
      setItems((prev) => [newItem, ...prev]);
      return newItem;
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Could not publish this listing.');
      throw error;
    }
  };

  const getItemById = (id: string) => {
    return items.find((item) => item.id === id);
  };

  const likedItemIds = currentUser ? favoritesByUser[currentUser.id] || [] : [];
  const toggleFavorite = async (itemId: string) => {
    if (!currentUser || !supabase) {
      setDataError('Connect your account to save listings.');
      return;
    }
    const wasFavorite = (favoritesByUser[currentUser.id] || []).includes(itemId);
    const next = wasFavorite
      ? (favoritesByUser[currentUser.id] || []).filter((id) => id !== itemId)
      : [...(favoritesByUser[currentUser.id] || []), itemId];
    setFavoritesByUser((prev) => {
      return { ...prev, [currentUser.id]: next };
    });
    if (!supabase) return;

    setDataError(null);
    try {
      if (wasFavorite) await removeFavorite(currentUser.id, itemId);
      else await saveFavorite(currentUser.id, itemId);
    } catch (error) {
      setFavoritesByUser((prev) => ({
        ...prev,
        [currentUser.id]: wasFavorite
          ? [...(prev[currentUser.id] || []), itemId]
          : (prev[currentUser.id] || []).filter((id) => id !== itemId),
      }));
      setDataError(error instanceof Error ? error.message : 'Could not update saved listings.');
    }
  };

  const markItemSold = async (itemId: string) => {
    if (!currentUser || !supabase) {
      throw new Error('Sign in to update your listing.');
    }
    setDataError(null);
    try {
      const soldItem = await markPublicListingSold(itemId, currentUser.id);
      setItems((previousItems) => previousItems.map((item) => {
        if (item.id === soldItem.id) return soldItem;
        if (item.sellerId !== currentUser.id) return item;
        return {
          ...item,
          seller: {
            ...item.seller,
            reputation: {
              ...item.seller.reputation,
              completedDeals: soldItem.seller.reputation.completedDeals,
            },
          },
        };
      }));
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Could not mark this listing as sold.');
      throw error;
    }
  };

  // Filtered Items logic
  const filteredItems = items
    .filter((item) => {
      if (item.status !== 'available' && item.sellerId !== currentUser?.id) return false;
      // Category
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Campus
      if (selectedCampus !== 'all' && item.campusId !== selectedCampus) {
        return false;
      }
      // Condition
      if (selectedCondition !== 'all' && item.condition !== selectedCondition) {
        return false;
      }
      // Price
      if (item.priceRwf < priceRange[0] || item.priceRwf > priceRange[1]) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesCourse = item.courseCode?.toLowerCase().includes(q);
        const matchesSeller = item.seller?.name.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesCourse && !matchesSeller) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_low') return a.priceRwf - b.priceRwf;
      if (sortBy === 'price_high') return b.priceRwf - a.priceRwf;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return (
        b.seller.reputation.completedDeals - a.seller.reputation.completedDeals
        || b.createdAt.localeCompare(a.createdAt)
      );
    });

  return (
    <MarketplaceContext.Provider
      value={{
        items,
        filteredItems,
        isLoading,
        dataError,
        clearDataError: () => setDataError(null),
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedCampus,
        setSelectedCampus,
        selectedCondition,
        setSelectedCondition,
        priceRange,
        setPriceRange,
        sortBy,
        setSortBy,
        addItem,
        getItemById,
        likedItemIds,
        toggleFavorite,
        markItemSold,
        calculateFee,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
