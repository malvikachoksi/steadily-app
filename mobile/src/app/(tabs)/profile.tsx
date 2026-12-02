import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toggle } from '@/components/common/toggle';
import { AppHeader, HEADER_HEIGHT } from '@/components/layout/app-header';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { currentStreak } from '@/features/insights/insights';
import { useAppData } from '@/hooks/use-app-data';
import { updateSettings, useProfile, useSettings } from '@/store/profile-store';
import { logout } from '@/store/session-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography } from '@/theme';
import type { IconName } from '@/types/task';

type ToggleKey = 'reminders' | 'dailySummary' | 'darkMode';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({
  icon,
  title,
  value,
  right,
  onPress,
  last = false,
}: {
  icon: IconName;
  title: string;
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.rowPressed]}>
      <View style={styles.rowIcon}>
        <MaterialIcons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={styles.rowTitle} numberOfLines={1}>
        {title}
      </Text>
      {value && <Text style={styles.rowValue}>{value}</Text>}
      {right ?? (onPress && <MaterialIcons name="chevron-right" size={20} color={colors.outline} />)}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const profile = useProfile();
  const data = useAppData();
  const settings = useSettings();
  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('');

  const stats = [
    { label: 'Activities done', value: data.records.filter((r) => r.status === 'completed').length },
    { label: 'Day streak', value: currentStreak(data) },
    { label: 'Journal entries', value: data.journal.length },
  ];

  const toggle = (key: ToggleKey, title: string) => (
    <Toggle value={settings[key]} onChange={(v) => updateSettings({ [key]: v })} label={title} />
  );

  return (
    <View style={styles.screen}>
      <AppHeader title="Profile" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + HEADER_HEIGHT + 24,
            paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient
            colors={[colors.primaryContainer, colors.deepAmethyst]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}>
            <Text style={styles.initials}>{initials}</Text>
          </LinearGradient>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        <View style={[styles.card, styles.stats]}>
          {stats.map((s, i) => (
            <View key={s.label} style={[styles.stat, i > 0 && styles.statDivider]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Section title="Account">
          <Row icon="person-outline" title="Edit profile" onPress={() => router.push('/account/edit')} last />
        </Section>

        <Section title="Preferences">
          <Row icon="notifications-none" title="Activity reminders" right={toggle('reminders', 'Activity reminders')} />
          <Row
            icon="summarize"
            title="Daily summary"
            right={toggle('dailySummary', 'Daily summary')}
          />
          <Row icon="dark-mode" title="Dark mode" right={toggle('darkMode', 'Dark mode')} last />
        </Section>

        <Section title="More">
          <Row icon="event-repeat" title="My routine" onPress={() => router.push('/routines')} />
          <Row icon="calendar-month" title="Calendar & history" onPress={() => router.push('/calendar')} />
          <Row icon="mood" title="Mood history" onPress={() => router.push('/mood/history')} />
          <Row icon="insights" title="Insights" onPress={() => router.push('/review')} />
          <Row icon="auto-awesome" title="AI assistant" onPress={() => router.push('/assistant')} />
          <Row icon="assessment" title="Monthly report" onPress={() => router.push('/reports/monthly')} />
          <Row icon="info-outline" title="About Steadily" value="v1.0.0" last />
        </Section>

        <Pressable
          accessibilityRole="button"
          onPress={logout}
          style={({ pressed }) => [styles.logout, pressed && { backgroundColor: colors.errorContainer }]}>
          <MaterialIcons name="logout" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.marginMobile,
    gap: 20,
  },
  header: {
    alignItems: 'center',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  initials: {
    ...typography.displayLgMobile,
    fontSize: 30,
    lineHeight: 36,
    color: colors.onPrimary,
  },
  name: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  email: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.sm,
  },
  stats: {
    flexDirection: 'row',
    paddingVertical: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: colors.cardBorder,
  },
  statValue: {
    ...typography.headlineLgMobile,
    fontFamily: fontFamily.bold,
    color: colors.primary,
  },
  statLabel: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  rowPressed: {
    backgroundColor: colors.surfaceContainerLow,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
    flex: 1,
  },
  rowValue: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerHigh,
  },
  logoutText: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.error,
  },
}));
