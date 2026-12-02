import { moodByKey } from '@/features/mood/moods';
import { missedReasonLabel } from '@/features/tasks/categories';
import { buildDay } from '@/store/routine-store';
import type { Expense } from '@/types/expense';
import type { JournalEntry } from '@/types/journal';
import type { DailyMood } from '@/types/mood';
import type { DailyActivity, RoutineActivity } from '@/types/routine';
import { dayKey, shiftDay, todayKey } from '@/utils/date';

export type AppData = {
  routines: RoutineActivity[];
  records: DailyActivity[];
  expenses: Expense[];
  moods: DailyMood[];
  journal: JournalEntry[];
};

export function rupees(value: number) {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function countBy<T>(items: T[]) {
  const counts = new Map<T, number>();
  items.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export function dayRecord(date: string, data: AppData) {
  const activities = buildDay(date, data.routines, data.records);
  const count = (status: DailyActivity['status']) => activities.filter((a) => a.status === status);
  const expenses = data.expenses.filter((e) => dayKey(new Date(e.date)) === date);
  return {
    date,
    activities,
    completed: count('completed'),
    missed: count('missed'),
    skipped: count('skipped'),
    pending: count('pending'),
    rescheduled: count('rescheduled'),
    additional: activities.filter((a) => !a.routineId),
    expenses,
    spent: expenses.reduce((s, e) => s + e.amount, 0),
    mood: data.moods.find((m) => m.date === date),
    journal: data.journal.filter((j) => dayKey(new Date(j.date)) === date),
    photos: activities.flatMap((a) => a.photos),
  };
}

export type DayRecord = ReturnType<typeof dayRecord>;

export function lastDays(count: number, endingAt = todayKey()) {
  return Array.from({ length: count }, (_, i) => shiftDay(endingAt, -(count - 1 - i)));
}

// A day counts toward a streak when at least 70% of what was planned got done
export function isConsistent(day: DayRecord) {
  return day.activities.length > 0 && day.completed.length / day.activities.length >= 0.7;
}

export function currentStreak(data: AppData) {
  let streak = 0;
  let date = shiftDay(todayKey(), -1);
  while (isConsistent(dayRecord(date, data))) {
    streak += 1;
    date = shiftDay(date, -1);
  }
  return streak;
}

export function categoryCompletion(days: DayRecord[]) {
  const all = days.flatMap((d) => d.activities);
  return [...new Set(all.map((a) => a.category))]
    .map((category) => {
      const items = all.filter((a) => a.category === category);
      return {
        category,
        total: items.length,
        value: items.filter((a) => a.status === 'completed').length / items.length,
      };
    })
    .sort((a, b) => b.total - a.total);
}

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function weekdayStrength(days: DayRecord[]) {
  const ranked = WEEKDAY_NAMES.map((name, i) => {
    const matching = days.filter((d) => new Date(`${d.date}T12:00:00`).getDay() === i);
    const total = matching.reduce((s, d) => s + d.activities.length, 0);
    const done = matching.reduce((s, d) => s + d.completed.length, 0);
    return { name, total, rate: total ? done / total : 0 };
  })
    .filter((d) => d.total > 0)
    .sort((a, b) => b.rate - a.rate);
  return { strongest: ranked[0]?.name ?? '—', weakest: ranked[ranked.length - 1]?.name ?? '—' };
}

export function mostMissed(days: DayRecord[]) {
  const missed = days.flatMap((d) => d.missed);
  return {
    count: missed.length,
    activity: countBy(missed.map((a) => a.title))[0]?.[0],
    reason: missed.length
      ? missedReasonLabel(countBy(missed.map((a) => a.missedReason))[0]?.[0])
      : undefined,
  };
}

// An observation from the user's own records, never a diagnosis
export function moodCorrelation(days: DayRecord[]) {
  const withMood = days.filter((d) => d.mood && d.activities.length > 0);
  const avg = (items: DayRecord[]) =>
    items.reduce((s, d) => s + moodByKey[d.mood!.mood].score, 0) / items.length;
  const high = withMood.filter(isConsistent);
  const low = withMood.filter((d) => !isConsistent(d));
  if (high.length < 3 || low.length < 3) return 'Keep logging your mood to see patterns here.';
  const diff = avg(high) - avg(low);
  if (Math.abs(diff) < 0.2) return 'Your mood looks about the same whether or not you finish your routine.';
  return diff > 0
    ? 'You recorded a more positive mood on days when you completed most of your routine.'
    : 'You recorded a more positive mood on days with a lighter routine.';
}
