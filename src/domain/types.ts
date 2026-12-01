import type { SubjectId } from '../data/subjects';

export type TimeOfDay = { hour: number; minute: number };

export type NotificationSettings = {
  enabled: boolean;
  perDay: 1 | 2 | 3;
  times: [TimeOfDay, TimeOfDay, TimeOfDay];
};

// lastSubject sert au tourniquet entre sujets. usedInCycle garde, pour chaque sujet,
// les versets déjà envoyés depuis le dernier épuisement de son stock.
export type RotationState = {
  lastSubject: SubjectId | null;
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
  rotation: { lastSubject: null, usedInCycle: {} },
  scheduled: [],
  history: [],
  favorites: [],
};
