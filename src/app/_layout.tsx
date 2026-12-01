import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { getVerse } from '../data/verses';
// Ce module définit aussi la tâche de fond au chargement : je l'importe tôt.
import { registerBackgroundReschedule } from '../services/backgroundTask';
import { configureNotificationHandler, rescheduleNotifications, verseIdFromResponse } from '../services/notifications';
import { hydrateStore, useHydrated } from '../state/store';
import { useTheme } from '../theme/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);
configureNotificationHandler();

// Le web ne gère pas les réponses aux notifications. Je ne vise pas le web, mais je garde
// l'aperçu web utilisable pour vérifier les écrans.
const useLastNotificationResponse =
  Platform.OS === 'web' ? () => null : Notifications.useLastNotificationResponse;

function useNotificationNavigation(ready: boolean) {
  const response = useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !response) return;
    const key = `${response.notification.request.identifier}-${response.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;
    const verseId = verseIdFromResponse(response);
    if (verseId && getVerse(verseId)) {
      // Au démarrage à froid, je laisse d'abord la redirection de l'index se faire,
      // sinon elle remplacerait l'écran du verset.
      const timer = setTimeout(() => router.push({ pathname: '/verset/[id]', params: { id: verseId } }), 50);
      return () => clearTimeout(timer);
    }
  }, [ready, response]);
}

export default function RootLayout() {
  const hydrated = useHydrated();
  const { colors, dark } = useTheme();

  useEffect(() => {
    hydrateStore()
      .then(() => {
        rescheduleNotifications().catch(() => undefined);
        registerBackgroundReschedule();
      })
      .finally(() => SplashScreen.hideAsync().catch(() => undefined));

    // Je reprogramme aussi à chaque retour au premier plan pour garder la fenêtre pleine.
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') rescheduleNotifications().catch(() => undefined);
    });
    return () => subscription.remove();
  }, []);

  useNotificationNavigation(hydrated);

  // Je garde l'écran de démarrage tant que les préférences ne sont pas chargées.
  if (!hydrated) return null;

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="verset/[id]" options={{ title: 'Verset' }} />
      </Stack>
    </>
  );
}
