import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, radius } from '@/theme';

const FRAME_WIDTH = 400;
const FRAME_BREAKPOINT = 500;

/**
 * Вэб: дэлгэц 500px-ээс өргөн бол аппыг төвд ~400px утасны хүрээнд харуулна.
 * Нарийн дэлгэцэд (утасны хөтөч) бүтэн дэлгэцээр.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  if (width <= FRAME_BREAKPOINT) return <View style={styles.full}>{children}</View>;

  return (
    <View style={styles.page}>
      <View style={styles.frame}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 16,
  },
  frame: {
    width: FRAME_WIDTH,
    height: '100%',
    maxHeight: 880,
    borderRadius: radius.sheet,
    overflow: 'hidden',
    backgroundColor: colors.background,
    boxShadow: '0px 12px 40px rgba(8, 80, 65, 0.18)',
  },
});
