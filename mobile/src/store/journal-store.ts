import { useSyncExternalStore } from 'react';

import { api } from '@/services/api';
import { send } from '@/services/send';
import type { JournalEntry } from '@/types/journal';
import { newId } from '@/utils/id';

let entries: JournalEntry[] = [];
const listeners = new Set<() => void>();

function setEntries(next: JournalEntry[]) {
  entries = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function replace(id: string, saved: JournalEntry) {
  setEntries(entries.map((e) => (e.id === id ? saved : e)));
}

export function hydrateJournal(next: JournalEntry[]) {
  setEntries(next);
}

export function useJournal() {
  return useSyncExternalStore(subscribe, () => entries, () => entries);
}

export function useJournalEntry(id: string | undefined) {
  return useSyncExternalStore(subscribe, () => entries.find((e) => e.id === id), () => entries.find((e) => e.id === id));
}

export function addJournalEntry(entry: Omit<JournalEntry, 'id'>) {
  const clientId = newId('j');
  setEntries([{ ...entry, id: clientId }, ...entries]);
  send(api<JournalEntry>('POST', '/journal', { ...entry, clientId }), (saved) => replace(clientId, saved));
}

export function updateJournalEntry(id: string, patch: Partial<JournalEntry>) {
  setEntries(entries.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  send(api<JournalEntry>('PATCH', `/journal/${id}`, patch), (saved) => replace(id, saved));
}

export function deleteJournalEntry(id: string) {
  setEntries(entries.filter((e) => e.id !== id));
  send(api('DELETE', `/journal/${id}`));
}
