import { router } from 'expo-router';
import { Pressable } from 'react-native';

import type { SubjectId } from '../data/subjects';
import type { Verse } from '../data/verse';
import { excerpt } from '../domain/notificationPlanner';
import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

type Props = { verse: Verse; subjectId?: SubjectId; detail?: string };

export function VerseListItem({ verse, subjectId, detail }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${verse.reference}. ${excerpt(verse.texte, 90)}${detail ? `. ${detail}` : ''}`}
      accessibilityHint="Ouvre le verset"
      onPress={() => router.push({ pathname: '/verset/[id]', params: subjectId ? { id: verse.id, subject: subjectId } : { id: verse.id } })}
      style={({ pressed }) => ({
        padding: spacing.md,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.xs,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <AppText variant="label" color={colors.primary}>
        {verse.reference}
      </AppText>
      <AppText numberOfLines={2}>{verse.texte}</AppText>
      {detail ? (
        <AppText variant="caption" muted>
          {detail}
        </AppText>
      ) : null}
    </Pressable>
  );
}
