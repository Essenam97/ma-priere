import type { SubjectId } from '../data/subjects';

export type TimeOfDay = { hour: number; minute: number };

export type NotificationSettings = {
  enabled: boolean;
  perDay: 1 | 2 | 3;
  times: [TimeOfDay, TimeOfDay, TimeOfDay];
};

// Pour chaque sujet : combien de versets il a fournis, et lesquels sont déjà passés
// dans le cycle en cours.
export type RotationState = {
  servedCount: Partial<Record<SubjectId, number>>;
  usedInCycle: Partial<Record<SubjectId, string[]>>;
};

export type ScheduledVerse = {
  notificationId: string | null;
  fireAt: string;
  verseId: string;
  subjectId: SubjectId;
};

export type HistoryEntry = {
  verseId: string;
  subjectId: SubjectId;
  date: string;
};

export type PersistedState = {
  version: 1;
  onboardingDone: boolean;
  subjects: SubjectId[];
  notifications: NotificationSettings;
  textScale: number;
  rotation: RotationState;
  scheduled: ScheduledVerse[];
  history: HistoryEntry[];
  favorites: string[];
};

export const DEFAULT_TIMES: NotificationSettings['times'] = [
  { hour: 8, minute: 0 },
  { hour: 13, minute: 0 },
  { hour: 21, minute: 0 },
];

export const DEFAULT_STATE: PersistedState = {
  version: 1,
  onboardingDone: false,
  subjects: [],
  notifications: { enabled: true, perDay: 1, times: DEFAULT_TIMES },
  textScale: 1,
  rotation: { servedCount: {}, usedInCycle: {} },
  scheduled: [],
  history: [],
  favorites: [],
};
