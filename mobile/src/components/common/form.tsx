import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import { colors, fontFamily, radius, shadow, spacing, themed, typography, withAlpha } from '@/theme';
import type { IconName } from '@/types/task';

const FOOTER_SPACE = 104;

export function FormScreen({
  title,
  right,
  footer,
  children,
}: {
  title: string;
  right?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.surface, withAlpha(colors.primaryFixedDim, 0.2), colors.surfaceVariant]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <StackHeader title={title} right={right} />
      {/* Scrolls the focused field into view above the keyboard and the footer */}
      <KeyboardAwareScrollView
        bottomOffset={footer ? FOOTER_SPACE : 24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + HEADER_HEIGHT + 20,
            paddingBottom: insets.bottom + (footer ? 120 : 32),
          },
        ]}
        showsVerticalScrollIndicator={false}>
        {children}
      </KeyboardAwareScrollView>
      {footer && (
        // Rides on top of the keyboard; the home-indicator inset is dropped while it is open
        <KeyboardStickyView style={styles.footer} offset={{ closed: 0, opened: insets.bottom }}>
          <LinearGradient
            colors={[withAlpha(colors.surfaceVariant, 0), colors.surfaceVariant]}
            style={[styles.footerFill, { paddingBottom: insets.bottom + spacing.safeArea }]}>
            {footer}
          </LinearGradient>
        </KeyboardStickyView>
      )}
    </View>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export function TextField({ multiline, style, ...rest }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.outline}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      style={[styles.input, multiline && styles.inputMultiline, style]}
      {...rest}
    />
  );
}

export function ValueButton({
  icon,
  value,
  onPress,
  label,
}: {
  icon: IconName;
  value: string;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.value}>
      <MaterialIcons name={icon} size={18} color={colors.primary} />
      <Text style={styles.valueText} numberOfLines={1}>
        {value}
      </Text>
      <MaterialIcons name="chevron-right" size={20} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

export function Chip({
  label,
  icon,
  active,
  onPress,
  danger,
}: {
  label: string;
  icon?: IconName;
  active?: boolean;
  onPress?: () => void;
  danger?: boolean;
}) {
  const fg = active ? colors.onPrimary : danger ? colors.error : colors.onSurface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}>
      {icon && <MaterialIcons name={icon} size={16} color={fg} />}
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <View style={styles.chipRow}>{children}</View>;
}

export function DangerButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.danger}>
      <MaterialIcons name="delete-outline" size={20} color={colors.error} />
      <Text style={styles.dangerText}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  onPress,
}: {
  icon: IconName;
  title: string;
  text: string;
  onPress?: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={!onPress} onPress={onPress} style={styles.empty}>
      <MaterialIcons name={icon} size={32} color={colors.primaryContainer} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </Pressable>
  );
}

export async function pickImage() {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
  return result.canceled ? undefined : result.assets[0].uri;
}

export async function takeOrPickImage() {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
  const camera = await ImagePicker.requestCameraPermissionsAsync();
  try {
    if (camera.granted) {
      const result = await ImagePicker.launchCameraAsync(options);
      return result.canceled ? undefined : result.assets[0].uri;
    }
  } catch {
    // Simulators have no camera; fall back to the library below
  }
  return pickImage();
}

export function PhotoRow({
  photos,
  onChange,
  max = 6,
  capture = false,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
  max?: number;
  capture?: boolean;
}) {
  const add = async () => {
    const uri = await (capture ? takeOrPickImage() : pickImage());
    if (uri && !photos.includes(uri)) onChange([...photos, uri]);
  };
  return (
    <View style={styles.photos}>
      {photos.map((uri) => (
        <View key={uri} style={styles.photo}>
          <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove photo"
            hitSlop={6}
            onPress={() => onChange(photos.filter((p) => p !== uri))}
            style={styles.photoRemove}>
            <MaterialIcons name="close" size={14} color={colors.onPrimary} />
          </Pressable>
        </View>
      ))}
      {photos.length < max && (
        <Pressable accessibilityRole="button" accessibilityLabel="Add photo" onPress={add} style={[styles.photo, styles.photoAdd]}>
          <MaterialIcons name="add-a-photo" size={22} color={colors.secondary} />
        </Pressable>
      )}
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
    gap: 18,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  footerFill: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.marginMobile,
  },
  panel: {
    gap: 18,
    padding: 18,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.sm,
  },
  field: {
    gap: 8,
  },
  label: {
    ...typography.labelSm,
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  input: {
    ...typography.bodyMd,
    color: colors.onSurface,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  inputMultiline: {
    minHeight: 92,
    paddingVertical: 12,
  },
  value: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  valueText: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
    fontSize: 12,
  },
  danger: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerText: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.error,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
    gap: 6,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  emptyTitle: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
  emptyText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  photoAdd: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
