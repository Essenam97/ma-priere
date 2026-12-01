import { Text, type TextProps } from 'react-native';

import { useTheme, verseFontFamily } from '../theme/theme';

type Variant = 'title' | 'heading' | 'body' | 'verse' | 'caption' | 'label';

const SIZES: Record<Variant, { size: number; lineHeight: number; weight: '400' | '600' | '700' }> = {
  title: { size: 28, lineHeight: 36, weight: '700' },
  heading: { size: 20, lineHeight: 28, weight: '600' },
  body: { size: 17, lineHeight: 25, weight: '400' },
  verse: { size: 22, lineHeight: 34, weight: '400' },
  caption: { size: 14, lineHeight: 20, weight: '400' },
  label: { size: 15, lineHeight: 20, weight: '600' },
};

type Props = TextProps & { variant?: Variant; muted?: boolean; color?: string };

export function AppText({ variant = 'body', muted, color, style, ...rest }: Props) {
  const { colors, scaled } = useTheme();
  const spec = SIZES[variant];
  return (
    <Text
      {...rest}
      style={[
        {
          color: color ?? (muted ? colors.muted : colors.text),
          fontSize: scaled(spec.size),
          lineHeight: scaled(spec.lineHeight),
          fontWeight: spec.weight,
          fontFamily: variant === 'verse' ? verseFontFamily : undefined,
        },
        style,
      ]}
    />
  );
}
