import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';

import { flushSaves, hydrateStore } from '../state/store';
import { rescheduleNotifications } from './notifications';

const TASK_NAME = 'ma-priere-reschedule';

// La tâche doit être définie au chargement du module, hors de tout composant.
TaskManager.defineTask(TASK_NAME, async () => {
  try {
    await hydrateStore();
    await rescheduleNotifications();
    await flushSaves();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

// iOS décide seul du moment d'exécution. La reprogrammation à l'ouverture de l'app reste
// le mécanisme principal ; la tâche de fond prolonge la fenêtre si l'app n'est pas ouverte.
export async function registerBackgroundReschedule() {
  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (await TaskManager.isTaskRegisteredAsync(TASK_NAME)) return;
    await BackgroundTask.registerTaskAsync(TASK_NAME, { minimumInterval: 12 * 60 });
  } catch {
    // Expo Go ne gère pas les tâches de fond : je continue sans.
  }
}
