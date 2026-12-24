import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useRideSearch } from '@/api/queries';
import type { RideMatch } from '@/api/types';
import { MapWithPanel } from '@/components/MapWithPanel';
import { Avatar } from '@/components/Avatar';
import { Button, Card, Muted } from '@/components/ui';
import { formatTime } from '@/lib/format';
import { useRideStore } from '@/store/ride';
import { colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

// Жолооч сонгох: "Таны замаар явах N жолооч", карт бүр → хүсэлт илгээх.
export default function DriversScreen() {
  const { t } = useTranslation();
  const { pickup, dropoff, excludedRouteIds, select } = useRideStore();
  const input = pickup && dropoff ? { pickup, dropoff } : null;
  const rides = useRideSearch(input);
  const list = (rides.data ?? []).filter((r) => !excludedRouteIds.includes(r.route_id));

  const choose = (m: RideMatch) => {
    select(m);
    router.push('/ride/request');
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true }} />
      <MapWithPanel mapProps={{ marker: dropoff?.coordinates }}>
        <View style={styles.panel}>
          {rides.isLoading ? (
            <ActivityIndicator style={styles.loading} />
          ) : (
            <FlatList
              data={list}
              keyExtractor={(m) => `${m.route_id}-${m.trip_date}`}
              ListHeaderComponent={
                <Text style={styles.heading}>{t('drivers.count', { count: list.length })}</Text>
              }
              ListEmptyComponent={
                <Card>
                  <Text style={styles.name}>{t('drivers.emptyTitle')}</Text>
                  <Muted>{t('drivers.emptyText')}</Muted>
                  <Button
                    variant="secondary"
                    title={t('drivers.waitlist')}
                    onPress={() => router.back()}
                  />
                </Card>
              }
              renderItem={({ item }) => (
                <Pressable onPress={() => choose(item)}>
                  <Card style={styles.card}>
                    <View style={styles.row}>
                      <Avatar name={item.driver_name} />
                      <View style={styles.flex}>
                        <Text style={styles.name}>{item.driver_name ?? '—'}</Text>
                        <Text style={styles.meta}>
                          <Text style={styles.star}>★</Text> {item.driver_rating?.toFixed(1) ?? '—'}
                          {'  ·  '}
                          {formatTime(item.depart_at)}
                          {'  ·  '}
                          {t('passenger.seats', { count: item.seats_available })}
                          {item.extra_minutes != null &&
                            `  ·  ${t('drivers.detour', { count: item.extra_minutes })}`}
                        </Text>
                        <Text style={styles.meta}>{item.vehicle_label}</Text>
                      </View>
                      <Text style={styles.price}>{item.price}₮</Text>
                    </View>
                    <Button
                      title={t('drivers.sendTo', { name: item.driver_name ?? '' })}
                      onPress={() => choose(item)}
                    />
                  </Card>
                </Pressable>
              )}
              contentContainerStyle={styles.list}
            />
          )}
          {rides.isError && <Text style={styles.error}>{errorMessage(rides.error)}</Text>}
        </View>
      </MapWithPanel>
    </>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  list: { padding: spacing.md },
  loading: { marginTop: spacing.lg },
  heading: { fontSize: 18, fontWeight: font.medium, color: colors.text, marginBottom: spacing.sm },
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  name: { fontSize: font.large, fontWeight: font.medium, color: colors.text },
  meta: { fontSize: font.small, color: colors.muted, marginTop: 2 },
  star: { color: colors.star },
  price: { fontSize: 17, fontWeight: font.medium, color: colors.primary },
  error: { color: colors.error, padding: spacing.md },
});
