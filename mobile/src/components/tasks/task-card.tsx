import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { statusStyle } from '@/features/tasks/categories';
import type { DailyActivity } from '@/types/routine';
import { formatClock } from '@/utils/date';
import { colors, fontFamily, radius, shadow, themed, typography } from '@/theme';

const toneColor = themed(() => ({
  primary: { fg: colors.primary, bg: colors.primaryFixed },
  secondary: { fg: colors.secondary, bg: colors.secondaryFixed },
  tertiary: { fg: colors.tertiary, bg: colors.tertiaryFixed },
}));

type Props = {
  task: DailyActivity;
  last?: boolean;
  onPress?: () => void;
  onToggle?: () => void;
};

export function TaskCard({ task, last = false, onPress, onToggle }: Props) {
  const tone = toneColor[task.tone];
  const status = statusStyle[task.status];
  const checked = task.status === 'completed';

  // Static styles only: Android rendered stale/blank cards when style flipped on press or tick
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel={`Mark ${task.title} complete`}
          hitSlop={12}
          onPress={onToggle}>
          {task.status === 'pending' ? (
            <View style={styles.unchecked} />
          ) : (
            <View style={[styles.checked, { backgroundColor: status.fg }]}>
              <MaterialIcons name={status.icon} size={14} color={colors.onPrimary} />
            </View>
          )}
        </Pressable>
        {!last && <View style={styles.line} />}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${task.title}`}
        onPress={onPress}
        style={styles.card}>
        <View style={[styles.iconBox, { backgroundColor: tone.bg }]}>
          <MaterialIcons name={task.icon} size={22} color={tone.fg} />
        </View>

        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {task.title}
          </Text>
          <Text
            style={[styles.description, task.status !== 'pending' && { color: status.fg }]}
            numberOfLines={1}>
            {task.status === 'pending' ? task.description : status.label}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.time}>
          <MaterialIcons name="schedule" size={18} color={colors.onSurfaceVariant} />
          <Text style={styles.timeText}>{formatClock(task.startTime)}</Text>
          {!!task.startTime && !!task.endTime && (
            <Text style={styles.timeText}>by {formatClock(task.endTime)}</Text>
          )}
        </View>
      </Pressable>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  rail: {
    width: 22,
    alignItems: 'center',
    paddingTop: 32,
  },
  line: {
    flex: 1,
    marginTop: 6,
    marginBottom: -40,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant,
  },
  checked: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unchecked: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.outline,
    backgroundColor: colors.surfaceContainerLowest,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    ...shadow.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
    marginBottom: 2,
  },
  description: {
    ...typography.bodyMd,
    color: colors.outline,
  },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.cardBorder,
  },
  time: {
    alignItems: 'center',
    gap: 4,
    minWidth: 52,
  },
  timeText: {
    ...typography.labelSm,
    color: colors.outline,
  },
}));
