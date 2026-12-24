import * as Linking from 'expo-linking';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import {
  useCreatePayment,
  useCreateQpayInvoice,
  useMockQpayPay,
  useQpayStatus,
} from '@/api/queries';
import { isMockQpay, type Booking } from '@/api/types';
import { Button, Card, Muted, Pill } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

const PAYABLE = ['accepted', 'picked_up', 'completed'];

/**
 * Зорчигчийн төлбөр.
 * Бэлэн: зөвшөөрөгдмөгц бэкенд pending төлбөр үүсгэнэ → жолооч авсан/аваагүй тэмдэглэнэ.
 * QPay: нэхэмжлэх (QR, банкны апп) → 5 сек тутам шалгана.
 */
export function PassengerPayment({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const createPayment = useCreatePayment();
  const createInvoice = useCreateQpayInvoice();
  const mockPay = useMockQpayPay();
  const pendingQpay = booking.payments.find((p) => p.method === 'qpay' && p.status === 'pending');
  useQpayStatus(booking.id, Boolean(pendingQpay) || Boolean(createInvoice.data));

  const paid = booking.payment_status === 'paid';
  const payable = PAYABLE.includes(booking.status);
  const pendingCash = booking.payments.find((p) => p.method === 'cash' && p.status === 'pending');

  // 0006: бэлэн захиалга accepted болоход pending төлбөрийг бэкенд өөрөө үүсгэнэ.
  const lastCash = booking.payments.filter((p) => p.method === 'cash').at(-1);
  const cashFailed = !pendingCash && lastCash?.status === 'failed';

  if (paid) {
    const method =
      booking.payments.find((p) => p.status === 'paid')?.method ?? booking.payment_method;
    return (
      <Card style={styles.row}>
        <Text style={styles.label}>{t('payment.label')}</Text>
        <Pill
          tone="success"
          label={`${t(`payment.method.${method}`)} ✓ ${t('payment.paidShort')}`}
        />
      </Card>
    );
  }

  if (booking.payment_method === 'cash') {
    return (
      <Card>
        <View style={styles.row}>
          <Text style={styles.label}>{t('payment.label')}</Text>
          <Pill tone="warning" label={t('payment.method.cash')} />
        </View>
        {cashFailed ? (
          <>
            <Text style={styles.error}>{t('payment.cashNotReceivedPassenger')}</Text>
            <Button
              title={t('payment.payCashAgain')}
              disabled={createPayment.isPending}
              onPress={() => createPayment.mutate({ bookingId: booking.id, method: 'cash' })}
            />
            <Button
              variant="secondary"
              title={t('payment.payQpay', { amount: booking.price })}
              disabled={createInvoice.isPending}
              onPress={() => createInvoice.mutate(booking.id)}
            />
          </>
        ) : (
          <Muted>{t('payment.payDriverCash', { amount: booking.price })}</Muted>
        )}
        {createPayment.error && (
          <Text style={styles.error}>{errorMessage(createPayment.error)}</Text>
        )}
      </Card>
    );
  }

  const invoice = createInvoice.data;
  return (
    <Card>
      <View style={styles.row}>
        <Text style={styles.label}>{t('payment.label')}</Text>
        <Pill tone="neutral" label={`QPay · ${t(`payment.status.${booking.payment_status}`)}`} />
      </View>
      {!payable && <Muted>{t('payment.qpayAfterAccept')}</Muted>}
      {payable && !invoice && (
        <Button
          title={t('payment.payQpay', { amount: booking.price })}
          disabled={createInvoice.isPending}
          onPress={() => createInvoice.mutate(booking.id)}
        />
      )}
      {invoice && (
        <>
          {/* TODO: QR зургаар харуулах. */}
          <Muted>{t('payment.invoice', { amount: formatMoney(invoice.amount) })}</Muted>
          <Text selectable style={styles.mono}>
            {invoice.qr_text}
          </Text>
          {invoice.deeplinks?.map((d) => (
            <Button
              key={d.link}
              variant="secondary"
              title={d.description || d.name}
              onPress={() => void Linking.openURL(d.link)}
            />
          ))}
          <Muted>{t('payment.waitingQpay')}</Muted>
          {isMockQpay(invoice) && (
            <Button
              variant="secondary"
              title={t('payment.mockPay')}
              disabled={mockPay.isPending}
              onPress={() => mockPay.mutate(invoice.payment_id)}
            />
          )}
        </>
      )}
      {(createInvoice.error ?? mockPay.error ?? createPayment.error) && (
        <Text style={styles.error}>
          {errorMessage(createInvoice.error ?? mockPay.error ?? createPayment.error)}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  label: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  mono: { fontFamily: 'monospace', color: colors.text, marginBottom: spacing.sm },
  error: { color: colors.error },
});
