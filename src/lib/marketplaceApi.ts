import { MarketplaceItem, User } from '../types';
import { Database } from './database.types';
import { supabase } from './supabase';

type ListingRow = Database['public']['Tables']['listings']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type ListingWithSeller = ListingRow & { seller: ProfileRow | null };

const toPublicUser = (profile: ProfileRow): User => ({
  id: profile.id,
  name: profile.display_name,
  email: '',
  avatar: profile.avatar_url,
  campusId: profile.campus_id,
  major: profile.major,
  yearOfStudy: profile.year_of_study,
  momoNumber: '',
  isStudentVerified: profile.is_student_verified,
  reputation: {
    averageRating: 0,
    totalReviews: 0,
    itemAccuracy: 0,
    communication: 0,
    punctuality: 0,
    completedDeals: profile.sold_listing_count,
    responseTimeMinutes: 0,
  },
  badges: [],
  joinedDate: `Joined ${new Date(profile.created_at).toLocaleDateString()}`,
});

const toMarketplaceItem = (row: ListingWithSeller): MarketplaceItem => ({
  id: row.id,
  title: row.title,
  category: row.category,
  priceRwf: row.price_rwf,
  originalRetailRwf: row.original_retail_rwf,
  condition: row.condition,
  campusId: row.campus_id || 'public',
  sellerId: row.seller_id,
  seller: row.seller ? toPublicUser(row.seller) : {
    id: row.seller_id,
    name: 'Campus seller',
    email: '',
    avatar: '',
    campusId: row.campus_id || 'ur-cst',
    major: 'Student',
    yearOfStudy: 'Not specified',
    momoNumber: '',
    isStudentVerified: false,
    reputation: {
      averageRating: 0,
      totalReviews: 0,
      itemAccuracy: 0,
      communication: 0,
      punctuality: 0,
      completedDeals: 0,
      responseTimeMinutes: 0,
    },
    badges: [],
    joinedDate: '',
  },
  description: row.description,
  images: row.images,
  courseCode: row.course_code || undefined,
  suggestedMeetup: row.suggested_meetup,
  createdAt: row.created_at,
  status: row.status === 'sold' ? 'completed' : 'available',
});

const listingSelection = '*, seller:profiles!listings_seller_id_fkey(*)';

export const fetchPublicListings = async (): Promise<MarketplaceItem[]> => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('listings')
    .select(listingSelection)
    .eq('status', 'available')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as ListingWithSeller[]).map(toMarketplaceItem);
};

export const fetchPublicProfile = async (userId: string): Promise<User | null> => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? toPublicUser(data) : null;
};

export const createPublicListing = async (
  item: Omit<MarketplaceItem, 'id' | 'createdAt' | 'status' | 'seller' | 'images'> & { images: File[] },
  seller: User
): Promise<MarketplaceItem> => {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (item.images.length < 1 || item.images.length > 5) {
    throw new Error('Add between 1 and 5 item photos.');
  }

  const storage = supabase.storage.from('listing-images');
  const uploadedPaths: string[] = [];
  try {
    const imageUrls: string[] = [];
    for (const image of item.images) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 5 * 1024 * 1024) {
        throw new Error('Photos must be JPG, PNG, or WebP files no larger than 5 MB each.');
      }
      const extension = image.type === 'image/jpeg' ? 'jpg' : image.type.split('/')[1];
      const path = `${seller.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await storage.upload(path, image, {
        cacheControl: '3600',
        contentType: image.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      uploadedPaths.push(path);
      imageUrls.push(storage.getPublicUrl(path).data.publicUrl);
    }

    const { data, error } = await supabase
      .from('listings')
      .insert({
        seller_id: seller.id,
        title: item.title,
        category: item.category === 'all' ? 'textbooks' : item.category,
        price_rwf: item.priceRwf,
        original_retail_rwf: item.originalRetailRwf,
        condition: item.condition,
        campus_id: item.campusId === 'public' ? null : item.campusId,
        description: item.description,
        images: imageUrls,
        course_code: item.courseCode || null,
        suggested_meetup: item.suggestedMeetup,
        status: 'available',
      })
      .select(listingSelection)
      .single();
    if (error) throw error;
    return toMarketplaceItem(data as ListingWithSeller);
  } catch (error) {
    if (uploadedPaths.length > 0) {
      const { error: cleanupError } = await storage.remove(uploadedPaths);
      if (cleanupError) {
        throw new Error(
          `Could not publish listing (${error instanceof Error ? error.message : 'unknown error'}); uploaded photos could not be cleaned up (${cleanupError.message}).`
        );
      }
    }
    throw error;
  }
};

export const markPublicListingSold = async (
  listingId: string,
  sellerId: string
): Promise<MarketplaceItem> => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('listings')
    .update({ status: 'sold' })
    .eq('id', listingId)
    .eq('seller_id', sellerId)
    .eq('status', 'available')
    .select(listingSelection)
    .single();
  if (error) throw error;
  return toMarketplaceItem(data as ListingWithSeller);
};

export const fetchFavoriteListingIds = async (userId: string): Promise<string[]> => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('favorites')
    .select('listing_id')
    .eq('user_id', userId);
  if (error) throw error;
  return data.map((favorite) => favorite.listing_id);
};

export const saveFavorite = async (userId: string, listingId: string) => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('favorites')
    .upsert({ user_id: userId, listing_id: listingId });
  if (error) throw error;
};

export const removeFavorite = async (userId: string, listingId: string) => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('listing_id', listingId);
  if (error) throw error;
};
