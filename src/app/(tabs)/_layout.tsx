import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { useTheme } from '../../theme/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IconName) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };
}

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Aujourd’hui', tabBarIcon: tabIcon('sunny-outline') }} />
      <Tabs.Screen name="sujets" options={{ title: 'Mes sujets', tabBarIcon: tabIcon('checkbox-outline') }} />
      <Tabs.Screen name="parcourir" options={{ title: 'Parcourir', headerShown: false, tabBarIcon: tabIcon('book-outline') }} />
      <Tabs.Screen name="favoris" options={{ title: 'Favoris', tabBarIcon: tabIcon('heart-outline') }} />
      <Tabs.Screen name="reglages" options={{ title: 'Réglages', tabBarIcon: tabIcon('settings-outline') }} />
    </Tabs>
  );
}
