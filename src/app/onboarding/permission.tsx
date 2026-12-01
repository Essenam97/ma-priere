import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { completeOnboarding } from '../../state/actions';
import { spacing, useTheme } from '../../theme/theme';

export default function PermissionScreen() {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);

  async function finish(askPermission: boolean) {
    setBusy(true);
    await completeOnboarding({ askPermission });
    router.replace('/(tabs)');
  }

  return (
    <Screen
      edges={['bottom', 'left', 'right']}
      footer={
        <>
          <Button label="Autoriser les notifications" disabled={busy} onPress={() => finish(true)} />
          <Button label="Plus tard" kind="ghost" disabled={busy} onPress={() => finish(false)} />
        </>
      }
    >
      <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
        <Ionicons name="notifications-outline" size={56} color={colors.primary} accessibilityElementsHidden importantForAccessibility="no" />
      </View>
      <AppText variant="title" accessibilityRole="header">
        Recevoir vos versets
      </AppText>
      <AppText>
        Pour vous envoyer un verset aux heures choisies, l’app a besoin d’afficher des notifications.
      </AppText>
      <AppText muted>
        Elles sont programmées sur votre téléphone, sans serveur ni compte. Vous pouvez les mettre en pause
        dans les réglages.
      </AppText>
    </Screen>
  );
}
