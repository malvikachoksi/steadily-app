import { useSyncExternalStore } from 'react';

import { api } from '@/services/api';
import { resync, send } from '@/services/send';
import type { Expense } from '@/types/expense';
import { newId } from '@/utils/id';

let expenses: Expense[] = [];
const listeners = new Set<() => void>();

function setExpenses(next: Expense[]) {
  expenses = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function replace(id: string, saved: Expense) {
  setExpenses(expenses.map((e) => (e.id === id ? saved : e)));
}

// Linking to a generated routine instance saves that instance on the server, so reload to pick up its id
function afterLink(activityId: string | undefined) {
  if (activityId?.includes('@')) resync();
}

export function hydrateExpenses(next: Expense[]) {
  setExpenses(next);
}

export function useExpenses() {
  return useSyncExternalStore(subscribe, () => expenses, () => expenses);
}

export function useExpense(id: string | undefined) {
  return useSyncExternalStore(subscribe, () => expenses.find((e) => e.id === id), () => expenses.find((e) => e.id === id));
}

export function addExpense(expense: Omit<Expense, 'id'>) {
  const clientId = newId('e');
  setExpenses([{ ...expense, id: clientId }, ...expenses]);
  send(api<Expense>('POST', '/expenses', { ...expense, clientId }), (saved) => {
    replace(clientId, saved);
    afterLink(expense.activityId);
  });
}

export function updateExpense(id: string, patch: Partial<Expense>) {
  setExpenses(expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const body = { ...patch, ...('activityId' in patch && { activityId: patch.activityId ?? null }) };
  send(api<Expense>('PATCH', `/expenses/${id}`, body), (saved) => {
    replace(id, saved);
    afterLink(patch.activityId);
  });
}

export function deleteExpense(id: string) {
  setExpenses(expenses.filter((e) => e.id !== id));
  send(api('DELETE', `/expenses/${id}`));
}
