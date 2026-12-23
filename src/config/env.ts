// Supabase-ийн нийтийн (publishable) тохиргоо. Энэ түлхүүр апп дотор ил явах зориулалттай,
// RLS хамгаална. service_role / secret key-г ХЭЗЭЭ Ч энд бүү тавь.
// EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY-ээр дарж болно (жишээ нь локал Supabase).
const DEFAULT_SUPABASE_URL = 'https://qgvjjjbowuaquindwijv.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_KK4ZeX7L_CEg6pzt2dycOA_F_LPzs2G';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  // EXPO_PUBLIC_USE_MOCK_API=true бол (эсвэл тохиргоо хоосон бол) mock өгөгдлөөр ажиллана.
  useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API === 'true' || !supabaseUrl || !supabaseAnonKey,
} as const;
