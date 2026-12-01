import { useLocalSearchParams } from 'expo-router';

import { AppText } from '../../components/AppText';
import { Screen } from '../../components/Screen';
import { VerseActions } from '../../components/VerseActions';
import { VerseCard } from '../../components/VerseCard';
import { SUBJECT_IDS, type SubjectId } from '../../data/subjects';
import { getVerse } from '../../data/verses';

export default function VerseScreen() {
  const { id, subject } = useLocalSearchParams<{ id: string; subject?: string }>();
  const verse = getVerse(id);
  if (!verse) {
    return (
      <Screen>
        <AppText>Ce verset est introuvable.</AppText>
      </Screen>
    );
  }
  const subjectId = SUBJECT_IDS.includes(subject as SubjectId) ? (subject as SubjectId) : undefined;
  return (
    <Screen>
      <VerseCard verse={verse} subjectId={subjectId} />
      <VerseActions verse={verse} />
    </Screen>
  );
}
