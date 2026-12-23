import { useEffect, useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import type { Coordinates } from '@/api/types';
import { colors } from '@/theme';

import { allMarkers, handleDragEnd, type CurrentLocationMapProps } from './types';

const PIN_COLOR: Record<string, string> = {};

// Expo Go-д л ашиглана (MapLibre native модуль Expo Go-д байхгүй).
export function RNMapsView(
  props: CurrentLocationMapProps & { center: Coordinates; showUser: boolean },
) {
  const { center, showUser, onPressCoordinate, polyline, focus } = props;
  const map = useRef<MapView>(null);

  useEffect(() => {
    if (focus)
      map.current?.animateToRegion({ ...focus, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 400);
  }, [focus]);

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      initialRegion={{ ...center, latitudeDelta: 0.03, longitudeDelta: 0.03 }}
      showsUserLocation={showUser}
      showsMyLocationButton
      onPress={(e) => onPressCoordinate?.(e.nativeEvent.coordinate)}
    >
      {allMarkers(props).map((m) => (
        <Marker
          key={m.key}
          coordinate={m.coordinate}
          title={m.title}
          pinColor={m.color ? (PIN_COLOR[m.color] ?? m.color) : colors.primary}
          draggable={m.draggable}
          onDragEnd={(e) => handleDragEnd(props, m.key, e.nativeEvent.coordinate)}
        />
      ))}
      {polyline && polyline.length > 1 && (
        <Polyline coordinates={polyline} strokeColor={colors.accent} strokeWidth={4} />
      )}
    </MapView>
  );
}
