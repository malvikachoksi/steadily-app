import { colors, themed } from '@/theme';
import type { ExpenseCategoryKey } from '@/types/expense';
import type { IconName } from '@/types/task';

export type ExpenseCategory = {
  key: ExpenseCategoryKey;
  label: string;
  shortLabel: string;
  icon: IconName;
  bg: string;
  fg: string;
  chart: string;
};

export const expenseCategories: ExpenseCategory[] = themed(() => [
  {
    key: 'food',
    label: 'Food & Dining',
    shortLabel: 'Food',
    icon: 'restaurant',
    bg: colors.primaryFixed,
    fg: colors.onPrimaryFixed,
    chart: colors.secondary,
  },
  {
    key: 'shopping',
    label: 'Shopping',
    shortLabel: 'Shopping',
    icon: 'shopping-bag',
    bg: colors.primaryFixed,
    fg: colors.primary,
    chart: colors.primary,
  },
  {
    key: 'travel',
    label: 'Travel',
    shortLabel: 'Travel',
    icon: 'directions-car',
    bg: colors.tertiaryFixed,
    fg: colors.onTertiaryContainer,
    chart: colors.tertiaryContainer,
  },
  {
    key: 'household',
    label: 'Household',
    shortLabel: 'Home',
    icon: 'home',
    bg: colors.secondaryFixed,
    fg: colors.secondary,
    chart: colors.secondaryContainer,
  },
  {
    key: 'health',
    label: 'Health',
    shortLabel: 'Health',
    icon: 'favorite',
    bg: colors.secondaryFixed,
    fg: colors.onSecondaryFixed,
    chart: colors.lavenderPulse,
  },
  {
    key: 'bills',
    label: 'Bills',
    shortLabel: 'Bills',
    icon: 'receipt-long',
    bg: colors.surfaceContainerHigh,
    fg: colors.tertiary,
    chart: colors.outlineVariant,
  },
  {
    key: 'entertainment',
    label: 'Entertainment',
    shortLabel: 'Fun',
    icon: 'movie',
    bg: colors.primaryFixed,
    fg: colors.accentText,
    chart: colors.deepAmethyst,
  },
  {
    key: 'other',
    label: 'Other',
    shortLabel: 'Other',
    icon: 'more-horiz',
    bg: colors.surfaceContainerHigh,
    fg: colors.onSurfaceVariant,
    chart: colors.outline,
  },
]);

export const categoryByKey = Object.fromEntries(expenseCategories.map((c) => [c.key, c])) as Record<
  ExpenseCategoryKey,
  ExpenseCategory
>;

export const MONTHLY_BUDGET = 40000;
