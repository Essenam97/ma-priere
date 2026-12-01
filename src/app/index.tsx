import { Redirect } from 'expo-router';

import { useAppState } from '../state/store';

export default function Index() {
  const onboardingDone = useAppState((state) => state.onboardingDone);
  return <Redirect href={onboardingDone ? '/(tabs)' : '/onboarding'} />;
}
