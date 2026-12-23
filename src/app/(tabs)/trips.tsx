import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { authApi } from '@/api/endpoints';
import { useMyBookings } from '@/api/queries';
import { Button } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('mn-MN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

// Аялал: миний захиалгууд.
export default function TripsScreen() {
  const { t } = useTranslation();
  const bookings = useMyBookings();
  const signOut = useAuthStore((s) => s.signOut);

  const onLogout = async () => {
    await authApi.signOut();
    signOut();
  };

  if (bookings.isLoading) return <ActivityIndicator style={styles.center} />;

  return (
    <View style={styles.root}>
      <FlatList
        data={bookings.data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={() => bookings.refetch()}
        refreshing={bookings.isRefetching}
        ListEmptyComponent={
          <Text style={styles.muted}>
            {bookings.isError ? t('common.error') : t('trips.empty')}
          </Text>
        }
        renderItem={({ item }) => (
          <Link href={{ pathname: '/trip/[id]', params: { id: item.id } }} asChild>
            <Pressable style={styles.row}>
              <Text style={styles.name}>
                {item.pickup_address ?? '—'} → {item.dropoff_address ?? '—'}
              </Text>
              <Text style={styles.muted}>
                {item.trip ? formatDateTime(item.trip.depart_at) : ''} · {item.price}₮ ·{' '}
                {t(`booking.status.${item.status}`)}
              </Text>
            </Pressable>
          </Link>
        )}
      />
      <View style={styles.footer}>
        <Button title={t('common.logout')} onPress={onLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1 },
  list: { padding: spacing.md, maxWidth: 720, width: '100%', alignSelf: 'center' },
  row: { paddingVertical: spacing.sm + 4, borderBottomWidth: 1, borderColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted },
  footer: { padding: spacing.md },
});
