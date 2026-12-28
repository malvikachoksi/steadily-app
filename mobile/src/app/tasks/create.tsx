import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Chip,
  ChipRow,
  DangerButton,
  Field,
  FormScreen,
  Panel,
  TextField,
  ValueButton,
} from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { Toggle } from '@/components/common/toggle';
import { activityCategories, activityIcons, activityTones } from '@/features/tasks/categories';
import {
  addOneTimeActivity,
  addRoutine,
  deleteRoutine,
  updateActivity,
  updateRoutine,
  useActivity,
  useRoutine,
} from '@/store/routine-store';
import { colors, radius, themed, typography } from '@/theme';
import {
  clockOf,
  dateAtClock,
  dayKey,
  formatClock,
  formatLongDate,
  fromDayKey,
  todayKey,
} from '@/utils/date';
import { confirmDelete } from '@/utils/confirm';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const PRESETS = [
  { label: 'Every day', days: [0, 1, 2, 3, 4, 5, 6] },
  { label: 'Weekdays', days: [1, 2, 3, 4, 5] },
  { label: 'Weekends', days: [0, 6] },
];

const toneStyle = themed(() => ({
  primary: { fg: colors.primary, bg: colors.primaryFixed },
  secondary: { fg: colors.secondary, bg: colors.secondaryFixed },
  tertiary: { fg: colors.tertiary, bg: colors.tertiaryFixed },
}));

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Toggle value={value} onChange={onChange} label={label} />
    </View>
  );
}

// Handles three cases: one-time activity, a single day's activity, and a routine template
export default function ActivityFormScreen() {
  const params = useLocalSearchParams<{ id?: string; date?: string; routineId?: string; routine?: string }>();
  const activity = useActivity(params.id);
  const template = useRoutine(params.routineId);
  const isRoutine = params.routine === '1' || !!template;
  const source = template ?? activity;

  const [title, setTitle] = useState(source?.title ?? '');
  const [description, setDescription] = useState(source?.description ?? '');
  const [category, setCategory] = useState(source?.category ?? activityCategories[0]);
  const [flexible, setFlexible] = useState(!!source && !source.startTime);
  const [start, setStart] = useState(() => dateAtClock(source?.startTime));
  const [hasEnd, setHasEnd] = useState(!!source?.endTime);
  const [end, setEnd] = useState(() => dateAtClock(source?.endTime));
  const [date, setDate] = useState(activity?.date ?? params.date ?? todayKey());
  const [icon, setIcon] = useState(source?.icon ?? activityIcons[0]);
  const [tone, setTone] = useState(source?.tone ?? activityTones[0]);
  const [notesEnabled, setNotesEnabled] = useState(source?.notesEnabled ?? true);
  const [photosEnabled, setPhotosEnabled] = useState(source?.photosEnabled ?? true);
  const [days, setDays] = useState<number[]>(template?.days ?? PRESETS[0].days);
  const [reminder, setReminder] = useState(template?.reminder ?? true);
  const [picker, setPicker] = useState<'start' | 'end' | 'date' | null>(null);

  const endBeforeStart = hasEnd && !flexible && clockOf(end) <= clockOf(start);

  const canSave = title.trim().length > 0 && (!isRoutine || days.length > 0) && !endBeforeStart;

  const save = () => {
    const shared = {
      title: title.trim(),
      description: description.trim(),
      category,
      startTime: flexible ? undefined : clockOf(start),
      endTime: !flexible && hasEnd ? clockOf(end) : undefined,
      icon,
      tone,
      notesEnabled,
      photosEnabled,
    };
    if (isRoutine) {
      if (template) updateRoutine(template.id, { ...shared, days, reminder });
      else addRoutine({ ...shared, days, reminder });
    } else if (activity) {
      updateActivity(activity.id, activity.routineId ? shared : { ...shared, date });
    } else {
      addOneTimeActivity({ ...shared, date });
    }
    router.back();
  };

  const removeTemplate = () => {
    if (!template) return;
    confirmDelete(
      'Delete from routine?',
      'Future days stop including it. Days you already recorded keep their history.',
      () => {
        deleteRoutine(template.id);
        router.back();
      },
    );
  };

  const heading = isRoutine
    ? template
      ? 'Edit Routine Activity'
      : 'New Routine Activity'
    : activity
      ? 'Edit Activity'
      : "Add Today's Activity";

  return (
    <FormScreen
      title={heading}
      footer={
        <GradientButton
          label="Save"
          icon="check-circle"
          to={colors.deepAmethyst}
          disabled={!canSave}
          onPress={save}
        />
      }>
      <Panel>
        <Field label="Activity title">
          <TextField
            value={title}
            onChangeText={setTitle}
            placeholder={isRoutine ? 'Morning walk' : 'Doctor appointment'}
            autoFocus={!source}
          />
        </Field>
        <Field label="Description (optional)">
          <TextField value={description} onChangeText={setDescription} placeholder="Add a short note" />
        </Field>
        <Field label="Category">
          <ChipRow>
            {activityCategories.map((c) => (
              <Chip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />
            ))}
          </ChipRow>
        </Field>
      </Panel>

      <Panel>
        {!isRoutine && !activity?.routineId && (
          <Field label="Date">
            <ValueButton
              icon="calendar-today"
              label="Pick date"
              value={formatLongDate(fromDayKey(date))}
              onPress={() => setPicker((p) => (p === 'date' ? null : 'date'))}
            />
          </Field>
        )}
        <ToggleRow label="Flexible time" value={flexible} onChange={setFlexible} />
        {!flexible && (
          <>
            <Field label="Start at">
              <ValueButton
                icon="schedule"
                label="Pick start time"
                value={formatClock(clockOf(start))}
                onPress={() => setPicker((p) => (p === 'start' ? null : 'start'))}
              />
            </Field>
            <ToggleRow label="Finish by a set time" value={hasEnd} onChange={setHasEnd} />
            {hasEnd && (
              <Field label="Finish by">
                <ValueButton
                  icon="alarm-on"
                  label="Pick finish time"
                  value={formatClock(clockOf(end))}
                  onPress={() => setPicker((p) => (p === 'end' ? null : 'end'))}
                />
                {endBeforeStart ? (
                  <Text style={styles.error}>Finish time must be after start time</Text>
                ) : (
                  hasEnd && (
                    <Text style={styles.hint}>
                      Can be completed between {formatClock(clockOf(start))} and {formatClock(clockOf(end))}
                    </Text>
                  )
                )}
              </Field>
            )}
          </>
        )}
        {picker && (
          <DateTimePicker
            value={
              picker === 'start' ? start : picker === 'end' ? end : fromDayKey(date)
            }
            mode={picker === 'date' ? 'date' : 'time'}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, picked) => {
              const target = picker;
              if (Platform.OS !== 'ios') setPicker(null);
              if (event.type !== 'set' || !picked) return;
              if (target === 'start') setStart(picked);
              else if (target === 'end') setEnd(picked);
              else setDate(dayKey(picked));
            }}
          />
        )}
      </Panel>

      {isRoutine && (
        <Panel>
          <Field label="Repeat">
            <ChipRow>
              {PRESETS.map((p) => (
                <Chip
                  key={p.label}
                  label={p.label}
                  active={p.days.length === days.length && p.days.every((d) => days.includes(d))}
                  onPress={() => setDays(p.days)}
                />
              ))}
            </ChipRow>
            <View style={styles.days}>
              {DAY_LABELS.map((label, i) => {
                const active = days.includes(i);
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: active }}
                    onPress={() => setDays((d) => (active ? d.filter((x) => x !== i) : [...d, i]))}
                    style={[styles.day, active && styles.dayActive]}>
                    <Text style={[styles.dayText, active && { color: colors.onPrimary }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>
          <ToggleRow label="Reminder" value={reminder} onChange={setReminder} />
        </Panel>
      )}

      <Panel>
        <Field label="Icon">
          <View style={styles.icons}>
            {activityIcons.map((name) => {
              const active = name === icon;
              return (
                <Pressable
                  key={name}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={name}
                  onPress={() => setIcon(name)}
                  style={[styles.icon, active && { backgroundColor: toneStyle[tone].bg, borderColor: toneStyle[tone].fg }]}>
                  <MaterialIcons name={name} size={22} color={active ? toneStyle[tone].fg : colors.onSurfaceVariant} />
                </Pressable>
              );
            })}
          </View>
        </Field>
        <Field label="Color">
          <View style={styles.tones}>
            {activityTones.map((t) => (
              <Pressable
                key={t}
                accessibilityRole="radio"
                accessibilityState={{ selected: t === tone }}
                accessibilityLabel={t}
                onPress={() => setTone(t)}
                style={[styles.tone, { backgroundColor: toneStyle[t].fg }, t === tone && styles.toneActive]}
              />
            ))}
          </View>
        </Field>
        <ToggleRow label="Allow notes" value={notesEnabled} onChange={setNotesEnabled} />
        <ToggleRow label="Allow photos" value={photosEnabled} onChange={setPhotosEnabled} />
      </Panel>

      {template && <DangerButton label="Delete from routine" onPress={removeTemplate} />}
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  toggleRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hint: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    marginTop: 4,
  },
  error: {
    ...typography.bodyMd,
    color: colors.error,
    marginTop: 4,
  },
  toggleLabel: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  days: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayActive: {
    backgroundColor: colors.deepAmethyst,
  },
  dayText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  icons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tones: {
    flexDirection: 'row',
    gap: 14,
  },
  tone: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  toneActive: {
    borderWidth: 3,
    borderColor: colors.primaryFixedDim,
  },
}));
