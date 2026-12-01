import { Stack } from 'expo-router';

import { useTheme } from '../../../theme/theme';

export default function BrowseLayout() {
  const { colors } = useTheme();
  return (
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
      <Stack.Screen name="index" options={{ title: 'Parcourir' }} />
    </Stack>
  );
}
