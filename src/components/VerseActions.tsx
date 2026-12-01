import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';

import type { Verse } from '../data/verse';
import { shareVerse } from '../services/share';
import { toggleFavorite } from '../state/actions';
import { useAppState } from '../state/store';
import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

type ActionProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  accessibilityLabel?: string;
  selected?: boolean;
  onPress: () => void;
};

function Action({ icon, label, accessibilityLabel, selected, onPress }: ActionProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 64,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
        borderRadius: 14,
        backgroundColor: colors.primarySoft,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <AppText variant="caption" color={colors.primary}>
        {label}
      </AppText>
    </Pressable>
  );
}

type Props = { verse: Verse; onAnother?: () => void };

export function VerseActions({ verse, onAnother }: Props) {
  const favorites = useAppState((state) => state.favorites);
  const isFavorite = favorites.includes(verse.id);
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Action
        icon={isFavorite ? 'heart' : 'heart-outline'}
        label="Favori"
        accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        selected={isFavorite}
        onPress={() => toggleFavorite(verse.id)}
      />
      <Action icon="share-outline" label="Partager" onPress={() => shareVerse(verse).catch(() => undefined)} />
      {onAnother ? <Action icon="refresh" label="Autre verset" onPress={onAnother} /> : null}
    </View>
  );
}
