import type { ConfigContext, ExpoConfig } from 'expo/config';

// Google Maps түлхүүрийг build үед .env-ээс уншина (репод хадгалахгүй).
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosGoogleMapsApiKey = process.env.GOOGLE_MAPS_IOS_API_KEY;
  const androidGoogleMapsApiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY;

  return {
    ...config,
    name: config.name ?? 'Карпул',
    slug: config.slug ?? 'carpool',
    plugins: [
      ...(config.plugins ?? []),
      ['react-native-maps', { iosGoogleMapsApiKey, androidGoogleMapsApiKey }],
    ],
  };
};
