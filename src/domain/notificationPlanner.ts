import { getSubject, type SubjectId } from '../data/subjects';
import type { Verse } from '../data/verse';
import type { HistoryEntry, NotificationSettings, PersistedState, RotationState, ScheduledVerse, TimeOfDay } from './types';
import { applyServed, pickNextVerse, type Random } from './verseSelector';

// Je limite la fenêtre à 14 jours à cause de la limite iOS de 64 notifications programmées.
export const WINDOW_DAYS = 14;
export const MAX_SCHEDULED = 60;
export const HISTORY_LIMIT = 500;
const EXCERPT_LENGTH = 140;
// Je ne programme rien dans la minute qui vient : le système pourrait le livrer en retard
// ou l'ignorer.
const MIN_DELAY_MS = 60_000;

export type PlannedNotification = {
  fireAt: Date;
  verse: Verse;
  subjectId: SubjectId;
};

export function activeTimes(settings: NotificationSettings): TimeOfDay[] {
  const unique = new Map<number, TimeOfDay>();
  for (const time of settings.times.slice(0, settings.perDay)) {
    unique.set(time.hour * 60 + time.minute, time);
  }
  return [...unique.entries()].sort(([a], [b]) => a - b).map(([, time]) => time);
}

export function upcomingSlots(settings: NotificationSettings, now: Date, days = WINDOW_DAYS, max = MAX_SCHEDULED): Date[] {
  const times = activeTimes(settings);
  const slots: Date[] = [];
  for (let day = 0; day <= days && slots.length < max; day += 1) {
    for (const time of times) {
      // Je passe par le constructeur local pour rester juste lors des changements d'heure.
      const slot = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, time.hour, time.minute, 0, 0);
      if (slot.getTime() - now.getTime() < MIN_DELAY_MS) continue;
      if (slot.getTime() - now.getTime() > days * 86_400_000) continue;
      slots.push(slot);
      if (slots.length >= max) break;
    }
  }
  return slots;
}

export function planNotifications(
  verses: Verse[],
  subjects: SubjectId[],
  settings: NotificationSettings,
  rotation: RotationState,
  now: Date,
  random?: Random,
): PlannedNotification[] {
  if (!settings.enabled || subjects.length === 0) return [];
  let current = rotation;
  return upcomingSlots(settings, now).map((fireAt) => {
    const pick = pickNextVerse(verses, subjects, current, random);
    current = pick.rotation;
    return { fireAt, verse: pick.verse, subjectId: pick.subjectId };
  });
}

// Les notifications dont l'heure est passée ont été livrées : je les verse dans l'historique
// et je les intègre à la rotation. Les autres seront remplacées par la nouvelle planification.
export function settleDelivered(state: PersistedState, verses: Verse[], now: Date): PersistedState {
  const byId = new Map(verses.map((verse) => [verse.id, verse]));
  const delivered = state.scheduled
    .filter((entry) => new Date(entry.fireAt).getTime() <= now.getTime())
    .sort((a, b) => a.fireAt.localeCompare(b.fireAt));
  if (delivered.length === 0) return state;

  let rotation = state.rotation;
  const history: HistoryEntry[] = [...state.history];
  for (const entry of delivered) {
    const verse = byId.get(entry.verseId);
    if (!verse) continue;
    rotation = applyServed(rotation, verse, entry.subjectId);
    history.push({ verseId: entry.verseId, subjectId: entry.subjectId, date: entry.fireAt });
  }
  return {
    ...state,
    rotation,
    history: history.slice(-HISTORY_LIMIT),
    scheduled: state.scheduled.filter((entry) => !delivered.includes(entry)),
  };
}

export function excerpt(text: string, max = EXCERPT_LENGTH): string {
  if (text.length <= max) return text;
  // Je regarde un caractère de plus pour ne pas couper un mot qui finit pile à la limite.
  const cut = text.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max / 2 ? lastSpace : max).replace(/[\s,;:.!?]+$/, '')}…`;
}

export function notificationContent(verse: Verse, subjectId: SubjectId) {
  return {
    title: getSubject(subjectId).name,
    body: `${excerpt(verse.texte)}\n${verse.reference}`,
    data: { verseId: verse.id, subjectId },
  };
}

export function toScheduled(plan: PlannedNotification, notificationId: string | null): ScheduledVerse {
  return {
    notificationId,
    fireAt: plan.fireAt.toISOString(),
    verseId: plan.verse.id,
    subjectId: plan.subjectId,
  };
}
