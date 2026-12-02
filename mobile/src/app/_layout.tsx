import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { Fragment, useEffect, useState } from 'react';
import { Appearance, AppState, Platform } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { SessionGate } from '@/components/auth/auth-screen';
import { LaunchAnimation } from '@/components/brand/launch-animation';
import { syncIfStale } from '@/services/sync';
import { loadThemePreference } from '@/services/theme-preference';
import { restoreSession, useSessionStatus } from '@/store/session-store';
import { colors, useThemeMode } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const [themeLoaded, setThemeLoaded] = useState(false);
  const ready = (fontsLoaded || fontError !== null) && themeLoaded;
  const session = useSessionStatus();
  const mode = useThemeMode();
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    loadThemePreference().finally(() => setThemeLoaded(true));
    restoreSession();
  }, []);

  // The native window follows the app's theme, not the device's, so the system bars match the screens
  useEffect(() => {
    if (Platform.OS !== 'web') Appearance.setColorScheme(mode);
    SystemUI.setBackgroundColorAsync(colors.surface).catch(() => {});
  }, [mode]);

  // Coming back to the app refreshes the cache at most every few minutes, never per screen
  useEffect(() => {
    if (session !== 'ready') return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncIfStale().catch(() => {});
    });
    return () => sub.remove();
  }, [session]);

  if (!ready) return null;

  // The launch animation hides the native splash itself and plays while the session loads underneath
  return (
    <KeyboardProvider>
      <StatusBar style={intro || mode === 'dark' ? 'light' : 'dark'} />
      {/* Remounting on a theme change makes every screen rebuild its styles from the new palette */}
      <Fragment key={mode}>
        {session === 'ready' ? (
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        ) : (
          <SessionGate status={session} />
        )}
      </Fragment>
      {intro && <LaunchAnimation onDone={() => setIntro(false)} />}
    </KeyboardProvider>
  );
}
