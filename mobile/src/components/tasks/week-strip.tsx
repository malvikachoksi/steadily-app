import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily, themed, typography } from '@/theme';
import { addDays, isSameDay, startOfWeek } from '@/utils/date';

const LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type Props = {
  selected: Date;
  onSelect: (date: Date) => void;
};

export function WeekStrip({ selected, onSelect }: Props) {
  const monday = startOfWeek(selected);

  return (
    <View style={styles.row}>
      {LABELS.map((label, i) => {
        const day = addDays(monday, i);
        const active = isSameDay(day, selected);

        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${label} ${day.getDate()}`}
            onPress={() => onSelect(day)}
            style={styles.day}>
            <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
            <View style={[styles.circle, active && styles.circleActive]}>
              <Text style={[styles.date, active && styles.dateActive]}>{day.getDate()}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
    gap: 10,
  },
  label: {
    ...typography.bodyMd,
    color: colors.outline,
  },
  labelActive: {
    fontFamily: fontFamily.bold,
    color: colors.onSurface,
  },
  circle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActive: {
    backgroundColor: colors.deepAmethyst,
  },
  date: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  dateActive: {
    color: colors.onPrimary,
  },
}));
