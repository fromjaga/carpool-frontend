import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/theme';

// Аяллын дэлгэрэнгүй — түр placeholder.
export default function TripDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: true, title: t('trips.detail') }} />
      <Text style={styles.text}>#{id}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.md, backgroundColor: colors.background },
  text: { color: colors.text, fontSize: 16 },
});
