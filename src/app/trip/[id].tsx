import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { paymentStatus } from '@/api/payment';
import {
  useBookingContact,
  useCheckQpayInvoice,
  useConfirmCash,
  useCreateQpayInvoice,
  useIncomingBookings,
  useMyBookings,
  useSetBookingStatus,
} from '@/api/queries';
import type { BookingStatus } from '@/api/types';
import { Button } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { usePaymentChoiceStore } from '@/store/payment';
import { colors, spacing } from '@/theme';

// Жолоочийн хийж болох дараагийн төлөв.
const DRIVER_NEXT: Partial<Record<BookingStatus, BookingStatus[]>> = {
  requested: ['accepted', 'rejected'],
  accepted: ['picked_up'],
  picked_up: ['completed'],
};

// Захиалгын дэлгэрэнгүй: төлөв, холбоо барих, төлбөр (QPay / бэлэн).
export default function TripDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = useAuthStore((s) => s.session?.user.id);
  const mine = useMyBookings();
  const incoming = useIncomingBookings();
  const booking = mine.data?.find((b) => b.id === id) ?? incoming.data?.find((b) => b.id === id);
  const isDriver = Boolean(booking && booking.trip?.driver_id === userId);

  const isActive = booking && ['accepted', 'picked_up', 'completed'].includes(booking.status);
  const contact = useBookingContact(id, Boolean(isActive));
  const setStatus = useSetBookingStatus();
  const confirmCash = useConfirmCash();
  const createInvoice = useCreateQpayInvoice();
  const checkInvoice = useCheckQpayInvoice();
  const [invoiceChecked, setInvoiceChecked] = useState<'pending' | 'paid' | null>(null);
  const chosenMethod = usePaymentChoiceStore((s) => s.methods[id]);

  if (!booking) {
    return (
      <View style={styles.root}>
        <Stack.Screen options={{ headerShown: true, title: t('trips.detail') }} />
        <Text style={styles.text}>
          {mine.isLoading || incoming.isLoading ? t('common.loading') : '—'}
        </Text>
      </View>
    );
  }

  const paid = paymentStatus(booking) === 'paid';
  const canCancel = !isDriver && ['requested', 'accepted'].includes(booking.status);
  const canPayQpay = !isDriver && !paid && chosenMethod !== 'cash' && booking.status === 'accepted';
  const canConfirmCash =
    isDriver && !paid && ['accepted', 'picked_up', 'completed'].includes(booking.status);
  const busy = setStatus.isPending || confirmCash.isPending;

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <Stack.Screen options={{ headerShown: true, title: t('trips.detail') }} />
      <Text style={styles.title}>
        {booking.pickup_address ?? '—'} → {booking.dropoff_address ?? '—'}
      </Text>
      <Text style={styles.text}>
        {t(`booking.status.${booking.status}`)} · {booking.seats} · {booking.price}₮
      </Text>
      <Text style={styles.text}>
        {t('payment.label')}: {chosenMethod ? t(`payment.method.${chosenMethod}`) : '—'} ·{' '}
        {t(`payment.status.${paymentStatus(booking)}`)}
        {paid && booking.payments[0]
          ? ` (${t(`payment.method.${booking.payments[0].method}`)})`
          : ''}
      </Text>
      {contact.data && (
        <Text style={styles.text}>
          {contact.data.full_name ?? '—'} · {contact.data.phone ?? '—'}
        </Text>
      )}

      {isDriver &&
        DRIVER_NEXT[booking.status]?.map((next) => (
          <Button
            key={next}
            title={t(`booking.action.${next}`)}
            disabled={busy}
            onPress={() => setStatus.mutate({ bookingId: booking.id, status: next })}
          />
        ))}

      {canConfirmCash && (
        <Button
          title={t('payment.confirmCash', { amount: booking.price })}
          disabled={busy}
          onPress={() => confirmCash.mutate(booking)}
        />
      )}

      {canPayQpay && !createInvoice.data && (
        <Button
          title={t('payment.payQpay', { amount: booking.price })}
          disabled={createInvoice.isPending}
          onPress={() => createInvoice.mutate({ bookingId: booking.id, amount: booking.price })}
        />
      )}
      {canPayQpay && createInvoice.data && (
        <View style={styles.invoice}>
          {/* TODO: QR зургаар харуулах (дизайн ирмэгц). */}
          <Text style={styles.text}>{t('payment.invoice')}</Text>
          <Text selectable style={styles.mono}>
            {createInvoice.data.qrText}
          </Text>
          <Button
            title={t('payment.checkQpay')}
            disabled={checkInvoice.isPending}
            onPress={() =>
              checkInvoice.mutate(createInvoice.data.invoiceId, { onSuccess: setInvoiceChecked })
            }
          />
          {invoiceChecked === 'pending' && (
            <Text style={styles.muted}>{t('payment.notYetPaid')}</Text>
          )}
        </View>
      )}

      {canCancel && (
        <Button
          title={t('booking.cancel')}
          disabled={busy}
          onPress={() => setStatus.mutate({ bookingId: booking.id, status: 'cancelled' })}
        />
      )}
      {(setStatus.isError || confirmCash.isError || createInvoice.isError) && (
        <Text style={styles.error}>{t('common.error')}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, padding: spacing.md, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: spacing.sm },
  text: { color: colors.text, fontSize: 16, marginBottom: spacing.sm },
  muted: { color: colors.muted },
  mono: { fontFamily: 'monospace', color: colors.text, marginBottom: spacing.sm },
  invoice: {
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  error: { color: colors.danger },
});
