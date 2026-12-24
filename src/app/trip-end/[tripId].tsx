import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  useConfirmCash,
  useMarkCashNotReceived,
  useIncomingBookings,
  useSetBookingStatus,
  useSetTripStatus,
} from '@/api/queries';
import type { Booking } from '@/api/types';
import { Avatar } from '@/components/Avatar';
import { Button, Card, Muted, Pill, Title } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

const IN_TRIP = ['accepted', 'picked_up', 'completed'];

// 5. Аялал дууслаа — зорчигч бүр: үнэ + шошго (Бэлэн шар / QPay ✓ ногоон); бэлэн бол Авсан/Аваагүй.
export default function TripEndScreen() {
  const { t } = useTranslation();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const incoming = useIncomingBookings();
  const setBookingStatus = useSetBookingStatus();
  const setTripStatus = useSetTripStatus();
  const [finishing, setFinishing] = useState(false);

  const bookings = (incoming.data ?? []).filter(
    (b) => b.trip?.id === tripId && IN_TRIP.includes(b.status),
  );
  const tripDone = bookings[0]?.trip?.status === 'completed';
  const total = bookings.reduce((sum, b) => sum + b.price, 0);

  // Суусан зорчигчдыг хүргэсэн болгоод аяллыг дуусгана.
  const finish = async () => {
    setFinishing(true);
    try {
      for (const b of bookings.filter((x) => x.status === 'picked_up')) {
        await setBookingStatus.mutateAsync({ bookingId: b.id, status: 'completed' });
      }
      await setTripStatus.mutateAsync({ tripId, status: 'completed' });
    } finally {
      setFinishing(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <Stack.Screen options={{ headerShown: true }} />
      <View style={styles.inner}>
        <Title>{t('tripEnd.title')}</Title>
        <Card style={styles.total}>
          <Muted>{t('tripEnd.total')}</Muted>
          <Text style={styles.totalValue}>{formatMoney(total)}</Text>
        </Card>

        {bookings.map((b) => (
          <PassengerRow key={b.id} booking={b} />
        ))}
        {bookings.length === 0 && <Muted>{t('trips.empty')}</Muted>}

        {!tripDone ? (
          <Button
            title={t('tripEnd.finish')}
            disabled={finishing || bookings.length === 0}
            onPress={() => void finish()}
          />
        ) : (
          <Button title={t('tripEnd.done')} onPress={() => router.replace('/driver')} />
        )}
        {(setTripStatus.error ?? setBookingStatus.error) && (
          <Text style={styles.error}>
            {errorMessage(setTripStatus.error ?? setBookingStatus.error)}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

function PassengerRow({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const confirmCash = useConfirmCash();
  const markNotReceived = useMarkCashNotReceived();
  const paid = booking.payment_status === 'paid';
  const isCash = booking.payment_method === 'cash';
  const pendingCash = booking.payments.find((p) => p.method === 'cash' && p.status === 'pending');
  const lastCash = booking.payments.filter((p) => p.method === 'cash').at(-1);
  const notReceived = !pendingCash && lastCash?.status === 'failed';
  const busy = confirmCash.isPending || markNotReceived.isPending;
  const error = confirmCash.error ?? markNotReceived.error;

  return (
    <Card>
      <View style={styles.row}>
        <Avatar name={booking.passenger?.full_name} size={36} />
        <View style={styles.flex}>
          <Text style={styles.name}>{booking.passenger?.full_name ?? '—'}</Text>
          <Text style={styles.price}>{formatMoney(booking.price)}</Text>
        </View>
        {paid ? (
          <Pill tone="success" label={`${t(`payment.method.${booking.payment_method}`)} ✓`} />
        ) : isCash ? (
          <Pill tone="warning" label={t('payment.method.cash')} />
        ) : (
          <Pill label={`QPay · ${t(`payment.status.${booking.payment_status}`)}`} />
        )}
      </View>

      {isCash && !paid && pendingCash && (
        <View style={styles.actions}>
          <Button
            style={styles.flex}
            title={t('tripEnd.cashReceived')}
            disabled={busy}
            onPress={() => confirmCash.mutate(pendingCash.id)}
          />
          <Button
            style={styles.flex}
            variant="secondary"
            title={t('tripEnd.cashNotReceived')}
            disabled={busy}
            onPress={() => markNotReceived.mutate(pendingCash.id)}
          />
        </View>
      )}
      {isCash && !paid && !pendingCash && !notReceived && (
        <Muted>{t('payment.waitingPassengerCash')}</Muted>
      )}
      {notReceived && <Text style={styles.warn}>{t('tripEnd.notReceivedNote')}</Text>}
      {error && <Text style={styles.error}>{errorMessage(error)}</Text>}
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, padding: spacing.md, backgroundColor: colors.background },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  total: { alignItems: 'center' },
  totalValue: { fontSize: 26, fontWeight: font.medium, color: colors.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  flex: { flex: 1 },
  name: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  price: { fontSize: font.body, color: colors.primary },
  actions: { flexDirection: 'row', gap: spacing.sm },
  warn: { color: colors.warningText },
  error: { color: colors.error },
});
