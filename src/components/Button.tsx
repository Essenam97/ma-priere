import { Pressable, type PressableProps } from 'react-native';

import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  kind?: 'primary' | 'secondary' | 'ghost';
};

export function Button({ label, kind = 'primary', disabled, style, ...rest }: Props) {
  const { colors } = useTheme();
  const background = kind === 'primary' ? colors.primary : kind === 'secondary' ? colors.primarySoft : 'transparent';
  const textColor = kind === 'primary' ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={(state) => [
        {
          backgroundColor: background,
          borderRadius: 14,
          minHeight: 48,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm + 4,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.45 : state.pressed ? 0.8 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <AppText variant="label" color={textColor}>
        {label}
      </AppText>
    </Pressable>
  );
}
