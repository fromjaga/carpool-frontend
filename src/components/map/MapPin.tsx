import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

/** Дизайны өнгөтэй энгийн pin (MapLibre ViewAnnotation-д). */
export function MapPin({ color = colors.primary }: { color?: string }) {
  return (
    <View style={styles.wrap} collapsable={false}>
      <View style={[styles.head, { backgroundColor: color }]}>
        <View style={styles.dot} />
      </View>
      <View style={[styles.tail, { borderTopColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', width: 32, height: 42 },
  head: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.white },
  tail: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
});
