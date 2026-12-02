import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormScreen, Panel } from '@/components/common/form';
import { useAppData } from '@/hooks/use-app-data';
import { dayRecord, rupees } from '@/features/insights/insights';
import { moodByKey } from '@/features/mood/moods';
import { colors, fontFamily, radius, themed, typography } from '@/theme';
import { dayKey, formatLongDate, formatMonthYear, fromDayKey, todayKey } from '@/utils/date';

const LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function monthCells(month: Date) {
  const leading = (month.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = Array(leading).fill(null);
  for (let d = 1; d <= count; d++) cells.push(dayKey(new Date(month.getFullYear(), month.getMonth(), d)));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const INDICATORS = themed(() => [
  { color: colors.primary, label: 'Completed' },
  { color: colors.error, label: 'Missed' },
  { color: colors.lavenderPulse, label: 'Expense' },
  { color: colors.tertiary, label: 'Journal' },
]);

export default function CalendarScreen() {
  const data = useAppData();
  const today = todayKey();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState(today);
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const cells = monthCells(month);
  const day = dayRecord(selected, data);

  return (
    <FormScreen title="Calendar">
      <View style={styles.monthBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" hitSlop={8} onPress={() => setOffset((o) => o - 1)}>
          <MaterialIcons name="chevron-left" size={26} color={colors.primary} />
        </Pressable>
        <Text style={styles.month}>{formatMonthYear(month)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" hitSlop={8} onPress={() => setOffset((o) => o + 1)}>
          <MaterialIcons name="chevron-right" size={26} color={colors.primary} />
        </Pressable>
      </View>

      <Panel style={styles.calendar}>
        <View style={styles.grid}>
          {LABELS.map((l, i) => (
            <View key={`h${i}`} style={styles.cell}>
              <Text style={styles.label}>{l}</Text>
            </View>
          ))}
          {cells.map((date, i) => {
            if (!date) return <View key={`e${i}`} style={styles.cell} />;
            const record = dayRecord(date, data);
            const isSelected = date === selected;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={formatLongDate(fromDayKey(date))}
                onPress={() => setSelected(date)}
                style={[styles.cell, styles.dayCell, isSelected && styles.selected]}>
                <Text style={[styles.dayNumber, date === today && styles.today]}>
                  {fromDayKey(date).getDate()}
                </Text>
                <Text style={styles.mood}>{record.mood ? moodByKey[record.mood.mood].emoji : ' '}</Text>
                <View style={styles.dots}>
                  {record.completed.length > 0 && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
                  {record.missed.length > 0 && <View style={[styles.dot, { backgroundColor: colors.error }]} />}
                  {record.expenses.length > 0 && <View style={[styles.dot, { backgroundColor: colors.lavenderPulse }]} />}
                  {record.journal.length > 0 && <View style={[styles.dot, { backgroundColor: colors.tertiary }]} />}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.legend}>
          {INDICATORS.map((d) => (
            <View key={d.label} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: d.color }]} />
              <Text style={styles.small}>{d.label}</Text>
            </View>
          ))}
        </View>
      </Panel>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${formatLongDate(fromDayKey(selected))}`}
        onPress={() => router.push(`/day/${selected}`)}>
        <Panel>
          <View style={styles.summaryTop}>
            <Text style={styles.summaryTitle}>{formatLongDate(fromDayKey(selected))}</Text>
            <MaterialIcons name="chevron-right" size={22} color={colors.primary} />
          </View>
          <Text style={styles.body}>
            {day.completed.length} of {day.activities.length} completed · {day.missed.length} missed
          </Text>
          <Text style={styles.body}>
            {rupees(day.spent)} spent · {day.journal.length} journal{' '}
            {day.journal.length === 1 ? 'entry' : 'entries'}
            {day.mood ? ` · ${moodByKey[day.mood.mood].emoji} ${moodByKey[day.mood.mood].label}` : ''}
          </Text>
        </Panel>
      </Pressable>
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  month: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  calendar: {
    padding: 10,
    gap: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayCell: {
    minHeight: 62,
    borderRadius: radius.md,
    gap: 1,
  },
  selected: {
    backgroundColor: colors.primaryFixed,
  },
  label: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  dayNumber: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  today: {
    fontFamily: fontFamily.bold,
    color: colors.primary,
  },
  mood: {
    fontSize: 12,
    lineHeight: 16,
  },
  dots: {
    flexDirection: 'row',
    gap: 2,
    height: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  small: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -10,
  },
  summaryTitle: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    marginBottom: -10,
  },
}));
