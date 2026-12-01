import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, Switch, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { TimeSettings } from '../../components/TimeSettings';
import { PRIVACY_POLICY_URL } from '../../config';
import { getPermissionState, requestPermission, rescheduleNotifications, type PermissionState } from '../../services/notifications';
import { setNotificationSettings, setNotificationsEnabled, setTextScale } from '../../state/actions';
import { useAppState } from '../../state/store';
import { spacing, TEXT_SCALES, useTheme } from '../../theme/theme';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const settings = useAppState((state) => state.notifications);
  const textScale = useAppState((state) => state.textScale);
  const [permission, setPermission] = useState<PermissionState | null>(null);

  // Je relis la permission à chaque affichage : l'utilisateur a pu la changer dans les réglages du téléphone.
  useFocusEffect(
    useCallback(() => {
      getPermissionState().then(setPermission).catch(() => setPermission(null));
    }, []),
  );

  async function askPermission() {
    const result = await requestPermission();
    setPermission(result);
    if (result === 'granted') await rescheduleNotifications();
    else Linking.openSettings().catch(() => undefined);
  }

  return (
    <Screen>
      <Section title="Notifications">
        {permission && permission !== 'granted' ? (
          <View style={{ gap: spacing.sm }}>
            <AppText color={colors.danger}>Les notifications sont bloquées pour cette app.</AppText>
            <Button
              kind="secondary"
              label={permission === 'denied' ? 'Ouvrir les réglages du téléphone' : 'Autoriser les notifications'}
              onPress={askPermission}
            />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <AppText variant="label">Recevoir des versets</AppText>
            <AppText variant="caption" muted>
              {settings.enabled ? 'Activé' : 'En pause : aucun verset ne sera envoyé.'}
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Recevoir des versets"
            value={settings.enabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </View>
        {settings.enabled ? <TimeSettings settings={settings} onChange={setNotificationSettings} /> : null}
      </Section>

      <Section title="Lecture">
        <AppText variant="label">Taille du texte</AppText>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {TEXT_SCALES.map((scale) => {
            const selected = Math.abs(scale.value - textScale) < 0.01;
            return (
              <Pressable
                key={scale.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`Taille ${scale.label}`}
                onPress={() => setTextScale(scale.value)}
                style={{
                  minHeight: 44,
                  paddingHorizontal: spacing.md,
                  justifyContent: 'center',
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primarySoft : colors.surface,
                }}
              >
                <AppText variant="label" color={selected ? colors.primary : colors.text}>
                  {scale.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="verse">L’Éternel est mon berger.</AppText>
      </Section>

      <Section title="À propos">
        <AppText>
          Les versets sont tirés de la Bible Louis Segond 1910, traduction du domaine public. Les phrases de
          prière sont des textes originaux.
        </AppText>
        <AppText muted>
          L’app ne collecte aucune donnée : vos sujets, favoris et historique restent sur votre téléphone.
        </AppText>
        <Button kind="secondary" label="Politique de confidentialité" onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} />
        <AppText variant="caption" muted>
          Version {Constants.expoConfig?.version ?? ''}
        </AppText>
      </Section>
    </Screen>
  );
}
