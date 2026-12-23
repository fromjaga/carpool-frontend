import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Coordinates, Place } from '@/api/types';
import { MapWithPanel } from '@/components/MapWithPanel';
import { Button, Card, Chip, Input, Muted } from '@/components/ui';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useRideStore, useSavedPlaces, type SavedPlaceKey } from '@/store/ride';
import { colors, font, spacing } from '@/theme';

// Зорчигчийн нүүр: газрын зураг, "Хаашаа явах вэ?", хадгалсан газар (Гэр, Ажил).
export default function PassengerHome() {
  const { t } = useTranslation();
  const location = useCurrentLocation();
  const setSearch = useRideStore((s) => s.setSearch);
  const { places, save } = useSavedPlaces();
  const [dropoff, setDropoff] = useState<Coordinates | null>(null);
  const [name, setName] = useState('');

  const go = (place: Place) => {
    if (location.status !== 'ready') return;
    setSearch(location.coords, place);
    router.push('/ride/drivers');
  };

  const current: Place | null = dropoff
    ? { name: name.trim() || t('passenger.pinned'), coordinates: dropoff }
    : null;

  const onSaved = (key: SavedPlaceKey) => {
    const place = places[key];
    if (place) go(place);
    else if (current) save(key, { ...current, name: t(`places.${key}`) });
  };

  return (
    <MapWithPanel mapProps={{ onPressCoordinate: setDropoff, marker: dropoff }}>
      <ScrollView contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{t('passenger.whereTo')}</Text>
        <Input placeholder={t('passenger.destination')} value={name} onChangeText={setName} />
        <Muted>{dropoff ? t('passenger.dropoffSet') : t('passenger.tapMap')}</Muted>

        <View style={styles.chips}>
          {(['home', 'work'] as const).map((key) => (
            <Chip
              key={key}
              label={
                places[key] ? t(`places.${key}`) : t('places.saveAs', { place: t(`places.${key}`) })
              }
              selected={Boolean(places[key])}
              onPress={() => onSaved(key)}
            />
          ))}
        </View>

        {location.status !== 'ready' && (
          <Card style={styles.warn}>
            <Text style={styles.warnText}>
              {location.status === 'denied' ? t('location.denied') : t('location.unavailable')}
            </Text>
          </Card>
        )}

        <Button
          title={t('passenger.findDrivers')}
          disabled={!current || location.status !== 'ready'}
          onPress={() => current && go(current)}
        />
      </ScrollView>
    </MapWithPanel>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.md },
  heading: { fontSize: 18, fontWeight: font.medium, color: colors.text, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.sm },
  warn: { backgroundColor: colors.warningBg, borderColor: colors.warningBg },
  warnText: { color: colors.warningText },
});
