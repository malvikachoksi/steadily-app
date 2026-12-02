import type { IconName } from '@/types/task';

export const mealTypes: { label: string; icon: IconName }[] = [
  { label: 'Breakfast', icon: 'free-breakfast' },
  { label: 'Lunch', icon: 'lunch-dining' },
  { label: 'Snack', icon: 'bakery-dining' },
  { label: 'Dinner', icon: 'dinner-dining' },
];

export const mealRatings = ['Good', 'Light', 'Heavy'] as const;

export type Meal = {
  id: string;
  title: string;
  meal: string;
  time: string;
  icon: IconName;
  rating: (typeof mealRatings)[number];
  date: string;
};
