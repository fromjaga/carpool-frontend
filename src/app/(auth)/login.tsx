import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRequestOtp, useVerifyOtp } from '@/api/queries';
import type { UserRole } from '@/api/types';
import { Button, Input, Title } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';

// Нэвтрэх: утасны дугаар → SMS код. Одоогоор mock.
export default function LoginScreen() {
  const { t } = useTranslation();
  const signIn = useAuthStore((s) => s.signIn);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [role, setRole] = useState<UserRole>('passenger');
  const [codeSent, setCodeSent] = useState(false);
  const requestOtp = useRequestOtp();
  const verifyOtp = useVerifyOtp();

  const onSendCode = () => requestOtp.mutate(phone, { onSuccess: () => setCodeSent(true) });

  const onVerify = () =>
    verifyOtp.mutate(
      { phone, code, role },
      {
        onSuccess: (session) => {
          signIn(session);
          router.replace(role === 'driver' ? '/driver' : '/passenger');
        },
      },
    );

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.card}>
        <Title>{t('auth.title')}</Title>
        <Text style={styles.label}>{t('auth.role')}</Text>
        <View style={styles.roles}>
          {(['passenger', 'driver'] as const).map((r) => (
            <Text
              key={r}
              onPress={() => setRole(r)}
              style={[styles.role, role === r && styles.roleActive]}
            >
              {t(`auth.${r}`)}
            </Text>
          ))}
        </View>
        <Input
          placeholder={t('auth.phone')}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        {codeSent ? (
          <>
            <Input
              placeholder={t('auth.code')}
              keyboardType="number-pad"
              value={code}
              onChangeText={setCode}
            />
            <Button title={t('auth.verify')} onPress={onVerify} disabled={verifyOtp.isPending} />
          </>
        ) : (
          <Button
            title={t('auth.sendCode')}
            onPress={onSendCode}
            disabled={requestOtp.isPending || phone.length < 8}
          />
        )}
        {(requestOtp.isError || verifyOtp.isError) && (
          <Text style={styles.error}>{t('common.error')}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 420 },
  label: { color: colors.muted, marginBottom: spacing.sm },
  roles: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  role: {
    flex: 1,
    textAlign: 'center',
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    color: colors.text,
  },
  roleActive: { borderColor: colors.primary, color: colors.primary, fontWeight: '600' },
  error: { color: colors.danger },
});
