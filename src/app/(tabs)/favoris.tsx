import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { VerseListItem } from '../../components/VerseListItem';
import { getSubject, type SubjectId } from '../../data/subjects';
import type { Verse } from '../../data/verse';
import { getVerse } from '../../data/verses';
import { useAppState } from '../../state/store';
import { spacing, useTheme } from '../../theme/theme';

type Tab = 'favoris' | 'historique';
type Item = { key: string; verse: Verse; detail?: string; subjectId?: SubjectId };

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>('favoris');
  const favorites = useAppState((state) => state.favorites);
  const history = useAppState((state) => state.history);

  const items = useMemo((): Item[] => {
    if (tab === 'favoris') {
      return favorites.flatMap((id) => {
        const verse = getVerse(id);
        return verse ? [{ key: id, verse }] : [];
      });
    }
    return [...history].reverse().flatMap((entry, index) => {
      const verse = getVerse(entry.verseId);
      return verse
        ? [{ key: `${entry.date}-${index}`, verse, detail: `${getSubject(entry.subjectId).name} · ${formatDate(entry.date)}`, subjectId: entry.subjectId }]
        : [];
    });
  }, [tab, favorites, history]);

  const empty =
    tab === 'favoris'
      ? 'Aucun favori pour l’instant. Touchez « Favori » sous un verset pour le garder ici.'
      : 'Les versets reçus par notification apparaîtront ici.';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        accessibilityRole="tablist"
        style={{ flexDirection: 'row', margin: spacing.lg, marginBottom: spacing.sm, padding: 4, borderRadius: 12, backgroundColor: colors.primarySoft }}
      >
        {(['favoris', 'historique'] as Tab[]).map((value) => {
          const selected = tab === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setTab(value)}
              style={{
                flex: 1,
                minHeight: 40,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 9,
                backgroundColor: selected ? colors.surface : 'transparent',
              }}
            >
              <AppText variant="label" color={selected ? colors.text : colors.muted}>
                {value === 'favoris' ? 'Favoris' : 'Historique'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm }}
        data={items}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => <VerseListItem verse={item.verse} subjectId={item.subjectId} detail={item.detail} />}
        ListEmptyComponent={<AppText muted>{empty}</AppText>}
      />
    </View>
  );
}
