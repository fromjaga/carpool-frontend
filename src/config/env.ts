// EXPO_PUBLIC_* хувьсагчид build үед апп руу шингэнэ. Зөвхөн нийтэд ил байж болох утга тавина
// (Supabase anon key ил байж болно, харин service_role key-г ХЭЗЭЭ Ч бүү тавь).
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  // Supabase тохиргоо дутуу эсвэл EXPO_PUBLIC_USE_MOCK_API=true бол mock өгөгдлөөр ажиллана.
  useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API === 'true' || !supabaseUrl || !supabaseAnonKey,
} as const;
