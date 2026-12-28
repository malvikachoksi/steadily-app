import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fab } from '@/components/common/fab';
import { EmptyState } from '@/components/common/form';
import { ProgressRing } from '@/components/common/progress-ring';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { TaskCard } from '@/components/tasks/task-card';
import { WeekStrip } from '@/components/tasks/week-strip';
import { moodByKey } from '@/features/mood/moods';
import { useMood } from '@/store/mood-store';
import { useProfile } from '@/store/profile-store';
import { toggleComplete, useDay } from '@/store/routine-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography } from '@/theme';
import type { IconName } from '@/types/task';
import { dayKey, formatLongDate, greetingFor, isSameDay } from '@/utils/date';

function progressNote(rate: number) {
  if (rate === 0) return 'A fresh start. One activity at a time.';
  if (rate < 1) return "You're making progress. Keep going!";
  return 'Everything done. Lovely work!';
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const profile = useProfile();
  const [selected, setSelected] = useState(() => new Date());
  const date = dayKey(selected);
  const tasks = useDay(date);
  const mood = useMood(date);
  const now = new Date();
  const done = tasks.filter((t) => t.status === 'completed').length;
  const rate = tasks.length ? done / tasks.length : 0;
  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('');

  const shortcuts: { icon: IconName; label: string; onPress: () => void }[] = [
    {
      icon: 'mood',
      label: mood ? `${moodByKey[mood.mood].emoji} Mood` : 'Mood',
      onPress: () => router.push({ pathname: '/mood/check-in', params: { date } }),
    },
    { icon: 'fact-check', label: 'Review', onPress: () => router.push(`/day/${date}`) },
    { icon: 'calendar-month', label: 'Calendar', onPress: () => router.push('/calendar') },
    { icon: 'event-repeat', label: 'Routine', onPress: () => router.push('/routines') },
    { icon: 'insights', label: 'Insights', onPress: () => router.push('/review') },
    { icon: 'auto-awesome', label: 'Assistant', onPress: () => router.push('/assistant') },
  ];

  const bottomInset = insets.bottom + TAB_BAR_HEIGHT;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: bottomInset + 96,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text style={styles.hello}>
              {greetingFor(now)}, {profile.name.split(' ')[0]}
            </Text>
            <Text style={styles.date}>{formatLongDate(now)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            hitSlop={8}
            onPress={() => router.push('/notifications')}
            style={styles.iconButton}>
            <MaterialIcons name="notifications-none" size={22} color={colors.onSurfaceVariant} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile"
            hitSlop={8}
            onPress={() => router.navigate('/profile')}>
            <LinearGradient
              colors={[colors.primaryContainer, colors.deepAmethyst]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}>
              {initials ? (
                <Text style={styles.initials}>{initials}</Text>
              ) : (
                <MaterialIcons name="person" size={26} color={colors.onPrimary} />
              )}
            </LinearGradient>
          </Pressable>
        </View>

        <View style={styles.section}>
          <WeekStrip selected={selected} onSelect={setSelected} />
        </View>

        <View style={styles.section}>
          <View style={styles.progressCard}>
            <View style={styles.progressBody}>
              <Text style={styles.progressTitle}>
                {isSameDay(selected, now) ? 'Your day' : formatLongDate(selected)}
              </Text>
              <Text style={styles.progressCount}>
                {done} of {tasks.length} done
              </Text>
              <Text style={styles.date}>{progressNote(rate)}</Text>
            </View>
            <ProgressRing progress={rate} size={72} />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.shortcuts}>
          {shortcuts.map((s) => (
            <Pressable
              key={s.icon}
              accessibilityRole="button"
              accessibilityLabel={s.label}
              onPress={s.onPress}
              style={styles.shortcut}>
              <View style={styles.shortcutIcon}>
                <MaterialIcons name={s.icon} size={22} color={colors.primary} />
              </View>
              <Text style={styles.shortcutLabel} numberOfLines={1}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s routine</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => router.push({ pathname: '/tasks/create', params: { date } })}>
            <Text style={styles.seeAll}>Add activity</Text>
          </Pressable>
        </View>

        <View style={styles.list}>
          {tasks.length === 0 && (
            <EmptyState
              icon="event-available"
              title="Nothing planned"
              text="Add a one-time activity for this day, or set up your routine."
              onPress={() => router.push('/routines')}
            />
          )}
          {tasks.map((task, i) => (
            <TaskCard
              key={`${task.id}-${task.status}`}
              task={task}
              last={i === tasks.length - 1}
              onPress={() => router.push(`/tasks/${encodeURIComponent(task.id)}`)}
              onToggle={() => toggleComplete(task.id)}
            />
          ))}
        </View>
      </ScrollView>
      <Fab
        bottom={bottomInset + 32}
        label="Add today's activity"
        onPress={() => router.push({ pathname: '/tasks/create', params: { date } })}
      />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    paddingHorizontal: spacing.marginMobile,
    marginBottom: spacing.stackLg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  greeting: {
    flex: 1,
  },
  hello: {
    ...typography.displayLgMobile,
    fontSize: 26,
    lineHeight: 32,
    color: colors.onSurface,
    marginBottom: 6,
  },
  date: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...typography.bodyMd,
    fontFamily: fontFamily.bold,
    fontSize: 17,
    color: colors.onPrimary,
  },
  section: {
    paddingHorizontal: spacing.marginMobile,
    marginBottom: spacing.stackLg,
  },
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 18,
    borderRadius: radius.xl,
    backgroundColor: colors.primaryFixed,
  },
  progressBody: {
    flex: 1,
    gap: 2,
  },
  progressTitle: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurfaceVariant,
  },
  progressCount: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
    marginBottom: 2,
  },
  shortcuts: {
    paddingHorizontal: spacing.marginMobile,
    gap: 14,
    marginBottom: spacing.stackLg,
  },
  shortcut: {
    width: 64,
    alignItems: 'center',
    gap: 6,
  },
  shortcutIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.sm,
  },
  shortcutLabel: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  sectionHeader: {
    paddingHorizontal: spacing.marginMobile,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.headlineLgMobile,
    fontFamily: fontFamily.bold,
    color: colors.onSurface,
  },
  seeAll: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  list: {
    paddingHorizontal: spacing.marginMobile,
    gap: 14,
  },
}));
