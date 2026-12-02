import type { IconName } from '@/types/task';

export type ExpenseCategoryKey =
  | 'food'
  | 'shopping'
  | 'travel'
  | 'household'
  | 'health'
  | 'entertainment'
  | 'bills'
  | 'other';

export const paymentMethods = ['Cash', 'UPI', 'Card', 'Net Banking', 'Wallet'] as const;

export type PaymentMethod = (typeof paymentMethods)[number];

export type Expense = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  category: ExpenseCategoryKey;
  icon: IconName;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  receipt?: string;
  // Optional on purpose: expenses and activity completions are independent records
  activityId?: string;
};
