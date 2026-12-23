import { Link, router, Stack } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  useCreateRoute,
  useMyRoutes,
  useMyVehicles,
  useReverseGeocode,
  useSetRouteActive,
} from '@/api/queries';
import type { Coordinates, Weekday } from '@/api/types';
import type { MapMarker } from '@/components/map/types';
import { MapWithPanel } from '@/components/MapWithPanel';
import { PlaceSearch } from '@/components/PlaceSearch';
import { Button, Chip, Input, Stepper, Title } from '@/components/ui';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { colors, spacing } from '@/theme';

type PickMode = 'home' | 'work' | 'waypoint';

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// Жолооч: машин сонгож, газрын зураг дээр гэр → ажлын замаа тэмдэглэж маршрут бүртгэнэ.
export default function RouteScreen() {
  const { t } = useTranslation();
  const vehicles = useMyVehicles();
  const routes = useMyRoutes();
  const createRoute = useCreateRoute();
  const setRouteActive = useSetRouteActive();

  const [mode, setMode] = useState<PickMode>('home');
  const [home, setHome] = useState<Coordinates | null>(null);
  const [work, setWork] = useState<Coordinates | null>(null);
  const [waypoints, setWaypoints] = useState<Coordinates[]>([]);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [departTime, setDepartTime] = useState('08:00');
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState('3000');
  const [weekdays, setWeekdays] = useState<Weekday[]>([1, 2, 3, 4, 5]);
  const [focus, setFocus] = useState<Coordinates | null>(null);
  const location = useCurrentLocation();
  const homeName = useReverseGeocode(home);
  const workName = useReverseGeocode(work);

  const activeVehicles = vehicles.data?.filter((v) => v.is_active) ?? [];
  // Сонгоогүй бол эхний идэвхтэй машин.
  const vehicle = activeVehicles.find((v) => v.id === vehicleId) ?? activeVehicles[0];

  const onMapPress = (coords: Coordinates) => {
    if (mode === 'home') {
      setHome(coords);
      setMode(work ? 'waypoint' : 'work');
    } else if (mode === 'work') {
      setWork(coords);
      setMode('waypoint');
    } else {
      setWaypoints((w) => [...w, coords]);
    }
  };

  const clearPoints = () => {
    setHome(null);
    setWork(null);
    setWaypoints([]);
    setMode('home');
  };

  const path = [home, ...waypoints, work].filter((p): p is Coordinates => p !== null);
  const seatsNum = seats;
  const priceNum = Number(price);
  const maxSeats = vehicle?.seats ?? 8;
  const errors = [
    !home || !work ? t('driver.needPoints') : null,
    !vehicle ? t('driver.needVehicle') : null,
    !TIME_RE.test(departTime) ? t('driver.badTime') : null,
    !Number.isInteger(seatsNum) || seatsNum < 1 || seatsNum > maxSeats
      ? t('driver.badSeats', { max: maxSeats })
      : null,
    !Number.isInteger(priceNum) || priceNum < 0 ? t('driver.badPrice') : null,
    weekdays.length === 0 ? t('driver.needDays') : null,
  ].filter(Boolean) as string[];

  const onSave = () => {
    if (errors.length || !vehicle) return;
    createRoute.mutate(
      {
        vehicleId: vehicle.id,
        title:
          title.trim() ||
          (homeName.data && workName.data ? `${homeName.data} → ${workName.data}` : undefined),
        path,
        departTime,
        seats: seatsNum,
        price: priceNum,
        weekdays,
      },
      {
        onSuccess: () => {
          clearPoints();
          router.back();
        },
      },
    );
  };

  const toggleDay = (d: Weekday) =>
    setWeekdays((days) =>
      days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort((a, b) => a - b),
    );

  const markers: MapMarker[] = [
    ...(home
      ? [
          {
            key: 'home',
            coordinate: home,
            title: t('driver.home'),
            color: colors.primary,
            draggable: true,
          },
        ]
      : []),
    ...(work
      ? [
          {
            key: 'work',
            coordinate: work,
            title: t('driver.work'),
            color: colors.error,
            draggable: true,
          },
        ]
      : []),
    ...waypoints.map((c, i) => ({
      key: `wp${i}`,
      coordinate: c,
      color: colors.star,
      draggable: true,
    })),
  ];

  // Pin чирж дуусахад тухайн цэгийг шинэчилнэ.
  const onMarkerDragEnd = (key: string, c: Coordinates) => {
    if (key === 'home') setHome(c);
    else if (key === 'work') setWork(c);
    else {
      const i = Number(key.slice(2));
      setWaypoints((w) => w.map((p, j) => (j === i ? c : p)));
    }
  };

  return (
    <MapWithPanel
      mapProps={{ onPressCoordinate: onMapPress, markers, onMarkerDragEnd, polyline: path, focus }}
    >
      <Stack.Screen options={{ headerShown: true }} />
      <ScrollView contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled">
        <Title>{t('driver.title')}</Title>

        <Text style={styles.label}>{t('driver.tapMode')}</Text>
        <View style={styles.chips}>
          {(['home', 'work', 'waypoint'] as const).map((m) => (
            <Chip
              key={m}
              label={t(`driver.${m}`)}
              selected={mode === m}
              onPress={() => setMode(m)}
            />
          ))}
          <Chip label={t('driver.clear')} onPress={clearPoints} />
        </View>
        <PlaceSearch
          placeholder={t('search.forMode', { mode: t(`driver.${mode}`) })}
          near={location.status === 'ready' ? location.coords : undefined}
          onSelect={(p) => {
            onMapPress(p.coordinates);
            setFocus(p.coordinates);
          }}
        />
        {home && (
          <Text style={styles.point}>
            <Text style={{ color: colors.primary }}>● </Text>
            {t('driver.home')}: {homeName.data ?? '…'}
          </Text>
        )}
        {work && (
          <Text style={styles.point}>
            <Text style={{ color: colors.error }}>● </Text>
            {t('driver.work')}: {workName.data ?? '…'}
          </Text>
        )}
        <Text style={styles.muted}>{t('driver.pointsHint', { count: waypoints.length })}</Text>

        <Text style={styles.label}>{t('driver.vehicle')}</Text>
        <View style={styles.chips}>
          {activeVehicles.map((v) => (
            <Chip
              key={v.id}
              label={`${v.plate_number} (${v.seats})`}
              selected={v.id === vehicle?.id}
              onPress={() => setVehicleId(v.id)}
            />
          ))}
          <Link href="/vehicles" style={styles.link}>
            {t('vehicles.manage')}
          </Link>
        </View>

        <Input placeholder={t('driver.routeTitle')} value={title} onChangeText={setTitle} />
        <Input
          placeholder={t('driver.departure')}
          value={departTime}
          onChangeText={setDepartTime}
        />
        <Text style={styles.label}>{t('driver.seats')}</Text>
        <Stepper value={seats} min={1} max={maxSeats} onChange={setSeats} />
        <Input
          placeholder={t('driver.price')}
          keyboardType="number-pad"
          value={price}
          onChangeText={setPrice}
        />

        <Text style={styles.label}>{t('driver.days')}</Text>
        <View style={styles.chips}>
          {WEEKDAYS.map((d) => (
            <Chip
              key={d}
              label={t(`weekday.${d}`)}
              selected={weekdays.includes(d)}
              onPress={() => toggleDay(d)}
            />
          ))}
        </View>

        {errors.map((e) => (
          <Text key={e} style={styles.muted}>
            • {e}
          </Text>
        ))}
        <Button
          title={t('driver.save')}
          onPress={onSave}
          disabled={createRoute.isPending || errors.length > 0}
        />
        {createRoute.isSuccess && <Text style={styles.ok}>{t('driver.saved')}</Text>}
        {createRoute.isError && <Text style={styles.error}>{t('common.error')}</Text>}

        <Text style={[styles.label, styles.section]}>{t('driver.myRoutes')}</Text>
        {routes.data?.length === 0 && <Text style={styles.muted}>{t('driver.noRoutes')}</Text>}
        {routes.data?.map((r) => (
          <View key={r.id} style={styles.routeRow}>
            <View style={styles.flex}>
              <Text style={styles.name}>
                {r.title ?? t('driver.untitled')} · {r.depart_time.slice(0, 5)}
              </Text>
              <Text style={styles.muted}>
                {r.price}₮ · {r.seats} · {r.weekdays.map((d) => t(`weekday.${d}`)).join(' ')}
              </Text>
            </View>
            <Chip
              label={r.is_active ? t('driver.active') : t('driver.paused')}
              selected={r.is_active}
              onPress={() => setRouteActive.mutate({ id: r.id, isActive: !r.is_active })}
            />
          </View>
        ))}
      </ScrollView>
    </MapWithPanel>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.md },
  label: { color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  section: { marginTop: spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  link: { color: colors.primary, paddingVertical: spacing.xs + 2 },
  muted: { color: colors.muted, marginBottom: spacing.xs },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  flex: { flex: 1 },
  point: { color: colors.text, marginBottom: spacing.xs },
  ok: { color: colors.primary },
  error: { color: colors.danger },
});
