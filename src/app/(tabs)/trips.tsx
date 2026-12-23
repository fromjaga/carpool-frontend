import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { authApi } from '@/api/endpoints';
import { useIncomingBookings, useMyBookings } from '@/api/queries';
import type { Booking } from '@/api/types';
import { Button } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';

// Аялал: зорчигчийн захиалгууд ба жолоочид ирсэн хүсэлтүүд.
export default function TripsScreen() {
  const { t } = useTranslation();
  const mine = useMyBookings();
  const incoming = useIncomingBookings();
  const signOut = useAuthStore((s) => s.signOut);

  const onLogout = async () => {
    await authApi.signOut();
    signOut();
  };

  const sections = [
    { key: 'mine', title: t('trips.mine'), data: mine.data ?? [], error: mine.isError },
    {
      key: 'incoming',
      title: t('trips.incoming'),
      data: incoming.data ?? [],
      error: incoming.isError,
    },
  ];

  return (
    <View style={styles.root}>
      <SectionList<Booking, (typeof sections)[number]>
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={mine.isRefetching || incoming.isRefetching}
        onRefresh={() => {
          void mine.refetch();
          void incoming.refetch();
        }}
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
        renderSectionFooter={({ section }) =>
          section.data.length === 0 ? (
            <Text style={styles.muted}>{section.error ? t('common.error') : t('trips.empty')}</Text>
          ) : null
        }
        renderItem={({ item, section }) => (
          <Link
            href={
              section.key === 'mine'
                ? { pathname: '/ride/[id]', params: { id: item.id } }
                : { pathname: '/trip/[id]', params: { id: item.id } }
            }
            asChild
          >
            <Pressable style={styles.row}>
              <Text style={styles.name}>
                {item.pickup_address ?? '—'} → {item.dropoff_address ?? '—'}
              </Text>
              <Text style={styles.muted}>
                {item.trip ? formatDateTime(item.trip.depart_at) : ''} · {item.price}₮ ·{' '}
                {t(`booking.status.${item.status}`)} · {t(`payment.status.${item.payment_status}`)}
              </Text>
            </Pressable>
          </Link>
        )}
      />
      <View style={styles.footer}>
        <Link href="/profile" style={styles.link}>
          {t('profile.title')}
        </Link>
        <Button title={t('common.logout')} onPress={onLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, maxWidth: 720, width: '100%', alignSelf: 'center' },
  section: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  row: { paddingVertical: spacing.sm + 4, borderBottomWidth: 1, borderColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted },
  footer: { padding: spacing.md },
  link: { color: colors.primary, marginBottom: spacing.sm, textAlign: 'center' },
});
