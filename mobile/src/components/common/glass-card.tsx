import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius, shadow, themed } from '@/theme';

export function GlassCard({ style, ...rest }: ViewProps) {
  return <View style={[styles.card, style]} {...rest} />;
}

const styles = themed(() => StyleSheet.create({
  card: {
    backgroundColor: colors.glassFill,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.xl,
    ...shadow.sm,
  },
}));
