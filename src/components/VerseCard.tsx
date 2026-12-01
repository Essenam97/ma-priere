import { View } from 'react-native';

import { getSubject, type SubjectId } from '../data/subjects';
import type { Verse } from '../data/verse';
import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

type Props = {
  verse: Verse;
  subjectId?: SubjectId;
  showPrayer?: boolean;
};

export function VerseCard({ verse, subjectId, showPrayer = true }: Props) {
  const { colors } = useTheme();
  const subject = getSubject(subjectId ?? verse.sujets[0]);
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: spacing.lg,
        gap: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <AppText variant="caption" color={colors.primary} style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
        {subject.name}
      </AppText>
      <AppText variant="verse" accessibilityLabel={`${verse.texte}. ${verse.reference}`}>
        {verse.texte}
      </AppText>
      <AppText variant="label" muted importantForAccessibility="no" accessibilityElementsHidden>
        {verse.reference}
      </AppText>
      {showPrayer && verse.priere ? (
        <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md, gap: spacing.xs }}>
          <AppText variant="caption" muted>
            Prière
          </AppText>
          <AppText style={{ fontStyle: 'italic' }}>{verse.priere}</AppText>
        </View>
      ) : null}
    </View>
  );
}
