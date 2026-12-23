import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useIsTablet } from '@/hooks/useIsTablet';
import { colors, radius } from '@/theme';

import { CurrentLocationMap, type CurrentLocationMapProps } from './CurrentLocationMap';

/**
 * Утсан дээр: газрын зураг дээр, самбар (sheet) доор.
 * Таблет дээр: хоёр багана — зүүн газрын зураг (3/5), баруун жагсаалт/карт (2/5).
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
      <View style={isTablet ? styles.panelTablet : styles.panelPhone}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  row: { flexDirection: 'row' },
  mapPhone: { flex: 1 },
  mapTablet: { flex: 3 },
  panelPhone: {
    flex: 1.2,
    marginTop: -radius.sheet,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  panelTablet: {
    flex: 2,
    borderLeftWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
});
