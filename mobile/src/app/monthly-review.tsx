import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientGlow } from '@/components/common/ambient-glow';
import { GlassCard } from '@/components/common/glass-card';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import { dayRecord, isConsistent, mostMissed, weekdayStrength } from '@/features/insights/insights';
import { monthDays } from '@/features/reports/monthly-report';
import { useAppData } from '@/hooks/use-app-data';
import { colors, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import { dayKey, formatMonthYear, monthName } from '@/utils/date';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const levelColor = themed(() => [
  colors.surfaceContainerHigh,
  withAlpha(colors.primaryContainer, 0.4),
  withAlpha(colors.primaryContainer, 0.7),
  colors.primary,
]);

function buildCells(month: Date, levels: Map<string, number>) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const leading = (new Date(year, m, 1).getDay() + 6) % 7;
  const days = new Date(year, m + 1, 0).getDate();
  const cells: (number | null)[] = Array(leading).fill(null);
  for (let d = 1; d <= days; d++) cells.push(levels.get(dayKey(new Date(year, m, d))) ?? 0);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function MonthlyReviewScreen() {
  const insets = useSafeAreaInsets();
  const now = new Date();
  const [offset, setOffset] = useState(0);
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  const data = useAppData();
  const days = monthDays(month).map((d) => dayRecord(d, data));
  const levels = new Map(
    days.map((d) => [
      d.date,
      d.activities.length ? Math.ceil((d.completed.length / d.activities.length) * 3) : 0,
    ]),
  );
  const cells = buildCells(month, levels);
  const total = days.reduce((s, d) => s + d.activities.length, 0);
  const percent = total ? Math.round((days.reduce((s, d) => s + d.completed.length, 0) / total) * 100) : 0;
  const missed = mostMissed(days);
  const strength = weekdayStrength(days);

  return (
    <View style={styles.screen}>
      <AmbientGlow
        color={colors.primaryFixedDim}
        size={442}
        opacity={0.3}
        style={{ top: -102, left: -120 }}
      />
      <AmbientGlow
        color={colors.secondaryFixedDim}
        size={392}
        opacity={0.25}
        style={{ bottom: -68, right: -102 }}
      />
      <StackHeader title="Monthly Review" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + HEADER_HEIGHT + 24,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <GlassCard style={styles.monthSelector}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            onPress={() => setOffset((o) => o - 1)}
            style={styles.chevron}>
            <MaterialIcons name="chevron-left" size={16} color={colors.primary} />
          </Pressable>
          <View style={styles.monthLabel}>
            <Text style={styles.monthTitle}>{formatMonthYear(month)}</Text>
            <Text style={styles.small}>Monthly Reflection</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            disabled={offset >= 0}
            onPress={() => setOffset((o) => o + 1)}
            style={[styles.chevron, offset >= 0 && { opacity: 0.3 }]}>
            <MaterialIcons name="chevron-right" size={16} color={colors.primary} />
          </Pressable>
        </GlassCard>

        <View style={styles.hero}>
          <View style={styles.rings}>
            <View style={[styles.ring, { inset: 0, borderColor: withAlpha(colors.primary, 0.2) }]} />
            <View style={[styles.ring, { inset: 6, borderColor: withAlpha(colors.secondary, 0.3) }]} />
            <View style={styles.sphere}>
              <Text style={styles.heroValue}>
                {percent}
                <Text style={styles.heroPercent}>%</Text>
              </Text>
              <Text style={[styles.small, { marginTop: 4 }]}>Completion</Text>
            </View>
          </View>
          <Text style={styles.heroNote}>
            You stayed consistent for{' '}
            <Text style={styles.heroStrong}>{days.filter(isConsistent).length} days</Text> this month.
          </Text>
        </View>

        <GlassCard style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Consistency Map</Text>
            <View style={styles.legend}>
              <Text style={styles.tiny}>Less</Text>
              {levelColor.map((c) => (
                <View key={c} style={[styles.legendSwatch, { backgroundColor: c }]} />
              ))}
              <Text style={styles.tiny}>More</Text>
            </View>
          </View>
          <View style={styles.heatmap}>
            {DAY_LABELS.map((d, i) => (
              <Text key={`h${i}`} style={[styles.tiny, styles.cellLabel]}>
                {d}
              </Text>
            ))}
            {cells.map((level, i) => (
              <View key={i} style={styles.cellWrap}>
                <View
                  style={[
                    styles.cell,
                    { backgroundColor: level === null ? 'transparent' : levelColor[level] },
                  ]}
                />
              </View>
            ))}
          </View>
        </GlassCard>

        <View style={styles.grid}>
          <View style={styles.insight}>
            <View style={[styles.insightIcon, { backgroundColor: withAlpha(colors.errorContainer, 0.5) }]}>
              <MaterialIcons name="bedtime-off" size={16} color={colors.error} />
            </View>
            <View>
              <Text style={styles.overline}>Most Missed</Text>
              <Text style={styles.insightValue}>{missed.activity ?? 'None'}</Text>
            </View>
          </View>
          <View style={styles.insight}>
            <View
              style={[styles.insightIcon, { backgroundColor: withAlpha(colors.secondaryContainer, 0.5) }]}>
              <MaterialIcons name="battery-2-bar" size={16} color={colors.onSecondaryContainer} />
            </View>
            <View>
              <Text style={styles.overline}>Main Reason</Text>
              <Text style={styles.insightValue}>{missed.reason ?? '—'}</Text>
            </View>
          </View>
        </View>

        <GlassCard style={[styles.card, { gap: 14 }]}>
          <Text style={styles.cardTitle}>Weekly Flow</Text>
          <View style={styles.rowBetween}>
            <View style={styles.flowSide}>
              <View style={[styles.flowIcon, { backgroundColor: colors.primaryFixed }]}>
                <MaterialIcons name="wb-sunny" size={16} color={colors.onPrimaryFixed} />
              </View>
              <View>
                <Text style={styles.small}>Strongest Day</Text>
                <Text style={styles.flowValue}>{strength.strongest}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.flowSide}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.small}>Weakest Day</Text>
                <Text style={styles.flowValue}>{strength.weakest}</Text>
              </View>
              <View style={[styles.flowIcon, { backgroundColor: colors.surfaceContainerHigh }]}>
                <MaterialIcons name="nights-stay" size={16} color={colors.onSurfaceVariant} />
              </View>
            </View>
          </View>
        </GlassCard>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/reports/monthly')}
          style={({ pressed }) => [styles.reportButton, pressed && { opacity: 0.8 }]}>
          <MaterialIcons name="assessment" size={18} color={colors.primary} />
          <Text style={styles.reportLabel}>View & Share Monthly Report</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/routines')}
          style={({ pressed }) => [styles.action, pressed && { transform: [{ scale: 0.98 }] }]}>
          <MaterialIcons name="auto-awesome" size={16} color={colors.onPrimary} />
          <Text style={styles.actionLabel}>Plan {monthName(nextMonth)} Routine</Text>
        </Pressable>
      </ScrollView>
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
    paddingHorizontal: spacing.marginMobile,
    gap: spacing.stackLg,
  },
  monthSelector: {
    height: 48,
    borderRadius: radius.full,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chevron: {
    width: 34,
    height: 34,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.surfaceContainerLowest, 0.5),
  },
  monthLabel: {
    alignItems: 'center',
  },
  monthTitle: {
    ...typography.headlineLgMobile,
    fontSize: 15,
    lineHeight: 20,
    color: colors.onSurface,
  },
  small: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  tiny: {
    ...typography.labelSm,
    fontSize: 8,
    lineHeight: 12,
    color: colors.outlineVariant,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 14,
    paddingBottom: 6,
  },
  rings: {
    width: 136,
    height: 136,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderRadius: 68,
    borderWidth: 1,
  },
  sphere: {
    position: 'absolute',
    inset: 14,
    borderRadius: 54,
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.15,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  heroValue: {
    ...typography.displayLgMobile,
    color: colors.primary,
  },
  heroPercent: {
    ...typography.bodyLg,
    color: withAlpha(colors.primary, 0.7),
  },
  heroNote: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 14,
  },
  heroStrong: {
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.onSurface,
  },
  card: {
    padding: 16,
    borderRadius: radius.lg,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...typography.headlineLgMobile,
    fontSize: 14,
    lineHeight: 20,
    color: colors.onSurface,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendSwatch: {
    width: 6,
    height: 6,
    borderRadius: 2,
  },
  heatmap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
    marginHorizontal: -3,
  },
  cellLabel: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    marginBottom: 4,
  },
  cellWrap: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    padding: 3,
  },
  cell: {
    flex: 1,
    borderRadius: 6,
  },
  grid: {
    flexDirection: 'row',
    gap: 14,
  },
  insight: {
    flex: 1,
    padding: 14,
    gap: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadow.sm,
  },
  insightIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overline: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  insightValue: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    lineHeight: 16,
    color: colors.onSurface,
  },
  flowSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flowIcon: {
    width: 34,
    height: 34,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowValue: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.onSurface,
  },
  divider: {
    width: 2,
    height: 34,
    borderRadius: 1,
    backgroundColor: withAlpha(colors.outlineVariant, 0.3),
  },
  action: {
    height: spacing.touchTarget,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  actionLabel: {
    ...typography.headlineLgMobile,
    fontSize: 14,
    lineHeight: 20,
    color: colors.onPrimary,
  },
  reportButton: {
    height: spacing.touchTarget,
    borderRadius: radius.full,
    backgroundColor: colors.primaryFixed,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reportLabel: {
    ...typography.headlineLgMobile,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primary,
  },
}));
