import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { AppText } from '../../components/AppText';
import { Screen } from '../../components/Screen';
import { VerseActions } from '../../components/VerseActions';
import { VerseCard } from '../../components/VerseCard';
import type { SubjectId } from '../../data/subjects';
import type { Verse } from '../../data/verse';
import { VERSES } from '../../data/verses';
import { getTodayVerse } from '../../domain/today';
import { pickRandomVerse } from '../../domain/verseSelector';
import { useAppState } from '../../state/store';

function todayLabel(date: Date) {
  try {
    const label = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    return label.charAt(0).toUpperCase() + label.slice(1);
  } catch {
    return '';
  }
}

export default function TodayScreen() {
  const subjects = useAppState((state) => state.subjects);
  const history = useAppState((state) => state.history);
  const [now, setNow] = useState(() => new Date());
  const [other, setOther] = useState<{ verse: Verse; subjectId: SubjectId } | null>(null);

  // Je recalcule la date à chaque affichage de l'onglet pour suivre le changement de jour.
  useFocusEffect(useCallback(() => setNow(new Date()), []));

  const today = useMemo(() => getTodayVerse(VERSES, subjects, history, now), [subjects, history, now]);
  const shown = other ?? (today ? { verse: today.verse, subjectId: today.subjectId } : null);

  function showAnother() {
    if (!shown) return;
    const verse = pickRandomVerse(VERSES, subjects, [shown.verse.id]);
    if (!verse) return;
    setOther({ verse, subjectId: verse.sujets.find((id) => subjects.includes(id)) ?? verse.sujets[0] });
  }

  if (!shown) {
    return (
      <Screen>
        <AppText>Choisissez au moins un sujet dans « Mes sujets » pour voir un verset.</AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="caption" muted>
        {todayLabel(now)}
      </AppText>
      <VerseCard verse={shown.verse} subjectId={shown.subjectId} />
      <VerseActions verse={shown.verse} onAnother={showAnother} />
    </Screen>
  );
}
