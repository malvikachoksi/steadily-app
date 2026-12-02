import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { AmbientGlow } from '@/components/common/ambient-glow';
import { Fab } from '@/components/common/fab';
import { AppHeader, HEADER_HEIGHT } from '@/components/layout/app-header';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { MONTHLY_BUDGET, categoryByKey, expenseCategories } from '@/features/expenses/categories';
import { useExpenses } from '@/store/expenses-store';
import { colors, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import type { ExpenseCategoryKey } from '@/types/expense';
import { addDays, dayKey, formatMonthYear, formatRelativeDay, isSameDay } from '@/utils/date';

const DONUT = 88;
const STROKE = 11;
const RANKS = ['1st', '2nd'];

function money(value: number) {
  const [whole, cents] = value.toFixed(2).split('.');
  return { whole: Number(whole).toLocaleString('en-IN'), cents };
}

export default function ExpensesScreen() {
  const insets = useSafeAreaInsets();
  const expenses = useExpenses();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [filter, setFilter] = useState<ExpenseCategoryKey | 'all'>('all');

  const now = new Date();
  const month = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const isCurrentMonth =
    month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();
  const isToday = isSameDay(selectedDate, now);

  const selectDate = (date: Date) => setSelectedDate(date > now ? now : date);

  const shiftMonth = (delta: number) => {
    const target = new Date(month.getFullYear(), month.getMonth() + delta, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(selectedDate.getDate(), lastDay));
    selectDate(target);
  };
  const monthExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
  });
  const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetUsed = Math.min(total / MONTHLY_BUDGET, 1);
  const { whole, cents } = money(total);

  const byCategory = expenseCategories
    .map((c) => ({
      ...c,
      amount: monthExpenses.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const r = (DONUT - STROKE) / 2;
  const circumference = 2 * Math.PI * r;
  let cumulative = 0;
  const segments = byCategory.map((c) => {
    const length = (c.amount / total) * circumference;
    const seg = { key: c.key, color: c.chart, length, offset: cumulative };
    cumulative += length;
    return seg;
  });

  const visible = expenses
    .filter((e) => isSameDay(new Date(e.date), selectedDate))
    .filter((e) => filter === 'all' || e.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date));
  const dayTotal = visible.reduce((sum, e) => sum + e.amount, 0);
  const bottomInset = insets.bottom + TAB_BAR_HEIGHT;

  return (
    <View style={styles.screen}>
      <AppHeader title="Expenses" showNotifications />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + HEADER_HEIGHT, paddingBottom: bottomInset + 88 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <AmbientGlow
            color={colors.primaryContainer}
            size={340}
            opacity={0.35}
            style={{ top: -120, left: -120 }}
          />
          <AmbientGlow
            color={colors.secondaryContainer}
            size={260}
            opacity={0.35}
            style={{ top: 40, right: -70 }}
          />
          <View style={styles.monthPill}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              hitSlop={8}
              onPress={() => shiftMonth(-1)}>
              <MaterialIcons name="chevron-left" size={18} color={colors.onSurfaceVariant} />
            </Pressable>
            <Text style={styles.monthText}>{formatMonthYear(month)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next month"
              hitSlop={8}
              disabled={isCurrentMonth}
              onPress={() => shiftMonth(1)}
              style={isCurrentMonth && { opacity: 0.3 }}>
              <MaterialIcons name="chevron-right" size={18} color={colors.onSurfaceVariant} />
            </Pressable>
          </View>

          <Text style={styles.overline}>Total Spent</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.amountSide, { color: colors.primary }]}>₹</Text>
            <Text style={styles.amount}>{whole}</Text>
            <Text style={[styles.amountSide, { color: colors.outline }]}>.{cents}</Text>
          </View>

          <View style={styles.budgetTrack}>
            <View style={[styles.budgetFill, { width: `${budgetUsed * 100}%` }]} />
          </View>
          <View style={styles.budgetLabels}>
            <Text style={styles.small}>{Math.round((total / MONTHLY_BUDGET) * 100)}% of Budget</Text>
            <Text style={styles.small}>Limit: ₹{MONTHLY_BUDGET.toLocaleString('en-IN')}</Text>
          </View>
        </View>

        <View style={styles.bento}>
          <View style={[styles.card, styles.donutCard]}>
            <View style={{ width: DONUT, height: DONUT }}>
              <Svg width={DONUT} height={DONUT} style={{ transform: [{ rotate: '-90deg' }] }}>
                <Circle
                  cx={DONUT / 2}
                  cy={DONUT / 2}
                  r={r}
                  stroke={colors.surfaceContainer}
                  strokeWidth={STROKE}
                  fill="none"
                />
                {segments.map((s) => (
                  <Circle
                    key={s.key}
                    cx={DONUT / 2}
                    cy={DONUT / 2}
                    r={r}
                    stroke={s.color}
                    strokeWidth={STROKE}
                    strokeDasharray={`${s.length} ${circumference}`}
                    strokeDashoffset={-s.offset}
                    fill="none"
                  />
                ))}
              </Svg>
              <View style={styles.donutCenter}>
                <MaterialIcons name="donut-large" size={18} color={colors.primary} />
              </View>
            </View>
            <Text style={[styles.small, { marginTop: 10 }]}>
              {byCategory[0] ? `Top: ${byCategory[0].shortLabel}` : 'No spending yet'}
            </Text>
          </View>

          <View style={styles.statStack}>
            {[0, 1].map((i) => {
              const c = byCategory[i];
              const bg = i === 0 ? colors.primaryContainer : colors.secondaryContainer;
              const fg = i === 0 ? colors.onPrimaryFixed : colors.onSecondaryContainer;
              return (
                <View key={i} style={[styles.card, styles.statCard, { backgroundColor: bg }]}>
                  <View style={styles.statTop}>
                    <MaterialIcons name={c?.icon ?? 'remove'} size={18} color={fg} />
                    <Text style={[styles.rank, { color: fg }]}>{RANKS[i]}</Text>
                  </View>
                  <View>
                    <Text style={[styles.statValue, { color: fg }]}>
                      ₹{c ? Math.round(c.amount).toLocaleString('en-IN') : 0}
                    </Text>
                    <Text style={[styles.small, { color: fg }]}>{c?.shortLabel ?? '—'}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}>
          {[{ key: 'all' as const, label: 'All' }, ...expenseCategories].map((c) => {
            const active = filter === c.key;
            return (
              <Pressable
                key={c.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(c.key)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && { color: colors.onPrimary }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Expense reports"
              hitSlop={8}
              onPress={() => router.push('/expenses/reports')}
              style={styles.reportLink}>
              <MaterialIcons name="bar-chart" size={18} color={colors.primary} />
              <Text style={styles.headline}>Reports</Text>
            </Pressable>
            <Text style={styles.dayTotal}>₹{dayTotal.toFixed(2)} spent</Text>
          </View>
          <View style={styles.dayBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous day"
              hitSlop={8}
              onPress={() => selectDate(addDays(selectedDate, -1))}
              style={styles.dayArrow}>
              <MaterialIcons name="chevron-left" size={22} color={colors.primary} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pick a date"
              onPress={() => setShowPicker((v) => !v)}
              style={styles.dayLabel}>
              <MaterialIcons name="calendar-today" size={16} color={colors.primary} />
              <Text style={styles.dayText}>{formatRelativeDay(selectedDate)}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next day"
              hitSlop={8}
              disabled={isToday}
              onPress={() => selectDate(addDays(selectedDate, 1))}
              style={[styles.dayArrow, isToday && { opacity: 0.3 }]}>
              <MaterialIcons name="chevron-right" size={22} color={colors.primary} />
            </Pressable>
          </View>
          {showPicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              maximumDate={now}
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(event, picked) => {
                if (Platform.OS !== 'ios') setShowPicker(false);
                if (event.type === 'set' && picked) selectDate(picked);
              }}
            />
          )}
          {!isToday && (
            <Pressable accessibilityRole="button" onPress={() => selectDate(new Date())}>
              <Text style={styles.backToday}>Back to today</Text>
            </Pressable>
          )}
          {visible.length === 0 && <Text style={styles.empty}>No expenses on this day.</Text>}
          {visible.map((e) => {
            const c = categoryByKey[e.category];
            return (
              <Pressable
                key={e.id}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${e.title}`}
                onPress={() => router.push({ pathname: '/expenses/create', params: { id: e.id } })}
                style={[styles.card, styles.txn]}>
                <View style={[styles.txnIcon, { backgroundColor: withAlpha(c.chart, 0.15) }]}>
                  <MaterialIcons name={e.icon} size={22} color={c.fg} />
                </View>
                <View style={styles.txnBody}>
                  <Text style={styles.txnTitle} numberOfLines={1}>
                    {e.title}
                  </Text>
                  <Text style={styles.small}>{formatRelativeDay(new Date(e.date), true)}</Text>
                </View>
                <View style={styles.txnRight}>
                  <Text style={styles.txnAmount}>-₹{e.amount.toFixed(2)}</Text>
                  <Text style={styles.small}>{c.shortLabel}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Fab
        bottom={bottomInset + 16}
        label="Add expense"
        onPress={() =>
          router.push({ pathname: '/expenses/create', params: { date: dayKey(selectedDate) } })
        }
      />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.stackLg,
    paddingBottom: spacing.stackLg + 32,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    backgroundColor: colors.surfaceContainerLowest,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: 20,
  },
  monthText: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.onSurface,
  },
  overline: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  amount: {
    ...typography.displayLgMobile,
    fontSize: 34,
    lineHeight: 40,
    color: colors.onSurface,
  },
  amountSide: {
    ...typography.headlineLgMobile,
    marginTop: 6,
    marginHorizontal: 2,
  },
  budgetTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceContainerHigh,
    overflow: 'hidden',
    marginBottom: 8,
  },
  budgetFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  budgetLabels: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  small: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  bento: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: spacing.marginMobile,
    marginTop: -32,
    marginBottom: spacing.stackLg,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.md,
  },
  donutCard: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  donutCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statStack: {
    flex: 1,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
    borderWidth: 0,
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  rank: {
    ...typography.labelSm,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  statValue: {
    ...typography.headlineLgMobile,
  },
  chips: {
    gap: 10,
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: 6,
    marginBottom: 18,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  list: {
    paddingHorizontal: spacing.marginMobile,
    gap: 10,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headline: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  reportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dayTotal: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.primary,
  },
  dayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: 4,
  },
  dayArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryFixed,
  },
  dayLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dayText: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.onSurface,
  },
  backToday: {
    ...typography.labelSm,
    color: colors.primary,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  empty: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  txn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    ...shadow.sm,
  },
  txnIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  txnBody: {
    flex: 1,
    minWidth: 0,
  },
  txnTitle: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.onSurface,
  },
  txnRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  txnAmount: {
    ...typography.bodyMd,
    fontFamily: typography.headlineLgMobile.fontFamily,
    color: colors.onSurface,
  },
}));
