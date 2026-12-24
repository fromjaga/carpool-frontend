import { Stack } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useCreateVehicle, useMyProfile, useMyVehicles, useUpdateProfile } from '@/api/queries';
import { Button, Input, Title } from '@/components/ui';
import { colors, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

// Машин бүртгэх: улсын дугаар, суудал заавал; марк, загвар, өнгө заавал биш.
export default function VehiclesScreen() {
  const { t } = useTranslation();
  const vehicles = useMyVehicles();
  const createVehicle = useCreateVehicle();
  const profile = useMyProfile();
  const updateProfile = useUpdateProfile();
  const [plate, setPlate] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [color, setColor] = useState('');
  const [seats, setSeats] = useState('4');
  // Жолооны үнэмлэх: profiles.driver_license_no (update_my_profile, зөвхөн өөрөө харна).
  const [licenseInput, setLicense] = useState<string | null>(null);
  const savedLicense = profile.data?.driver_license_no ?? '';
  const license = licenseInput ?? savedLicense;

  const seatsNum = Number(seats);
  const valid =
    plate.trim().length >= 4 && Number.isInteger(seatsNum) && seatsNum >= 1 && seatsNum <= 8;

  const onSave = () => {
    const lic = license.trim().toUpperCase();
    if (lic && lic !== savedLicense) updateProfile.mutate({ driverLicenseNo: lic });
    createVehicle.mutate(
      {
        plate_number: plate.trim().toUpperCase(),
        make: make.trim() || null,
        model: model.trim() || null,
        color: color.trim() || null,
        seats: seatsNum,
      },
      {
        onSuccess: () => {
          setPlate('');
          setMake('');
          setModel('');
          setColor('');
        },
      },
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ headerShown: true, title: t('vehicles.title') }} />
      <View style={styles.inner}>
        {vehicles.data?.length === 0 && <Text style={styles.muted}>{t('vehicles.empty')}</Text>}
        {vehicles.data?.map((v) => (
          <View key={v.id} style={styles.row}>
            <Text style={styles.name}>{v.plate_number}</Text>
            <Text style={styles.muted}>
              {[v.color, v.make, v.model].filter(Boolean).join(' ') || '—'} ·{' '}
              {t('vehicles.seatsCount', { count: v.seats })}
            </Text>
          </View>
        ))}

        <View style={styles.form}>
          <Title>{t('vehicles.add')}</Title>
          <Input
            placeholder={t('vehicles.plate')}
            value={plate}
            onChangeText={setPlate}
            autoCapitalize="characters"
          />
          <Input placeholder={t('vehicles.make')} value={make} onChangeText={setMake} />
          <Input placeholder={t('vehicles.model')} value={model} onChangeText={setModel} />
          <Input placeholder={t('vehicles.color')} value={color} onChangeText={setColor} />
          <Input
            placeholder={t('vehicles.license')}
            value={license}
            onChangeText={setLicense}
            autoCapitalize="characters"
          />
          <Input
            placeholder={t('vehicles.seats')}
            keyboardType="number-pad"
            value={seats}
            onChangeText={setSeats}
          />
          <Button
            title={t('vehicles.save')}
            onPress={onSave}
            disabled={!valid || createVehicle.isPending}
          />
          {(createVehicle.error ?? updateProfile.error) && (
            <Text style={styles.error}>
              {errorMessage(createVehicle.error ?? updateProfile.error)}
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: spacing.md, backgroundColor: colors.background, flexGrow: 1 },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  row: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted },
  form: { marginTop: spacing.lg },
  error: { color: colors.danger },
});
