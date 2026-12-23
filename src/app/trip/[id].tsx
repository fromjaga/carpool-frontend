import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { useBookingContact, useMyBookings, useSetBookingStatus } from '@/api/queries';
import { Button } from '@/components/ui';
import { colors, spacing } from '@/theme';

// Захиалгын дэлгэрэнгүй: төлөв, зөвшөөрөгдсөн бол нөгөө талын холбоо барих, цуцлах.
export default function TripDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookings = useMyBookings();
  const booking = bookings.data?.find((b) => b.id === id);
  const isActive = booking && ['accepted', 'picked_up'].includes(booking.status);
  const contact = useBookingContact(id, Boolean(isActive));
  const setStatus = useSetBookingStatus();
  const canCancel = booking && ['requested', 'accepted'].includes(booking.status);

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: true, title: t('trips.detail') }} />
      {booking ? (
        <>
          <Text style={styles.title}>
            {booking.pickup_address ?? '—'} → {booking.dropoff_address ?? '—'}
          </Text>
          <Text style={styles.text}>
            {t(`booking.status.${booking.status}`)} · {booking.seats} · {booking.price}₮
          </Text>
          {contact.data && (
            <Text style={styles.text}>
              {contact.data.full_name ?? '—'} · {contact.data.phone ?? '—'}
            </Text>
          )}
          {canCancel && (
            <Button
              title={t('booking.cancel')}
              disabled={setStatus.isPending}
              onPress={() => setStatus.mutate({ bookingId: booking.id, status: 'cancelled' })}
            />
          )}
          {setStatus.isError && <Text style={styles.error}>{t('common.error')}</Text>}
        </>
      ) : (
        <Text style={styles.text}>{bookings.isLoading ? t('common.loading') : '—'}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.md, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: spacing.sm },
  text: { color: colors.text, fontSize: 16, marginBottom: spacing.sm },
  error: { color: colors.danger },
});
