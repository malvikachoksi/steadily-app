import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import {
  Chip,
  DangerButton,
  Field,
  FormScreen,
  Panel,
  PhotoRow,
  TextField,
  ValueButton,
} from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { journalSections } from '@/features/journal/demo-journal';
import {
  addJournalEntry,
  deleteJournalEntry,
  updateJournalEntry,
  useJournalEntry,
} from '@/store/journal-store';
import { colors, themed, typography } from '@/theme';
import { confirmDelete } from '@/utils/confirm';
import { formatLongDate } from '@/utils/date';

// New entries take the day chosen on the Journal tab but the current time
function initialDate(param: string | undefined) {
  const now = new Date();
  if (!param) return now;
  const d = new Date(param);
  d.setHours(now.getHours(), now.getMinutes(), 0, 0);
  return d;
}

export default function JournalEntryScreen() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const existing = useJournalEntry(params.id);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [sections, setSections] = useState({
    happened: existing?.happened ?? '',
    best: existing?.best ?? '',
    learned: existing?.learned ?? '',
    better: existing?.better ?? '',
    grateful: existing?.grateful ?? '',
    notes: existing?.notes ?? '',
  });
  const [photos, setPhotos] = useState(existing?.photos ?? []);
  const [date, setDate] = useState(() => (existing ? new Date(existing.date) : initialDate(params.date)));
  const [showPicker, setShowPicker] = useState(false);

  const hasContent = title.trim().length > 0 || Object.values(sections).some((v) => v.trim().length > 0);

  const save = (draft: boolean) => {
    const entry = {
      title: title.trim() || 'Untitled',
      happened: sections.happened.trim(),
      best: sections.best.trim(),
      learned: sections.learned.trim(),
      better: sections.better.trim(),
      grateful: sections.grateful.trim(),
      notes: sections.notes.trim(),
      photos,
      draft,
      date: date.toISOString(),
    };
    if (existing) updateJournalEntry(existing.id, entry);
    else addJournalEntry(entry);
    router.back();
  };

  const remove = () =>
    confirmDelete('Delete entry?', 'This journal entry will be deleted.', () => {
      if (existing) deleteJournalEntry(existing.id);
      router.back();
    });

  return (
    <FormScreen
      title={existing ? 'Edit Entry' : 'New Entry'}
      footer={
        <GradientButton
          label="Save Entry"
          icon="check-circle"
          to={colors.deepAmethyst}
          disabled={!hasContent}
          onPress={() => save(false)}
        />
      }>
      <Text style={styles.private}>Private. Only you can see your journal.</Text>
      <Panel>
        <Field label="Date">
          <ValueButton
            icon="calendar-today"
            label="Change date"
            value={formatLongDate(date)}
            onPress={() => setShowPicker((v) => !v)}
          />
          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              maximumDate={new Date()}
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(event, picked) => {
                if (Platform.OS !== 'ios') setShowPicker(false);
                if (event.type === 'set' && picked) {
                  const next = new Date(picked);
                  next.setHours(date.getHours(), date.getMinutes(), 0, 0);
                  setDate(next);
                }
              }}
            />
          )}
        </Field>
        <Field label="Title">
          <TextField value={title} onChangeText={setTitle} placeholder="Give this entry a title" />
        </Field>
      </Panel>

      <Panel>
        {journalSections.map((s) => (
          <Field key={s.key} label={s.label}>
            <TextField
              value={sections[s.key]}
              onChangeText={(text) => setSections((prev) => ({ ...prev, [s.key]: text }))}
              placeholder="Write here..."
              multiline
            />
          </Field>
        ))}
      </Panel>

      <Panel>
        <Field label="Photos">
          <PhotoRow photos={photos} onChange={setPhotos} />
        </Field>
      </Panel>

      <View style={styles.draft}>
        <Chip label="Save as draft" icon="save" onPress={() => hasContent && save(true)} />
      </View>
      {existing && <DangerButton label="Delete entry" onPress={remove} />}
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  private: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  draft: {
    alignItems: 'center',
  },
}));
