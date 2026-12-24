import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  useBookingContact,
  useConfirmCash,
  useMarkCashNotReceived,
  useCreatePayment,
  useCreateQpayInvoice,
  useIncomingBookings,
  useMockQpayPay,
  useMyBookings,
  useQpayStatus,
  useSetBookingStatus,
} from '@/api/queries';
import { isMockQpay, type BookingStatus, type PaymentMethod } from '@/api/types';
import { Button, Chip } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

// Жолоочийн хийж болох дараагийн төлөв.
const DRIVER_NEXT: Partial<Record<BookingStatus, BookingStatus[]>> = {
  requested: ['accepted', 'rejected'],
  accepted: ['picked_up'],
  picked_up: ['completed'],
};

// Төлбөр үүсгэж болох захиалгын төлөвүүд (бэкендийн create_payment-ийн дагуу).
const PAYABLE: BookingStatus[] = ['accepted', 'picked_up', 'completed'];

// Захиалгын дэлгэрэнгүй: төлөв, холбоо барих, төлбөр (QPay / бэлэн).
export default function TripDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = useAuthStore((s) => s.session?.user.id);
  const mine = useMyBookings();
  const incoming = useIncomingBookings();
  const booking = mine.data?.find((b) => b.id === id) ?? incoming.data?.find((b) => b.id === id);
  const isDriver = Boolean(booking && booking.trip?.driver_id === userId);

  const isActive = booking && ['accepted', 'picked_up'].includes(booking.status);
  const contact = useBookingContact(id, Boolean(isActive));
  const setStatus = useSetBookingStatus();
  const createPayment = useCreatePayment();
  const confirmCash = useConfirmCash();
  const markNotReceived = useMarkCashNotReceived();
  const createInvoice = useCreateQpayInvoice();
  const mockPay = useMockQpayPay();

  const pendingQpay = booking?.payments.find((p) => p.method === 'qpay' && p.status === 'pending');
  const qpayStatus = useQpayStatus(id, Boolean(pendingQpay) || Boolean(createInvoice.data));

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

  const paid = booking.payment_status === 'paid';
  const pendingCash = booking.payments.find((p) => p.method === 'cash' && p.status === 'pending');
  const payable = PAYABLE.includes(booking.status);
  const canCancel = !isDriver && ['requested', 'accepted'].includes(booking.status);
  const invoice = createInvoice.data;
  const busy =
    setStatus.isPending ||
    createPayment.isPending ||
    confirmCash.isPending ||
    markNotReceived.isPending ||
    createInvoice.isPending ||
    mockPay.isPending;
  const anyError =
    setStatus.error ??
    createPayment.error ??
    confirmCash.error ??
    markNotReceived.error ??
    createInvoice.error ??
    mockPay.error;

  const chooseMethod = (method: PaymentMethod) => {
    createInvoice.reset();
    if (method === 'cash') createPayment.mutate({ bookingId: booking.id, method });
    else createInvoice.mutate(booking.id);
  };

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
        {t('payment.label')}: {t(`payment.method.${booking.payment_method}`)} ·{' '}
        {t(`payment.status.${booking.payment_status}`)}
      </Text>
      {contact.data && (
        <Text style={styles.text}>
          {contact.data.full_name ?? '—'} · {contact.data.phone ?? contact.data.email ?? '—'}
        </Text>
      )}

      {/* ----- Жолооч ----- */}
      {isDriver &&
        DRIVER_NEXT[booking.status]?.map((next) => (
          <Button
            key={next}
            title={t(`booking.action.${next}`)}
            disabled={busy}
            onPress={() => setStatus.mutate({ bookingId: booking.id, status: next })}
          />
        ))}
      {isDriver && pendingCash && (
        <Button
          title={t('payment.confirmCash', { amount: pendingCash.amount })}
          disabled={busy}
          onPress={() => confirmCash.mutate(pendingCash.id)}
        />
      )}
      {isDriver && pendingCash && (
        <Button
          variant="secondary"
          title={t('tripEnd.cashNotReceived')}
          disabled={busy}
          onPress={() => markNotReceived.mutate(pendingCash.id)}
        />
      )}
      {isDriver && payable && !paid && !pendingCash && booking.payment_method === 'cash' && (
        <Text style={styles.muted}>{t('payment.waitingPassengerCash')}</Text>
      )}

      {/* ----- Зорчигч ----- */}
      {!isDriver && payable && !paid && (
        <View style={styles.box}>
          <Text style={styles.label}>{t('payment.choose')}</Text>
          <View style={styles.chips}>
            {(['qpay', 'cash'] as const).map((m) => (
              <Chip
                key={m}
                label={t(`payment.method.${m}`)}
                selected={booking.payment_method === m}
                onPress={() => chooseMethod(m)}
              />
            ))}
          </View>

          {booking.payment_method === 'cash' &&
            (pendingCash ? (
              <Text style={styles.muted}>
                {t('payment.payDriverCash', { amount: pendingCash.amount })}
              </Text>
            ) : (
              <Button
                title={t('payment.payCash', { amount: booking.price })}
                disabled={busy}
                onPress={() => chooseMethod('cash')}
              />
            ))}

          {booking.payment_method === 'qpay' && !invoice && (
            <Button
              title={t('payment.payQpay', { amount: booking.price })}
              disabled={busy}
              onPress={() => createInvoice.mutate(booking.id)}
            />
          )}
          {booking.payment_method === 'qpay' && invoice && (
            <>
              {/* TODO: QR зургаар харуулах (дизайн ирмэгц). */}
              <Text style={styles.text}>{t('payment.invoice', { amount: invoice.amount })}</Text>
              <Text selectable style={styles.mono}>
                {invoice.qr_text}
              </Text>
              {invoice.deeplinks?.map((d) => (
                <Button
                  key={d.link}
                  title={d.description || d.name}
                  onPress={() => void Linking.openURL(d.link)}
                />
              ))}
              <Text style={styles.muted}>{t('payment.waitingQpay')}</Text>
              {isMockQpay(invoice) && (
                <Button
                  title={t('payment.mockPay')}
                  disabled={busy}
                  onPress={() => mockPay.mutate(invoice.payment_id)}
                />
              )}
            </>
          )}
        </View>
      )}
      {paid && <Text style={styles.ok}>{t('payment.paidOk')}</Text>}
      {qpayStatus.data?.status === 'paid' && !paid && (
        <Text style={styles.ok}>{t('payment.paidOk')}</Text>
      )}

      {canCancel && (
        <Button
          title={t('booking.cancel')}
          disabled={busy}
          onPress={() => setStatus.mutate({ bookingId: booking.id, status: 'cancelled' })}
        />
      )}
      {anyError && <Text style={styles.error}>{errorMessage(anyError)}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, padding: spacing.md, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: spacing.sm },
  text: { color: colors.text, fontSize: 16, marginBottom: spacing.sm },
  label: { color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  chips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  muted: { color: colors.muted, marginBottom: spacing.sm },
  mono: { fontFamily: 'monospace', color: colors.text, marginBottom: spacing.sm },
  box: {
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  ok: { color: colors.primary, marginBottom: spacing.sm },
  error: { color: colors.danger },
});
