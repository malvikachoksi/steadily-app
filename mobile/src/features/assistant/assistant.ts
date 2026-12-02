import {
  countBy,
  dayRecord,
  lastDays,
  moodCorrelation,
  mostMissed,
  rupees,
  type AppData,
} from '@/features/insights/insights';
import { categoryByKey } from '@/features/expenses/categories';
import { moodByKey } from '@/features/mood/moods';
import { missedReasonLabel } from '@/features/tasks/categories';
import type { DailyActivity } from '@/types/routine';
import { formatClock, shiftDay, todayKey } from '@/utils/date';

// Local stand-in for the backend AI service. Everything here is derived from
// saved records only, so it can't invent activities or expenses.

function topSpend(date: string, data: AppData) {
  const { expenses } = dayRecord(date, data);
  const totals = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => categoryByKey[k as keyof typeof categoryByKey].shortLabel.toLowerCase());
}

export function dailySummary(date: string, data: AppData) {
  const day = dayRecord(date, data);
  const parts: string[] = [];
  if (day.activities.length === 0) parts.push('No activities were recorded for this day.');
  else {
    const rate = day.completed.length / day.activities.length;
    const tone = rate >= 0.7 ? 'a productive day' : rate >= 0.4 ? 'a mixed day' : 'a slower day';
    parts.push(`It was ${tone}. You completed ${day.completed.length} out of ${day.activities.length} activities.`);
  }
  day.missed.forEach((a) => {
    parts.push(
      `You missed ${a.title.toLowerCase()} (${missedReasonLabel(a.missedReason).toLowerCase()}${a.missedDetails ? `: ${a.missedDetails}` : ''}).`,
    );
  });
  if (day.pending.length > 0) parts.push(`${day.pending.length} still pending.`);
  if (day.additional.length > 0) {
    parts.push(`Outside your routine: ${day.additional.map((a) => a.title.toLowerCase()).join(', ')}.`);
  }
  if (day.spent > 0) {
    parts.push(`Your total spending was ${rupees(day.spent)}, mostly on ${topSpend(date, data).join(' and ')}.`);
  } else parts.push('No expenses recorded.');
  if (day.mood) parts.push(`You logged your mood as ${moodByKey[day.mood.mood].label.toLowerCase()}.`);
  const suggestion = tomorrowSuggestion(date, data);
  if (suggestion) parts.push(`\nSuggestion: ${suggestion}`);
  return parts.join(' ');
}

function tomorrowSuggestion(date: string, data: AppData) {
  const day = dayRecord(date, data);
  const missed = day.missed.find((a) => a.startTime);
  if (!missed?.startTime) return undefined;
  const earlier = `${String(Math.max(Number(missed.startTime.slice(0, 2)) - 1, 6)).padStart(2, '0')}:${missed.startTime.slice(3)}`;
  return `Try moving ${missed.title.toLowerCase()} to ${formatClock(earlier)} tomorrow.`;
}

export function weeklyReport(data: AppData) {
  const days = lastDays(7).map((d) => dayRecord(d, data));
  const total = days.reduce((s, d) => s + d.activities.length, 0);
  const done = days.reduce((s, d) => s + d.completed.length, 0);
  const spent = days.reduce((s, d) => s + d.spent, 0);
  const missed = mostMissed(days);
  const logged = days.filter((d) => d.mood).length;
  const lines = [
    `Over the last 7 days you completed ${done} of ${total} activities and spent ${rupees(spent)}.`,
    missed.activity
      ? `${missed.activity} was missed most often. The most common reason you gave: ${missed.reason?.toLowerCase()}.`
      : 'You did not mark anything as missed.',
    `You logged your mood on ${logged} of 7 days and wrote ${days.reduce((s, d) => s + d.journal.length, 0)} journal entries.`,
    moodCorrelation(lastDays(30).map((d) => dayRecord(d, data))),
  ];
  return lines.join(' ');
}

export function missedAnalysis(data: AppData) {
  const days = lastDays(30).map((d) => dayRecord(d, data));
  const missed = days.flatMap((d) => d.missed);
  if (missed.length === 0) return 'You have not marked anything as missed in the last 30 days.';
  const activities = countBy(missed.map((a) => a.title))
    .slice(0, 3)
    .map(([t, n]) => `${t} (${n})`);
  const reasons = countBy(missed.map((a) => missedReasonLabel(a.missedReason)))
    .slice(0, 3)
    .map(([t, n]) => `${t.toLowerCase()} (${n})`);
  return `In the last 30 days you marked ${missed.length} activities as missed. Most often: ${activities.join(', ')}. The reasons you gave: ${reasons.join(', ')}.`;
}

export function expenseSummary(data: AppData) {
  const days = lastDays(7).map((d) => dayRecord(d, data));
  const expenses = days.flatMap((d) => d.expenses);
  if (expenses.length === 0) return 'No expenses recorded in the last 7 days.';
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const cats = Object.entries(
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const biggest = [...expenses].sort((a, b) => b.amount - a.amount)[0];
  return `You spent ${rupees(total)} over 7 days across ${expenses.length} expenses. Top categories: ${cats
    .slice(0, 3)
    .map(([k, v]) => `${categoryByKey[k as keyof typeof categoryByKey].label} ${rupees(v)}`)
    .join(', ')}. Biggest single expense: ${biggest.title} at ${rupees(biggest.amount)}.`;
}

export function moodInsight(data: AppData) {
  const days = lastDays(30).map((d) => dayRecord(d, data));
  const logged = days.filter((d) => d.mood);
  if (logged.length === 0) return 'No moods logged in the last 30 days.';
  const common = countBy(logged.map((d) => moodByKey[d.mood!.mood].label))[0][0];
  return `You logged your mood on ${logged.length} of the last 30 days. Most common: ${common.toLowerCase()}. ${moodCorrelation(days)} This is an observation from your records, not medical advice.`;
}

export function unfinishedToday(data: AppData): DailyActivity[] {
  const day = dayRecord(todayKey(), data);
  return [...day.missed, ...day.pending];
}

export function tomorrowPlan(data: AppData) {
  const unfinished = unfinishedToday(data);
  const tomorrow = dayRecord(shiftDay(todayKey(), 1), data);
  const planned = `Tomorrow has ${tomorrow.activities.length} activities planned.`;
  if (unfinished.length === 0) return `${planned} Nothing unfinished from today.`;
  return `${planned} Unfinished from today: ${unfinished.map((a) => a.title).join(', ')}. Tap "Add to tomorrow" below to carry one over. Your routine won't change unless you approve it.`;
}

export const assistantPrompts = [
  { key: 'daily', label: 'Summarize today', run: (d: AppData) => dailySummary(todayKey(), d) },
  { key: 'weekly', label: 'Weekly report', run: weeklyReport },
  { key: 'missed', label: 'Why do I miss things?', run: missedAnalysis },
  { key: 'expenses', label: 'Explain my spending', run: expenseSummary },
  { key: 'mood', label: 'Mood patterns', run: moodInsight },
  { key: 'plan', label: 'Plan tomorrow', run: tomorrowPlan },
] as const;

export function answerQuestion(question: string, data: AppData) {
  const q = question.toLowerCase();
  if (/spend|expense|money|cost|₹/.test(q)) return expenseSummary(data);
  if (/miss|skip|forgot/.test(q)) return missedAnalysis(data);
  if (/mood|feel|emotion/.test(q)) return moodInsight(data);
  if (/week/.test(q)) return weeklyReport(data);
  if (/tomorrow|plan|next/.test(q)) return tomorrowPlan(data);
  if (/today|summary|day/.test(q)) return dailySummary(todayKey(), data);
  return 'I can only answer from your saved records. Try asking about today, this week, missed activities, spending, mood, or tomorrow.';
}
