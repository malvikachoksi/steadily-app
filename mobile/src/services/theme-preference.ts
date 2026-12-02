import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { getThemeMode, setThemeMode, type ThemeMode } from '@/theme';

const KEY = 'steadily.theme';

// Kept on the device so the app opens in the right theme before the first sync
export async function loadThemePreference() {
  try {
    const saved = Platform.OS === 'web' ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
    if (saved === 'dark' || saved === 'light') setThemeMode(saved);
  } catch {
    // Unreadable storage just means the app opens in light mode
  }
}

export function applyDarkMode(dark: boolean) {
  const next: ThemeMode = dark ? 'dark' : 'light';
  if (next === getThemeMode()) return;
  setThemeMode(next);
  const save = Platform.OS === 'web' ? Promise.resolve(localStorage.setItem(KEY, next)) : SecureStore.setItemAsync(KEY, next);
  save.catch(() => {});
}
