import { StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { APP_NAME, colors, font } from '@/theme';

// Дизайнерын лого: pin дотор 2 цэг.
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="#E1F5EE"/><path d="M60 26 C44 26 34 38 34 52 C34 72 60 94 60 94 C60 94 86 72 86 52 C86 38 76 26 60 26 Z" fill="#0F6E56"/><circle cx="52" cy="52" r="7" fill="#fff"/><circle cx="68" cy="52" r="7" fill="#FAC775"/></svg>`;

export function Logo({ size = 64 }: { size?: number }) {
  return <SvgXml xml={LOGO_SVG} width={size} height={size} />;
}

/** Толгойн хэсэгт: лого + "Замдаа". */
export function LogoTitle() {
  return (
    <View style={styles.row}>
      <Logo size={28} />
      <Text style={styles.name}>{APP_NAME}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 17, fontWeight: font.medium, color: colors.primaryDark },
});
