import * as Notifications from 'expo-notifications';

import { VERSES } from '../src/data/verses';
import { MAX_SCHEDULED } from '../src/domain/notificationPlanner';
import { DEFAULT_STATE } from '../src/domain/types';
import { CHANNEL_ID, rescheduleNotifications, verseIdFromResponse } from '../src/services/notifications';
import { getState, updateState } from '../src/state/store';

jest.mock('expo-notifications', () => {
  let counter = 0;
  return {
    AndroidImportance: { DEFAULT: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
    setNotificationChannelAsync: jest.fn(async () => null),
    getPermissionsAsync: jest.fn(async () => ({ status: 'granted', canAskAgain: true })),
    requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
    cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
    scheduleNotificationAsync: jest.fn(async () => `notif-${(counter += 1)}`),
  };
});

const mocked = Notifications as jest.Mocked<typeof Notifications>;
const NOW = new Date(2025, 11, 1, 10, 30);

function resetState(overrides: Partial<typeof DEFAULT_STATE> = {}) {
  updateState(() => ({ ...DEFAULT_STATE, onboardingDone: true, subjects: ['paix', 'famille'], ...overrides }));
}

beforeEach(() => {
  jest.clearAllMocks();
  mocked.getPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true } as never);
});

describe('rescheduleNotifications', () => {
  it('annule tout puis programme la fenêtre complète', async () => {
    resetState({ notifications: { ...DEFAULT_STATE.notifications, perDay: 3 } });
    await rescheduleNotifications(() => NOW);

    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(42);
    expect(getState().scheduled).toHaveLength(42);
    expect(getState().scheduled.length).toBeLessThanOrEqual(MAX_SCHEDULED);

    const first = mocked.scheduleNotificationAsync.mock.calls[0][0];
    expect(first.trigger).toEqual({ type: 'date', date: new Date(2025, 11, 1, 13, 0), channelId: CHANNEL_ID });
    expect(first.content.title).toBe('Paix');
    expect(first.content.data).toEqual({ verseId: getState().scheduled[0].verseId, subjectId: 'paix' });
  });

  it('ne programme rien quand les notifications sont en pause', async () => {
    resetState({ notifications: { ...DEFAULT_STATE.notifications, enabled: false } });
    await rescheduleNotifications(() => NOW);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(getState().scheduled).toEqual([]);
  });

  it('ne programme rien sans permission', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: false } as never);
    resetState();
    await rescheduleNotifications(() => NOW);
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('verse les notifications passées dans l’historique avant de reprogrammer', async () => {
    resetState();
    await rescheduleNotifications(() => NOW);
    const firstPlanned = getState().scheduled[0];

    const later = new Date(2025, 11, 2, 9, 0);
    await rescheduleNotifications(() => later);

    expect(getState().history.map((entry) => entry.verseId)).toContain(firstPlanned.verseId);
    expect(getState().rotation.usedInCycle.paix).toContain(firstPlanned.verseId);
    for (const entry of getState().scheduled) {
      expect(new Date(entry.fireAt).getTime()).toBeGreaterThan(later.getTime());
    }
  });

  it('suit les nouveaux sujets après un changement', async () => {
    resetState();
    await rescheduleNotifications(() => NOW);
    updateState((state) => ({ ...state, subjects: ['sante'] }));
    await rescheduleNotifications(() => NOW);
    for (const entry of getState().scheduled) expect(entry.subjectId).toBe('sante');
  });

  it('fusionne les appels concurrents', async () => {
    resetState();
    await Promise.all([
      rescheduleNotifications(() => NOW),
      rescheduleNotifications(() => NOW),
      rescheduleNotifications(() => NOW),
    ]);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
  });
});

describe('verseIdFromResponse', () => {
  function response(actionIdentifier: string, data: Record<string, unknown>) {
    return { actionIdentifier, notification: { request: { content: { data } } } } as never;
  }

  it('retourne le verset d’un toucher sur la notification', () => {
    const verseId = VERSES[0].id;
    expect(verseIdFromResponse(response(Notifications.DEFAULT_ACTION_IDENTIFIER, { verseId }))).toBe(verseId);
  });

  it('ignore les autres actions et les données invalides', () => {
    expect(verseIdFromResponse(null)).toBeNull();
    expect(verseIdFromResponse(response('autre', { verseId: 'x' }))).toBeNull();
    expect(verseIdFromResponse(response(Notifications.DEFAULT_ACTION_IDENTIFIER, {}))).toBeNull();
  });
});
