import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { VERSES } from '../data/verses';
import { notificationContent, planNotifications, settleDelivered, toScheduled } from '../domain/notificationPlanner';
import type { ScheduledVerse } from '../domain/types';
import { getState, updateState } from '../state/store';

export const CHANNEL_ID = 'versets';

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

// Sur Android 8+, une notification sans canal n'est pas affichée. Je crée le canal avant
// de demander la permission : Android 13 n'affiche la demande qu'une fois un canal créé.
export async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Versets du jour',
    description: 'Un verset biblique lié à vos sujets de prière',
    // eslint-disable-next-line import/namespace -- l'enum est bien réexporté à l'exécution
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function getPermissionState(): Promise<PermissionState> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

export async function requestPermission(): Promise<PermissionState> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return 'granted';
  if (!current.canAskAgain) return 'denied';
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return status === 'granted' ? 'granted' : 'denied';
}

let running: Promise<void> | null = null;
let queued = false;

// Je repars toujours de zéro : j'annule tout puis je reprogramme la fenêtre complète.
// Les appels concurrents sont fusionnés en une seule reprogrammation de plus.
export function rescheduleNotifications(now: () => Date = () => new Date()): Promise<void> {
  if (running) {
    queued = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        queued = false;
        await rescheduleOnce(now());
      } while (queued);
    } finally {
      running = null;
    }
  })();
  return running;
}

async function rescheduleOnce(now: Date) {
  updateState((state) => settleDelivered(state, VERSES, now));
  const state = getState();

  await Notifications.cancelAllScheduledNotificationsAsync();

  const permission = await getPermissionState();
  if (!state.onboardingDone || permission !== 'granted') {
    updateState((current) => ({ ...current, scheduled: [] }));
    return;
  }

  await ensureChannel();
  const plan = planNotifications(VERSES, state.subjects, state.notifications, state.rotation, now);
  const scheduled: ScheduledVerse[] = [];
  for (const item of plan) {
    const id = await Notifications.scheduleNotificationAsync({
      content: notificationContent(item.verse, item.subjectId),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.fireAt,
        channelId: CHANNEL_ID,
      },
    });
    scheduled.push(toScheduled(item, id));
  }
  updateState((current) => ({ ...current, scheduled }));
}

export function verseIdFromResponse(response: Notifications.NotificationResponse | null): string | null {
  if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return null;
  const verseId = response.notification.request.content.data?.verseId;
  return typeof verseId === 'string' ? verseId : null;
}
