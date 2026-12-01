import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { spacing } from '../../theme/theme';

export default function WelcomeScreen() {
  return (
    <Screen
      edges={['top', 'bottom', 'left', 'right']}
      contentStyle={{ flexGrow: 1, justifyContent: 'center' }}
      footer={<Button label="Commencer" onPress={() => router.push('/onboarding/presentation')} />}
    >
      <View style={{ gap: spacing.md }}>
        <AppText variant="title" accessibilityRole="header">
          Ma prière
        </AppText>
        <AppText>
          Chaque jour, un verset de la Bible choisi pour ce que vous portez dans la prière, et une courte
          phrase pour commencer à prier.
        </AppText>
      </View>
    </Screen>
  );
}
