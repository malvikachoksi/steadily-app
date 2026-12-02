import { useSyncExternalStore } from 'react';

import type { Meal } from '@/features/journal/mock-journal';
import { api } from '@/services/api';
import { send } from '@/services/send';
import { newId } from '@/utils/id';

let meals: Meal[] = [];
const listeners = new Set<() => void>();

function setMeals(next: Meal[]) {
  meals = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function replace(id: string, saved: Meal) {
  setMeals(meals.map((m) => (m.id === id ? saved : m)));
}

export function hydrateMeals(next: Meal[]) {
  setMeals(next);
}

export function useMeals() {
  return useSyncExternalStore(subscribe, () => meals, () => meals);
}

export function useMeal(id: string | undefined) {
  return useSyncExternalStore(subscribe, () => meals.find((m) => m.id === id), () => meals.find((m) => m.id === id));
}

export function addMeal(meal: Omit<Meal, 'id'>) {
  const clientId = newId('m');
  setMeals([...meals, { ...meal, id: clientId }]);
  send(api<Meal>('POST', '/meals', { ...meal, clientId }), (saved) => replace(clientId, saved));
}

export function updateMeal(id: string, patch: Partial<Meal>) {
  setMeals(meals.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  send(api<Meal>('PATCH', `/meals/${id}`, patch), (saved) => replace(id, saved));
}

export function deleteMeal(id: string) {
  setMeals(meals.filter((m) => m.id !== id));
  send(api('DELETE', `/meals/${id}`));
}
