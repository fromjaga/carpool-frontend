import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { env } from '@/config/env';
import { fetchWithTimeout } from '@/lib/fetchWithTimeout';

/**
 * Supabase клиент. .env-д EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
 * хоёр байхгүй бол null — тэр үед апп mock өгөгдлөөр ажиллана.
 */
export const supabase: SupabaseClient | null = env.useMockApi
  ? null
  : createClient(env.supabaseUrl, env.supabaseAnonKey, {
      // TODO: сессийг expo-secure-store-д хадгалах. Одоогоор санах ойд.
      auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false },
      global: { fetch: fetchWithTimeout },
    });

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Supabase тохиргоо алга (.env)');
  return supabase;
}
