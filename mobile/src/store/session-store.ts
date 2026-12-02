import { useSyncExternalStore } from 'react';

import { api, loadToken, saveToken, setUnauthorizedHandler } from '@/services/api';
import { resetSync, syncAll } from '@/services/sync';
import { hydrateExpenses } from '@/store/expenses-store';
import { hydrateJournal } from '@/store/journal-store';
import { hydrateMeals } from '@/store/meals-store';
import { hydrateMoods } from '@/store/mood-store';
import { hydrateNotifications } from '@/store/notifications-store';
import { hydrateReviews } from '@/store/review-store';
import { hydrateRoutines } from '@/store/routine-store';

export type SessionStatus = 'loading' | 'signedOut' | 'ready' | 'offline';

let status: SessionStatus = 'loading';
const listeners = new Set<() => void>();

function setStatus(next: SessionStatus) {
  status = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSessionStatus() {
  return useSyncExternalStore(subscribe, () => status, () => status);
}

function clearData() {
  hydrateRoutines([], []);
  hydrateExpenses([]);
  hydrateMoods([]);
  hydrateJournal([]);
  hydrateMeals([]);
  hydrateReviews([]);
  hydrateNotifications([]);
}

async function signOutLocally() {
  await saveToken(null);
  resetSync();
  clearData();
  setStatus('signedOut');
}

setUnauthorizedHandler(() => {
  signOutLocally().catch(() => {});
});

export async function restoreSession() {
  setStatus('loading');
  if (!(await loadToken())) return setStatus('signedOut');
  try {
    await syncAll();
    setStatus('ready');
  } catch {
    // A 401 already signed out; anything else means the server is unreachable
    if (status === 'loading') setStatus('offline');
  }
}

async function start(token: string) {
  await saveToken(token);
  await syncAll();
  setStatus('ready');
}

export async function login(email: string, password: string) {
  const res = await api<{ token: string }>('POST', '/auth/login', { email, password });
  await start(res.token);
}

export async function register(name: string, email: string, password: string) {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const res = await api<{ token: string }>('POST', '/auth/register', { name, email, password, timezone });
  await start(res.token);
}

export async function logout() {
  await api('POST', '/auth/logout').catch(() => {});
  await signOutLocally();
}
