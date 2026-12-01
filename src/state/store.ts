import { useSyncExternalStore } from 'react';

import { DEFAULT_STATE, type PersistedState } from '../domain/types';
import { loadState, saveState } from '../services/storage';

type Listener = () => void;

let state: PersistedState = DEFAULT_STATE;
let hydrated = false;
const listeners = new Set<Listener>();
let pendingSave: Promise<void> = Promise.resolve();

function emit() {
  for (const listener of listeners) listener();
}

export async function hydrateStore(): Promise<PersistedState> {
  if (!hydrated) {
    state = await loadState();
    hydrated = true;
    emit();
  }
  return state;
}

export function getState(): PersistedState {
  return state;
}

export function isHydrated(): boolean {
  return hydrated;
}

// J'enchaîne les sauvegardes pour qu'une écriture lente n'écrase pas une plus récente.
export function updateState(updater: (current: PersistedState) => PersistedState): PersistedState {
  state = updater(state);
  const snapshot = state;
  pendingSave = pendingSave.then(() => saveState(snapshot)).catch(() => undefined);
  emit();
  return state;
}

export function flushSaves(): Promise<void> {
  return pendingSave;
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState<T>(selector: (current: PersistedState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => hydrated, () => hydrated);
}
