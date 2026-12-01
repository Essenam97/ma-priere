import { useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { AppText } from '../../components/AppText';
import { Screen } from '../../components/Screen';
import { SubjectPicker } from '../../components/SubjectPicker';
import type { SubjectId } from '../../data/subjects';
import { toggleSubject } from '../../state/actions';
import { useAppState } from '../../state/store';
import { useTheme } from '../../theme/theme';

const MIN_WARNING = 'Gardez au moins un sujet de prière.';

export default function SubjectsScreen() {
  const subjects = useAppState((state) => state.subjects);
  const { colors } = useTheme();
  const [warning, setWarning] = useState(false);

  function onToggle(id: SubjectId) {
    const accepted = toggleSubject(id);
    setWarning(!accepted);
    if (!accepted) AccessibilityInfo.announceForAccessibility(MIN_WARNING);
  }

  return (
    <Screen>
      <AppText muted>Les versets reçus suivent ces sujets, à tour de rôle.</AppText>
      <SubjectPicker selected={subjects} onToggle={onToggle} />
      {warning ? (
        <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
          {MIN_WARNING}
        </AppText>
      ) : null}
    </Screen>
  );
}
