import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, EmptyState, Field, FormScreen, Panel } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { Toggle } from '@/components/common/toggle';
import { copyRoutineDay, moveRoutine, updateRoutine, useRoutines } from '@/store/routine-store';
import { colors, fontFamily, radius, shadow, themed, typography } from '@/theme';
import { formatRange } from '@/utils/date';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function daysLabel(days: number[]) {
  if (days.length === 7) return 'Every day';
  const sorted = [...days].sort();
  if (sorted.join() === '1,2,3,4,5') return 'Weekdays';
  if (sorted.join() === '0,6') return 'Weekends';
  return sorted.map((d) => DAYS[d]).join(', ');
}

export default function RoutineListScreen() {
  const routines = useRoutines();
  const [fromDay, setFromDay] = useState(1);
  const [toDay, setToDay] = useState(6);

  const copy = () => {
    if (fromDay === toDay) return;
    Alert.alert(
      `Copy ${DAYS[fromDay]} to ${DAYS[toDay]}?`,
      `${DAYS[toDay]} will use the same activities as ${DAYS[fromDay]} from now on. Past days are not changed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Copy', onPress: () => copyRoutineDay(fromDay, toDay) },
      ],
    );
  };

  return (
    <FormScreen
      title="My Routine"
      footer={
        <GradientButton
          label="Add to Routine"
          icon="add"
          to={colors.deepAmethyst}
          onPress={() => router.push({ pathname: '/tasks/create', params: { routine: '1' } })}
        />
      }>
      <Text style={styles.intro}>
        Your routine repeats on its own. Changes apply to today and future days, and never rewrite past days.
      </Text>

      {routines.length === 0 && (
        <EmptyState icon="event-repeat" title="No routine yet" text="Add the activities you do every day." />
      )}

      {routines.map((t, i) => (
        <View key={t.id} style={[styles.row, t.paused && styles.paused]}>
          <View style={styles.order}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Move ${t.title} up`}
              disabled={i === 0}
              hitSlop={6}
              onPress={() => moveRoutine(t.id, -1)}
              style={i === 0 && styles.dimmed}>
              <MaterialIcons name="keyboard-arrow-up" size={22} color={colors.primary} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Move ${t.title} down`}
              disabled={i === routines.length - 1}
              hitSlop={6}
              onPress={() => moveRoutine(t.id, 1)}
              style={i === routines.length - 1 && styles.dimmed}>
              <MaterialIcons name="keyboard-arrow-down" size={22} color={colors.primary} />
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${t.title}`}
            onPress={() => router.push({ pathname: '/tasks/create', params: { routineId: t.id } })}
            style={styles.body}>
            <View style={styles.icon}>
              <MaterialIcons name={t.icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.text}>
              <Text style={styles.title} numberOfLines={1}>
                {t.title}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {formatRange(t.startTime, t.endTime)}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {t.paused ? 'Paused' : daysLabel(t.days)}
              </Text>
            </View>
          </Pressable>
          <Toggle
            value={!t.paused}
            onChange={(on) => updateRoutine(t.id, { paused: !on })}
            label={`${t.paused ? 'Resume' : 'Pause'} ${t.title}`}
          />
        </View>
      ))}

      <Panel>
        <Field label="Copy routine from">
          <ChipRow>
            {DAYS.map((d, i) => (
              <Chip key={d} label={d} active={i === fromDay} onPress={() => setFromDay(i)} />
            ))}
          </ChipRow>
        </Field>
        <Field label="To">
          <ChipRow>
            {DAYS.map((d, i) => (
              <Chip key={d} label={d} active={i === toDay} onPress={() => setToDay(i)} />
            ))}
          </ChipRow>
        </Field>
        <Chip label="Copy day" icon="content-copy" onPress={copy} />
      </Panel>
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  intro: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.sm,
  },
  paused: {
    opacity: 0.55,
  },
  order: {
    alignItems: 'center',
  },
  dimmed: {
    opacity: 0.25,
  },
  body: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  meta: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
}));
