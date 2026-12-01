import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { spacing, useTheme } from '../../theme/theme';

const STEPS = [
  { title: 'Vos sujets', text: 'Vous choisissez ce pour quoi vous voulez prier : paix, famille, santé…' },
  { title: 'Un verset au bon moment', text: 'Une notification vous apporte un verset lié à l’un de vos sujets, aux heures que vous choisissez.' },
  { title: 'Toujours dans l’app', text: 'Vous retrouvez le verset du jour, vos favoris, l’historique et tous les versets par sujet.' },
];

export default function IntroScreen() {
  const { colors } = useTheme();
  return (
    <Screen
      edges={['bottom', 'left', 'right']}
      footer={<Button label="Choisir mes sujets" onPress={() => router.push('/onboarding/sujets')} />}
    >
      <AppText variant="title" accessibilityRole="header">
        Comment ça marche
      </AppText>
      {STEPS.map((step, index) => (
        <View key={step.title} style={{ flexDirection: 'row', gap: spacing.md }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText variant="label" color={colors.primary}>
              {index + 1}
            </AppText>
          </View>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="label">{step.title}</AppText>
            <AppText muted>{step.text}</AppText>
          </View>
        </View>
      ))}
      <AppText variant="caption" muted>
        Les versets sont tirés de la Bible Louis Segond 1910. Aucune donnée ne quitte votre téléphone.
      </AppText>
    </Screen>
  );
}
