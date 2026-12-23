import { Redirect, router, Stack } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRequestBooking } from '@/api/queries';
import type { PaymentMethod } from '@/api/types';
import { Avatar } from '@/components/Avatar';
import { Button, Card, Chip, Muted, Stepper, Title } from '@/components/ui';
import { formatMoney, formatTime } from '@/lib/format';
import { useRideStore } from '@/store/ride';
import { colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

// Хүсэлт илгээх: маршрут, цаг, үнэ, төлбөр (QPay / Бэлэн).
export default function RequestScreen() {
  const { t } = useTranslation();
  const { selected, pickup, pickupName, dropoff } = useRideStore();
  const [method, setMethod] = useState<PaymentMethod>('qpay');
  const [seats, setSeats] = useState(1);
  const request = useRequestBooking();

  if (!selected || !pickup || !dropoff) return <Redirect href="/passenger" />;

  const total = selected.price * seats;

  const onSend = () =>
    request.mutate(
      {
        match: selected,
        paymentMethod: method,
        seats,
        pickup,
        dropoff: dropoff.coordinates,
        pickupAddress: pickupName ?? t('ride.myLocation'),
        dropoffAddress: dropoff.name,
      },
      {
        onSuccess: (booking) =>
          router.replace({ pathname: '/ride/[id]', params: { id: booking.id } }),
      },
    );

  return (
    <>
      <Stack.Screen options={{ headerShown: true }} />
      <ScrollView contentContainerStyle={styles.root}>
        <View style={styles.inner}>
          <Title>{t('ride.requestTitle')}</Title>

          <Card>
            <View style={styles.row}>
              <Avatar name={selected.driver_name} />
              <View style={styles.flex}>
                <Text style={styles.name}>{selected.driver_name ?? '—'}</Text>
                <Muted>{selected.vehicle_label}</Muted>
              </View>
            </View>
          </Card>

          <Card>
            <Text style={styles.route}>● {pickupName ?? t('ride.myLocation')}</Text>
            <Text style={styles.routeLine}>│</Text>
            <Text style={styles.route}>◆ {dropoff.name}</Text>
          </Card>

          <Card style={styles.facts}>
            <View>
              <Muted>{t('ride.time')}</Muted>
              <Text style={styles.value}>{formatTime(selected.depart_at)}</Text>
            </View>
            <View>
              <Muted>{t('ride.seats')}</Muted>
              <Stepper
                value={seats}
                min={1}
                max={Math.max(1, selected.seats_available)}
                onChange={setSeats}
              />
            </View>
            <View>
              <Muted>{t('ride.price')}</Muted>
              <Text style={[styles.value, styles.price]}>{formatMoney(total)}</Text>
            </View>
          </Card>

          <Text style={styles.label}>{t('payment.choose')}</Text>
          <View style={styles.chips}>
            {(['qpay', 'cash'] as const).map((m) => (
              <Chip
                key={m}
                label={t(`payment.method.${m}`)}
                selected={method === m}
                onPress={() => setMethod(m)}
              />
            ))}
          </View>
          {method === 'cash' && <Muted>{t('ride.cashNote')}</Muted>}

          <Button
            style={styles.cta}
            title={t('drivers.sendTo', { name: selected.driver_name ?? '' })}
            disabled={request.isPending}
            onPress={onSend}
          />
          {request.error && <Text style={styles.error}>{errorMessage(request.error)}</Text>}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, padding: spacing.md, backgroundColor: colors.background },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  name: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  route: { fontSize: font.large, color: colors.text },
  routeLine: { color: colors.border, marginLeft: 3 },
  facts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  value: { fontSize: 17, fontWeight: font.medium, color: colors.text },
  price: { color: colors.primary },
  label: {
    color: colors.text,
    fontWeight: font.medium,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  chips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  cta: { marginTop: spacing.md },
  error: { color: colors.error },
});
