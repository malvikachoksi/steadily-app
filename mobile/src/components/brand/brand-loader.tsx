import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { SteadilyMark } from '@/components/brand/steadily-mark';
import { colors } from '@/theme';

export function BrandLoader({ size = 72 }: { size?: number }) {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    pulse.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [pulse, reduced]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.55 + pulse.value * 0.45,
    transform: [{ scale: 0.92 + pulse.value * 0.08 }],
  }));

  return (
    <Animated.View accessibilityRole="progressbar" accessibilityLabel="Loading" style={style}>
      <SteadilyMark size={size} color={colors.primary} />
    </Animated.View>
  );
}
