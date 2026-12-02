import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip, ChipRow, DangerButton, PhotoRow } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import { expenseCategories } from '@/features/expenses/categories';
import { addExpense, deleteExpense, updateExpense, useExpense } from '@/store/expenses-store';
import { useActivity } from '@/store/routine-store';
import { colors, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import { paymentMethods, type ExpenseCategoryKey, type PaymentMethod } from '@/types/expense';
import { confirmDelete } from '@/utils/confirm';
import { formatRelativeDay, formatTime, fromDayKey } from '@/utils/date';

export default function AddExpenseScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; activityId?: string; date?: string; title?: string }>();
  const existing = useExpense(params.id);
  const activityId = existing?.activityId ?? params.activityId;
  const activity = useActivity(activityId);
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [amountFocused, setAmountFocused] = useState(false);
  const [category, setCategory] = useState<ExpenseCategoryKey>(existing?.category ?? (activityId ? 'food' : 'shopping'));
  const [description, setDescription] = useState(existing?.title ?? params.title ?? '');
  const [descFocused, setDescFocused] = useState(false);
  const [date, setDate] = useState(() => {
    if (existing) return new Date(existing.date);
    const now = new Date();
    if (!params.date) return now;
    const d = fromDayKey(params.date);
    d.setHours(now.getHours(), now.getMinutes(), 0, 0);
    return d;
  });
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(existing?.paymentMethod ?? 'UPI');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [receipt, setReceipt] = useState(existing?.receipt ? [existing.receipt] : []);
  const [linked, setLinked] = useState(!!activityId);

  const value = Number.parseFloat(amount.replace(',', '.'));
  const canSave = Number.isFinite(value) && value > 0;

  const save = () => {
    const cat = expenseCategories.find((c) => c.key === category) ?? expenseCategories[0];
    const expense = {
      title: description.trim() || cat.shortLabel,
      amount: Math.round(value * 100) / 100,
      currency: existing?.currency ?? 'INR',
      category,
      icon: existing?.category === category ? existing.icon : cat.icon,
      date: date.toISOString(),
      paymentMethod,
      notes: notes.trim() || undefined,
      receipt: receipt[0],
      activityId: linked ? activityId : undefined,
    };
    if (existing) updateExpense(existing.id, expense);
    else addExpense(expense);
    router.back();
  };

  const remove = () =>
    confirmDelete('Delete expense?', 'This expense will be removed from your reports.', () => {
      if (existing) deleteExpense(existing.id);
      router.back();
    });

  return (
    <View style={styles.screen}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.surface, withAlpha(colors.primaryFixedDim, 0.2), colors.surfaceVariant]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <StackHeader title={existing ? 'Edit Expense' : 'Add Expense'} />
      <KeyboardAwareScrollView
        bottomOffset={104}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + HEADER_HEIGHT + 24, paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.amountBlock}>
          <Text style={styles.overline}>Amount Spent</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currency}>₹</Text>
            <TextInput
              value={amount}
              onChangeText={(t) => setAmount(t.replace(/[^0-9.,]/g, ''))}
              onFocus={() => setAmountFocused(true)}
              onBlur={() => setAmountFocused(false)}
              placeholder="0.00"
              placeholderTextColor={colors.outlineVariant}
              keyboardType="decimal-pad"
              autoFocus={!existing}
              style={[styles.amountInput, amountFocused && { borderBottomColor: colors.primary }]}
            />
          </View>
        </View>

        <View style={styles.panel}>
          <View style={styles.field}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.categories}>
              {expenseCategories.map((c) => {
                const active = c.key === category;
                return (
                  <Pressable
                    key={c.key}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={c.label}
                    onPress={() => setCategory(c.key)}
                    style={[styles.category, active && styles.categoryActive]}>
                    <View
                      style={[
                        styles.categoryIcon,
                        { backgroundColor: active ? colors.primary : c.bg },
                      ]}>
                      <MaterialIcons
                        name={c.icon}
                        size={20}
                        color={active ? colors.onPrimary : c.fg}
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[styles.categoryLabel, active && styles.categoryLabelActive]}>
                      {c.shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <View style={[styles.inputPill, descFocused && { borderColor: withAlpha(colors.primary, 0.5) }]}>
              <MaterialIcons name="edit" size={20} color={colors.onSurfaceVariant} />
              <TextInput
                value={description}
                onChangeText={setDescription}
                onFocus={() => setDescFocused(true)}
                onBlur={() => setDescFocused(false)}
                placeholder="What was this for?"
                placeholderTextColor={colors.outline}
                style={styles.textInput}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Date and time</Text>
            <View style={styles.dateRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pick date"
                onPress={() => setPicker((p) => (p === 'date' ? null : 'date'))}
                style={[styles.inputPill, styles.dateCell]}>
                <MaterialIcons name="calendar-today" size={16} color={colors.primary} />
                <Text style={styles.dateText} numberOfLines={1}>
                  {formatRelativeDay(date).split(',')[0]}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pick time"
                onPress={() => setPicker((p) => (p === 'time' ? null : 'time'))}
                style={[styles.inputPill, styles.dateCell]}>
                <MaterialIcons name="schedule" size={16} color={colors.primary} />
                <Text style={styles.dateText}>{formatTime(date)}</Text>
              </Pressable>
            </View>
            {picker && (
              <DateTimePicker
                value={date}
                mode={picker}
                maximumDate={picker === 'date' ? new Date() : undefined}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, picked) => {
                  if (Platform.OS !== 'ios') setPicker(null);
                  if (event.type === 'set' && picked) setDate(picked);
                }}
              />
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Payment method</Text>
            <ChipRow>
              {paymentMethods.map((m) => (
                <Chip key={m} label={m} active={m === paymentMethod} onPress={() => setPaymentMethod(m)} />
              ))}
            </ChipRow>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Notes</Text>
            <View style={styles.inputPill}>
              <MaterialIcons name="notes" size={20} color={colors.onSurfaceVariant} />
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Optional"
                placeholderTextColor={colors.outline}
                style={styles.textInput}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Receipt</Text>
            <PhotoRow photos={receipt} onChange={setReceipt} max={1} capture />
          </View>

          {activity && (
            <View style={styles.field}>
              <Text style={styles.label}>Linked activity</Text>
              <ChipRow>
                <Chip
                  label={activity.title}
                  icon={linked ? 'link' : 'link-off'}
                  active={linked}
                  onPress={() => setLinked((v) => !v)}
                />
              </ChipRow>
            </View>
          )}
        </View>

        {existing && <DangerButton label="Delete expense" onPress={remove} />}
      </KeyboardAwareScrollView>

      <KeyboardStickyView style={styles.footerDock} offset={{ closed: 0, opened: insets.bottom }}>
        <LinearGradient
          colors={[withAlpha(colors.surfaceVariant, 0), colors.surfaceVariant]}
          style={[styles.footer, { paddingBottom: insets.bottom + spacing.safeArea }]}>
          <GradientButton
            label={existing ? 'Save Changes' : 'Save Expense'}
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
    gap: spacing.stackLg,
  },
  amountBlock: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
  },
  overline: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  currency: {
    ...typography.headlineLgMobile,
    color: withAlpha(colors.onSurface, 0.5),
    marginTop: 8,
    marginRight: 4,
  },
  amountInput: {
    ...typography.displayLgMobile,
    fontSize: 34,
    lineHeight: 40,
    color: colors.onSurface,
    width: 200,
    textAlign: 'center',
    paddingVertical: 0,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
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
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  category: {
    width: '23%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  categoryActive: {
    backgroundColor: colors.primaryFixed,
    borderColor: withAlpha(colors.primary, 0.3),
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    ...typography.labelSm,
    fontSize: 10,
    color: colors.onSurface,
  },
  categoryLabelActive: {
    color: colors.primary,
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
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dateCell: {
    flex: 1,
    minWidth: 0,
  },
  dateText: {
    ...typography.bodyMd,
    color: colors.onSurface,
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
