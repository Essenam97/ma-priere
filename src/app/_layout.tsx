import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { hydrateStore, useHydrated } from '../state/store';
import { useTheme } from '../theme/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const hydrated = useHydrated();
  const { colors, dark } = useTheme();

  useEffect(() => {
    hydrateStore().finally(() => SplashScreen.hideAsync().catch(() => undefined));
  }, []);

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
