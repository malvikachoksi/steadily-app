import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, EmptyState, FormScreen, Panel } from '@/components/common/form';
import { useAppData } from '@/hooks/use-app-data';
import { countBy, dayRecord, lastDays, moodCorrelation } from '@/features/insights/insights';
import { moodByKey, moodOptions } from '@/features/mood/moods';
import { colors, fontFamily, radius, themed, typography } from '@/theme';
import { formatLongDate, fromDayKey } from '@/utils/date';

const CHART_HEIGHT = 96;

export default function MoodHistoryScreen() {
  const data = useAppData();
  const [range, setRange] = useState<7 | 30>(7);
  const dates = lastDays(range);
  const logged = dates.map((date) => data.moods.find((m) => m.date === date));
  const present = logged.filter((m) => m !== undefined);
  const counts = countBy(present.map((m) => m.mood));
  const sorted = [...data.moods].sort((a, b) => b.date.localeCompare(a.date));
  const correlation = moodCorrelation(lastDays(30).map((d) => dayRecord(d, data)));

  return (
    <FormScreen title="Mood History">
      <ChipRow>
        <Chip label="This week" active={range === 7} onPress={() => setRange(7)} />
        <Chip label="This month" active={range === 30} onPress={() => setRange(30)} />
      </ChipRow>

      <Panel>
        <Text style={styles.heading}>
          {present.length} of {range} days logged
        </Text>
        <View style={styles.chart}>
          {logged.map((m, i) => (
            <View key={dates[i]} style={styles.column}>
              <View
                style={[
                  styles.bar,
                  m
                    ? { height: (moodByKey[m.mood].score / 5) * CHART_HEIGHT, backgroundColor: colors.primary }
                    : { height: 4, backgroundColor: colors.surfaceContainerHigh },
                ]}
              />
            </View>
          ))}
        </View>
        <View style={styles.legend}>
          {moodOptions.map((o) => (
            <Text key={o.key} style={styles.count}>
              {o.emoji} {counts.find(([k]) => k === o.key)?.[1] ?? 0}
            </Text>
          ))}
        </View>
      </Panel>

      <Panel>
        <Text style={styles.heading}>Observation</Text>
        <Text style={styles.body}>{correlation}</Text>
        <Text style={styles.small}>Based on your own records. This is not medical advice.</Text>
      </Panel>

      {sorted.length === 0 && (
        <EmptyState icon="mood" title="No moods yet" text="Check in at the end of the day." />
      )}
      {sorted.map((m) => (
        <Pressable
          key={m.date}
          accessibilityRole="button"
          accessibilityLabel={`Edit mood for ${formatLongDate(fromDayKey(m.date))}`}
          onPress={() => router.push({ pathname: '/mood/check-in', params: { date: m.date } })}
          style={styles.row}>
          <Text style={styles.emoji}>{moodByKey[m.mood].emoji}</Text>
          <View style={styles.rowBody}>
            <Text style={styles.rowTitle}>
              {moodByKey[m.mood].label} · {formatLongDate(fromDayKey(m.date))}
            </Text>
            {!!m.description && (
              <Text style={styles.body} numberOfLines={2}>
                {m.description}
              </Text>
            )}
            {m.emotions.length > 0 && <Text style={styles.small}>{m.emotions.join(' · ')}</Text>}
          </View>
        </Pressable>
      ))}
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  heading: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  chart: {
    height: CHART_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    maxWidth: 28,
    borderRadius: 4,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  count: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  small: {
    ...typography.labelSm,
    color: colors.outline,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  emoji: {
    fontSize: 26,
    lineHeight: 34,
  },
}));
