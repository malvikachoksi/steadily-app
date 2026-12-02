import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet } from 'react-native';

import type { IconName } from '@/types/task';
import { colors, shadow, themed } from '@/theme';

type Props = {
  onPress?: () => void;
  bottom: number;
  icon?: IconName;
  label?: string;
  size?: number;
  to?: string;
};

export function Fab({
  onPress,
  bottom,
  icon = 'add',
  label = 'Add task',
  size = 56,
  to = colors.deepAmethyst,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { bottom, width: size, height: size, borderRadius: size / 2 },
        pressed && styles.pressed,
      ]}>
      <LinearGradient
        colors={[colors.primary, to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { borderRadius: size / 2 }]}>
        <MaterialIcons name={icon} size={24} color={colors.onPrimary} />
      </LinearGradient>
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  button: {
    position: 'absolute',
    right: 20,
    backgroundColor: colors.primary,
    zIndex: 40,
    ...shadow.xl,
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
}));
