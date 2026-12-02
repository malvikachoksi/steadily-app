import { useSyncExternalStore } from 'react';

import { api } from '@/services/api';
import { send } from '@/services/send';
import type { DailyMood } from '@/types/mood';

let moods: DailyMood[] = [];
const listeners = new Set<() => void>();

function setMoods(next: DailyMood[]) {
  moods = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function hydrateMoods(next: DailyMood[]) {
  setMoods(next);
}

export function useMoods() {
  return useSyncExternalStore(subscribe, () => moods, () => moods);
}

export function useMood(date: string) {
  return useSyncExternalStore(subscribe, () => moods.find((m) => m.date === date), () => moods.find((m) => m.date === date));
}

// One primary mood per day, so saving replaces that date's record
export function saveMood(mood: DailyMood) {
  setMoods([mood, ...moods.filter((m) => m.date !== mood.date)]);
  const { date, ...body } = mood;
  send(api('PUT', `/moods/${date}`, body));
}

export function deleteMood(date: string) {
  setMoods(moods.filter((m) => m.date !== date));
  send(api('DELETE', `/moods/${date}`));
}
