import { useSyncExternalStore } from 'react';

import { api } from '@/services/api';
import { send } from '@/services/send';
import { applyDarkMode } from '@/services/theme-preference';

export type Profile = {
  name: string;
  email: string;
  username: string;
};

export type Settings = {
  reminders: boolean;
  dailySummary: boolean;
  darkMode: boolean;
  monthlyBudget: number;
  reminderLeadMinutes: number;
  dailySummaryTime: string;
};

export type ServerUser = Omit<Profile, 'username'> & { username?: string; settings: Settings };

let profile: Profile = { name: '', email: '', username: '' };
let settings: Settings = {
  reminders: true,
  dailySummary: true,
  darkMode: false,
  monthlyBudget: 40000,
  reminderLeadMinutes: 15,
  dailySummaryTime: '21:00',
};
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function hydrateProfile(user: ServerUser) {
  profile = { name: user.name, email: user.email, username: user.username ?? '' };
  settings = user.settings;
  emit();
  applyDarkMode(settings.darkMode);
}

export function useProfile() {
  return useSyncExternalStore(subscribe, () => profile, () => profile);
}

export function useSettings() {
  return useSyncExternalStore(subscribe, () => settings, () => settings);
}

export function updateProfile(patch: Partial<Profile>) {
  profile = { ...profile, ...patch };
  emit();
  const body = { ...patch, ...(patch.username === '' && { username: undefined }) };
  send(api<ServerUser>('PATCH', '/users/me', body), hydrateProfile);
}

export function updateSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch };
  emit();
  if (patch.darkMode !== undefined) applyDarkMode(patch.darkMode);
  send(api('PATCH', '/settings', patch));
}
