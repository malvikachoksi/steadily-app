import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { themed } from '@/theme';

type Props = {
  color: string;
  size: number;
  opacity?: number;
  style?: ViewStyle;
};

export function AmbientGlow({ color, size, opacity = 0.2, style }: Props) {
  const id = `glow-${color.replace(/[^a-z0-9]/gi, '')}-${size}`;

  return (
    <View pointerEvents="none" style={[styles.wrap, { width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  wrap: {
    position: 'absolute',
  },
}));
