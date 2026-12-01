import { router } from 'expo-router';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { TimeSettings } from '../../components/TimeSettings';
import { setNotificationSettings } from '../../state/actions';
import { useAppState } from '../../state/store';

export default function OnboardingTimesScreen() {
  const settings = useAppState((state) => state.notifications);
  return (
    <Screen
      edges={['bottom', 'left', 'right']}
      footer={<Button label="Continuer" onPress={() => router.push('/onboarding/permission')} />}
    >
      <AppText variant="title" accessibilityRole="header">
        Quand recevoir vos versets ?
      </AppText>
      <AppText muted>L’heure est approximative : le téléphone peut décaler un peu l’envoi.</AppText>
      <TimeSettings settings={settings} onChange={setNotificationSettings} />
    </Screen>
  );
}
