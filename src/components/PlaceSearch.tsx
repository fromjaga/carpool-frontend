import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import type { SearchResult } from '@/api/geocode';
import { usePlaceSearch } from '@/api/queries';
import type { Coordinates } from '@/api/types';
import { useDebounced } from '@/hooks/useDebounced';
import { colors, font, radius, spacing } from '@/theme';

import { Input } from './ui';

/** Газрын зураг дээр pin тавихад туслах хаягийн хайлт (OSM Nominatim). */
export function PlaceSearch({
  placeholder,
  near,
  onSelect,
}: {
  placeholder: string;
  near?: Coordinates;
  onSelect: (place: SearchResult) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const debounced = useDebounced(query, 700);
  const search = usePlaceSearch(debounced, near);
  const open = query.trim().length >= 3 && debounced === query;

  return (
    <View>
      <Input
        placeholder={placeholder}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        autoCorrect={false}
      />
      {open && (
        <View style={styles.list}>
          {search.isFetching && <ActivityIndicator style={styles.pad} color={colors.primary} />}
          {search.isError && <Text style={styles.error}>{t('search.error')}</Text>}
          {search.data?.length === 0 && <Text style={styles.empty}>{t('search.empty')}</Text>}
          {search.data?.map((p) => (
            <Pressable
              key={`${p.coordinates.latitude},${p.coordinates.longitude}`}
              style={styles.item}
              onPress={() => {
                setQuery('');
                onSelect(p);
              }}
            >
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.detail} numberOfLines={1}>
                {p.detail}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    marginTop: -spacing.xs,
    marginBottom: spacing.sm,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  pad: { padding: spacing.sm },
  item: { padding: spacing.sm + 2, borderBottomWidth: 1, borderColor: colors.border },
  name: { fontSize: font.large, color: colors.text },
  detail: { fontSize: font.small, color: colors.muted },
  empty: { padding: spacing.sm, color: colors.muted },
  error: { padding: spacing.sm, color: colors.error },
});
