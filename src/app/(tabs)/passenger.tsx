import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useReverseGeocode } from '@/api/queries';
import type { Coordinates, Place } from '@/api/types';
import { MapWithPanel } from '@/components/MapWithPanel';
import { PlaceSearch } from '@/components/PlaceSearch';
import { Button, Card, Chip, Muted } from '@/components/ui';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useRideStore, useSavedPlaces, type SavedPlaceKey } from '@/store/ride';
import { colors, font, spacing } from '@/theme';

// Зорчигчийн нүүр: газрын зураг дээр очих газраа дарж эсвэл pin-ийг чирж сонгоно.
// Хаягийн хайлт нь зөвхөн туслах. Хадгалсан газар (Гэр, Ажил).
export default function PassengerHome() {
  const { t } = useTranslation();
  const location = useCurrentLocation();
  const setSearch = useRideStore((s) => s.setSearch);
  const { places, save } = useSavedPlaces();
  const [dropoff, setDropoff] = useState<Coordinates | null>(null);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [focus, setFocus] = useState<Coordinates | null>(null);

  const here = location.status === 'ready' ? location.coords : undefined;
  const dropoffName = useReverseGeocode(pickedName ? null : dropoff);
  const pickupName = useReverseGeocode(here);

  const setPin = (c: Coordinates, name: string | null = null) => {
    setDropoff(c);
    setPickedName(name);
  };

  const name = pickedName ?? dropoffName.data ?? null;
  const current: Place | null = dropoff
    ? { name: name ?? t('passenger.pinned'), coordinates: dropoff }
    : null;

  const go = (place: Place) => {
    if (!here) return;
    setSearch(here, place, pickupName.data ?? null);
    router.push('/ride/drivers');
  };

  const onSaved = (key: SavedPlaceKey) => {
    const place = places[key];
    if (place) {
      setPin(place.coordinates, place.name);
      setFocus(place.coordinates);
    } else if (current) save(key, current);
  };

  return (
    <MapWithPanel mapProps={{ onPressCoordinate: (c) => setPin(c), marker: dropoff, focus }}>
      <ScrollView contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{t('passenger.whereTo')}</Text>
        <PlaceSearch
          placeholder={t('search.placeholder')}
          near={here}
          onSelect={(p) => {
            setPin(p.coordinates, p.name);
            setFocus(p.coordinates);
          }}
        />

        {current ? (
          <Card style={styles.picked}>
            <Text style={styles.pickedLabel}>{t('passenger.destinationLabel')}</Text>
            <Text style={styles.pickedName}>
              {dropoffName.isFetching && !pickedName ? t('search.locating') : current.name}
            </Text>
            <Muted>{t('passenger.dragHint')}</Muted>
          </Card>
        ) : (
          <Muted>{t('passenger.tapMap')}</Muted>
        )}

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
          disabled={!current || !here}
          onPress={() => current && go(current)}
        />
      </ScrollView>
    </MapWithPanel>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.md },
  heading: { fontSize: 18, fontWeight: font.medium, color: colors.text, marginBottom: spacing.sm },
  picked: { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight },
  pickedLabel: { fontSize: font.small, color: colors.primary },
  pickedName: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  chips: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.sm },
  warn: { backgroundColor: colors.warningBg, borderColor: colors.warningBg },
  warnText: { color: colors.warningText },
});
