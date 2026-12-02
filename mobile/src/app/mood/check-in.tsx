import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, DangerButton, Field, FormScreen, Panel, PhotoRow, TextField } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { emotionOptions, moodOptions } from '@/features/mood/moods';
import { deleteMood, saveMood, useMood } from '@/store/mood-store';
import { colors, fontFamily, radius, themed, typography } from '@/theme';
import type { MoodKey } from '@/types/mood';
import { confirmDelete } from '@/utils/confirm';
import { formatLongDate, fromDayKey, todayKey } from '@/utils/date';

export default function MoodCheckInScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const date = params.date ?? todayKey();
  const existing = useMood(date);
  const [mood, setMood] = useState<MoodKey | null>(existing?.mood ?? null);
  const [emotions, setEmotions] = useState(existing?.emotions ?? []);
  const [description, setDescription] = useState(existing?.description ?? '');
  const [photos, setPhotos] = useState(existing?.photos ?? []);

  const save = () => {
    if (!mood) return;
    saveMood({ date, mood, emotions, description: description.trim(), photos });
    router.back();
  };

  const remove = () =>
    confirmDelete('Delete mood?', 'This removes the mood recorded for this day.', () => {
      deleteMood(date);
      router.back();
    });

  return (
    <FormScreen
      title="Mood Check-in"
      right={
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push('/mood/history')}>
          <Text style={styles.link}>History</Text>
        </Pressable>
      }
      footer={
        <GradientButton label="Save Mood" icon="check-circle" to={colors.deepAmethyst} disabled={!mood} onPress={save} />
      }>
      <View style={styles.hero}>
        <Text style={styles.display}>How was your day?</Text>
        <Text style={styles.body}>{formatLongDate(fromDayKey(date))}</Text>
      </View>

      <Panel>
        <View style={styles.moods}>
          {moodOptions.map((m) => {
            const active = m.key === mood;
            return (
              <Pressable
                key={m.key}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={m.label}
                onPress={() => setMood(m.key)}
                style={[styles.mood, active && styles.moodActive]}>
                <Text style={styles.emoji}>{m.emoji}</Text>
                <Text style={[styles.moodLabel, active && { color: colors.primary }]}>{m.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Panel>

      <Panel>
        <Field label="Additional feelings">
          <ChipRow>
            {emotionOptions.map((e) => {
              const active = emotions.includes(e);
              return (
                <Chip
                  key={e}
                  label={e}
                  active={active}
                  onPress={() => setEmotions((prev) => (active ? prev.filter((x) => x !== e) : [...prev, e]))}
                />
              );
            })}
          </ChipRow>
        </Field>
        <Field label="What made you feel this way?">
          <TextField
            value={description}
            onChangeText={setDescription}
            placeholder="Write something about your day..."
            multiline
          />
        </Field>
        <Field label="Photos">
          <PhotoRow photos={photos} onChange={setPhotos} />
        </Field>
      </Panel>

      {existing && <DangerButton label="Delete mood" onPress={remove} />}
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  hero: {
    gap: 4,
  },
  display: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  link: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  moods: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  mood: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    gap: 4,
    borderRadius: radius.md,
  },
  moodActive: {
    backgroundColor: colors.primaryFixed,
  },
  emoji: {
    fontSize: 28,
    lineHeight: 36,
  },
  moodLabel: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
}));
