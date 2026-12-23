import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { useAuthStore } from '@/store/auth';
import { colors } from '@/theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  if (!session) return <Redirect href="/login" />;

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary }}>
      <Tabs.Screen name="passenger" options={{ title: t('tabs.passenger') }} />
      <Tabs.Screen name="driver" options={{ title: t('tabs.driver') }} />
      <Tabs.Screen name="trips" options={{ title: t('tabs.trips') }} />
    </Tabs>
  );
}
