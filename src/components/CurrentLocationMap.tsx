import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import type { Coordinates } from '@/api/types';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { colors } from '@/theme';

// Байршил олдохгүй үед Улаанбаатарын төвийг харуулна.
const UB_REGION = {
  latitude: 47.9186,
  longitude: 106.9176,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export interface CurrentLocationMapProps {
  /** Газрын зураг дээр дарахад тэр цэгийн координат. */
  onPressCoordinate?: (coords: Coordinates) => void;
  /** Сонгосон цэг (жишээ нь очих газар). */
  marker?: Coordinates | null;
  /** Нэмэлт тэмдэглэгээнүүд (гэр, ажил, завсрын цэг). */
  markers?: { key: string; coordinate: Coordinates; title?: string; color?: string }[];
  /** Зурах шугам (жолоочийн маршрут). */
  polyline?: Coordinates[];
}

export function CurrentLocationMap({
  onPressCoordinate,
  marker,
  markers,
  polyline,
}: CurrentLocationMapProps) {
  const { t } = useTranslation();
  const location = useCurrentLocation();

  if (location.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  const region =
    location.status === 'ready'
      ? { ...location.coords, latitudeDelta: 0.02, longitudeDelta: 0.02 }
      : UB_REGION;

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        // iOS дээр Expo Go-д Apple Maps, Android дээр Google Maps.
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={region}
        showsUserLocation={location.status === 'ready'}
        showsMyLocationButton
        onPress={(e) => onPressCoordinate?.(e.nativeEvent.coordinate)}
      >
        {marker && <Marker coordinate={marker} />}
        {markers?.map((m) => (
          <Marker key={m.key} coordinate={m.coordinate} title={m.title} pinColor={m.color} />
        ))}
        {polyline && polyline.length > 1 && (
          <Polyline coordinates={polyline} strokeColor={colors.primary} strokeWidth={4} />
        )}
      </MapView>
      {location.status !== 'ready' && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            {location.status === 'denied' ? t('location.denied') : t('location.unavailable')}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  banner: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  bannerText: { color: colors.text, textAlign: 'center' },
});
