import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, View } from 'react-native';

import { SUBJECTS, type SubjectId } from '../data/subjects';
import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

type Props = {
  selected: SubjectId[];
  onToggle: (id: SubjectId) => void;
};

export function SubjectPicker({ selected, onToggle }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {SUBJECTS.map((subject) => {
        const checked = selected.includes(subject.id);
        return (
          <Pressable
            key={subject.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            accessibilityLabel={`${subject.name}. ${subject.description}`}
            onPress={() => onToggle(subject.id)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
              padding: spacing.md,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: checked ? colors.primary : colors.border,
              backgroundColor: checked ? colors.primarySoft : colors.surface,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Ionicons
              name={checked ? 'checkmark-circle' : 'ellipse-outline'}
              size={26}
              color={checked ? colors.primary : colors.muted}
            />
            <View style={{ flex: 1 }}>
              <AppText variant="label">{subject.name}</AppText>
              <AppText variant="caption" muted>
                {subject.description}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
