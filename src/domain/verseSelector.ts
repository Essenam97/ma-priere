import { SUBJECT_IDS, type SubjectId } from '../data/subjects';
import type { Verse } from '../data/verse';
import type { RotationState } from './types';

export type Random = () => number;

export type Pick = {
  verse: Verse;
  subjectId: SubjectId;
  rotation: RotationState;
};

// Je parcours les sujets dans l'ordre canonique et je prends le suivant après le dernier servi.
// Un sujet ajouté ou retiré s'insère donc dans le tour sans en fausser l'équité.
export function nextSubject(selected: SubjectId[], lastSubject: SubjectId | null): SubjectId {
  const ordered = SUBJECT_IDS.filter((id) => selected.includes(id));
  if (ordered.length === 0) throw new Error('Aucun sujet sélectionné');
  if (lastSubject === null) return ordered[0];
  const lastIndex = SUBJECT_IDS.indexOf(lastSubject);
  return ordered.find((id) => SUBJECT_IDS.indexOf(id) > lastIndex) ?? ordered[0];
}

export function versesForSubject(verses: Verse[], subjectId: SubjectId): Verse[] {
  return verses.filter((verse) => verse.sujets.includes(subjectId));
}

// Un verset rattaché à plusieurs sujets compte comme déjà vu pour chacun d'eux.
export function applyServed(rotation: RotationState, verse: Verse, subjectId: SubjectId): RotationState {
  const usedInCycle = { ...rotation.usedInCycle };
  for (const id of verse.sujets) {
    const used = usedInCycle[id] ?? [];
    if (!used.includes(verse.id)) usedInCycle[id] = [...used, verse.id];
  }
  return { lastSubject: subjectId, usedInCycle };
}

export function pickNextVerse(
  verses: Verse[],
  selected: SubjectId[],
  rotation: RotationState,
  random: Random = Math.random,
): Pick {
  const subjectId = nextSubject(selected, rotation.lastSubject);
  const pool = versesForSubject(verses, subjectId);
  if (pool.length === 0) throw new Error(`Aucun verset pour le sujet ${subjectId}`);

  let used = rotation.usedInCycle[subjectId] ?? [];
  let available = pool.filter((verse) => !used.includes(verse.id));
  let base = rotation;

  if (available.length === 0) {
    // Stock épuisé : je recommence un cycle, en évitant de redonner tout de suite le dernier verset.
    const lastServed = used[used.length - 1];
    used = [];
    available = pool.length > 1 ? pool.filter((verse) => verse.id !== lastServed) : pool;
    base = { ...rotation, usedInCycle: { ...rotation.usedInCycle, [subjectId]: [] } };
  }

  const verse = available[Math.min(Math.floor(random() * available.length), available.length - 1)];
  return { verse, subjectId, rotation: applyServed(base, verse, subjectId) };
}

// « Autre verset » : un tirage hors rotation, qui ne touche ni l'historique ni le cycle.
export function pickRandomVerse(
  verses: Verse[],
  selected: SubjectId[],
  excludeIds: string[],
  random: Random = Math.random,
): Verse | null {
  const pool = verses.filter(
    (verse) => verse.sujets.some((id) => selected.includes(id)) && !excludeIds.includes(verse.id),
  );
  if (pool.length === 0) return null;
  return pool[Math.min(Math.floor(random() * pool.length), pool.length - 1)];
}
