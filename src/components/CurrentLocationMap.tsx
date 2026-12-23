import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { Coordinates } from '@/api/types';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { colors } from '@/theme';

import { UB_CENTER, type CurrentLocationMapProps } from './map/types';

export type { CurrentLocationMapProps } from './map/types';

type MapImpl = ComponentType<CurrentLocationMapProps & { center: Coordinates; showUser: boolean }>;

// Апп build (APK, dev build) → MapLibre + OpenStreetMap (Google түлхүүр хэрэггүй).
// Expo Go-д MapLibre native модуль байхгүй тул react-native-maps.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
/* eslint-disable @typescript-eslint/no-require-imports */
const MapView: MapImpl = isExpoGo
  ? require('./map/RNMapsView').RNMapsView
  : require('./map/MapLibreView').MapLibreView;
/* eslint-enable @typescript-eslint/no-require-imports */

export function CurrentLocationMap(props: CurrentLocationMapProps) {
  const { t } = useTranslation();
  const location = useCurrentLocation();

  if (location.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const ready = location.status === 'ready';
  return (
    <View style={styles.container}>
      <MapView {...props} center={ready ? location.coords : UB_CENTER} showUser={ready} />
      {!ready && (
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
    backgroundColor: colors.warningBg,
  },
  bannerText: { color: colors.warningText, textAlign: 'center' },
});
