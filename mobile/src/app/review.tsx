import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Line, Pattern, Rect } from 'react-native-svg';

import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import {
  categoryCompletion,
  currentStreak,
  dayRecord,
  lastDays,
  mostMissed,
  rupees,
} from '@/features/insights/insights';
import { weeklyReport } from '@/features/assistant/assistant';
import { useAppData } from '@/hooks/use-app-data';
import { colors, fontFamily, radius, shadow, spacing, themed, typography } from '@/theme';

const BAR_HEIGHT = 260;

const barColors = themed(() => [
  { fill: colors.deepAmethyst, text: colors.onPrimary },
  { fill: colors.primary, text: colors.onPrimary },
  { fill: colors.secondaryContainer, text: colors.onSecondaryFixed },
  { fill: colors.lavenderPulse, text: colors.onPrimary },
]);

function Hatch() {
  return (
    <Svg style={StyleSheet.absoluteFill}>
      <Defs>
        <Pattern id="hatch" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <Line x1={0} y1={0} x2={0} y2={8} stroke={colors.outlineVariant} strokeWidth={1.5} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#hatch)" />
    </Svg>
  );
}

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const data = useAppData();
  const week = lastDays(7).map((d) => dayRecord(d, data));
  const weeklyProgress = categoryCompletion(week).slice(0, 4);
  const max = Math.max(...weeklyProgress.map((p) => p.value), 0.01);
  const done = week.reduce((s, d) => s + d.completed.length, 0);
  const total = week.reduce((s, d) => s + d.activities.length, 0);
  const spent = week.reduce((s, d) => s + d.spent, 0);
  const streak = currentStreak(data);
  const missed = mostMissed(week);

  const share = () => {
    Share.share({
      message: `My week on Steadily: ${done} of ${total} activities done, ${streak}-day streak.`,
    });
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Insights" />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + HEADER_HEIGHT + 12,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.heading}>Your progress{'\n'}and insights</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Monthly report"
            onPress={() => router.push('/monthly-review')}
            style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}>
            <MaterialIcons name="calendar-month" size={22} color={colors.onSurface} />
          </Pressable>
        </View>

        <View style={styles.chart}>
          {weeklyProgress.map((item, i) => {
            const tone = barColors[i % barColors.length];
            const percent = Math.round(item.value * 100);
            return (
              <View key={item.category} style={styles.column}>
                <View style={styles.track}>
                  <Hatch />
                  <View
                    style={[
                      styles.fill,
                      { height: Math.max((BAR_HEIGHT * 0.85 * item.value) / max, 56), backgroundColor: tone.fill },
                    ]}>
                    <Text style={[styles.percent, { color: tone.text }]}>{percent}%</Text>
                  </View>
                </View>
                <Text style={styles.barLabel} numberOfLines={1}>{item.category}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.sheet}>
          <View style={styles.pointsRow}>
            <View>
              <Text style={styles.pointsTitle}>Activities Done</Text>
              <Text style={styles.caption}>Last 7 days</Text>
            </View>
            <Text style={styles.pointsValue}>
              <Text style={styles.pointsNumber}>{done}</Text> / {total}
            </Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Missed</Text>
              <Text style={styles.statValue}>{missed.count}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Streak</Text>
              <Text style={styles.statValue}>{streak} days</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Spent</Text>
              <Text style={styles.statValue}>{rupees(spent)}</Text>
            </View>
          </View>

          <Text style={styles.caption}>{weeklyReport(data)}</Text>

          <Pressable
            accessibilityRole="button"
            onPress={share}
            style={({ pressed }) => [styles.shareButton, pressed && { opacity: 0.85 }]}>
            <Text style={styles.shareText}>Share Progress</Text>
          </Pressable>
        </View>
      </ScrollView>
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
    marginBottom: 28,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  heading: {
    ...typography.displayLgMobile,
    fontSize: 28,
    lineHeight: 34,
    color: colors.onSurface,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chart: {
    paddingHorizontal: spacing.marginMobile,
    marginBottom: 28,
    flexDirection: 'row',
    gap: 8,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
  },
  track: {
    width: '100%',
    height: BAR_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLow,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fill: {
    width: '100%',
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 18,
  },
  percent: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
  },
  barLabel: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  sheet: {
    marginHorizontal: spacing.marginMobile,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    gap: 20,
    ...shadow.sm,
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointsTitle: {
    ...typography.headlineLgMobile,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  caption: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  pointsValue: {
    ...typography.headlineLgMobile,
    fontSize: 20,
    lineHeight: 26,
    color: colors.onSurfaceVariant,
  },
  pointsNumber: {
    fontFamily: fontFamily.bold,
    color: colors.primary,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    ...typography.labelSm,
    color: colors.outline,
  },
  statValue: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: colors.cardBorder,
  },
  shareButton: {
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareText: {
    ...typography.bodyLg,
    fontFamily: fontFamily.bold,
    color: colors.onPrimary,
  },
}));
