import { Link, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useResetPassword, useSignIn } from '@/api/queries';
import { Logo } from '@/components/Logo';
import { Button, Input } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { APP_NAME, APP_SLOGAN, colors, font, spacing } from '@/theme';
import { errorMessage } from '@/lib/errorMessage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Нэвтрэх: лого, имэйл, нууц үг, Нэвтрэх, Нууц үгээ мартсан, Шинээр бүртгүүлэх.
export default function LoginScreen() {
  const { t } = useTranslation();
  const signInStore = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const signIn = useSignIn();
  const reset = useResetPassword();

  const emailOk = EMAIL_RE.test(email.trim());
  const error = signIn.error ?? reset.error;

  const onSignIn = () =>
    signIn.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (session) => {
          signInStore(session);
          router.replace(session.user.role === 'driver' ? '/driver' : '/passenger');
        },
      },
    );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.brand}>
            <Logo size={88} />
            <Text style={styles.name}>{APP_NAME}</Text>
            <Text style={styles.slogan}>{APP_SLOGAN}</Text>
          </View>

          <Input
            placeholder={t('auth.email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          {!resetMode && (
            <Input
              placeholder={t('auth.passwordPlain')}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              value={password}
              onChangeText={setPassword}
            />
          )}

          {resetMode ? (
            <>
              <Button
                title={t('auth.resetSubmit')}
                disabled={!emailOk || reset.isPending}
                onPress={() => reset.mutate(email.trim())}
              />
              {reset.isSuccess && <Text style={styles.notice}>{t('auth.resetSent')}</Text>}
              <Text style={styles.link} onPress={() => setResetMode(false)}>
                {t('auth.toSignIn')}
              </Text>
            </>
          ) : (
            <>
              <Button
                title={t('auth.signInSubmit')}
                disabled={!emailOk || password.length < 8 || signIn.isPending}
                onPress={onSignIn}
              />
              <Text style={styles.link} onPress={() => setResetMode(true)}>
                {t('auth.toReset')}
              </Text>
              <Link href="/signup" style={styles.link}>
                {t('auth.toSignUp')}
              </Link>
            </>
          )}
          {error && <Text style={styles.error}>{errorMessage(error)}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  root: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 400 },
  brand: { alignItems: 'center', marginBottom: spacing.lg },
  name: {
    fontSize: 26,
    fontWeight: font.medium,
    color: colors.primaryDark,
    marginTop: spacing.sm,
  },
  slogan: { fontSize: font.body, color: colors.muted, marginTop: 2 },
  link: {
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontSize: font.large,
  },
  notice: { color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  error: { color: colors.error, marginTop: spacing.sm, textAlign: 'center' },
});
