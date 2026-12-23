import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { useRideSearch } from '@/api/queries';
import type { RideSearchInput } from '@/api/types';
import { MapWithPanel } from '@/components/MapWithPanel';
import { Button, Input, Title } from '@/components/ui';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { colors, spacing } from '@/theme';

// Зорчигч: очих газраа оруулж, тохирох жолоочийг харна.
export default function PassengerScreen() {
  const { t } = useTranslation();
  const location = useCurrentLocation();
  const [destination, setDestination] = useState('');
  const [searchInput, setSearchInput] = useState<RideSearchInput | null>(null);
  const rides = useRideSearch(searchInput);

  const onSearch = () => {
    if (location.status !== 'ready' || !destination.trim()) return;
    // TODO: газрын нэрийг координат руу хөрвүүлэх (geocoding / autocomplete).
    setSearchInput({
      origin: location.coords,
      destination: { name: destination.trim(), coordinates: location.coords },
    });
  };

  return (
    <MapWithPanel>
      <View style={styles.panel}>
        <Title>{t('passenger.title')}</Title>
        <Input
          placeholder={t('passenger.destination')}
          value={destination}
          onChangeText={setDestination}
          returnKeyType="search"
          onSubmitEditing={onSearch}
        />
        <Button title={t('passenger.search')} onPress={onSearch} />
        {rides.isFetching && <ActivityIndicator />}
        {rides.isError && <Text style={styles.muted}>{t('common.error')}</Text>}
        {rides.data && (
          <FlatList
            data={rides.data}
            keyExtractor={(item) => item.routeId}
            ListEmptyComponent={<Text style={styles.muted}>{t('passenger.empty')}</Text>}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.name}>
                  {item.driverName} · {item.departureTime}
                </Text>
                <Text style={styles.muted}>
                  {item.carDescription} · {t('passenger.seats', { count: item.seatsAvailable })} ·{' '}
                  {t('passenger.price', { price: item.pricePerSeat })}
                </Text>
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
  muted: { color: colors.muted },
});
