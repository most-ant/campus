import type { CampusId, ItemCategory, ItemCondition } from '../types/index.js';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string;
          campus_id: CampusId;
          major: string;
          year_of_study: string;
          is_student_verified: boolean;
          sold_listing_count: number;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string;
          campus_id?: CampusId;
          major?: string;
          year_of_study?: string;
          is_student_verified?: boolean;
        };
        Update: {
          display_name?: string;
          avatar_url?: string;
          campus_id?: CampusId;
          major?: string;
          year_of_study?: string;
        };
        Relationships: [];
      };
      seller_payout_methods: {
        Row: {
          user_id: string;
          momo_number: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          momo_number: string;
        };
        Update: {
          momo_number?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      listings: {
        Row: {
          id: string;
          seller_id: string;
          title: string;
          category: ItemCategory;
          price_rwf: number;
          original_retail_rwf: number;
          condition: ItemCondition;
          campus_id: CampusId | null;
          description: string;
          images: string[];
          course_code: string | null;
          suggested_meetup: string;
          status: 'available' | 'sold';
          created_at: string;
        };
        Insert: {
          seller_id: string;
          title: string;
          category: ItemCategory;
          price_rwf: number;
          original_retail_rwf: number;
          condition: ItemCondition;
          campus_id: CampusId | null;
          description: string;
          images: string[];
          course_code?: string | null;
          suggested_meetup: string;
          status?: 'available' | 'sold';
        };
        Update: {
          title?: string;
          category?: ItemCategory;
          price_rwf?: number;
          original_retail_rwf?: number;
          condition?: ItemCondition;
          campus_id?: CampusId | null;
          description?: string;
          images?: string[];
          course_code?: string | null;
          suggested_meetup?: string;
          status?: 'available' | 'sold';
        };
        Relationships: [
          {
            foreignKeyName: 'listings_seller_id_fkey';
            columns: ['seller_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      favorites: {
        Row: {
          user_id: string;
          listing_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          listing_id: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
