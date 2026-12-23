import { StyleSheet, Text, View } from 'react-native';

import { colors, font } from '@/theme';

/** Зураггүй үед нэрийн эхний үсэг. */
export function Avatar({ name, size = 44 }: { name?: string | null; size?: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size * 0.4 }]}>
        {(name?.trim()[0] ?? '?').toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.primary, fontWeight: font.medium },
});
