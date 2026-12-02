import { categoryByKey, expenseCategories, type ExpenseCategoryKey } from '../../common/constants.js';
import { daysBetween, monthBounds, shiftDay, startOfWeek, todayIn } from '../../common/utils/date.js';
import { notify } from '../notifications/notifications.service.js';
import type { UserDoc } from '../users/user.model.js';
import { ExpenseModel } from './expense.model.js';

export function money(value: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}

export async function spentBetween(user: UserDoc, from: string, to: string) {
  const [row] = await ExpenseModel.aggregate<{ total: number }>([
    { $match: { userId: user._id, day: { $gte: from, $lte: to } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return row?.total ?? 0;
}

const BUDGET_THRESHOLDS = [0.7, 1];

// Each threshold alerts once per month thanks to the dedupe key
export async function checkBudget(user: UserDoc, day: string) {
  const budget = user.settings?.monthlyBudget ?? 0;
  if (budget <= 0) return;
  const month = day.slice(0, 7);
  const { from, to } = monthBounds(month);
  const spent = await spentBetween(user, from, to);
  const crossed = BUDGET_THRESHOLDS.filter((t) => spent >= budget * t).pop();
  if (!crossed) return;
  const pct = Math.round(crossed * 100);
  await notify(user, {
    category: 'Budget Alert',
    message:
      crossed >= 1
        ? `You have spent ${money(spent, user.currency)}, over your ${money(budget, user.currency)} monthly budget.`
        : `You have used ${Math.round((spent / budget) * 100)}% of your ${money(budget, user.currency)} monthly budget.`,
    icon: 'account-balance-wallet',
    tone: 'secondary',
    link: '/expenses/reports',
    dedupeKey: `budget-${month}-${pct}`,
    push: true,
  });
}

export type Period = 'day' | 'week' | 'month';

export function periodRange(period: Period, anchor: string) {
  if (period === 'day') return { from: anchor, to: anchor };
  if (period === 'week') {
    const from = startOfWeek(anchor);
    return { from, to: shiftDay(from, 6) };
  }
  return monthBounds(anchor.slice(0, 7));
}

function previousRange(period: Period, from: string) {
  if (period === 'month') return monthBounds(shiftDay(from, -1).slice(0, 7));
  return periodRange(period, shiftDay(from, -1));
}

export async function expenseReport(user: UserDoc, period: Period, anchor = todayIn(user.timezone)) {
  const { from, to } = periodRange(period, anchor);
  const prev = previousRange(period, from);
  const [expenses, previousTotal] = await Promise.all([
    ExpenseModel.find({ userId: user._id, day: { $gte: from, $lte: to } }).sort({ date: -1 }),
    spentBetween(user, prev.from, prev.to),
  ]);
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const sumBy = <K extends string>(key: (e: (typeof expenses)[number]) => K) =>
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[key(e)] = (acc[key(e)] ?? 0) + e.amount;
      return acc;
    }, {});

  const byCategory = sumBy((e) => e.category as ExpenseCategoryKey);
  const byMethod = sumBy((e) => e.paymentMethod ?? 'Other');
  const byDay = sumBy((e) => e.day);

  return {
    period,
    from,
    to,
    total,
    count: expenses.length,
    categories: expenseCategories
      .filter((c) => byCategory[c.key])
      .map((c) => ({ ...c, amount: byCategory[c.key], share: byCategory[c.key] / total }))
      .sort((a, b) => b.amount - a.amount),
    paymentMethods: Object.entries(byMethod)
      .map(([method, amount]) => ({ method, amount }))
      .sort((a, b) => b.amount - a.amount),
    biggest: [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5),
    daily: period === 'day' ? [] : daysBetween(from, to).map((date) => ({ date, amount: byDay[date] ?? 0 })),
    previous: { ...prev, total: previousTotal },
    budget:
      period === 'month'
        ? { limit: user.settings?.monthlyBudget ?? 0, used: total / Math.max(1, user.settings?.monthlyBudget ?? 0) }
        : undefined,
  };
}

export function categoryIcon(category: ExpenseCategoryKey) {
  return categoryByKey[category].icon;
}
