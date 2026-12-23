import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { colors, font, radius, spacing } from '@/theme';

import { Logo } from './Logo';
import type { CurrentLocationMapProps } from './CurrentLocationMap';

// Вэб хувилбар: react-native-maps вэбд ажиллахгүй тул газрын зургийн оронд энгийн самбар.
// Дарахад одоогийн байршлаас бага зэрэг зайтай цэгийг "сонгосон" гэж үзнэ (туршилтад).
export function CurrentLocationMap({
  onPressCoordinate,
  marker,
  markers,
  polyline,
}: CurrentLocationMapProps) {
  const { t } = useTranslation();
  const location = useCurrentLocation();
  const base =
    location.status === 'ready' ? location.coords : { latitude: 47.9186, longitude: 106.9176 };
  const points = (markers?.length ?? 0) + (marker ? 1 : 0);

  const pick = () =>
    onPressCoordinate?.({
      latitude: base.latitude + 0.01 * (points + 1),
      longitude: base.longitude + 0.012 * (points + 1),
    });

  return (
    <Pressable style={styles.root} onPress={pick} disabled={!onPressCoordinate}>
      <View style={styles.center}>
        <Logo size={56} />
        <Text style={styles.title}>{t('map.webTitle')}</Text>
        <Text style={styles.text}>
          {location.status === 'ready'
            ? `${base.latitude.toFixed(4)}, ${base.longitude.toFixed(4)}`
            : t('location.unavailable')}
        </Text>
        {onPressCoordinate && <Text style={styles.text}>{t('map.webTap')}</Text>}
        {(points > 0 || (polyline?.length ?? 0) > 1) && (
          <Text style={styles.text}>{t('map.webPoints', { count: points })}</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primaryLight },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  title: {
    marginTop: spacing.sm,
    fontSize: font.large,
    fontWeight: font.medium,
    color: colors.primaryDark,
  },
  text: {
    color: colors.primaryDark,
    fontSize: font.small,
    marginTop: spacing.xs,
    textAlign: 'center',
    borderRadius: radius.card,
  },
});
