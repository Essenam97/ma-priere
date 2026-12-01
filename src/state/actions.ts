import type { SubjectId } from '../data/subjects';
import type { NotificationSettings } from '../domain/types';
import { rescheduleNotifications, requestPermission } from '../services/notifications';
import { getState, updateState } from './store';

let rescheduleTimer: ReturnType<typeof setTimeout> | null = null;

// Ici je reprogramme les notifications quand l'utilisateur change ses sujets ou ses horaires.
// J'attends un court instant pour regrouper plusieurs changements rapides.
function requestReschedule() {
  if (!getState().onboardingDone) return;
  if (rescheduleTimer) clearTimeout(rescheduleTimer);
  rescheduleTimer = setTimeout(() => {
    rescheduleTimer = null;
    rescheduleNotifications().catch(() => undefined);
  }, 400);
}

// Retourne false si je refuse le changement (dernier sujet décoché).
export function toggleSubject(id: SubjectId, options: { allowEmpty?: boolean } = {}): boolean {
  const { subjects } = getState();
  const isSelected = subjects.includes(id);
  if (isSelected && subjects.length === 1 && !options.allowEmpty) return false;
  updateState((state) => ({
    ...state,
    subjects: isSelected ? state.subjects.filter((item) => item !== id) : [...state.subjects, id],
  }));
  requestReschedule();
  return true;
}

export function setNotificationSettings(settings: NotificationSettings) {
  updateState((state) => ({ ...state, notifications: settings }));
  requestReschedule();
}

export function setNotificationsEnabled(enabled: boolean) {
  setNotificationSettings({ ...getState().notifications, enabled });
}

export function setTextScale(textScale: number) {
  updateState((state) => ({ ...state, textScale }));
}

export async function completeOnboarding({ askPermission }: { askPermission: boolean }) {
  if (askPermission) await requestPermission().catch(() => undefined);
  updateState((state) => ({ ...state, onboardingDone: true }));
  await rescheduleNotifications().catch(() => undefined);
}

export function toggleFavorite(verseId: string) {
  updateState((state) => ({
    ...state,
    favorites: state.favorites.includes(verseId)
      ? state.favorites.filter((id) => id !== verseId)
      : [verseId, ...state.favorites],
  }));
}
