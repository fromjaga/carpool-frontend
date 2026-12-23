import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  type CameraRef,
  type StyleSpecification,
  UserLocation,
  ViewAnnotation,
} from '@maplibre/maplibre-react-native';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Coordinates } from '@/api/types';
import { colors } from '@/theme';

import { MapAttribution } from './MapAttribution';
import { MapPin } from './MapPin';
import { allMarkers, handleDragEnd, type CurrentLocationMapProps } from './types';

// OpenStreetMap растер tile — API түлхүүр шаардлагагүй.
const OSM_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

const toLngLat = (c: Coordinates): [number, number] => [c.longitude, c.latitude];
const toCoords = ([longitude, latitude]: [number, number]): Coordinates => ({
  latitude,
  longitude,
});

export function MapLibreView(
  props: CurrentLocationMapProps & { center: Coordinates; showUser: boolean },
) {
  const { center, showUser, onPressCoordinate, polyline, focus } = props;
  const camera = useRef<CameraRef>(null);
  const markers = allMarkers(props);

  useEffect(() => {
    if (focus) camera.current?.easeTo({ center: toLngLat(focus), duration: 400 });
  }, [focus]);

  return (
    <View style={styles.root}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={OSM_STYLE}
        attribution={false}
        logo={false}
        onPress={(e) => onPressCoordinate?.(toCoords(e.nativeEvent.lngLat))}
      >
        <Camera ref={camera} initialViewState={{ center: toLngLat(center), zoom: 14 }} />
        {showUser && <UserLocation />}
        {polyline && polyline.length > 1 && (
          <GeoJSONSource
            id="route"
            data={{
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: polyline.map(toLngLat) },
            }}
          >
            <Layer
              id="route-line"
              type="line"
              paint={{ 'line-color': colors.accent, 'line-width': 4 }}
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
            />
          </GeoJSONSource>
        )}
        {markers.map((m) => (
          <ViewAnnotation
            key={m.key}
            id={m.key}
            lngLat={toLngLat(m.coordinate)}
            anchor="bottom"
            draggable={m.draggable}
            onDragEnd={(e) => handleDragEnd(props, m.key, toCoords(e.nativeEvent.lngLat))}
          >
            <MapPin color={m.color} />
          </ViewAnnotation>
        ))}
      </Map>
      <MapAttribution />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
