import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useCreateRoute } from '@/api/queries';
import { MapWithPanel } from '@/components/MapWithPanel';
import { Button, Input, Title } from '@/components/ui';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { colors, spacing } from '@/theme';

// Жолооч: гэр ↔ ажлын маршрутаа бүртгэнэ.
export default function DriverScreen() {
  const { t } = useTranslation();
  const location = useCurrentLocation();
  const createRoute = useCreateRoute();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureTime, setDepartureTime] = useState('08:00');
  const [seats, setSeats] = useState('3');
  const [price, setPrice] = useState('3000');

  const onSave = () => {
    const coords = location.status === 'ready' ? location.coords : { latitude: 0, longitude: 0 };
    // TODO: газрын зураг дээрээс эхлэл, төгсгөлийг сонгох.
    createRoute.mutate({
      origin: { name: origin, coordinates: coords },
      destination: { name: destination, coordinates: coords },
      departureTime,
      seatsAvailable: Number(seats) || 1,
      pricePerSeat: Number(price) || 0,
    });
  };

  return (
    <MapWithPanel>
      <ScrollView contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled">
        <Title>{t('driver.title')}</Title>
        <Input placeholder={t('driver.origin')} value={origin} onChangeText={setOrigin} />
        <Input
          placeholder={t('driver.destination')}
          value={destination}
          onChangeText={setDestination}
        />
        <Input
          placeholder={t('driver.departure')}
          value={departureTime}
          onChangeText={setDepartureTime}
        />
        <Input
          placeholder={t('driver.seats')}
          keyboardType="number-pad"
          value={seats}
          onChangeText={setSeats}
        />
        <Input
          placeholder={t('driver.price')}
          keyboardType="number-pad"
          value={price}
          onChangeText={setPrice}
        />
        <Button
          title={t('driver.save')}
          onPress={onSave}
          disabled={createRoute.isPending || !origin || !destination}
        />
        {createRoute.isSuccess && <Text style={styles.ok}>{t('driver.saved')}</Text>}
        {createRoute.isError && <Text style={styles.error}>{t('common.error')}</Text>}
      </ScrollView>
    </MapWithPanel>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.md },
  ok: { color: colors.primary },
  error: { color: colors.danger },
});
