import { useSyncExternalStore } from 'react';

import { api } from '@/services/api';
import { send } from '@/services/send';

export type DailyReview = {
  date: string;
  wentWell: string;
  improve: string;
  // Kept apart from the user's own reflection so AI text stays distinguishable
  aiSummary?: string;
};

let reviews: DailyReview[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function hydrateReviews(next: DailyReview[]) {
  reviews = next;
  emit();
}

export function useDailyReview(date: string) {
  return useSyncExternalStore(subscribe, () => reviews.find((r) => r.date === date), () => reviews.find((r) => r.date === date));
}

export function saveDailyReview(date: string, patch: Partial<Omit<DailyReview, 'date'>>) {
  const current = reviews.find((r) => r.date === date) ?? { date, wentWell: '', improve: '' };
  reviews = [{ ...current, ...patch }, ...reviews.filter((r) => r.date !== date)];
  emit();
  const body = { ...patch, ...('aiSummary' in patch && { aiSummary: patch.aiSummary ?? null }) };
  send(api('PUT', `/daily-review/${date}`, body));
}
