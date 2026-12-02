import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientButton } from '@/components/common/gradient-button';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import { buildMonthlyReport, reportToText, rupees } from '@/features/reports/monthly-report';
import { useAppData } from '@/hooks/use-app-data';
import { useMeals } from '@/store/meals-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import type { IconName } from '@/types/task';

function Section({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <MaterialIcons name={icon} size={18} color={colors.primary} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  );
}

export default function MonthlyReportScreen() {
  const insets = useSafeAreaInsets();
  const data = useAppData();
  const meals = useMeals();
  const [offset, setOffset] = useState(0);

  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const report = buildMonthlyReport(month, { ...data, meals });
  const topAmount = report.expenses.categories[0]?.amount ?? 0;

  const share = () => {
    Share.share({
      title: `Steadily Report – ${report.title}`,
      message: reportToText(report),
    });
  };

  return (
    <View style={styles.screen}>
      <StackHeader title="Monthly Report" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + HEADER_HEIGHT + 20,
            paddingBottom: insets.bottom + 120,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.monthBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            hitSlop={8}
            onPress={() => setOffset((o) => o - 1)}
            style={styles.arrow}>
            <MaterialIcons name="chevron-left" size={22} color={colors.primary} />
          </Pressable>
          <Text style={styles.monthText}>{report.title}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            hitSlop={8}
            disabled={offset >= 0}
            onPress={() => setOffset((o) => o + 1)}
            style={[styles.arrow, offset >= 0 && { opacity: 0.3 }]}>
            <MaterialIcons name="chevron-right" size={22} color={colors.primary} />
          </Pressable>
        </View>

        <View style={[styles.card, styles.summary]}>
          <Stat label="Completed" value={`${Math.round(report.tasks.rate * 100)}%`} />
          <View style={styles.vDivider} />
          <Stat label="Spent" value={rupees(report.expenses.spent)} />
          <View style={styles.vDivider} />
          <Stat label="Journal entries" value={report.journal.count} />
        </View>

        <Section icon="task-alt" title="Routine & Activities">
          <Line label="Completed" value={`${report.tasks.done} of ${report.tasks.total}`} />
          <Line label="Missed" value={String(report.tasks.missed)} />
          {report.tasks.mostMissed && <Line label="Most missed" value={report.tasks.mostMissed} />}
          {report.tasks.missed > 0 && <Line label="Main reason" value={report.tasks.mainReason} />}
          <Line label="Consistent days" value={String(report.habits.consistentDays)} />
          <Line label="Strongest day" value={report.habits.strongestDay} />
          <Line label="Weakest day" value={report.habits.weakestDay} />
        </Section>

        <Section icon="account-balance-wallet" title="Expenses">
          <Line label="Total spent" value={rupees(report.expenses.spent)} />
          <Line label="Transactions" value={String(report.expenses.count)} />
          <Line
            label="Budget used"
            value={`${Math.round(report.expenses.budgetUsed * 100)}% of ${rupees(report.expenses.budget)}`}
          />
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.min(report.expenses.budgetUsed, 1) * 100}%` }]} />
          </View>
          {report.expenses.categories.map((c) => (
            <View key={c.label} style={styles.category}>
              <View style={styles.categoryTop}>
                <MaterialIcons name={c.icon} size={16} color={colors.onSurfaceVariant} />
                <Text style={styles.lineLabel}>{c.label}</Text>
                <Text style={styles.lineValue}>{rupees(c.amount)}</Text>
              </View>
              <View style={styles.trackThin}>
                <View style={[styles.fill, { width: `${(c.amount / topAmount) * 100}%` }]} />
              </View>
            </View>
          ))}
          {report.expenses.biggest && (
            <Line
              label="Biggest expense"
              value={`${report.expenses.biggest.title} · ${rupees(report.expenses.biggest.amount)}`}
            />
          )}
          {report.expenses.count === 0 && <Text style={styles.lineLabel}>No expenses this month.</Text>}
        </Section>

        <Section icon="auto-stories" title="Journal & Mood">
          <Line label="Entries written" value={String(report.journal.count)} />
          <Line label="Days with mood logged" value={String(report.journal.moodDays)} />
          {report.journal.mood && <Line label="Most common mood" value={report.journal.mood} />}
          <Line label="Meals logged" value={String(report.meals)} />
        </Section>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.safeArea }]}>
        <GradientButton label="Share Report" icon="share" to={colors.deepAmethyst} onPress={share} />
      </View>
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
    gap: 16,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryFixed,
  },
  monthText: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
    gap: 10,
    ...shadow.sm,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.cardBorder,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.headlineLgMobile,
    fontSize: 18,
    fontFamily: fontFamily.bold,
    color: colors.primary,
  },
  statLabel: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    ...typography.bodyLg,
    fontFamily: fontFamily.bold,
    color: colors.onSurface,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  lineLabel: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    flex: 1,
  },
  lineValue: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
    flexShrink: 1,
    textAlign: 'right',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceContainer,
    overflow: 'hidden',
  },
  trackThin: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceContainer,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  category: {
    gap: 6,
  },
  categoryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.marginMobile,
    paddingTop: 12,
    backgroundColor: withAlpha(colors.surface, 0.95),
  },
}));
