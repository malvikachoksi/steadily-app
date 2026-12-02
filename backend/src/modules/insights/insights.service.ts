import { categoryByKey, expenseCategories, missedReasonLabel, moodByKey, type MoodKey } from '../../common/constants.js';
import { daysBetween, formatMonthYear, lastDays, monthBounds, shiftDay, todayIn, weekdayOf } from '../../common/utils/date.js';
import {
  asJson,
  buildDay,
  routinesOf,
  type ActivityJson,
  type RoutineJson,
} from '../activities/activities.service.js';
import { ActivityModel } from '../activities/activity.model.js';
import { ExpenseModel } from '../expenses/expense.model.js';
import { money } from '../expenses/expenses.service.js';
import { JournalModel } from '../journal/journal.model.js';
import { MealModel } from '../meals/meal.model.js';
import { MoodModel } from '../moods/mood.model.js';
import type { UserDoc } from '../users/user.model.js';

type ExpenseJson = { id: string; title: string; amount: number; category: keyof typeof categoryByKey; day: string };
type MoodJson = { date: string; mood: MoodKey; emotions: string[] };
type JournalJson = { id: string; day: string; title: string; draft: boolean };
type MealJson = { id: string; date: string; title: string; meal: string };

export type AppData = {
  from: string;
  to: string;
  today: string;
  currency: string;
  budget: number;
  routines: RoutineJson[];
  records: Map<string, ActivityJson[]>;
  expenses: ExpenseJson[];
  moods: MoodJson[];
  journal: JournalJson[];
  meals: MealJson[];
};

function groupBy<T>(items: T[], key: (item: T) => string) {
  const map = new Map<string, T[]>();
  items.forEach((i) => map.set(key(i), [...(map.get(key(i)) ?? []), i]));
  return map;
}

export async function loadAppData(user: UserDoc, from: string, to: string): Promise<AppData> {
  const userId = user._id;
  const range = { $gte: from, $lte: to };
  const [routines, records, expenses, moods, journal, meals] = await Promise.all([
    routinesOf(userId),
    ActivityModel.find({ userId, date: range }),
    ExpenseModel.find({ userId, day: range }).sort({ date: -1 }),
    MoodModel.find({ userId, date: range }),
    JournalModel.find({ userId, day: range }).sort({ date: -1 }),
    MealModel.find({ userId, date: range }),
  ]);
  return {
    from,
    to,
    today: todayIn(user.timezone),
    currency: user.currency,
    budget: user.settings?.monthlyBudget ?? 0,
    routines,
    records: groupBy(
      records.map((r) => asJson<ActivityJson>(r)),
      (r) => r.date,
    ),
    expenses: expenses.map((e) => asJson<ExpenseJson>(e)),
    moods: moods.map((m) => asJson<MoodJson>(m)),
    journal: journal.map((j) => asJson<JournalJson>(j)),
    meals: meals.map((m) => asJson<MealJson>(m)),
  };
}

export function countBy<T>(items: T[]) {
  const counts = new Map<T, number>();
  items.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export function dayRecord(date: string, data: AppData) {
  const activities = buildDay(date, data.routines, data.records.get(date) ?? [], data.today);
  const count = (status: ActivityJson['status']) => activities.filter((a) => a.status === status);
  const expenses = data.expenses.filter((e) => e.day === date);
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
    journal: data.journal.filter((j) => j.day === date),
    meals: data.meals.filter((m) => m.date === date),
    photos: activities.flatMap((a) => a.photos),
  };
}

export type DayRecord = ReturnType<typeof dayRecord>;

export function daySummary(day: DayRecord) {
  const total = day.activities.length;
  return {
    date: day.date,
    total,
    completed: day.completed.length,
    missed: day.missed.length,
    pending: day.pending.length,
    skipped: day.skipped.length,
    rescheduled: day.rescheduled.length,
    additional: day.additional.length,
    score: total ? Math.round((day.completed.length / total) * 10) : 0,
    spent: day.spent,
    expenses: day.expenses.length,
    mood: day.mood?.mood,
    journal: day.journal.length,
    meals: day.meals.length,
    photos: day.photos.length,
  };
}

// A day counts toward a streak when at least 70% of what was planned got done
export function isConsistent(day: DayRecord) {
  return day.activities.length > 0 && day.completed.length / day.activities.length >= 0.7;
}

export function currentStreak(data: AppData) {
  let streak = 0;
  let date = shiftDay(data.today, -1);
  while (date >= data.from && isConsistent(dayRecord(date, data))) {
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
    const matching = days.filter((d) => weekdayOf(d.date) === i);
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
    reason: missed.length ? missedReasonLabel(countBy(missed.map((a) => a.missedReason))[0]?.[0]) : undefined,
  };
}

// An observation from the user's own records, never a diagnosis
export function moodCorrelation(days: DayRecord[]) {
  const withMood = days.filter((d) => d.mood && d.activities.length > 0);
  const avg = (items: DayRecord[]) => items.reduce((s, d) => s + moodByKey[d.mood!.mood].score, 0) / items.length;
  const high = withMood.filter(isConsistent);
  const low = withMood.filter((d) => !isConsistent(d));
  if (high.length < 3 || low.length < 3) return 'Keep logging your mood to see patterns here.';
  const diff = avg(high) - avg(low);
  if (Math.abs(diff) < 0.2) return 'Your mood looks about the same whether or not you finish your routine.';
  return diff > 0
    ? 'You recorded a more positive mood on days when you completed most of your routine.'
    : 'You recorded a more positive mood on days with a lighter routine.';
}

export async function weeklyInsights(user: UserDoc) {
  const today = todayIn(user.timezone);
  const data = await loadAppData(user, shiftDay(today, -90), today);
  const week = lastDays(7, today).map((d) => dayRecord(d, data));
  const total = week.reduce((s, d) => s + d.activities.length, 0);
  const done = week.reduce((s, d) => s + d.completed.length, 0);
  return {
    from: week[0].date,
    to: today,
    streak: currentStreak(data),
    completion: { total, done, rate: total ? done / total : 0 },
    spent: week.reduce((s, d) => s + d.spent, 0),
    categories: categoryCompletion(week),
    mostMissed: mostMissed(week),
    weekdays: weekdayStrength(week),
    moodCorrelation: moodCorrelation(lastDays(30, today).map((d) => dayRecord(d, data))),
    days: week.map(daySummary),
  };
}

export async function monthlyReport(user: UserDoc, month: string) {
  const today = todayIn(user.timezone);
  const bounds = monthBounds(month);
  const to = bounds.to < today ? bounds.to : today;
  const data = await loadAppData(user, bounds.from, to);
  const days = bounds.from > today ? [] : daysBetween(bounds.from, to).map((d) => dayRecord(d, data));
  const all = days.flatMap((d) => d.activities);
  const done = days.reduce((s, d) => s + d.completed.length, 0);
  const missed = mostMissed(days);
  const strength = weekdayStrength(days);
  const expenses = days.flatMap((d) => d.expenses);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const moods = days.flatMap((d) => (d.mood ? [d.mood.mood] : []));
  const topMood = countBy(moods)[0]?.[0];

  return {
    month,
    title: formatMonthYear(month),
    tasks: {
      total: all.length,
      done,
      rate: all.length ? done / all.length : 0,
      missed: missed.count,
      mostMissed: missed.activity,
      mainReason: missed.reason ?? '—',
    },
    expenses: {
      spent,
      count: expenses.length,
      budget: data.budget,
      budgetUsed: data.budget ? spent / data.budget : 0,
      categories: expenseCategories
        .map((c) => ({
          label: c.label,
          icon: c.icon,
          amount: expenses.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
        }))
        .filter((c) => c.amount > 0)
        .sort((a, b) => b.amount - a.amount),
      biggest: [...expenses].sort((a, b) => b.amount - a.amount)[0],
    },
    journal: {
      count: days.reduce((s, d) => s + d.journal.length, 0),
      mood: topMood ? `${moodByKey[topMood].emoji} ${moodByKey[topMood].label}` : undefined,
      moodDays: moods.length,
    },
    meals: days.reduce((s, d) => s + d.meals.length, 0),
    habits: {
      consistentDays: days.filter(isConsistent).length,
      strongestDay: strength.strongest,
      weakestDay: strength.weakest,
    },
    currency: data.currency,
  };
}

export type MonthlyReport = Awaited<ReturnType<typeof monthlyReport>>;

export function reportToText(r: MonthlyReport) {
  const m = (v: number) => money(v, r.currency);
  return [
    `📊 Steadily Monthly Report – ${r.title}`,
    '',
    '✅ Activities',
    `• Completed ${r.tasks.done} of ${r.tasks.total} (${Math.round(r.tasks.rate * 100)}%)`,
    `• Missed: ${r.tasks.missed}${r.tasks.missed ? ` (mostly "${r.tasks.mainReason}")` : ''}`,
    `• Consistent days: ${r.habits.consistentDays}`,
    `• Strongest day: ${r.habits.strongestDay} · Weakest: ${r.habits.weakestDay}`,
    '',
    '💰 Expenses',
    `• Total spent: ${m(r.expenses.spent)} across ${r.expenses.count} transactions`,
    `• Budget used: ${Math.round(r.expenses.budgetUsed * 100)}% of ${m(r.expenses.budget)}`,
    ...r.expenses.categories.slice(0, 3).map((c) => `• ${c.label}: ${m(c.amount)}`),
    ...(r.expenses.biggest ? [`• Biggest: ${r.expenses.biggest.title} (${m(r.expenses.biggest.amount)})`] : []),
    '',
    '📔 Journal & Mood',
    `• ${r.journal.count} entries written${r.journal.mood ? ` · Most common mood ${r.journal.mood}` : ''}`,
    '',
    'Shared from Steadily',
  ].join('\n');
}
