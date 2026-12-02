import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientGlow } from '@/components/common/ambient-glow';
import { GlassCard } from '@/components/common/glass-card';
import { GradientButton } from '@/components/common/gradient-button';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import { missedReasons } from '@/features/tasks/categories';
import { updateActivity, useActivity } from '@/store/routine-store';
import { colors, radius, spacing, themed, typography, withAlpha } from '@/theme';

export default function MissedTaskScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const activity = useActivity(id);
  const [reason, setReason] = useState<string | null>(activity?.missedReason ?? null);
  const [details, setDetails] = useState(activity?.missedDetails ?? '');
  const [focused, setFocused] = useState(false);
  const detailsRef = useRef<ComponentRef<typeof TextInput>>(null);

  const select = (key: string) => {
    setReason(key);
    if (key === 'other') setTimeout(() => detailsRef.current?.focus(), 50);
  };

  const submit = () => {
    if (!reason || !id) return;
    updateActivity(id, {
      status: 'missed',
      completedAt: undefined,
      rescheduledTo: undefined,
      missedReason: reason,
      missedDetails: details.trim() || undefined,
    });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <AmbientGlow
        color={colors.primaryFixed}
        size={326}
        opacity={0.5}
        style={{ top: -108, left: -108 }}
      />
      <AmbientGlow
        color={colors.lavenderPulse}
        size={272}
        opacity={0.2}
        style={{ top: '50%', right: -108 }}
      />
      <StackHeader title="Reflection" />
      <KeyboardAwareScrollView
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + HEADER_HEIGHT + 32, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <MaterialIcons name="psychology" size={30} color={colors.primary} />
          </View>
          <Text style={styles.display}>Why did you miss {activity?.title ?? 'this activity'}?</Text>
          <Text style={styles.subtitle}>
            It stays saved with this date, so you can look back on it later.
          </Text>
        </View>

        <GlassCard style={styles.card}>
          <Text style={styles.headline}>Select a reason</Text>
          <View style={styles.chips}>
            {missedReasons.map((r) => {
              const active = reason === r.key;
              return (
                <Pressable
                  key={r.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => select(r.key)}
                  style={({ pressed }) => [
                    styles.chip,
                    active && styles.chipActive,
                    pressed && { transform: [{ scale: 0.95 }] },
                  ]}>
                  <MaterialIcons
                    name={r.icon}
                    size={16}
                    color={active ? colors.primary : colors.tertiary}
                  />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{r.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {reason && (
          <GlassCard
            style={[
              styles.detailsCard,
              focused && { borderColor: colors.primary, borderWidth: 2 },
            ]}>
            <TextInput
              ref={detailsRef}
              value={details}
              onChangeText={setDetails}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Add your own explanation (optional)"
              placeholderTextColor="rgba(73, 69, 82, 0.5)"
              multiline
              textAlignVertical="top"
              style={styles.detailsInput}
            />
            {focused && <View style={styles.focusDot} />}
          </GlassCard>
        )}

        <View style={styles.actions}>
          <GradientButton
            label="Mark as Missed"
            icon="arrow-forward"
            disabled={!reason}
            onPress={submit}
          />
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.skip}>
            <Text style={styles.skipText}>Not now</Text>
          </Pressable>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.marginMobile,
    gap: 20,
  },
  hero: {
    alignItems: 'center',
    gap: 14,
    marginTop: 20,
    marginBottom: 14,
  },
  heroIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  display: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyLg,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 238,
  },
  card: {
    padding: 20,
  },
  headline: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
    marginBottom: 20,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    backgroundColor: withAlpha(colors.surfaceContainer, 0.5),
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  chipActive: {
    backgroundColor: withAlpha(colors.primaryContainer, 0.2),
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  chipTextActive: {
    fontFamily: typography.headlineLgMobile.fontFamily,
  },
  detailsCard: {
    borderRadius: radius.lg,
    padding: 4,
  },
  detailsInput: {
    ...typography.bodyMd,
    color: colors.onSurface,
    minHeight: 84,
    padding: 14,
  },
  focusDot: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  actions: {
    marginTop: 'auto',
    paddingTop: 14,
    gap: 14,
  },
  skip: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  skipText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
}));
