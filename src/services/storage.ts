import AsyncStorage from '@react-native-async-storage/async-storage';

import { SUBJECT_IDS } from '../data/subjects';
import { DEFAULT_STATE, type PersistedState } from '../domain/types';

const STORAGE_KEY = 'ma-priere/state';

// Je fusionne avec l'état par défaut pour supporter les champs ajoutés plus tard.
export function normalizeState(raw: unknown): PersistedState {
  if (!raw || typeof raw !== 'object') return DEFAULT_STATE;
  const value = raw as Partial<PersistedState>;
  return {
    ...DEFAULT_STATE,
    ...value,
    version: 1,
    subjects: (value.subjects ?? []).filter((id) => SUBJECT_IDS.includes(id)),
    notifications: { ...DEFAULT_STATE.notifications, ...value.notifications },
    rotation: { ...DEFAULT_STATE.rotation, ...value.rotation },
  };
}

export async function loadState(): Promise<PersistedState> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? normalizeState(JSON.parse(json)) : DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

export async function saveState(state: PersistedState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
