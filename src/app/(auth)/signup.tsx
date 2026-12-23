import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSignUp } from '@/api/queries';
import type { UserRole } from '@/api/types';
import { Logo } from '@/components/Logo';
import { Button, Chip, Input, Title } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Бүртгүүлэх: нэр, имэйл, нууц үг, дүр (зорчигч / жолооч). Утсыг профайлд оруулна.
export default function SignUpScreen() {
  const { t } = useTranslation();
  const signInStore = useAuthStore((s) => s.signIn);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('passenger');
  const [notice, setNotice] = useState<string | null>(null);
  const signUp = useSignUp();

  const valid = fullName.trim().length > 0 && EMAIL_RE.test(email.trim()) && password.length >= 8;

  const onSubmit = () =>
    signUp.mutate(
      { fullName: fullName.trim(), email: email.trim(), password, role },
      {
        onSuccess: (session) => {
          if (!session) return setNotice(t('auth.checkEmail'));
          signInStore(session);
          router.replace(role === 'driver' ? '/vehicles' : '/passenger');
        },
      },
    );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.brand}>
            <Logo size={56} />
          </View>
          <Title>{t('auth.signUpTitle')}</Title>
          <Input placeholder={t('profile.fullName')} value={fullName} onChangeText={setFullName} />
          <Input
            placeholder={t('auth.email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            placeholder={t('auth.password', { min: 8 })}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            value={password}
            onChangeText={setPassword}
          />
          <Text style={styles.label}>{t('auth.role')}</Text>
          <View style={styles.chips}>
            {(['passenger', 'driver'] as const).map((r) => (
              <Chip
                key={r}
                label={t(`auth.${r}`)}
                selected={role === r}
                onPress={() => setRole(r)}
              />
            ))}
          </View>
          <Button
            title={t('auth.signUpSubmit')}
            disabled={!valid || signUp.isPending}
            onPress={onSubmit}
          />
          <Text style={styles.link} onPress={() => router.replace('/login')}>
            {t('auth.haveAccount')}
          </Text>
          {notice && <Text style={styles.notice}>{notice}</Text>}
          {signUp.error && <Text style={styles.error}>{errorMessage(signUp.error)}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  root: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 400 },
  brand: { alignItems: 'center', marginBottom: spacing.md },
  label: { color: colors.text, fontWeight: font.medium, marginBottom: spacing.xs },
  chips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  link: { color: colors.primary, textAlign: 'center', marginTop: spacing.sm, fontSize: font.large },
  notice: { color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  error: { color: colors.error, marginTop: spacing.sm, textAlign: 'center' },
});
