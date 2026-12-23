import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { useRequestBooking, useRideSearch } from '@/api/queries';
import type { Coordinates, PaymentMethod, RideSearchInput } from '@/api/types';
import { MapWithPanel } from '@/components/MapWithPanel';
import { Button, Chip, Input, Title } from '@/components/ui';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { usePaymentChoiceStore } from '@/store/payment';
import { colors, spacing } from '@/theme';

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });

// Зорчигч: газрын зураг дээр очих газраа дарж, тохирох жолоочийг хайж, захиална.
export default function PassengerScreen() {
  const { t } = useTranslation();
  const location = useCurrentLocation();
  const [dropoff, setDropoff] = useState<Coordinates | null>(null);
  const [dropoffName, setDropoffName] = useState('');
  const [searchInput, setSearchInput] = useState<RideSearchInput | null>(null);
  const rides = useRideSearch(searchInput);
  const requestBooking = useRequestBooking();
  const [bookedRouteId, setBookedRouteId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qpay');
  const savePaymentMethod = usePaymentChoiceStore((s) => s.setMethod);

  const canSearch = location.status === 'ready' && dropoff !== null;

  const onSearch = () => {
    if (location.status !== 'ready' || !dropoff) return;
    // TODO: хаягаар хайх (geocoding / autocomplete).
    setBookedRouteId(null);
    setSearchInput({
      pickup: location.coords,
      dropoff: { name: dropoffName.trim(), coordinates: dropoff },
    });
  };

  return (
    <MapWithPanel mapProps={{ onPressCoordinate: setDropoff, marker: dropoff }}>
      <View style={styles.panel}>
        <Title>{t('passenger.title')}</Title>
        <Text style={styles.muted}>
          {dropoff ? t('passenger.dropoffSet') : t('passenger.tapMap')}
        </Text>
        <Input
          placeholder={t('passenger.destination')}
          value={dropoffName}
          onChangeText={setDropoffName}
        />
        <Text style={styles.label}>{t('payment.choose')}</Text>
        <View style={styles.chips}>
          {(['qpay', 'cash'] as const).map((m) => (
            <Chip
              key={m}
              label={t(`payment.method.${m}`)}
              selected={paymentMethod === m}
              onPress={() => setPaymentMethod(m)}
            />
          ))}
        </View>
        <Button title={t('passenger.search')} onPress={onSearch} disabled={!canSearch} />
        {rides.isFetching && <ActivityIndicator />}
        {rides.isError && <Text style={styles.error}>{t('common.error')}</Text>}
        {requestBooking.isError && <Text style={styles.error}>{t('common.error')}</Text>}
        {rides.data && searchInput && (
          <FlatList
            data={rides.data}
            keyExtractor={(item) => `${item.route_id}-${item.trip_date}`}
            ListEmptyComponent={<Text style={styles.muted}>{t('passenger.empty')}</Text>}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.name}>
                  {item.driver_name ?? '—'} · {formatTime(item.depart_at)}
                </Text>
                <Text style={styles.muted}>
                  {item.vehicle_label} · {t('passenger.seats', { count: item.seats_available })} ·{' '}
                  {t('passenger.price', { price: item.price })}
                </Text>
                {bookedRouteId === item.route_id ? (
                  <Text style={styles.ok}>{t('passenger.requested')}</Text>
                ) : (
                  <Button
                    title={t('passenger.book')}
                    disabled={requestBooking.isPending}
                    onPress={() =>
                      requestBooking.mutate(
                        {
                          match: item,
                          pickup: searchInput.pickup,
                          dropoff: searchInput.dropoff.coordinates,
                          dropoffAddress: searchInput.dropoff.name || undefined,
                        },
                        {
                          onSuccess: (booking) => {
                            savePaymentMethod(booking.id, paymentMethod);
                            setBookedRouteId(item.route_id);
                          },
                        },
                      )
                    }
                  />
                )}
              </View>
            )}
          />
        )}
      </View>
    </MapWithPanel>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, padding: spacing.md },
  row: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, marginBottom: spacing.sm },
  label: { color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  chips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  ok: { color: colors.primary },
  error: { color: colors.danger },
});
