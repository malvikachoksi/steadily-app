import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, EmptyState, FormScreen, Panel } from '@/components/common/form';
import { categoryByKey, expenseCategories } from '@/features/expenses/categories';
import { lastDays, rupees } from '@/features/insights/insights';
import { useExpenses } from '@/store/expenses-store';
import { colors, fontFamily, themed, typography } from '@/theme';
import { addDays, dayKey, formatLongDate, formatMonthYear, formatShortDate, isSameDay, startOfWeek } from '@/utils/date';

type Period = 'day' | 'week' | 'month';

export default function ExpenseReportsScreen() {
  const expenses = useExpenses();
  const [period, setPeriod] = useState<Period>('week');
  const [offset, setOffset] = useState(0);

  const now = new Date();
  let start: Date;
  let end: Date;
  let title: string;
  if (period === 'day') {
    start = addDays(now, offset);
    end = start;
    title = formatLongDate(start);
  } else if (period === 'week') {
    start = addDays(startOfWeek(now), offset * 7);
    end = addDays(start, 6);
    title = `${formatShortDate(start)} – ${formatShortDate(end)}`;
  } else {
    start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
    title = formatMonthYear(start);
  }
  const from = dayKey(start);
  const to = dayKey(end);
  const inRange = expenses.filter((e) => {
    const key = dayKey(new Date(e.date));
    return key >= from && key <= to;
  });
  const total = inRange.reduce((s, e) => s + e.amount, 0);
  const categories = expenseCategories
    .map((c) => ({
      ...c,
      amount: inRange.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const methods = [...new Set(inRange.map((e) => e.paymentMethod))]
    .map((m) => ({ m, amount: inRange.filter((e) => e.paymentMethod === m).reduce((s, e) => s + e.amount, 0) }))
    .sort((a, b) => b.amount - a.amount);
  const biggest = [...inRange].sort((a, b) => b.amount - a.amount).slice(0, 5);
  const daily = period === 'day' ? [] : lastDays(Math.round((end.getTime() - start.getTime()) / 86400000) + 1, to);
  const dailyTotals = daily.map((d) => inRange.filter((e) => dayKey(new Date(e.date)) === d).reduce((s, e) => s + e.amount, 0));
  const maxDaily = Math.max(1, ...dailyTotals);
  const atPresent = offset >= 0 || isSameDay(start, now);

  const choose = (p: Period) => {
    setPeriod(p);
    setOffset(0);
  };

  return (
    <FormScreen title="Expense Reports">
      <ChipRow>
        <Chip label="Daily" active={period === 'day'} onPress={() => choose('day')} />
        <Chip label="Weekly" active={period === 'week'} onPress={() => choose('week')} />
        <Chip label="Monthly" active={period === 'month'} onPress={() => choose('month')} />
      </ChipRow>

      <View style={styles.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous period" hitSlop={8} onPress={() => setOffset((o) => o - 1)}>
          <MaterialIcons name="chevron-left" size={26} color={colors.primary} />
        </Pressable>
        <Text style={styles.title}>{title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next period"
          hitSlop={8}
          disabled={atPresent}
          onPress={() => setOffset((o) => o + 1)}
          style={atPresent && { opacity: 0.3 }}>
          <MaterialIcons name="chevron-right" size={26} color={colors.primary} />
        </Pressable>
      </View>

      <Panel>
        <Text style={styles.total}>{rupees(total)}</Text>
        <Text style={styles.body}>
          {inRange.length} {inRange.length === 1 ? 'expense' : 'expenses'}
        </Text>
        {daily.length > 0 && (
          <View style={styles.chart}>
            {dailyTotals.map((v, i) => (
              <View key={daily[i]} style={styles.column}>
                <View style={[styles.columnBar, { height: Math.max((v / maxDaily) * 88, 3), opacity: v ? 1 : 0.2 }]} />
              </View>
            ))}
          </View>
        )}
      </Panel>

      {inRange.length === 0 ? (
        <EmptyState icon="receipt-long" title="No expenses" text="Nothing recorded in this period." />
      ) : (
        <>
          <Panel>
            <Text style={styles.heading}>By category</Text>
            {categories.map((c) => (
              <View key={c.key} style={styles.row}>
                <View style={styles.rowTop}>
                  <MaterialIcons name={c.icon} size={16} color={colors.onSurfaceVariant} />
                  <Text style={styles.rowLabel}>{c.label}</Text>
                  <Text style={styles.rowValue}>{rupees(c.amount)}</Text>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${(c.amount / categories[0].amount) * 100}%` }]} />
                </View>
              </View>
            ))}
          </Panel>

          <Panel>
            <Text style={styles.heading}>By payment method</Text>
            {methods.map((m) => (
              <View key={m.m} style={styles.rowTop}>
                <Text style={styles.rowLabel}>{m.m}</Text>
                <Text style={styles.rowValue}>{rupees(m.amount)}</Text>
              </View>
            ))}
          </Panel>

          <Panel>
            <Text style={styles.heading}>Biggest expenses</Text>
            {biggest.map((e) => (
              <View key={e.id} style={styles.rowTop}>
                <MaterialIcons name={categoryByKey[e.category].icon} size={16} color={colors.onSurfaceVariant} />
                <Text style={styles.rowLabel} numberOfLines={1}>
                  {e.title}
                </Text>
                <Text style={styles.rowValue}>{rupees(e.amount)}</Text>
              </View>
            ))}
          </Panel>
        </>
      )}
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  total: {
    ...typography.displayLgMobile,
    fontSize: 30,
    lineHeight: 36,
    color: colors.onSurface,
    marginBottom: -12,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  chart: {
    height: 90,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  columnBar: {
    width: '100%',
    maxWidth: 28,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  heading: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  row: {
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowLabel: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  rowValue: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceContainerHigh,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
}));
