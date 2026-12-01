import type { SubjectId } from './subjects';
import type { Verse } from './verse';
import rawVerses from './verses.json';

export const VERSES = rawVerses as Verse[];

const byId = new Map(VERSES.map((verse) => [verse.id, verse]));

export function getVerse(id: string): Verse | undefined {
  return byId.get(id);
}

export function getVersesBySubject(subjectId: SubjectId): Verse[] {
  return VERSES.filter((verse) => verse.sujets.includes(subjectId));
}
