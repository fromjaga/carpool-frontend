import { useWindowDimensions } from 'react-native';

import { TABLET_MIN_WIDTH } from '@/theme';

/** Таблет эсвэл хэвтээ өргөн дэлгэц эсэх. */
export function useIsTablet(): boolean {
  const { width } = useWindowDimensions();
  return width >= TABLET_MIN_WIDTH;
}
