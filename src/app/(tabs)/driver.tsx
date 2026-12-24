import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  useLiveIncomingBookings,
  useMyRoutes,
  useMyVehicles,
  useSetBookingStatus,
} from '@/api/queries';
import type { Booking } from '@/api/types';
import { Avatar } from '@/components/Avatar';
import { MapWithPanel } from '@/components/MapWithPanel';
import { Button, Card, Muted, Pill, ProgressBar } from '@/components/ui';
import { REQUEST_TIMEOUT_SEC, formatMmSs, useExpiryCountdown } from '@/hooks/useCountdown';
import { formatTime } from '@/lib/format';
import { colors, font, radius, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

const isFresh = (b: Booking) => !b.expires_at || new Date(b.expires_at).getTime() > Date.now();

// Жолооч онлайн: газрын зураг, шинэ хүсэлтийн sheet (0:45), дараагийн зогсоолууд.
export default function DriverOnline() {
  const { t } = useTranslation();
  // Шинэ хүсэлт: trips.pending_requests Realtime + 15 сек тутам шалгана.
  const incoming = useLiveIncomingBookings();
  const vehicles = useMyVehicles();
  const routes = useMyRoutes();

  const all = incoming.data ?? [];
  const requests = all.filter((b) => b.status === 'requested' && isFresh(b));
  const active = all.filter((b) => ['accepted', 'picked_up'].includes(b.status));
  const noSetup = (vehicles.data?.length ?? 0) === 0 || (routes.data?.length ?? 0) === 0;

  return (
    <MapWithPanel>
      <ScrollView contentContainerStyle={styles.panel}>
        {requests[0] ? (
          <RequestSheet key={requests[0].id} booking={requests[0]} more={requests.length - 1} />
        ) : (
          <View style={styles.online}>
            <View style={styles.dot} />
            <Text style={styles.onlineText}>{t('driverOnline.waiting')}</Text>
          </View>
        )}

        {active.length > 0 && <Stops bookings={active} />}

        {noSetup && (
          <Card style={styles.setup}>
            <Text style={styles.name}>{t('driverOnline.setupTitle')}</Text>
            <Muted>{t('driverOnline.setupText')}</Muted>
          </Card>
        )}
        <View style={styles.links}>
          <Link href="/route" style={styles.link}>
            {t('driverOnline.routes', { count: routes.data?.length ?? 0 })}
          </Link>
          <Link href="/vehicles" style={styles.link}>
            {t('driverOnline.vehicles', { count: vehicles.data?.length ?? 0 })}
          </Link>
        </View>
      </ScrollView>
    </MapWithPanel>
  );
}

/** 3. Шинэ хүсэлтийн sheet: тоолуур 0:45, зорчигч + үнэлгээ, тосох/буулгах, Хүлээж авах · үнэ. */
function RequestSheet({ booking, more }: { booking: Booking; more: number }) {
  const { t } = useTranslation();
  const remaining = useExpiryCountdown(booking.created_at, booking.expires_at);
  const setStatus = useSetBookingStatus();
  const act = (status: 'accepted' | 'rejected') =>
    setStatus.mutate({ bookingId: booking.id, status });
  const expired = remaining === 0;

  return (
    <Card style={styles.sheet}>
      <View style={styles.sheetHead}>
        <Text style={styles.sheetTitle}>{t('driverOnline.newRequest')}</Text>
        <Pill tone="warning" label={`⏱ ${formatMmSs(remaining)}`} />
      </View>
      <ProgressBar value={remaining / REQUEST_TIMEOUT_SEC} />
      <View style={styles.row}>
        <Avatar name={booking.passenger?.full_name} />
        <View style={styles.flex}>
          <Text style={styles.name}>{booking.passenger?.full_name ?? '—'}</Text>
          <Text style={styles.meta}>
            <Text style={styles.star}>★</Text> {booking.passenger?.rating_avg?.toFixed(1) ?? '—'} ·{' '}
            {t('passenger.seats', { count: booking.seats })} ·{' '}
            {t(`payment.method.${booking.payment_method}`)}
          </Text>
        </View>
      </View>
      {booking.extra_minutes != null && (
        <Pill tone="neutral" label={t('driverOnline.detour', { count: booking.extra_minutes })} />
      )}
      {/* 0006: тосох/буулгах цэг зөвхөн хүлээж авсны дараа харагдана. */}
      {booking.pickup_address || booking.pickup_point ? (
        <>
          <Text style={styles.route}>● {booking.pickup_address ?? t('driverOnline.onMap')}</Text>
          <Text style={styles.route}>◆ {booking.dropoff_address ?? t('driverOnline.onMap')}</Text>
        </>
      ) : (
        <Muted>{t('driverOnline.pointsHidden')}</Muted>
      )}
      {booking.trip && <Muted>{formatTime(booking.trip.depart_at)}</Muted>}
      {expired ? (
        <Pill tone="warning" label={t('booking.status.expired')} />
      ) : (
        <>
          <Button
            title={t('driverOnline.accept', { price: booking.price })}
            disabled={setStatus.isPending}
            onPress={() => act('accepted')}
          />
          <Button
            variant="secondary"
            title={t('driverOnline.reject')}
            disabled={setStatus.isPending}
            onPress={() => act('rejected')}
          />
        </>
      )}
      {more > 0 && <Muted>{t('driverOnline.more', { count: more })}</Muted>}
      {setStatus.error && <Text style={styles.error}>{errorMessage(setStatus.error)}</Text>}
    </Card>
  );
}

type Stop = { booking: Booking; kind: 'pickup' | 'dropoff' };

/** 4. Аялал — "Дараагийн зогсоол" дугаартай жагсаалт (тосох/буулгах). */
function Stops({ bookings }: { bookings: Booking[] }) {
  const { t } = useTranslation();
  const setStatus = useSetBookingStatus();

  // Аялал бүрээр: эхлээд тосох (accepted), дараа нь буулгах (picked_up).
  const trips = useMemo(() => {
    const byTrip = new Map<string, Booking[]>();
    bookings.forEach((b) => {
      const key = b.trip?.id ?? b.id;
      byTrip.set(key, [...(byTrip.get(key) ?? []), b]);
    });
    return [...byTrip.entries()]
      .map(([tripId, list]) => {
        const sorted = [...list].sort((a, b) => a.created_at.localeCompare(b.created_at));
        const stops: Stop[] = [
          ...sorted
            .filter((b) => b.status === 'accepted')
            .map((b) => ({ booking: b, kind: 'pickup' as const })),
          ...sorted.map((b) => ({ booking: b, kind: 'dropoff' as const })),
        ];
        return { tripId, departAt: list[0].trip?.depart_at, stops };
      })
      .sort((a, b) => (a.departAt ?? '').localeCompare(b.departAt ?? ''));
  }, [bookings]);

  return (
    <>
      {trips.map(({ tripId, departAt, stops }) => (
        <Card key={tripId}>
          <View style={styles.sheetHead}>
            <Text style={styles.sheetTitle}>{t('driverTrip.nextStop')}</Text>
            {departAt && <Pill label={formatTime(departAt)} />}
          </View>
          {stops.map(({ booking, kind }, i) => {
            const name = booking.passenger?.full_name ?? '—';
            const isNext = i === 0;
            return (
              <View key={`${booking.id}-${kind}`} style={[styles.stop, isNext && styles.stopNext]}>
                <View style={[styles.num, isNext && styles.numNext]}>
                  <Text style={[styles.numText, isNext && styles.numTextNext]}>{i + 1}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.name}>
                    {t(`driverTrip.${kind}`)} · {name}
                  </Text>
                  <Muted>
                    {kind === 'pickup'
                      ? (booking.pickup_address ?? '—')
                      : (booking.dropoff_address ?? '—')}
                  </Muted>
                </View>
              </View>
            );
          })}
          {stops[0] && (
            <Button
              title={
                stops[0].kind === 'pickup'
                  ? t('driverTrip.pickedUp', { name: stops[0].booking.passenger?.full_name ?? '' })
                  : t('driverTrip.droppedOff', {
                      name: stops[0].booking.passenger?.full_name ?? '',
                    })
              }
              disabled={setStatus.isPending}
              onPress={() =>
                setStatus.mutate({
                  bookingId: stops[0].booking.id,
                  status: stops[0].kind === 'pickup' ? 'picked_up' : 'completed',
                })
              }
            />
          )}
          <Button
            variant="secondary"
            title={t('driverTrip.finish')}
            onPress={() => router.push({ pathname: '/trip-end/[tripId]', params: { tripId } })}
          />
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.md },
  online: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.primaryLight,
    marginBottom: spacing.sm,
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  onlineText: { color: colors.primaryDark, fontWeight: font.medium },
  sheet: { borderRadius: radius.sheet, padding: spacing.md },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { fontSize: 17, fontWeight: font.medium, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  flex: { flex: 1 },
  name: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  meta: { fontSize: font.small, color: colors.muted, marginTop: 2 },
  star: { color: colors.star },
  route: { fontSize: font.large, color: colors.text, marginBottom: 2 },
  stop: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  stopNext: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    paddingHorizontal: spacing.sm,
  },
  num: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numNext: { backgroundColor: colors.primary, borderColor: colors.primary },
  numText: { color: colors.muted, fontWeight: font.medium },
  numTextNext: { color: colors.white },
  setup: { backgroundColor: colors.warningBg, borderColor: colors.warningBg },
  links: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  link: { color: colors.primary, fontSize: font.large },
  error: { color: colors.error },
});
