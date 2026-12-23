import * as Linking from 'expo-linking';
import { StyleSheet, Text } from 'react-native';

import { colors } from '@/theme';

/** OSM-ийн шаардлагатай эх сурвалжийн тэмдэглэгээ. */
export function MapAttribution() {
  return (
    <Text
      style={styles.text}
      onPress={() => void Linking.openURL('https://www.openstreetmap.org/copyright')}
    >
      © OpenStreetMap contributors
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    fontSize: 10,
    color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
});
