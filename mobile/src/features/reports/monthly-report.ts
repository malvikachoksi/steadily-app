import { MONTHLY_BUDGET, expenseCategories } from '@/features/expenses/categories';
import {
  countBy,
  dayRecord,
  isConsistent,
  mostMissed,
  rupees,
  weekdayStrength,
  type AppData,
} from '@/features/insights/insights';
import type { Meal } from '@/features/journal/mock-journal';
import { moodByKey } from '@/features/mood/moods';
import { dayKey, formatMonthYear, todayKey } from '@/utils/date';

export { rupees };

export function monthDays(month: Date) {
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const today = todayKey();
  return Array.from({ length: count }, (_, i) =>
    dayKey(new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ).filter((d) => d <= today);
}

export function buildMonthlyReport(month: Date, data: AppData & { meals: Meal[] }) {
  const days = monthDays(month).map((d) => dayRecord(d, data));
  const all = days.flatMap((d) => d.activities);
  const done = days.reduce((s, d) => s + d.completed.length, 0);
  const missed = mostMissed(days);
  const strength = weekdayStrength(days);

  const expenses = days.flatMap((d) => d.expenses);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const categories = expenseCategories
    .map((c) => ({
      label: c.label,
      icon: c.icon,
      amount: expenses.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const biggest = [...expenses].sort((a, b) => b.amount - a.amount)[0];

  const dates = days.map((d) => d.date);
  const moods = days.flatMap((d) => (d.mood ? [d.mood.mood] : []));
  const topMood = countBy(moods)[0]?.[0];

  return {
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
      budget: MONTHLY_BUDGET,
      budgetUsed: spent / MONTHLY_BUDGET,
      categories,
      biggest,
    },
    journal: {
      count: days.reduce((s, d) => s + d.journal.length, 0),
      mood: topMood ? `${moodByKey[topMood].emoji} ${moodByKey[topMood].label}` : undefined,
      moodDays: moods.length,
    },
    meals: data.meals.filter((m) => dates.includes(m.date)).length,
    habits: {
      consistentDays: days.filter(isConsistent).length,
      strongestDay: strength.strongest,
      weakestDay: strength.weakest,
    },
  };
}

export type MonthlyReport = ReturnType<typeof buildMonthlyReport>;

export function reportToText(r: MonthlyReport) {
  const lines = [
    `📊 Steadily Monthly Report – ${r.title}`,
    '',
    '✅ Activities',
    `• Completed ${r.tasks.done} of ${r.tasks.total} (${Math.round(r.tasks.rate * 100)}%)`,
    `• Missed: ${r.tasks.missed}${r.tasks.missed ? ` (mostly "${r.tasks.mainReason}")` : ''}`,
    `• Consistent days: ${r.habits.consistentDays}`,
    `• Strongest day: ${r.habits.strongestDay} · Weakest: ${r.habits.weakestDay}`,
    '',
    '💰 Expenses',
    `• Total spent: ${rupees(r.expenses.spent)} across ${r.expenses.count} transactions`,
    `• Budget used: ${Math.round(r.expenses.budgetUsed * 100)}% of ${rupees(r.expenses.budget)}`,
    ...r.expenses.categories.slice(0, 3).map((c) => `• ${c.label}: ${rupees(c.amount)}`),
    ...(r.expenses.biggest
      ? [`• Biggest: ${r.expenses.biggest.title} (${rupees(r.expenses.biggest.amount)})`]
      : []),
    '',
    '📔 Journal & Mood',
    `• ${r.journal.count} entries written${r.journal.mood ? ` · Most common mood ${r.journal.mood}` : ''}`,
    '',
    'Shared from Steadily',
  ];
  return lines.join('\n');
}
