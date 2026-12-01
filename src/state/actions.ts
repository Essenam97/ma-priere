import type { SubjectId } from '../data/subjects';
import type { NotificationSettings } from '../domain/types';
import { getState, updateState } from './store';

// Retourne false si je refuse le changement (dernier sujet décoché).
export function toggleSubject(id: SubjectId, options: { allowEmpty?: boolean } = {}): boolean {
  const { subjects } = getState();
  const isSelected = subjects.includes(id);
  if (isSelected && subjects.length === 1 && !options.allowEmpty) return false;
  updateState((state) => ({
    ...state,
    subjects: isSelected ? state.subjects.filter((item) => item !== id) : [...state.subjects, id],
  }));
  return true;
}

export function setNotificationSettings(settings: NotificationSettings) {
  updateState((state) => ({ ...state, notifications: settings }));
}

export function setTextScale(textScale: number) {
  updateState((state) => ({ ...state, textScale }));
}

export async function completeOnboarding(_options: { askPermission: boolean }) {
  updateState((state) => ({ ...state, onboardingDone: true }));
}
