import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTrips } from '@/api/queries';
import { Button } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { colors, spacing } from '@/theme';

// Аялал: захиалсан / явж буй аяллын жагсаалт.
export default function TripsScreen() {
  const { t } = useTranslation();
  const trips = useTrips();
  const signOut = useAuthStore((s) => s.signOut);

  if (trips.isLoading) return <ActivityIndicator style={styles.center} />;

  return (
    <View style={styles.root}>
      <FlatList
        data={trips.data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.muted}>{t('trips.empty')}</Text>}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/trip/[id]', params: { id: item.id } }} asChild>
            <Pressable style={styles.row}>
              <Text style={styles.name}>
                {item.origin.name} → {item.destination.name}
              </Text>
              <Text style={styles.muted}>
                {item.departureTime} · {item.price}₮ · {item.status}
              </Text>
            </Pressable>
          </Link>
        )}
      />
      <View style={styles.footer}>
        <Button title={t('common.logout')} onPress={signOut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1 },
  list: { padding: spacing.md, maxWidth: 720, width: '100%', alignSelf: 'center' },
  row: { paddingVertical: spacing.sm + 4, borderBottomWidth: 1, borderColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted },
  footer: { padding: spacing.md },
});
