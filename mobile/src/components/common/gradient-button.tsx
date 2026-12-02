import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import type { IconName } from '@/types/task';
import { colors, shadow, themed, typography } from '@/theme';

type Props = {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  height?: number;
  to?: string;
  style?: ViewStyle;
};

export function GradientButton({
  label,
  icon,
  onPress,
  disabled = false,
  height = 56,
  to = colors.lavenderPulse,
  style,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { height, borderRadius: height / 2 },
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      <LinearGradient
        colors={[colors.primary, to]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[styles.fill, { borderRadius: height / 2 }]}>
        <Text style={styles.label}>{label}</Text>
        {icon && <MaterialIcons name={icon} size={20} color={colors.onPrimary} />}
      </LinearGradient>
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  button: {
    width: '100%',
    backgroundColor: colors.primary,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
  },
  fill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  label: {
    ...typography.headlineLgMobile,
    fontSize: 15,
    color: colors.onPrimary,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
}));
