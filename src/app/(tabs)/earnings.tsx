import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useIncomingBookings, useMyProfile } from '@/api/queries';
import { Button, Card, Muted, Pill, Stars } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { colors, font, radius, spacing } from '@/theme';

const DAY_MS = 24 * 60 * 60 * 1000;

// 6. Орлого — сүүлийн 7 хоногийн нийлбэр, баганан график, аяллын тоо, үнэлгээ.
export default function EarningsScreen() {
  const { t } = useTranslation();
  const incoming = useIncomingBookings();
  const profile = useMyProfile();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = today.getTime() - 6 * DAY_MS;
  const done = (incoming.data ?? []).filter(
    (b) => b.status === 'completed' && b.trip && new Date(b.trip.depart_at).getTime() >= start,
  );

  const days = Array.from({ length: 7 }, (_, i) => {
    const dayStart = start + i * DAY_MS;
    const sum = done
      .filter((b) => {
        const ts = new Date(b.trip!.depart_at).getTime();
        return ts >= dayStart && ts < dayStart + DAY_MS;
      })
      .reduce((s, b) => s + b.price, 0);
    const isoDay = ((new Date(dayStart).getDay() + 6) % 7) + 1; // 1=Даваа
    return { key: dayStart, sum, label: t(`weekday.${isoDay}`) };
  });
  const total = days.reduce((s, d) => s + d.sum, 0);
  const max = Math.max(1, ...days.map((d) => d.sum));
  const tripCount = new Set(done.map((b) => b.trip!.id)).size;
  const paidCount = done.filter((b) => b.payment_status === 'paid').length;

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <View style={styles.inner}>
        <Card style={styles.hero}>
          <Muted>{t('earnings.week')}</Muted>
          <Text style={styles.total}>{formatMoney(total)}</Text>
          <View style={styles.chart}>
            {days.map((d) => (
              <View key={d.key} style={styles.col}>
                <View style={styles.barTrack}>
                  <View style={[styles.bar, { height: `${(d.sum / max) * 100}%` }]} />
                </View>
                <Text style={styles.dayLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <View style={styles.stats}>
          <Card style={styles.stat}>
            <Muted>{t('earnings.trips')}</Muted>
            <Text style={styles.statValue}>{tripCount}</Text>
            <Muted>{t('earnings.passengers', { count: done.length, paid: paidCount })}</Muted>
          </Card>
          <Card style={styles.stat}>
            <Muted>{t('earnings.rating')}</Muted>
            <Text style={styles.statValue}>{profile.data?.rating_avg?.toFixed(1) ?? '—'}</Text>
            <Stars value={Math.round(profile.data?.rating_avg ?? 0)} size={16} />
          </Card>
        </View>

        <Button title={t('earnings.withdraw')} disabled onPress={() => undefined} />
        <View style={styles.soon}>
          <Pill tone="warning" label={t('earnings.soon')} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, padding: spacing.md, backgroundColor: colors.background },
  inner: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  hero: { padding: spacing.md },
  total: { fontSize: 30, fontWeight: font.medium, color: colors.primary, marginBottom: spacing.md },
  chart: { flexDirection: 'row', height: 140, gap: spacing.sm, alignItems: 'flex-end' },
  col: { flex: 1, alignItems: 'center', height: '100%' },
  barTrack: {
    flex: 1,
    width: '70%',
    justifyContent: 'flex-end',
    backgroundColor: colors.surface,
    borderRadius: radius.card / 2,
    overflow: 'hidden',
  },
  bar: { width: '100%', backgroundColor: colors.accent, borderRadius: radius.card / 2 },
  dayLabel: { fontSize: font.small, color: colors.muted, marginTop: 4 },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1 },
  statValue: { fontSize: 24, fontWeight: font.medium, color: colors.text },
  soon: { alignItems: 'center' },
});
