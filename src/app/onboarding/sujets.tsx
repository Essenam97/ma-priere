import { router } from 'expo-router';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { SubjectPicker } from '../../components/SubjectPicker';
import { toggleSubject } from '../../state/actions';
import { useAppState } from '../../state/store';

export default function OnboardingSubjectsScreen() {
  const subjects = useAppState((state) => state.subjects);
  return (
    <Screen
      edges={['bottom', 'left', 'right']}
      footer={
        <Button
          label="Continuer"
          disabled={subjects.length === 0}
          onPress={() => router.push('/onboarding/horaires')}
        />
      }
    >
      <AppText variant="title" accessibilityRole="header">
        Pour quoi voulez-vous prier ?
      </AppText>
      <AppText muted>Choisissez un ou plusieurs sujets. Vous pourrez les changer à tout moment.</AppText>
      <SubjectPicker selected={subjects} onToggle={(id) => toggleSubject(id, { allowEmpty: true })} />
    </Screen>
  );
}
