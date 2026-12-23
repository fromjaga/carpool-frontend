import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useResetPassword, useSignIn, useSignUp } from '@/api/queries';
import type { Session, UserRole } from '@/api/types';
import { Button, Chip, Input, Title } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';

type Mode = 'signIn' | 'signUp' | 'reset';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

// Нэвтрэх, бүртгүүлэх, нууц үг сэргээх: и-мэйл + нууц үг (Supabase Auth).
export default function LoginScreen() {
  const { t } = useTranslation();
  const signInStore = useAuthStore((s) => s.signIn);
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('passenger');
  const [notice, setNotice] = useState<string | null>(null);
  const signIn = useSignIn();
  const signUp = useSignUp();
  const resetPassword = useResetPassword();

  const busy = signIn.isPending || signUp.isPending || resetPassword.isPending;
  const failed = signIn.error ?? signUp.error ?? resetPassword.error;
  const emailOk = EMAIL_RE.test(email.trim());
  const passwordOk = password.length >= MIN_PASSWORD;
  const canSubmit = emailOk && (mode === 'reset' || passwordOk) && !busy;

  const enter = (session: Session, isNewUser = false) => {
    signInStore(session);
    // Шинэ хэрэглэгч эхлээд нэр, утсаа оруулна.
    if (isNewUser) router.replace({ pathname: '/profile', params: { onboarding: '1' } });
    else router.replace(role === 'driver' ? '/driver' : '/passenger');
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setNotice(null);
    signIn.reset();
    signUp.reset();
    resetPassword.reset();
  };

  const onSubmit = () => {
    const creds = { email: email.trim(), password, role };
    setNotice(null);
    if (mode === 'signIn') signIn.mutate(creds, { onSuccess: (session) => enter(session) });
    else if (mode === 'signUp')
      signUp.mutate(creds, {
        onSuccess: (session) => (session ? enter(session, true) : setNotice(t('auth.checkEmail'))),
      });
    else resetPassword.mutate(creds.email, { onSuccess: () => setNotice(t('auth.resetSent')) });
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.card}>
        <Title>{t(`auth.${mode}Title`)}</Title>

        {mode !== 'reset' && (
          <>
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
          </>
        )}

        <Input
          placeholder={t('auth.email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        {mode !== 'reset' && (
          <Input
            placeholder={t('auth.password', { min: MIN_PASSWORD })}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
            value={password}
            onChangeText={setPassword}
          />
        )}
        <Button title={t(`auth.${mode}Submit`)} onPress={onSubmit} disabled={!canSubmit} />

        {notice && <Text style={styles.notice}>{notice}</Text>}
        {failed && <Text style={styles.error}>{failed.message || t('common.error')}</Text>}

        <View style={styles.links}>
          {mode !== 'signIn' && (
            <Text style={styles.link} onPress={() => switchMode('signIn')}>
              {t('auth.toSignIn')}
            </Text>
          )}
          {mode !== 'signUp' && (
            <Text style={styles.link} onPress={() => switchMode('signUp')}>
              {t('auth.toSignUp')}
            </Text>
          )}
          {mode !== 'reset' && (
            <Text style={styles.link} onPress={() => switchMode('reset')}>
              {t('auth.toReset')}
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 420 },
  label: { color: colors.muted, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  links: { marginTop: spacing.md, gap: spacing.sm },
  link: { color: colors.primary },
  notice: { color: colors.text, marginTop: spacing.sm },
  error: { color: colors.danger, marginTop: spacing.sm },
});
