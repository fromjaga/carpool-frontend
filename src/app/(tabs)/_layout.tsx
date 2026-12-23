import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { Text, type ColorValue } from 'react-native';

import { LogoTitle } from '@/components/Logo';
import { useAuthStore } from '@/store/auth';
import { colors } from '@/theme';

const icon = (glyph: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;
  };

export default function TabsLayout() {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  if (!session) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerTitle: () => <LogoTitle />,
        headerTitleAlign: 'left',
      }}
    >
      <Tabs.Screen
        name="passenger"
        options={{ title: t('tabs.passenger'), tabBarIcon: icon('⌂') }}
      />
      <Tabs.Screen name="driver" options={{ title: t('tabs.driver'), tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="trips" options={{ title: t('tabs.trips'), tabBarIcon: icon('☰') }} />
      <Tabs.Screen name="earnings" options={{ title: t('tabs.earnings'), tabBarIcon: icon('₮') }} />
    </Tabs>
  );
}
