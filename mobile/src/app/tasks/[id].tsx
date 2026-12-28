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
  PhotoRow,
  TextField,
  ValueButton,
} from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { missedReasonLabel, statusStyle } from '@/features/tasks/categories';
import { rupees } from '@/features/insights/insights';
import { useExpenses } from '@/store/expenses-store';
import {
  deleteActivity,
  rescheduleActivity,
  updateActivity,
  useActivity,
} from '@/store/routine-store';
import { colors, fontFamily, themed, typography } from '@/theme';
import type { ActivityStatus } from '@/types/routine';
import {
  addDays,
  clockOf,
  dateAtClock,
  completionBlock,
  dayKey,
  formatLongDate,
  formatRange,
  formatTime,
  fromDayKey,
} from '@/utils/date';
import { confirmDelete, notice } from '@/utils/confirm';

const STATUSES: ActivityStatus[] = ['pending', 'completed', 'missed', 'skipped', 'rescheduled'];

export default function ActivityDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const task = useActivity(id);
  const expenses = useExpenses().filter((e) => e.activityId === id);
  const [notes, setNotes] = useState(task?.notes ?? '');
  const [photos, setPhotos] = useState(task?.photos ?? []);
  const [location, setLocation] = useState(task?.location ?? '');
  const [completedAt, setCompletedAt] = useState(() =>
    task?.completedAt ? new Date(task.completedAt) : new Date(),
  );
  const [showTime, setShowTime] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [moveDate, setMoveDate] = useState(() => addDays(new Date(), 1));
  const [moveClock, setMoveClock] = useState(() => dateAtClock(task?.startTime));
  const [movePicker, setMovePicker] = useState<'date' | 'time' | null>(null);

  if (!task) {
    return (
      <FormScreen title="Activity">
        <Text style={styles.body}>This activity no longer exists.</Text>
      </FormScreen>
    );
  }

  const setStatus = (status: ActivityStatus) => {
    setRescheduling(false);
    const blocked = status === 'completed' && completionBlock(task.date, task.startTime, task.endTime);
    if (blocked) {
      notice('Not in its time window', blocked);
    } else if (status === 'missed') {
      router.push({ pathname: '/tasks/missed', params: { id: task.id } });
    } else if (status === 'rescheduled') {
      setRescheduling(true);
    } else {
      updateActivity(task.id, {
        status,
        completedAt: status === 'completed' ? completedAt.toISOString() : undefined,
        missedReason: undefined,
        missedDetails: undefined,
        rescheduledTo: undefined,
      });
    }
  };

  const confirmMove = () => {
    rescheduleActivity(task.id, dayKey(moveDate), clockOf(moveClock));
    setRescheduling(false);
  };

  const save = () => {
    updateActivity(task.id, {
      notes: notes.trim() || undefined,
      location: location.trim() || undefined,
      photos,
      completedAt: task.status === 'completed' ? completedAt.toISOString() : task.completedAt,
    });
    router.back();
  };

  const remove = () =>
    confirmDelete(
      'Delete activity?',
      task.routineId
        ? 'It is removed from this date only. Your routine stays as it is.'
        : 'This one-time activity will be deleted.',
      () => {
        deleteActivity(task.id);
        router.back();
      },
    );

  const status = statusStyle[task.status];

  return (
    <FormScreen
      title="Activity"
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit activity"
          hitSlop={8}
          onPress={() => router.push({ pathname: '/tasks/create', params: { id: task.id } })}>
          <MaterialIcons name="edit" size={22} color={colors.primary} />
        </Pressable>
      }
      footer={<GradientButton label="Save" icon="check-circle" to={colors.deepAmethyst} onPress={save} />}>
      <View style={styles.hero}>
        <Text style={styles.overline}>
          {task.category}
          {task.routineId ? '' : ' · One-time'}
        </Text>
        <Text style={styles.display}>{task.title}</Text>
        {!!task.description && <Text style={styles.body}>{task.description}</Text>}
        <Text style={styles.body}>
          {formatLongDate(fromDayKey(task.date))} · {formatRange(task.startTime, task.endTime)}
        </Text>
      </View>

      <Panel>
        <Field label="Status">
          <ChipRow>
            {STATUSES.map((s) => (
              <Chip
                key={s}
                label={statusStyle[s].label}
                icon={statusStyle[s].icon}
                active={task.status === s}
                onPress={() => setStatus(s)}
              />
            ))}
          </ChipRow>
        </Field>

        {task.status === 'missed' && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/tasks/missed', params: { id: task.id } })}
            style={[styles.notice, { backgroundColor: status.bg }]}>
            <Text style={[styles.noticeTitle, { color: status.fg }]}>{missedReasonLabel(task.missedReason)}</Text>
            {!!task.missedDetails && <Text style={styles.body}>{task.missedDetails}</Text>}
            <Text style={styles.small}>Tap to change the reason</Text>
          </Pressable>
        )}

        {task.status === 'rescheduled' && task.rescheduledTo && !rescheduling && (
          <View style={[styles.notice, { backgroundColor: status.bg }]}>
            <Text style={[styles.noticeTitle, { color: status.fg }]}>Moved</Text>
            <Text style={styles.body}>
              {formatLongDate(fromDayKey(task.rescheduledTo.split('T')[0]))},{' '}
              {formatRange(task.rescheduledTo.split('T')[1])}
            </Text>
          </View>
        )}

        {rescheduling && (
          <Field label="Move to">
            <ValueButton
              icon="calendar-today"
              label="Pick new date"
              value={formatLongDate(moveDate)}
              onPress={() => setMovePicker((p) => (p === 'date' ? null : 'date'))}
            />
            <ValueButton
              icon="schedule"
              label="Pick new time"
              value={formatTime(moveClock)}
              onPress={() => setMovePicker((p) => (p === 'time' ? null : 'time'))}
            />
            {movePicker && (
              <DateTimePicker
                value={movePicker === 'date' ? moveDate : moveClock}
                mode={movePicker}
                minimumDate={movePicker === 'date' ? new Date() : undefined}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, picked) => {
                  const target = movePicker;
                  if (Platform.OS !== 'ios') setMovePicker(null);
                  if (event.type === 'set' && picked) {
                    if (target === 'date') setMoveDate(picked);
                    else setMoveClock(picked);
                  }
                }}
              />
            )}
            <ChipRow>
              <Chip label="Confirm move" icon="check" active onPress={confirmMove} />
              <Chip label="Cancel" onPress={() => setRescheduling(false)} />
            </ChipRow>
          </Field>
        )}

        {task.status === 'completed' && (
          <Field label="Completed at">
            <ValueButton
              icon="schedule"
              label="Pick completion time"
              value={formatTime(completedAt)}
              onPress={() => setShowTime((v) => !v)}
            />
            {showTime && (
              <DateTimePicker
                value={completedAt}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, picked) => {
                  if (Platform.OS !== 'ios') setShowTime(false);
                  if (event.type === 'set' && picked) setCompletedAt(picked);
                }}
              />
            )}
          </Field>
        )}
      </Panel>

      <Panel>
        {task.notesEnabled && (
          <Field label="My notes">
            <TextField
              value={notes}
              onChangeText={setNotes}
              placeholder="How did it go?"
              multiline
            />
          </Field>
        )}
        {task.photosEnabled && (
          <Field label="Photos">
            <PhotoRow photos={photos} onChange={setPhotos} capture />
          </Field>
        )}
        <Field label="Location (optional)">
          <TextField value={location} onChangeText={setLocation} placeholder="Where were you?" />
        </Field>
      </Panel>

      <Panel>
        <Field label="Related expenses">
          {expenses.map((e) => (
            <Pressable
              key={e.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/expenses/create', params: { id: e.id } })}
              style={styles.expense}>
              <Text style={styles.expenseTitle} numberOfLines={1}>
                {e.title}
              </Text>
              <Text style={styles.expenseAmount}>{rupees(e.amount)}</Text>
            </Pressable>
          ))}
          <Chip
            label="Add expense"
            icon="add"
            onPress={() =>
              router.push({
                pathname: '/expenses/create',
                params: { activityId: task.id, date: task.date, title: task.title },
              })
            }
          />
        </Field>
      </Panel>

      <DangerButton label="Delete activity" onPress={remove} />
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  hero: {
    gap: 4,
  },
  overline: {
    ...typography.labelSm,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  display: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  small: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  notice: {
    padding: 14,
    borderRadius: 14,
    gap: 4,
  },
  noticeTitle: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
  },
  expense: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  expenseTitle: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  expenseAmount: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
}));
