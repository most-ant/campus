import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL || import.meta.env.NEXT_PUBLIC_SUPABASE_URL
)?.trim();
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

export const supabaseConfigError =
  Boolean(supabaseUrl) !== Boolean(supabaseAnonKey)
    ? 'Configure both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable cloud accounts.'
    : null;

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;
