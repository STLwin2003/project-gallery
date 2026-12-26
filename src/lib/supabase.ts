import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const supabaseUrl =
  typeof rawUrl === 'string' && rawUrl.trim().length > 0 && !rawUrl.includes('your-project-ref')
    ? rawUrl.trim()
    : null;

const supabaseAnonKey =
  typeof rawAnonKey === 'string' &&
  rawAnonKey.trim().length > 0 &&
  !rawAnonKey.includes('your-supabase-anon')
    ? rawAnonKey.trim()
    : null;

/**
 * True when valid Supabase public environment variables are configured.
 * Allows the app to render gracefully in Phase 1 before a Supabase project is linked.
 */
export const isSupabaseConfigured = supabaseUrl !== null && supabaseAnonKey !== null;

/**
 * Safe public Supabase client instance, or `null` when env vars are not yet configured.
 * Uses ONLY the public anon/publishable key — never a service_role key.
 */
export const supabase: SupabaseClient<Database> | null =
  supabaseUrl !== null && supabaseAnonKey !== null
    ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.',
    );
  }
  return supabase;
}
