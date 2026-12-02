import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fab } from '@/components/common/fab';
import { EmptyState } from '@/components/common/form';
import { GlassCard } from '@/components/common/glass-card';
import { AppHeader, HEADER_HEIGHT } from '@/components/layout/app-header';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { type Meal } from '@/features/journal/mock-journal';
import { moodByKey, moodOptions } from '@/features/mood/moods';
import { useJournal } from '@/store/journal-store';
import { useMeals } from '@/store/meals-store';
import { useMood } from '@/store/mood-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import type { JournalEntry } from '@/types/journal';
import { addDays, dayKey, formatLongDate, formatTime, formatShortDate, isSameDay } from '@/utils/date';

const STRIP_DAYS = 14;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ratingStyle: Record<Meal['rating'], { bg: string; fg: string }> = themed(() => ({
  Good: { bg: colors.primaryFixed, fg: colors.primary },
  Light: { bg: colors.secondaryContainer, fg: colors.onSecondaryContainer },
  Heavy: { bg: colors.tertiaryFixed, fg: colors.onTertiaryContainer },
}));

function searchText(e: JournalEntry) {
  return [e.title, e.happened, e.best, e.learned, e.better, e.grateful, e.notes].join(' ').toLowerCase();
}

function preview(e: JournalEntry) {
  return e.happened || e.best || e.learned || e.better || e.grateful || e.notes;
}

function EntryCard({ entry, showDate }: { entry: JournalEntry; showDate?: boolean }) {
  const date = new Date(entry.date);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open entry ${entry.title}`}
      onPress={() => router.push({ pathname: '/journal/entry', params: { id: entry.id } })}
      style={[styles.card, styles.entry]}>
      <View style={styles.entryTop}>
        <View style={styles.timePill}>
          <MaterialIcons name="schedule" size={14} color={colors.primary} />
          <Text style={styles.timeText}>
            {showDate ? `${formatShortDate(date)}, ` : ''}
            {formatTime(date)}
          </Text>
        </View>
        {entry.draft && <Text style={styles.draft}>Draft</Text>}
        {entry.photos.length > 0 && <MaterialIcons name="image" size={16} color={colors.outline} />}
      </View>
      <Text style={styles.entryTitle} numberOfLines={1}>
        {entry.title}
      </Text>
      <Text style={styles.entryBody} numberOfLines={3}>
        {preview(entry)}
      </Text>
    </Pressable>
  );
}

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const entries = useJournal();
  const allMeals = useMeals();
  const [selected, setSelected] = useState(() => new Date());
  const [query, setQuery] = useState('');
  const date = dayKey(selected);
  const mood = useMood(date);

  const now = new Date();
  const strip = Array.from({ length: STRIP_DAYS }, (_, i) => addDays(now, -i));
  const search = query.trim().toLowerCase();
  const results = search
    ? entries.filter((e) => searchText(e).includes(search)).sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const visible = entries
    .filter((e) => isSameDay(new Date(e.date), selected))
    .sort((a, b) => b.date.localeCompare(a.date));
  const meals = allMeals.filter((m) => m.date === date);
  const bottomInset = insets.bottom + TAB_BAR_HEIGHT;

  const openNew = () => router.push({ pathname: '/journal/entry', params: { date: selected.toISOString() } });
  const openMood = () => router.push({ pathname: '/mood/check-in', params: { date } });

  return (
    <View style={styles.screen}>
      <AppHeader title="Journal" showNotifications />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + HEADER_HEIGHT + 20, paddingBottom: bottomInset + 96 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.searchWrap}>
          <View style={styles.search}>
            <MaterialIcons name="search" size={20} color={colors.outline} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search your journal"
              placeholderTextColor={colors.outline}
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setQuery('')}>
                <MaterialIcons name="close" size={18} color={colors.outline} />
              </Pressable>
            )}
          </View>
        </View>

        {search ? (
          <View style={styles.list}>
            <Text style={styles.headline}>
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </Text>
            {results.map((e) => (
              <EntryCard key={e.id} entry={e} showDate />
            ))}
          </View>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
              {strip.map((day) => {
                const active = isSameDay(day, selected);
                const hasEntries = entries.some((e) => isSameDay(new Date(e.date), day));
                return (
                  <Pressable
                    key={day.toDateString()}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={formatLongDate(day)}
                    onPress={() => setSelected(day)}
                    style={[styles.dayChip, active && styles.dayChipActive]}>
                    <Text style={[styles.dayName, active && styles.onPrimary]}>{WEEKDAYS[day.getDay()]}</Text>
                    <Text style={[styles.dayNumber, active && styles.onPrimary]}>{day.getDate()}</Text>
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: hasEntries ? (active ? colors.onPrimary : colors.primary) : 'transparent' },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.list}>
              <Text style={styles.headline}>How was your day?</Text>
              <GlassCard style={styles.moodRow}>
                {moodOptions.map((m) => {
                  const active = mood?.mood === m.key;
                  return (
                    <Pressable
                      key={m.key}
                      accessibilityRole="button"
                      accessibilityLabel={m.label}
                      accessibilityState={{ selected: active }}
                      onPress={openMood}
                      style={[styles.moodButton, active && styles.moodSelected]}>
                      <Text style={{ fontSize: active ? 26 : 22 }}>{m.emoji}</Text>
                    </Pressable>
                  );
                })}
              </GlassCard>
              {mood && (
                <Text style={styles.moodNote} numberOfLines={2}>
                  {moodByKey[mood.mood].label}
                  {mood.description ? ` · ${mood.description}` : ''}
                </Text>
              )}
            </View>

            <View style={styles.list}>
              <Text style={styles.headline}>{formatLongDate(selected)}</Text>
              {visible.length === 0 && (
                <EmptyState
                  icon="edit-note"
                  title="Nothing written yet"
                  text="Tap to write about this day."
                  onPress={openNew}
                />
              )}
              {visible.map((e) => (
                <EntryCard key={e.id} entry={e} />
              ))}
            </View>

            <View style={styles.list}>
              <View style={styles.sectionHeader}>
                <Text style={styles.headline}>Nourishment</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add meal"
                  hitSlop={8}
                  onPress={() => router.push({ pathname: '/journal/meal', params: { date } })}
                  style={styles.addButton}>
                  <MaterialIcons name="add" size={16} color={colors.primary} />
                </Pressable>
              </View>
              {meals.length === 0 && <Text style={styles.mealMeta}>No meals logged. Tap + to add one.</Text>}
              {meals.map((meal) => (
                <Pressable
                  key={meal.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${meal.title}`}
                  onPress={() => router.push({ pathname: '/journal/meal', params: { id: meal.id } })}>
                  <GlassCard style={styles.meal}>
                    <View style={styles.mealThumb}>
                      <MaterialIcons name={meal.icon} size={24} color={colors.primary} />
                    </View>
                    <View style={styles.mealBody}>
                      <Text style={styles.mealTitle} numberOfLines={1}>
                        {meal.title}
                      </Text>
                      <Text style={styles.mealMeta} numberOfLines={1}>
                        {meal.meal} • {meal.time}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.badge,
                        { backgroundColor: ratingStyle[meal.rating].bg, color: ratingStyle[meal.rating].fg },
                      ]}>
                      {meal.rating}
                    </Text>
                  </GlassCard>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
      <Fab bottom={bottomInset + 16} icon="edit" label="New journal entry" onPress={openNew} />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  searchWrap: {
    paddingHorizontal: spacing.marginMobile,
    marginBottom: 16,
  },
  search: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  searchInput: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
    paddingVertical: 0,
  },
  strip: {
    paddingHorizontal: spacing.marginMobile,
    gap: 10,
    marginBottom: spacing.stackLg,
  },
  dayChip: {
    width: 52,
    paddingVertical: 10,
    borderRadius: radius.lg,
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  dayChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayName: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  dayNumber: {
    ...typography.bodyLg,
    fontFamily: fontFamily.bold,
    color: colors.onSurface,
  },
  onPrimary: {
    color: colors.onPrimary,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  list: {
    paddingHorizontal: spacing.marginMobile,
    gap: 12,
    marginBottom: spacing.stackLg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headline: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  moodButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.surfaceContainerLowest, 0.5),
  },
  moodSelected: {
    backgroundColor: colors.primaryFixed,
  },
  moodNote: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.sm,
  },
  entry: {
    padding: 16,
    gap: 8,
  },
  entryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.primaryFixed,
    marginRight: 'auto',
  },
  timeText: {
    ...typography.labelSm,
    color: colors.primary,
  },
  draft: {
    ...typography.labelSm,
    color: colors.onSecondaryContainer,
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  entryTitle: {
    ...typography.bodyLg,
    fontFamily: fontFamily.bold,
    color: colors.onSurface,
  },
  entryBody: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.primary, 0.1),
  },
  meal: {
    borderRadius: radius.lg,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  mealThumb: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealBody: {
    flex: 1,
    minWidth: 0,
  },
  mealTitle: {
    ...typography.headlineLgMobile,
    fontSize: 14,
    lineHeight: 22,
    color: colors.onSurface,
  },
  mealMeta: {
    ...typography.bodyMd,
    fontSize: 12,
    lineHeight: 16,
    color: colors.onSurfaceVariant,
  },
  badge: {
    ...typography.labelSm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
}));
