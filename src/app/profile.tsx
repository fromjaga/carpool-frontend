import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useMyProfile, useUpdateProfile } from '@/api/queries';
import type { MyProfile, UserRole } from '@/api/types';
import { Button, Chip, Input, Title } from '@/components/ui';
import { setLanguage } from '@/i18n';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

const PHONE_RE = /^(\+976)?\d{8}$/;

// Профайл: нэр, утас (жолооч, зорчигч бие биетэйгээ холбогдоход), үүрэг.
// Бүртгүүлсний дараа ?onboarding=1-ээр нээгдэнэ.
export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { onboarding } = useLocalSearchParams<{ onboarding?: string }>();
  const profile = useMyProfile();

  return (
    <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ headerShown: !onboarding, title: t('profile.title') }} />
      <View style={styles.inner}>
        <View style={styles.chips}>
          <Chip
            label="Монгол"
            selected={i18n.language === 'mn'}
            onPress={() => void setLanguage('mn')}
          />
          <Chip
            label="English"
            selected={i18n.language === 'en'}
            onPress={() => void setLanguage('en')}
          />
        </View>
        {profile.data ? (
          <ProfileForm initial={profile.data} onboarding={Boolean(onboarding)} />
        ) : profile.isError ? (
          <Text style={styles.error}>{errorMessage(profile.error)}</Text>
        ) : (
          <ActivityIndicator />
        )}
      </View>
    </ScrollView>
  );
}

function ProfileForm({ initial, onboarding }: { initial: MyProfile; onboarding: boolean }) {
  const { t } = useTranslation();
  const update = useUpdateProfile();
  const session = useAuthStore((s) => s.session);
  const [fullName, setFullName] = useState(initial.full_name ?? '');
  const [phone, setPhone] = useState(initial.phone ?? '');
  const [role, setRole] = useState<UserRole>(initial.role);
  const [license, setLicense] = useState(initial.driver_license_no ?? '');
  const drives = role === 'driver' || role === 'both';

  const phoneClean = phone.replace(/\s/g, '');
  const valid = fullName.trim().length > 0 && PHONE_RE.test(phoneClean);

  const onSave = () =>
    update.mutate(
      {
        fullName: fullName.trim(),
        phone: phoneClean,
        role,
        driverLicenseNo: drives && license.trim() ? license.trim().toUpperCase() : undefined,
      },
      {
        onSuccess: () => {
          if (onboarding) {
            router.replace(session?.user.role === 'driver' ? '/driver' : '/passenger');
          }
        },
      },
    );

  return (
    <>
      <Title>{onboarding ? t('profile.onboardingTitle') : t('profile.title')}</Title>
      {onboarding && <Text style={styles.muted}>{t('profile.onboardingHint')}</Text>}
      {initial.email && <Text style={styles.muted}>{initial.email}</Text>}

      <Input placeholder={t('profile.fullName')} value={fullName} onChangeText={setFullName} />
      <Input
        placeholder={t('profile.phone')}
        keyboardType="phone-pad"
        autoComplete="tel"
        value={phone}
        onChangeText={setPhone}
      />
      <Text style={styles.label}>{t('profile.role')}</Text>
      <View style={styles.chips}>
        {(['passenger', 'driver', 'both'] as const).map((r) => (
          <Chip
            key={r}
            label={t(`profile.roles.${r}`)}
            selected={role === r}
            onPress={() => setRole(r)}
          />
        ))}
      </View>
      {drives && (
        <>
          <Input
            placeholder={t('vehicles.license')}
            value={license}
            onChangeText={setLicense}
            autoCapitalize="characters"
          />
          <Text style={styles.muted}>{t('profile.licenseHint')}</Text>
        </>
      )}

      <Button title={t('profile.save')} onPress={onSave} disabled={!valid || update.isPending} />
      {update.isSuccess && !onboarding && <Text style={styles.ok}>{t('profile.saved')}</Text>}
      {update.error && <Text style={styles.error}>{errorMessage(update.error)}</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flexGrow: 1,
    padding: spacing.md,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  inner: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  label: { color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  chips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  muted: { color: colors.muted, marginBottom: spacing.sm },
  ok: { color: colors.primary },
  error: { color: colors.danger },
});
