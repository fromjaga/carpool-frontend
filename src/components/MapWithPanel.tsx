import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useIsTablet } from '@/hooks/useIsTablet';
import { colors } from '@/theme';

import { CurrentLocationMap, type CurrentLocationMapProps } from './CurrentLocationMap';

/**
 * Утсан дээр: газрын зураг дээр, самбар доор.
 * Таблет дээр: самбар зүүн талд, газрын зураг баруун талд.
 */
export function MapWithPanel({
  children,
  mapProps,
}: {
  children: ReactNode;
  mapProps?: CurrentLocationMapProps;
}) {
  const isTablet = useIsTablet();

  return (
    <View style={[styles.root, isTablet && styles.row]}>
      <View style={isTablet ? styles.mapTablet : styles.mapPhone}>
        <CurrentLocationMap {...mapProps} />
      </View>
      <View style={[styles.panel, isTablet ? styles.panelTablet : styles.panelPhone]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  row: { flexDirection: 'row-reverse' },
  mapPhone: { flex: 1 },
  mapTablet: { flex: 3 },
  panel: { backgroundColor: colors.background },
  panelPhone: { flex: 1, borderTopWidth: 1, borderColor: colors.border },
  panelTablet: { flex: 2, maxWidth: 420, borderRightWidth: 1, borderColor: colors.border },
});
