import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authApi } from '@/api/endpoints';
import { Button, Input, Title } from '@/components/ui';
import { colors, spacing } from '@/theme';

/** Supabase-ийн сэргээх холбоос токенуудыг URL-ийн # хэсэгт (заримдаа ?-д) өгнө. */
function parseRecoveryTokens(url: string | null) {
  if (!url) return null;
  const params = new URLSearchParams(url.split('#')[1] ?? url.split('?')[1] ?? '');
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  return accessToken && refreshToken ? { accessToken, refreshToken } : null;
}

// Нууц үг сэргээх и-мэйлийн холбоосоор нээгдэнэ: шинэ нууц үг тавина.
export default function ResetPasswordScreen() {
  const { t } = useTranslation();
  const url = Linking.useLinkingURL();
  const tokens = parseRecoveryTokens(url);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');

  const onSave = async () => {
    if (!tokens) return;
    setState('saving');
    try {
      await authApi.updatePasswordFromLink(tokens, password);
      setState('done');
    } catch {
      setState('error');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.card}>
        <Title>{t('auth.newPasswordTitle')}</Title>
        {!tokens ? (
          <Text style={styles.error}>{t('auth.badResetLink')}</Text>
        ) : state === 'done' ? (
          <>
            <Text style={styles.notice}>{t('auth.passwordUpdated')}</Text>
            <Button title={t('auth.toSignIn')} onPress={() => router.replace('/login')} />
          </>
        ) : (
          <>
            <Input
              placeholder={t('auth.password', { min: 8 })}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              value={password}
              onChangeText={setPassword}
            />
            <Button
              title={t('auth.savePassword')}
              onPress={onSave}
              disabled={password.length < 8 || state === 'saving'}
            />
            {state === 'error' && <Text style={styles.error}>{t('common.error')}</Text>}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 420 },
  notice: { color: colors.text, marginBottom: spacing.md },
  error: { color: colors.danger },
});
