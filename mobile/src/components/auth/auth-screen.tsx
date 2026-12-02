import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandLoader } from '@/components/brand/brand-loader';
import { SteadilyMark } from '@/components/brand/steadily-mark';
import { Field, Panel, TextField } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { login, register, restoreSession, type SessionStatus } from '@/store/session-store';
import { colors, spacing, themed, typography, withAlpha } from '@/theme';

export function SessionGate({ status }: { status: Exclude<SessionStatus, 'ready'> }) {
  if (status === 'loading') {
    return (
      <Backdrop>
        <BrandLoader />
      </Backdrop>
    );
  }
  if (status === 'offline') {
    return (
      <Backdrop>
        <SteadilyMark size={72} color={colors.primary} />
        <Text style={styles.title}>Can&apos;t reach Steadily</Text>
        <Text style={styles.subtitle}>Check your connection and try again.</Text>
        <GradientButton label="Retry" icon="refresh" onPress={restoreSession} style={styles.retry} />
      </Backdrop>
    );
  }
  return <AuthForm />;
}

function Backdrop({ children }: { children: React.ReactNode }) {
  return (
    <View style={[styles.screen, styles.center]}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.surface, withAlpha(colors.primaryFixedDim, 0.2), colors.surfaceVariant]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

function AuthForm() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === 'register';
  const canSubmit =
    !busy && email.includes('@') && password.length >= (isRegister ? 8 : 1) && (!isRegister || name.trim().length > 0);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.surface, withAlpha(colors.primaryFixedDim, 0.2), colors.surfaceVariant]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAwareScrollView
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.brand}>
          <SteadilyMark size={72} color={colors.primary} />
        </View>
        <Text style={styles.title}>{isRegister ? 'Create your Steadily account' : 'Welcome back'}</Text>
        <Text style={styles.subtitle}>
          {isRegister ? 'Structure your day. Find your peace.' : 'Log in to continue your routine.'}
        </Text>
        <Panel>
          {isRegister && (
            <Field label="Name">
              <TextField value={name} onChangeText={setName} autoComplete="name" />
            </Field>
          )}
          <Field label="Email">
            <TextField
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </Field>
          <Field label="Password">
            <TextField
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'At least 8 characters' : undefined}
            />
          </Field>
        </Panel>
        {error && <Text style={styles.error}>{error}</Text>}
        <GradientButton
          label={busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          icon={isRegister ? 'person-add' : 'login'}
          to={colors.deepAmethyst}
          disabled={!canSubmit}
          onPress={submit}
        />
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => {
            setMode(isRegister ? 'login' : 'register');
            setError(null);
          }}>
          <Text style={styles.switch}>
            {isRegister ? 'Already have an account? Log in' : 'New to Steadily? Create an account'}
          </Text>
        </Pressable>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.safeArea,
    gap: 12,
  },
  content: {
    paddingHorizontal: spacing.safeArea,
    gap: 20,
  },
  brand: {
    alignItems: 'center',
  },
  title: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyLg,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  error: {
    ...typography.bodyMd,
    color: colors.error,
    textAlign: 'center',
  },
  switch: {
    ...typography.bodyMd,
    color: colors.primary,
    textAlign: 'center',
  },
  retry: {
    alignSelf: 'stretch',
    marginTop: 12,
  },
}));
