import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, Field, FormScreen, Panel, TextField } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { dailySummary } from '@/features/assistant/assistant';
import { categoryByKey } from '@/features/expenses/categories';
import { dayRecord, rupees } from '@/features/insights/insights';
import { moodByKey } from '@/features/mood/moods';
import { missedReasonLabel, statusStyle } from '@/features/tasks/categories';
import { useAppData } from '@/hooks/use-app-data';
import { saveDailyReview, useDailyReview } from '@/store/review-store';
import { colors, fontFamily, radius, themed, typography } from '@/theme';
import type { DailyActivity } from '@/types/routine';
import { formatLongDate, formatRange, formatTime, fromDayKey, shiftDay } from '@/utils/date';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.small}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel style={styles.section}>
      <Text style={styles.heading}>{title}</Text>
      {children}
    </Panel>
  );
}

function ActivityRow({ activity }: { activity: DailyActivity }) {
  const status = statusStyle[activity.status];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${activity.title}`}
      onPress={() => router.push(`/tasks/${encodeURIComponent(activity.id)}`)}
      style={styles.activity}>
      <View style={[styles.statusDot, { backgroundColor: status.bg }]}>
        <MaterialIcons name={status.icon} size={14} color={status.fg} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {activity.title}
          {activity.routineId ? '' : ' (additional)'}
        </Text>
        <Text style={styles.small}>
          {activity.status === 'completed' && activity.completedAt
            ? `Completed at ${formatTime(new Date(activity.completedAt))}`
            : `${status.label} · ${formatRange(activity.startTime, activity.endTime)}`}
        </Text>
        {activity.status === 'missed' && (
          <Text style={styles.reason}>
            {missedReasonLabel(activity.missedReason)}
            {activity.missedDetails ? ` — ${activity.missedDetails}` : ''}
          </Text>
        )}
        {!!activity.notes && <Text style={styles.body}>{activity.notes}</Text>}
      </View>
    </Pressable>
  );
}

export default function DayScreen() {
  const params = useLocalSearchParams<{ date: string }>();
  const date = params.date;
  const data = useAppData();
  const day = dayRecord(date, data);
  const review = useDailyReview(date);
  const [wentWell, setWentWell] = useState(review?.wentWell ?? '');
  const [improve, setImprove] = useState(review?.improve ?? '');
  const [draft, setDraft] = useState(review?.aiSummary ?? '');
  const [saved, setSaved] = useState(false);

  const saveReflection = () => {
    saveDailyReview(date, { wentWell: wentWell.trim(), improve: improve.trim() });
    setSaved(true);
  };

  const mood = day.mood ? moodByKey[day.mood.mood] : undefined;

  return (
    <FormScreen
      title="Your day in review"
      right={
        <View style={styles.nav}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous day" hitSlop={6} onPress={() => router.replace(`/day/${shiftDay(date, -1)}`)}>
            <MaterialIcons name="chevron-left" size={26} color={colors.primary} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next day" hitSlop={6} onPress={() => router.replace(`/day/${shiftDay(date, 1)}`)}>
            <MaterialIcons name="chevron-right" size={26} color={colors.primary} />
          </Pressable>
        </View>
      }>
      <Text style={styles.date}>{formatLongDate(fromDayKey(date))}</Text>

      <Panel style={styles.stats}>
        <Stat label="Completed" value={`${day.completed.length}/${day.activities.length}`} />
        <Stat label="Missed" value={String(day.missed.length)} />
        <Stat label="Skipped" value={String(day.skipped.length)} />
        <Stat label="Pending" value={String(day.pending.length)} />
        <Stat label="Spent" value={rupees(day.spent)} />
      </Panel>

      <Section title="Activities">
        {day.activities.length === 0 && <Text style={styles.body}>Nothing recorded on this day.</Text>}
        {day.activities.map((a) => (
          <ActivityRow key={a.id} activity={a} />
        ))}
        <ChipRow>
          <Chip
            label="Add activity"
            icon="add"
            onPress={() => router.push({ pathname: '/tasks/create', params: { date } })}
          />
        </ChipRow>
      </Section>

      <Section title="Mood">
        {mood && day.mood ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/mood/check-in', params: { date } })}>
            <Text style={styles.rowTitle}>
              {mood.emoji} {mood.label}
            </Text>
            {day.mood.emotions.length > 0 && <Text style={styles.small}>{day.mood.emotions.join(' · ')}</Text>}
            {!!day.mood.description && <Text style={styles.body}>{day.mood.description}</Text>}
          </Pressable>
        ) : (
          <ChipRow>
            <Chip
              label="Record mood"
              icon="mood"
              onPress={() => router.push({ pathname: '/mood/check-in', params: { date } })}
            />
          </ChipRow>
        )}
      </Section>

      <Section title={`Expenses · ${rupees(day.spent)}`}>
        {day.expenses.map((e) => (
          <Pressable
            key={e.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/expenses/create', params: { id: e.id } })}
            style={styles.expense}>
            <MaterialIcons name={categoryByKey[e.category].icon} size={16} color={colors.onSurfaceVariant} />
            <Text style={[styles.body, styles.flex]} numberOfLines={1}>
              {e.title}
            </Text>
            <Text style={styles.rowTitle}>{rupees(e.amount)}</Text>
          </Pressable>
        ))}
        <ChipRow>
          <Chip
            label="Add expense"
            icon="add"
            onPress={() => router.push({ pathname: '/expenses/create', params: { date } })}
          />
        </ChipRow>
      </Section>

      <Section title="Journal">
        {day.journal.map((j) => (
          <Pressable
            key={j.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/journal/entry', params: { id: j.id } })}>
            <Text style={styles.rowTitle}>
              {j.title}
              {j.draft ? ' (draft)' : ''}
            </Text>
            <Text style={styles.body} numberOfLines={3}>
              {j.happened || j.best || j.notes}
            </Text>
          </Pressable>
        ))}
        <ChipRow>
          <Chip
            label="Write entry"
            icon="edit"
            onPress={() =>
              router.push({ pathname: '/journal/entry', params: { date: fromDayKey(date).toISOString() } })
            }
          />
        </ChipRow>
      </Section>

      {day.photos.length > 0 && (
        <Section title="Photos">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
            {day.photos.map((uri) => (
              <Image key={uri} source={{ uri }} style={styles.photo} contentFit="cover" />
            ))}
          </ScrollView>
        </Section>
      )}

      <Section title="Daily reflection">
        <Field label="What went well today?">
          <TextField
            value={wentWell}
            onChangeText={(t) => {
              setWentWell(t);
              setSaved(false);
            }}
            multiline
          />
        </Field>
        <Field label="What can you improve tomorrow?">
          <TextField
            value={improve}
            onChangeText={(t) => {
              setImprove(t);
              setSaved(false);
            }}
            multiline
          />
        </Field>
        <GradientButton
          label={saved ? 'Saved' : 'Save Reflection'}
          icon="check-circle"
          height={48}
          to={colors.deepAmethyst}
          onPress={saveReflection}
        />
      </Section>

      <Section title="AI summary">
        <View style={styles.aiTag}>
          <MaterialIcons name="auto-awesome" size={14} color={colors.primary} />
          <Text style={styles.aiTagText}>AI generated · built only from your saved records</Text>
        </View>
        {draft ? (
          <>
            <TextField value={draft} onChangeText={setDraft} multiline style={styles.aiText} />
            <ChipRow>
              <Chip label="Save" icon="save" active onPress={() => saveDailyReview(date, { aiSummary: draft.trim() })} />
              <Chip label="Regenerate" icon="refresh" onPress={() => setDraft(dailySummary(date, data))} />
              <Chip
                label="Remove"
                icon="delete-outline"
                danger
                onPress={() => {
                  setDraft('');
                  saveDailyReview(date, { aiSummary: undefined });
                }}
              />
            </ChipRow>
          </>
        ) : (
          <ChipRow>
            <Chip label="Generate summary" icon="auto-awesome" onPress={() => setDraft(dailySummary(date, data))} />
          </ChipRow>
        )}
      </Section>

    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  nav: {
    flexDirection: 'row',
    gap: 4,
  },
  date: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  stat: {
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    ...typography.headlineLgMobile,
    fontFamily: fontFamily.bold,
    color: colors.primary,
  },
  section: {
    gap: 12,
  },
  heading: {
    ...typography.bodyLg,
    fontFamily: fontFamily.bold,
    color: colors.onSurface,
  },
  activity: {
    flexDirection: 'row',
    gap: 10,
    minHeight: 40,
  },
  statusDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  small: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  reason: {
    ...typography.bodyMd,
    color: colors.error,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  expense: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  photos: {
    gap: 8,
  },
  photo: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiTagText: {
    ...typography.labelSm,
    color: colors.primary,
  },
  aiText: {
    minHeight: 160,
    backgroundColor: colors.primaryFixed,
  },
}));
