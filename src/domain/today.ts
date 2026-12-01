import type { SubjectId } from '../data/subjects';
import type { Verse } from '../data/verse';
import type { HistoryEntry } from './types';

export type TodayVerse = { verse: Verse; subjectId: SubjectId; fromNotification: boolean };

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function dayHash(date: Date): number {
  const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

// Le verset du jour est le dernier verset envoyé aujourd'hui. Sans envoi ce jour-là,
// je tire un verset des sujets choisis, toujours le même pour une date donnée.
export function getTodayVerse(
  verses: Verse[],
  subjects: SubjectId[],
  history: HistoryEntry[],
  now: Date,
): TodayVerse | null {
  const byId = new Map(verses.map((verse) => [verse.id, verse]));
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const entry = history[index];
    if (!isSameDay(new Date(entry.date), now)) break;
    const verse = byId.get(entry.verseId);
    if (verse) return { verse, subjectId: entry.subjectId, fromNotification: true };
  }
  const pool = verses.filter((verse) => verse.sujets.some((id) => subjects.includes(id)));
  if (pool.length === 0) return null;
  const verse = pool[dayHash(now) % pool.length];
  const subjectId = verse.sujets.find((id) => subjects.includes(id)) ?? verse.sujets[0];
  return { verse, subjectId, fromNotification: false };
}
