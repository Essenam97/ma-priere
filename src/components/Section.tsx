import type { ReactNode } from 'react';
import { View } from 'react-native';

import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="caption" muted accessibilityRole="header" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
        {title}
      </AppText>
      <View style={{ gap: spacing.md, padding: spacing.md, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        {children}
      </View>
    </View>
  );
}
