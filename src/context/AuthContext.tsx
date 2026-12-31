import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { User } from '../types';
import { Database } from '../lib/database.types';
import { supabase, supabaseConfigError } from '../lib/supabase';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export const normalizeMtnNumber = (number: string) => number.replace(/[\s-]/g, '');

export const isValidMtnNumber = (number: string) => {
  const normalized = normalizeMtnNumber(number);
  return /^(?:\+?250)?(78|79)\d{7}$/.test(normalized) || /^0(78|79)\d{7}$/.test(normalized);
};

interface AuthContextType {
  currentUser: User | null;
  cloudMode: boolean;
  isLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  getUserById: (userId: string) => User | undefined;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const makeCloudUser = (
  authUser: SupabaseUser,
  profile: ProfileRow,
  momoNumber: string
): User => ({
  id: authUser.id,
  name: profile.display_name,
  email: authUser.email || '',
  avatar: profile.avatar_url,
  campusId: profile.campus_id,
  major: profile.major,
  yearOfStudy: profile.year_of_study,
  momoNumber,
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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const cloudMode = supabase !== null;
  const [cloudAuthUser, setCloudAuthUser] = useState<SupabaseUser | null>(null);
  const [cloudProfile, setCloudProfile] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(cloudMode);
  const [authError, setAuthError] = useState<string | null>(supabaseConfigError);

  useEffect(() => {
    localStorage.removeItem('campustrade_users');
    localStorage.removeItem('campustrade_current_user_id');
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setCloudAuthUser(session?.user || null);
      setCloudProfile(null);
      setAuthError(null);
      setIsLoading(Boolean(session?.user));
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      setCloudAuthUser(data.session?.user || null);
      setIsLoading(Boolean(data.session?.user));
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !cloudAuthUser) {
      setCloudProfile(null);
      if (cloudMode && !cloudAuthUser) setIsLoading(false);
      return;
    }

    let active = true;
    const client = supabase;
    const loadProfile = async () => {
      setIsLoading(true);
      setAuthError(null);
      try {
        let { data: profile, error } = await client
          .from('profiles')
          .select('*')
          .eq('id', cloudAuthUser.id)
          .maybeSingle();
        if (error) throw error;

        if (!profile) {
          const metadata = cloudAuthUser.user_metadata;
          const displayName =
            String(metadata.full_name || metadata.name || cloudAuthUser.email?.split('@')[0] || 'Student')
              .trim()
              .slice(0, 100) || 'Student';
          const created = await client
            .from('profiles')
            .insert({
              id: cloudAuthUser.id,
              display_name: displayName,
              avatar_url: String(metadata.avatar_url || metadata.picture || ''),
            })
            .select('*')
            .single();
          if (created.error) throw created.error;
          profile = created.data;
        }

        const payout = await client
          .from('seller_payout_methods')
          .select('momo_number')
          .eq('user_id', cloudAuthUser.id)
          .maybeSingle();
        if (payout.error) throw payout.error;

        if (active) setCloudProfile(makeCloudUser(cloudAuthUser, profile, payout.data?.momo_number || ''));
      } catch (error) {
        if (active) {
          setCloudProfile(null);
          setAuthError(error instanceof Error ? error.message : 'Could not load your account profile.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [cloudAuthUser, cloudMode]);

  const currentUser = cloudProfile;

  const signInWithGoogle = async () => {
    setAuthError(null);
    if (!supabase) {
      setAuthError(supabaseConfigError || 'Google sign-in requires Supabase configuration.');
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) setAuthError(error.message);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Google sign-in could not be started.');
    }
  };

  const logout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!currentUser) throw new Error('Sign in before updating your profile.');
    if (supabase) {
      const publicUpdates: Database['public']['Tables']['profiles']['Update'] = {};
      if (updates.name !== undefined) publicUpdates.display_name = updates.name;
      if (updates.avatar !== undefined) publicUpdates.avatar_url = updates.avatar;
      if (updates.campusId !== undefined) publicUpdates.campus_id = updates.campusId;
      if (updates.major !== undefined) publicUpdates.major = updates.major;
      if (updates.yearOfStudy !== undefined) publicUpdates.year_of_study = updates.yearOfStudy;

      if (Object.keys(publicUpdates).length > 0) {
        const { error } = await supabase
          .from('profiles')
          .update(publicUpdates)
          .eq('id', currentUser.id);
        if (error) throw error;
      }

      if (updates.momoNumber !== undefined) {
        if (updates.momoNumber.trim()) {
          const { error } = await supabase
            .from('seller_payout_methods')
            .upsert({
              user_id: currentUser.id,
              momo_number: normalizeMtnNumber(updates.momoNumber),
            });
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('seller_payout_methods')
            .delete()
            .eq('user_id', currentUser.id);
          if (error) throw error;
        }
      }

      setCloudProfile((profile) => profile
        ? {
            ...profile,
            ...updates,
            momoNumber: updates.momoNumber === undefined
              ? profile.momoNumber
              : normalizeMtnNumber(updates.momoNumber),
          }
        : profile);
      return;
    }
    throw new Error('Account profiles require Supabase configuration.');
  };

  const getUserById = (userId: string) =>
    cloudProfile?.id === userId ? cloudProfile : undefined;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        cloudMode,
        isLoading,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        logout,
        updateProfile,
        getUserById,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
