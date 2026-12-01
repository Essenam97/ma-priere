import type { ReactNode } from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { spacing, useTheme } from '../theme/theme';

type Props = {
  children: ReactNode;
  footer?: ReactNode;
  edges?: Edge[];
  contentStyle?: ViewStyle;
};

export function Screen({ children, footer, edges = ['left', 'right'], contentStyle }: Props) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={[{ padding: spacing.lg, gap: spacing.md }, contentStyle]}>
        {children}
      </ScrollView>
      {footer ? <View style={{ padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm }}>{footer}</View> : null}
    </SafeAreaView>
  );
}
