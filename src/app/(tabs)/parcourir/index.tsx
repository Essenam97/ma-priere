import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { Screen } from '../../../components/Screen';
import { SUBJECTS } from '../../../data/subjects';
import { getVersesBySubject } from '../../../data/verses';
import { spacing, useTheme } from '../../../theme/theme';

export default function BrowseScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <AppText muted>Tous les versets de l’app, classés par sujet.</AppText>
      {SUBJECTS.map((subject) => {
        const count = getVersesBySubject(subject.id).length;
        return (
          <Pressable
            key={subject.id}
            accessibilityRole="button"
            accessibilityLabel={`${subject.name}, ${count} versets`}
            onPress={() => router.push({ pathname: '/parcourir/[subject]', params: { subject: subject.id } })}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              padding: spacing.md,
              borderRadius: 14,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="label">{subject.name}</AppText>
              <AppText variant="caption" muted>
                {subject.description} · {count} versets
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Pressable>
        );
      })}
    </Screen>
  );
}
