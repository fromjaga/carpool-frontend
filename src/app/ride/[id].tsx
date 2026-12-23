import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  useBooking,
  useBookingContact,
  useCreateRating,
  useHasRated,
  useSetBookingStatus,
} from '@/api/queries';
import type { Booking } from '@/api/types';
import { Avatar } from '@/components/Avatar';
import { MapWithPanel } from '@/components/MapWithPanel';
import { PassengerPayment } from '@/components/PassengerPayment';
import { Button, Card, Input, Muted, Pill, ProgressBar, Stars, Title } from '@/components/ui';
import { formatMmSs, PASSENGER_REQUEST_SEC, useCountdown } from '@/hooks/useCountdown';
import { formatTime } from '@/lib/format';
import { useRideStore } from '@/store/ride';
import { colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

// Зорчигчийн нэг аялал: хүлээх (2:00) → явж буй → төгсгөл (төлбөр, үнэлгээ).
export default function RideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const booking = useBooking(id, 4000);

  return (
    <>
      <Stack.Screen options={{ headerShown: true }} />
      {!booking.data ? (
        <View style={styles.center}>
          {booking.isLoading ? <ActivityIndicator /> : <Text>{t('common.error')}</Text>}
        </View>
      ) : (
        <RideState booking={booking.data} />
      )}
    </>
  );
}

function RideState({ booking }: { booking: Booking }) {
  switch (booking.status) {
    case 'requested':
      return <Waiting booking={booking} />;
    case 'accepted':
    case 'picked_up':
      return <Active booking={booking} />;
    case 'completed':
      return <Finished booking={booking} />;
    default:
      return <NotAccepted booking={booking} />;
  }
}

/** 4. Хүлээх — шар pill тоолуур, progress bar, Цуцлах. Хугацаа дуусвал автоматаар цуцална. */
function Waiting({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const remaining = useCountdown(booking.created_at, PASSENGER_REQUEST_SEC);
  const setStatus = useSetBookingStatus();
  const exclude = useRideStore((s) => s.exclude);
  const expiredHandled = useRef(false);

  useEffect(() => {
    if (remaining === 0 && !expiredHandled.current) {
      expiredHandled.current = true;
      if (booking.trip) exclude(booking.trip.route_id);
      setStatus.mutate({ bookingId: booking.id, status: 'cancelled' });
    }
  }, [remaining, booking, exclude, setStatus]);

  return (
    <MapWithPanel>
      <ScrollView contentContainerStyle={styles.panel}>
        <Title>{t('ride.waitingTitle', { name: booking.trip?.driver?.full_name ?? '' })}</Title>
        <Pill tone="warning" label={`⏱ ${formatMmSs(remaining)}`} />
        <ProgressBar value={remaining / PASSENGER_REQUEST_SEC} />
        <Muted>{t('ride.waitingText')}</Muted>
        <TripSummary booking={booking} />
        <Button
          variant="secondary"
          title={t('booking.cancel')}
          disabled={setStatus.isPending}
          onPress={() => {
            expiredHandled.current = true;
            setStatus.mutate(
              { bookingId: booking.id, status: 'cancelled' },
              { onSuccess: () => router.replace('/passenger') },
            );
          }}
        />
      </ScrollView>
    </MapWithPanel>
  );
}

/** Татгалзсан / хугацаа дууссан / цуцлагдсан → дараагийн жолоочийг санал болгоно. */
function NotAccepted({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const exclude = useRideStore((s) => s.exclude);
  const hasSearch = useRideStore((s) => Boolean(s.dropoff));

  const nextDriver = () => {
    if (booking.trip) exclude(booking.trip.route_id);
    router.replace(hasSearch ? '/ride/drivers' : '/passenger');
  };

  return (
    <ScrollView contentContainerStyle={[styles.panel, styles.narrow]}>
      <Title>
        {booking.status === 'rejected' ? t('ride.rejectedTitle') : t('ride.noAnswerTitle')}
      </Title>
      <Muted>{t('ride.nextDriverText')}</Muted>
      <Button title={t('ride.nextDriver')} onPress={nextDriver} />
      <Button
        variant="secondary"
        title={t('ride.backHome')}
        onPress={() => router.replace('/passenger')}
      />
    </ScrollView>
  );
}

/** 5. Явж буй аялал — газрын зураг, жолоочийн мэдээлэл. */
function Active({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const contact = useBookingContact(booking.id, true);
  const setStatus = useSetBookingStatus();
  const trip = booking.trip;
  const vehicle = trip?.vehicle;

  return (
    <MapWithPanel>
      <ScrollView contentContainerStyle={styles.panel}>
        <Pill
          tone="success"
          label={booking.status === 'picked_up' ? t('ride.onTheWay') : t('ride.accepted')}
        />
        <Card style={styles.driverCard}>
          <Avatar name={trip?.driver?.full_name} size={52} />
          <View style={styles.flex}>
            <Text style={styles.name}>{trip?.driver?.full_name ?? '—'}</Text>
            <Text style={styles.meta}>
              <Text style={styles.star}>★</Text> {trip?.driver?.rating_avg?.toFixed(1) ?? '—'}
              {vehicle
                ? `  ·  ${[vehicle.color, vehicle.make, vehicle.model].filter(Boolean).join(' ')}`
                : ''}
            </Text>
            {vehicle && <Text style={styles.plate}>{vehicle.plate_number}</Text>}
            {contact.data?.phone && <Text style={styles.meta}>☎ {contact.data.phone}</Text>}
          </View>
        </Card>
        <TripSummary booking={booking} />
        <PassengerPayment booking={booking} />
        {booking.status === 'accepted' && (
          <Button
            variant="danger"
            title={t('booking.cancel')}
            disabled={setStatus.isPending}
            onPress={() => setStatus.mutate({ bookingId: booking.id, status: 'cancelled' })}
          />
        )}
      </ScrollView>
    </MapWithPanel>
  );
}

/** 6. Төгсгөл — төлбөр, 5 од, сэтгэгдэл, Илгээх. */
function Finished({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const rated = useHasRated(booking.id, true);
  const rate = useCreateRating();
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const driverId = booking.trip?.driver_id;

  return (
    <ScrollView contentContainerStyle={[styles.panel, styles.narrow]}>
      <Title>{t('ride.finishedTitle')}</Title>
      <TripSummary booking={booking} />
      <PassengerPayment booking={booking} />

      {rated.data ? (
        <Card>
          <Text style={styles.name}>{t('rating.thanks')}</Text>
        </Card>
      ) : (
        <Card>
          <Text style={styles.name}>
            {t('rating.question', { name: booking.trip?.driver?.full_name ?? '' })}
          </Text>
          <Stars value={stars} onChange={setStars} size={34} />
          <Input
            placeholder={t('rating.comment')}
            value={comment}
            onChangeText={setComment}
            multiline
          />
          <Button
            title={t('rating.submit')}
            disabled={!driverId || rate.isPending}
            onPress={() =>
              driverId &&
              rate.mutate({
                bookingId: booking.id,
                rateeId: driverId,
                stars,
                comment: comment.trim(),
              })
            }
          />
          {rate.error && <Text style={styles.error}>{errorMessage(rate.error)}</Text>}
        </Card>
      )}
      <Button
        variant="secondary"
        title={t('ride.backHome')}
        onPress={() => router.replace('/passenger')}
      />
    </ScrollView>
  );
}

function TripSummary({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  return (
    <Card>
      <Text style={styles.route}>● {booking.pickup_address ?? t('ride.myLocation')}</Text>
      <Text style={styles.route}>◆ {booking.dropoff_address ?? '—'}</Text>
      <Text style={styles.meta}>
        {booking.trip ? formatTime(booking.trip.depart_at) : ''} · {booking.seats} ·{' '}
        <Text style={styles.price}>{booking.price}₮</Text>
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  panel: { padding: spacing.md, gap: spacing.xs },
  narrow: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  flex: { flex: 1 },
  name: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  meta: { fontSize: font.small, color: colors.muted, marginTop: 2 },
  plate: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    fontSize: font.small,
    color: colors.text,
  },
  star: { color: colors.star },
  route: { fontSize: font.large, color: colors.text, marginBottom: 2 },
  price: { color: colors.primary, fontWeight: font.medium },
  error: { color: colors.error },
});
