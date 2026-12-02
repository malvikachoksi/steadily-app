import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRef, useState, type ComponentRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/common/form';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import {
  answerQuestion,
  assistantPrompts,
  dailySummary,
  unfinishedToday,
} from '@/features/assistant/assistant';
import { useAppData } from '@/hooks/use-app-data';
import { saveDailyReview } from '@/store/review-store';
import { addOneTimeActivity } from '@/store/routine-store';
import { colors, fontFamily, radius, spacing, themed, typography } from '@/theme';
import type { DailyActivity } from '@/types/routine';
import { shiftDay, todayKey } from '@/utils/date';

type Bubble = { id: number; from: 'me' | 'ai'; text: string; kind?: string };

export default function AssistantScreen() {
  const insets = useSafeAreaInsets();
  const data = useAppData();
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [text, setText] = useState('');
  const nextId = useRef(1);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  const push = (question: string, answer: string, kind?: string) => {
    const a = nextId.current++;
    const b = nextId.current++;
    setBubbles((prev) => [
      ...prev,
      { id: a, from: 'me', text: question },
      { id: b, from: 'ai', text: answer, kind },
    ]);
  };

  const ask = () => {
    const q = text.trim();
    if (!q) return;
    push(q, answerQuestion(q, data));
    setText('');
  };

  // Suggestions only apply after explicit approval, and never edit the recurring routine
  const carryOver = (activity: DailyActivity) => {
    const date = shiftDay(todayKey(), 1);
    Alert.alert('Add to tomorrow?', `${activity.title} will be added to tomorrow only.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Add',
        onPress: () =>
          addOneTimeActivity({
            date,
            title: activity.title,
            description: activity.description,
            category: activity.category,
            startTime: activity.startTime,
            endTime: activity.endTime,
            icon: activity.icon,
            tone: activity.tone,
            notesEnabled: activity.notesEnabled,
            photosEnabled: activity.photosEnabled,
          }),
      },
    ]);
  };

  const regenerate = (id: number) =>
    setBubbles((prev) => prev.map((b) => (b.id === id ? { ...b, text: dailySummary(todayKey(), data) } : b)));

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <StackHeader title="AI Assistant" />
      <ScrollView
        ref={scroller}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + HEADER_HEIGHT + 16 }]}>
        <View style={styles.notice}>
          <MaterialIcons name="auto-awesome" size={18} color={colors.primary} />
          <Text style={styles.noticeText}>
            Demo assistant. Answers are built on this device from your saved records. It can&apos;t invent
            activities or change your routine without asking.
          </Text>
        </View>

        {bubbles.map((b) => (
          <View key={b.id} style={b.from === 'me' ? styles.mine : styles.theirs}>
            {b.from === 'ai' && <Text style={styles.aiLabel}>AI generated</Text>}
            <Text style={[styles.text, b.from === 'me' && { color: colors.onPrimary }]}>{b.text}</Text>
            {b.kind === 'daily' && (
              <View style={styles.actions}>
                <Chip label="Regenerate" icon="refresh" onPress={() => regenerate(b.id)} />
                <Chip
                  label="Save to today"
                  icon="save"
                  onPress={() => saveDailyReview(todayKey(), { aiSummary: b.text })}
                />
              </View>
            )}
            {b.kind === 'plan' && (
              <View style={styles.actions}>
                {unfinishedToday(data).map((a) => (
                  <Chip key={a.id} label={`Add to tomorrow: ${a.title}`} icon="add" onPress={() => carryOver(a)} />
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        style={styles.promptBar}
        contentContainerStyle={styles.prompts}>
        {assistantPrompts.map((p) => (
          <Chip key={p.key} label={p.label} onPress={() => push(p.label, p.run(data), p.key)} />
        ))}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: insets.bottom + spacing.safeArea }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={ask}
          placeholder="Ask about your day, week, spending..."
          placeholderTextColor={colors.outline}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ask"
          disabled={!text.trim()}
          onPress={ask}
          style={[styles.send, !text.trim() && { opacity: 0.4 }]}>
          <MaterialIcons name="send" size={20} color={colors.onPrimary} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: 12,
    gap: 12,
  },
  notice: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryFixed,
  },
  noticeText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    flex: 1,
  },
  mine: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    backgroundColor: colors.primary,
  },
  theirs: {
    alignSelf: 'flex-start',
    maxWidth: '92%',
    padding: 12,
    gap: 6,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  aiLabel: {
    ...typography.labelSm,
    fontFamily: fontFamily.bold,
    color: colors.primary,
  },
  text: {
    ...typography.bodyLg,
    color: colors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  promptBar: {
    flexGrow: 0,
  },
  prompts: {
    gap: 8,
    paddingHorizontal: spacing.marginMobile,
    paddingVertical: 8,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
  },
  input: {
    ...typography.bodyLg,
    color: colors.onSurface,
    flex: 1,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainerLow,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
