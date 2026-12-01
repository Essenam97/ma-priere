import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList } from 'react-native';

import { AppText } from '../../../components/AppText';
import { VerseListItem } from '../../../components/VerseListItem';
import { getSubject, SUBJECT_IDS, type SubjectId } from '../../../data/subjects';
import { getVersesBySubject } from '../../../data/verses';
import { spacing, useTheme } from '../../../theme/theme';

export default function BrowseSubjectScreen() {
  const { colors } = useTheme();
  const { subject } = useLocalSearchParams<{ subject: string }>();
  if (!SUBJECT_IDS.includes(subject as SubjectId)) {
    return <AppText style={{ padding: spacing.lg }}>Sujet inconnu.</AppText>;
  }
  const subjectId = subject as SubjectId;
  return (
    <>
      <Stack.Screen options={{ title: getSubject(subjectId).name }} />
      <FlatList
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
        data={getVersesBySubject(subjectId)}
        keyExtractor={(verse) => verse.id}
        renderItem={({ item }) => <VerseListItem verse={item} subjectId={subjectId} />}
      />
    </>
  );
}
