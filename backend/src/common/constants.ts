export const expenseCategoryKeys = [
  'food',
  'shopping',
  'travel',
  'household',
  'health',
  'entertainment',
  'bills',
  'other',
] as const;

export type ExpenseCategoryKey = (typeof expenseCategoryKeys)[number];

export const expenseCategories: { key: ExpenseCategoryKey; label: string; shortLabel: string; icon: string }[] = [
  { key: 'food', label: 'Food & Dining', shortLabel: 'Food', icon: 'restaurant' },
  { key: 'shopping', label: 'Shopping', shortLabel: 'Shopping', icon: 'shopping-bag' },
  { key: 'travel', label: 'Travel', shortLabel: 'Travel', icon: 'directions-car' },
  { key: 'household', label: 'Household', shortLabel: 'Home', icon: 'home' },
  { key: 'health', label: 'Health', shortLabel: 'Health', icon: 'favorite' },
  { key: 'bills', label: 'Bills', shortLabel: 'Bills', icon: 'receipt-long' },
  { key: 'entertainment', label: 'Entertainment', shortLabel: 'Fun', icon: 'movie' },
  { key: 'other', label: 'Other', shortLabel: 'Other', icon: 'more-horiz' },
];

export const categoryByKey = Object.fromEntries(expenseCategories.map((c) => [c.key, c])) as Record<
  ExpenseCategoryKey,
  (typeof expenseCategories)[number]
>;

export const paymentMethods = ['Cash', 'UPI', 'Card', 'Net Banking', 'Wallet'] as const;

export const activityStatuses = ['pending', 'completed', 'missed', 'skipped', 'rescheduled'] as const;

export type ActivityStatus = (typeof activityStatuses)[number];

export const tones = ['primary', 'secondary', 'tertiary'] as const;

export type Tone = (typeof tones)[number];

export const activityCategories = ['Health', 'Meals', 'Home', 'Family', 'Work', 'Personal'];

export const missedReasons = [
  { key: 'forgot', label: 'Forgot about it' },
  { key: 'busy', label: 'Busy with work' },
  { key: 'unwell', label: 'Not feeling well' },
  { key: 'time', label: 'Time management issue' },
  { key: 'unexpected', label: 'Unexpected work' },
  { key: 'uninterested', label: 'Not interested today' },
  { key: 'other', label: 'Other reason' },
];

export const missedReasonKeys = missedReasons.map((r) => r.key) as [string, ...string[]];

export function missedReasonLabel(key?: string) {
  return missedReasons.find((r) => r.key === key)?.label ?? 'No reason given';
}

export const moodKeys = ['great', 'good', 'okay', 'low', 'bad'] as const;

export type MoodKey = (typeof moodKeys)[number];

export const moodOptions: { key: MoodKey; emoji: string; label: string; score: number }[] = [
  { key: 'great', emoji: '😄', label: 'Great', score: 5 },
  { key: 'good', emoji: '😊', label: 'Good', score: 4 },
  { key: 'okay', emoji: '😐', label: 'Okay', score: 3 },
  { key: 'low', emoji: '😔', label: 'Low', score: 2 },
  { key: 'bad', emoji: '😣', label: 'Bad', score: 1 },
];

export const moodByKey = Object.fromEntries(moodOptions.map((m) => [m.key, m])) as Record<
  MoodKey,
  (typeof moodOptions)[number]
>;

export const emotionOptions = ['Happy', 'Relaxed', 'Stressed', 'Productive', 'Tired', 'Motivated', 'Calm', 'Anxious'];

export const mealTypes = ['Breakfast', 'Lunch', 'Snack', 'Dinner'] as const;

export const mealRatings = ['Good', 'Light', 'Heavy'] as const;

export const DEFAULT_MONTHLY_BUDGET = 40000;
