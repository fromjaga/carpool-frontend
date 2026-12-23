import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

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
}

export function CurrentLocationMap({ onPressCoordinate, marker }: CurrentLocationMapProps) {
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
