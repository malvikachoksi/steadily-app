import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, themed, typography } from '@/theme';

type Props = {
  progress: number;
  size?: number;
  strokeWidth?: number;
};

export function ProgressRing({ progress, size = 64, strokeWidth = 5 }: Props) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const percent = Math.round(progress * 100);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.surfaceVariant}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.primary}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference * progress} ${circumference}`}
          fill="none"
        />
      </Svg>
      <Text style={styles.label}>
        {percent}
        <Text style={styles.percent}>%</Text>
      </Text>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  label: {
    ...typography.headlineLgMobile,
    position: 'absolute',
    color: colors.primary,
    fontSize: 16,
  },
  percent: {
    fontSize: 10,
  },
}));
