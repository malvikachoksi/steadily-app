import { useSyncExternalStore } from 'react';
import type { TextStyle } from 'react-native';

const light = {
  primary: '#6948bb',
  onPrimary: '#ffffff',
  primaryContainer: '#a888ff',
  primaryFixed: '#e9ddff',
  primaryFixedDim: '#cfbdff',
  onPrimaryFixed: '#22005d',
  secondary: '#6f5092',
  secondaryContainer: '#d9b5ff',
  onSecondaryContainer: '#614283',
  secondaryFixed: '#efdbff',
  secondaryFixedDim: '#dbb8ff',
  onSecondaryFixed: '#29074a',
  tertiary: '#635b6e',
  tertiaryContainer: '#a198ad',
  onTertiaryContainer: '#373042',
  tertiaryFixed: '#e9def5',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',
  deepAmethyst: '#4C1D95',
  lavenderPulse: '#C084FC',
  surface: '#f8f9fa',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f3f4f5',
  surfaceContainer: '#edeeef',
  surfaceContainerHigh: '#e7e8e9',
  surfaceContainerHighest: '#e1e3e4',
  surfaceVariant: '#e1e3e4',
  onSurface: '#191c1d',
  onSurfaceVariant: '#494552',
  outline: '#7a7584',
  outlineVariant: '#cbc3d4',
  // Opaque on purpose: Android paints elevation shadows through translucent fills
  glassFill: '#ffffff',
  cardBorder: '#ece7f4',
  glassBorder: 'rgba(255, 255, 255, 0.4)',
  // Strong brand text that must stay readable on surfaces
  accentText: '#4C1D95',
  selectedFill: 'rgba(255, 255, 255, 0.7)',
};

export type Palette = typeof light;

const dark: Palette = {
  primary: '#9b80f0',
  onPrimary: '#ffffff',
  primaryContainer: '#5a3fa8',
  primaryFixed: '#2e2452',
  primaryFixedDim: '#3b2e69',
  onPrimaryFixed: '#e9ddff',
  secondary: '#c9aaf0',
  secondaryContainer: '#4b3268',
  onSecondaryContainer: '#ecdcff',
  secondaryFixed: '#33264a',
  secondaryFixedDim: '#3f2d59',
  onSecondaryFixed: '#efdbff',
  tertiary: '#cdc2d9',
  tertiaryContainer: '#4a4354',
  onTertiaryContainer: '#e9def5',
  tertiaryFixed: '#2e2936',
  error: '#ffb4ab',
  errorContainer: '#5c1d18',
  onErrorContainer: '#ffdad6',
  deepAmethyst: '#5b2bb0',
  lavenderPulse: '#b57af5',
  surface: '#121016',
  surfaceContainerLowest: '#1b1821',
  surfaceContainerLow: '#1f1c25',
  surfaceContainer: '#24212b',
  surfaceContainerHigh: '#2c2934',
  surfaceContainerHighest: '#34313c',
  surfaceVariant: '#2a2731',
  onSurface: '#ece6f0',
  onSurfaceVariant: '#c9c3d2',
  outline: '#958e9f',
  outlineVariant: '#4a4552',
  glassFill: '#1d1a24',
  cardBorder: '#2e2a37',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  accentText: '#c9b6ff',
  selectedFill: '#2e2452',
};

export type ThemeMode = 'light' | 'dark';

let mode: ThemeMode = 'light';
const listeners = new Set<() => void>();

// Reads always come from the active palette, so render code and themed() factories see the current theme
export const colors = {} as Palette;
for (const key of Object.keys(light) as (keyof Palette)[]) {
  Object.defineProperty(colors, key, { enumerable: true, get: () => (mode === 'dark' ? dark : light)[key] });
}

export function getThemeMode() {
  return mode;
}

export function setThemeMode(next: ThemeMode) {
  if (next === mode) return;
  mode = next;
  listeners.forEach((l) => l());
}

export function useThemeMode() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => mode,
    () => mode,
  );
}

// Module-level styles and lookup tables are built once per theme instead of once at import
export function themed<T extends object>(make: () => T): T {
  const built = new Map<ThemeMode, T>();
  const current = () => {
    let value = built.get(mode);
    if (!value) {
      value = make();
      built.set(mode, value);
    }
    return value;
  };
  const shell = (Array.isArray(current()) ? [] : {}) as T;
  return new Proxy(shell, {
    get: (_, key) => Reflect.get(current(), key),
    has: (_, key) => Reflect.has(current(), key),
    ownKeys: () => Reflect.ownKeys(current()),
    getOwnPropertyDescriptor: (_, key) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(current(), key);
      return descriptor && key !== 'length' ? { ...descriptor, configurable: true } : descriptor;
    },
  });
}

export function withAlpha(hex: string, alpha: number) {
  const value = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${value}`;
}

export const spacing = {
  safeArea: 12,
  touchTarget: 48,
  marginMobile: 20,
  gutterMd: 12,
  stackLg: 24,
} as const;

export const radius = {
  md: 12,
  lg: 20,
  xl: 24,
  full: 9999,
} as const;

export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const typography = {
  displayLgMobile: {
    fontFamily: fontFamily.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.66,
  },
  headlineLgMobile: {
    fontFamily: fontFamily.semiBold,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: -0.17,
  },
  bodyLg: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bodyMd: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  labelSm: {
    fontFamily: fontFamily.semiBold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
} satisfies Record<string, TextStyle>;

export const shadow = {
  sm: {
    shadowColor: '#4C1D95',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  md: {
    shadowColor: '#4C1D95',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
} as const;
