import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, View } from 'react-native';

import { formatTime, timeToDate } from '../domain/time';
import type { NotificationSettings, TimeOfDay } from '../domain/types';
import { spacing, useTheme } from '../theme/theme';
import { AppText } from './AppText';

type Props = {
  settings: NotificationSettings;
  onChange: (settings: NotificationSettings) => void;
};

const PER_DAY_OPTIONS: NotificationSettings['perDay'][] = [1, 2, 3];
const SLOT_LABELS = ['Premier verset', 'Deuxième verset', 'Troisième verset'];

export function TimeSettings({ settings, onChange }: Props) {
  const { colors } = useTheme();

  function setTime(index: number, date: Date) {
    const times = [...settings.times] as NotificationSettings['times'];
    times[index] = { hour: date.getHours(), minute: date.getMinutes() };
    onChange({ ...settings, times });
  }

  function openAndroidPicker(index: number, time: TimeOfDay) {
    DateTimePickerAndroid.open({
      value: timeToDate(time),
      mode: 'time',
      is24Hour: true,
      onValueChange: (_event, date) => setTime(index, date),
    });
  }

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="label">Nombre de versets par jour</AppText>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: spacing.sm }}>
        {PER_DAY_OPTIONS.map((count) => {
          const selected = settings.perDay === count;
          return (
            <Pressable
              key={count}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${count} par jour`}
              onPress={() => onChange({ ...settings, perDay: count })}
              style={{
                flex: 1,
                minHeight: 48,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                borderWidth: 1.5,
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: selected ? colors.primarySoft : colors.surface,
              }}
            >
              <AppText variant="label" color={selected ? colors.primary : colors.text}>
                {count}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {settings.times.slice(0, settings.perDay).map((time, index) => (
        <View
          key={SLOT_LABELS[index]}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: spacing.md,
            borderRadius: 12,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <AppText>{SLOT_LABELS[index]}</AppText>
          {Platform.OS === 'android' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${SLOT_LABELS[index]} à ${formatTime(time)}. Modifier l’heure`}
              onPress={() => openAndroidPicker(index, time)}
              style={{ paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: 10, backgroundColor: colors.primarySoft }}
            >
              <AppText variant="label" color={colors.primary}>
                {formatTime(time)}
              </AppText>
            </Pressable>
          ) : (
            <DateTimePicker
              value={timeToDate(time)}
              mode="time"
              display="compact"
              locale="fr-FR"
              accessibilityLabel={`${SLOT_LABELS[index]}, heure`}
              onValueChange={(_event, date) => setTime(index, date)}
            />
          )}
        </View>
      ))}
    </View>
  );
}
