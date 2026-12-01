import { DEFAULT_STATE } from '../src/domain/types';
import { loadState, normalizeState, saveState } from '../src/services/storage';

describe('normalizeState', () => {
  it('retourne l’état par défaut pour une valeur vide ou invalide', () => {
    expect(normalizeState(null)).toEqual(DEFAULT_STATE);
    expect(normalizeState('texte')).toEqual(DEFAULT_STATE);
  });

  it('retire les sujets inconnus et complète les champs manquants', () => {
    const state = normalizeState({ subjects: ['paix', 'inconnu'], notifications: { perDay: 2 } });
    expect(state.subjects).toEqual(['paix']);
    expect(state.notifications.perDay).toBe(2);
    expect(state.notifications.times).toEqual(DEFAULT_STATE.notifications.times);
    expect(state.favorites).toEqual([]);
  });
});

describe('loadState / saveState', () => {
  it('relit ce qui a été sauvegardé', async () => {
    await saveState({ ...DEFAULT_STATE, subjects: ['famille'], onboardingDone: true });
    const state = await loadState();
    expect(state.subjects).toEqual(['famille']);
    expect(state.onboardingDone).toBe(true);
  });
});
