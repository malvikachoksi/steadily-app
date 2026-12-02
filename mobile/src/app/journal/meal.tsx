import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientButton } from '@/components/common/gradient-button';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import { mealRatings, mealTypes, type Meal } from '@/features/journal/mock-journal';
import { addMeal, deleteMeal, updateMeal, useMeal } from '@/store/meals-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import { formatTime, todayKey } from '@/utils/date';

// Meals store time as "8:15 AM"; turn it back into a Date for the picker
function parseTime(value: string | undefined) {
  const d = new Date();
  const match = value?.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  if (!match) return d;
  const hour = (Number(match[1]) % 12) + (match[3] === 'PM' ? 12 : 0);
  d.setHours(hour, Number(match[2]), 0, 0);
  return d;
}

function defaultMealType(date: Date) {
  const h = date.getHours();
  if (h < 11) return 'Breakfast';
  if (h < 16) return 'Lunch';
  if (h < 19) return 'Snack';
  return 'Dinner';
}

export default function MealScreen() {
  const insets = useSafeAreaInsets();
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>();
  const existing = useMeal(id);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [time, setTime] = useState(() => parseTime(existing?.time));
  const [mealType, setMealType] = useState(() => existing?.meal ?? defaultMealType(new Date()));
  const [rating, setRating] = useState<Meal['rating']>(existing?.rating ?? 'Good');
  const [showPicker, setShowPicker] = useState(false);

  const canSave = title.trim().length > 0;

  const save = () => {
    const type = mealTypes.find((m) => m.label === mealType) ?? mealTypes[0];
    const meal = {
      title: title.trim(),
      meal: type.label,
      icon: type.icon,
      time: formatTime(time),
      rating,
      date: existing?.date ?? date ?? todayKey(),
    };
    if (existing) updateMeal(existing.id, meal);
    else addMeal(meal);
    router.back();
  };

  const remove = () => {
    if (existing) deleteMeal(existing.id);
    router.back();
  };

  return (
    <View style={styles.screen}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.surface, withAlpha(colors.primaryFixedDim, 0.2), colors.surfaceVariant]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <StackHeader title={existing ? 'Edit Meal' : 'Add Meal'} />
      <KeyboardAwareScrollView
        bottomOffset={104}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + HEADER_HEIGHT + 24,
            paddingBottom: insets.bottom + 120,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.panel}>
          <View style={styles.field}>
            <Text style={styles.label}>Meal</Text>
            <View style={styles.types}>
              {mealTypes.map((m) => {
                const active = m.label === mealType;
                return (
                  <Pressable
                    key={m.label}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={m.label}
                    onPress={() => setMealType(m.label)}
                    style={[styles.type, active && styles.typeActive]}>
                    <View
                      style={[
                        styles.typeIcon,
                        {
                          backgroundColor: active ? colors.primary : colors.primaryFixed,
                        },
                      ]}>
                      <MaterialIcons
                        name={m.icon}
                        size={20}
                        color={active ? colors.onPrimary : colors.primary}
                      />
                    </View>
                    <Text style={[styles.typeLabel, active && { color: colors.primary }]}>{m.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.field}>
            <Text style={styles.label}>What did you eat?</Text>
            <View style={styles.inputPill}>
              <MaterialIcons name="restaurant" size={20} color={colors.onSurfaceVariant} />
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Dal, Roti & Sabzi"
                placeholderTextColor={colors.outline}
                autoFocus={!existing}
                style={styles.textInput}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Time</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pick time"
              onPress={() => setShowPicker((v) => !v)}
              style={[styles.inputPill, { justifyContent: 'space-between' }]}>
              <View style={styles.inline}>
                <MaterialIcons name="schedule" size={20} color={colors.primary} />
                <Text style={styles.valueText}>{formatTime(time)}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={colors.onSurfaceVariant} />
            </Pressable>
            {showPicker && (
              <DateTimePicker
                value={time}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, picked) => {
                  if (Platform.OS !== 'ios') setShowPicker(false);
                  if (event.type === 'set' && picked) setTime(picked);
                }}
              />
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>How did it feel?</Text>
            <View style={styles.inline}>
              {mealRatings.map((r) => {
                const active = r === rating;
                return (
                  <Pressable
                    key={r}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => setRating(r)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && { color: colors.onPrimary }]}>{r}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {existing && (
          <Pressable accessibilityRole="button" onPress={remove} style={styles.deleteButton}>
            <MaterialIcons name="delete-outline" size={20} color={colors.error} />
            <Text style={styles.deleteText}>Delete meal</Text>
          </Pressable>
        )}
      </KeyboardAwareScrollView>

      <KeyboardStickyView style={styles.footerDock} offset={{ closed: 0, opened: insets.bottom }}>
        <LinearGradient
          colors={[withAlpha(colors.surfaceVariant, 0), colors.surfaceVariant]}
          style={[styles.footer, { paddingBottom: insets.bottom + spacing.safeArea }]}>
          <GradientButton
            label={existing ? 'Save Changes' : 'Add Meal'}
            icon="check-circle"
            to={colors.deepAmethyst}
            disabled={!canSave}
            onPress={save}
          />
        </LinearGradient>
      </KeyboardStickyView>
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
    gap: 20,
  },
  panel: {
    gap: 20,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.md,
  },
  field: {
    gap: 10,
  },
  label: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  types: {
    flexDirection: 'row',
    gap: 8,
  },
  type: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  typeActive: {
    backgroundColor: colors.primaryFixed,
    borderColor: withAlpha(colors.primary, 0.3),
  },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeLabel: {
    ...typography.labelSm,
    fontSize: 10,
    color: colors.onSurface,
  },
  divider: {
    height: 1,
    backgroundColor: colors.cardBorder,
  },
  inputPill: {
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textInput: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
    paddingVertical: 0,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  valueText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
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
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  deleteButton: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
  },
  deleteText: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.error,
  },
  footerDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  footer: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.marginMobile,
  },
}));
