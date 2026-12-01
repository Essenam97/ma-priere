import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color as string} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Aujourd’hui', tabBarIcon: tabIcon('sunny-outline') }} />
      <Tabs.Screen name="sujets" options={{ title: 'Mes sujets', tabBarIcon: tabIcon('checkbox-outline') }} />
      <Tabs.Screen name="parcourir" options={{ title: 'Parcourir', headerShown: false, tabBarIcon: tabIcon('book-outline') }} />
      <Tabs.Screen name="favoris" options={{ title: 'Favoris', tabBarIcon: tabIcon('heart-outline') }} />
      <Tabs.Screen name="reglages" options={{ title: 'Réglages', tabBarIcon: tabIcon('settings-outline') }} />
    </Tabs>
  );
}
