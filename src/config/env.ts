// EXPO_PUBLIC_* хувьсагчид build үед апп руу шингэнэ. Нууц түлхүүр энд бүү тавь.
const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

export const env = {
  apiUrl,
  apiAnonKey: process.env.EXPO_PUBLIC_API_ANON_KEY ?? '',
  // API URL байхгүй бол mock өгөгдлөөр ажиллана.
  useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false' || apiUrl === '',
} as const;
