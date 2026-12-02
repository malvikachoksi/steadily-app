import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BRAND, MARK_DOT, MARK_LENGTH, MARK_PATH, MARK_STROKE } from '@/components/brand/steadily-mark';
import { fontFamily } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const STAGE = 200;
const UNIT = STAGE / 100;
const DOT_SIZE = MARK_DOT.r * 2 * UNIT;
const GLOW_SIZE = 36 * UNIT;
const NAME = 'Steadily';

// Four steps in the logo's 100×100 space, rising to where the sun sits in the mark
const STAIRS = 'M 14 84 H 32 V 66 H 50 V 48 H 68 V 30 H 86';
const STAIRS_LENGTH = 18 * 7;
const STAIRS_STROKE = 6;
const DOT_R = 5.5;
const STEPS = [84, 66, 48, 30].map((tread, i) => ({
  x: 23 + 18 * i,
  y: tread - STAIRS_STROKE / 2 - DOT_R,
}));
const HOP = 260;
const REST = 40;
const DROP = 300;

function Letter({ char, index, progress }: { char: string; index: number; progress: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const start = index * 0.08;
    const t = Math.min(1, Math.max(0, (progress.value - start) / 0.44));
    return { opacity: t, transform: [{ translateY: 14 * (1 - t) }] };
  });
  return <Animated.Text style={[styles.letter, style]}>{char}</Animated.Text>;
}

// Name, then the S, then the sun climbing the steps: one steady step at a time
export function LaunchAnimation({ onDone }: { onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const [started, setStarted] = useState(false);
  const letters = useSharedValue(0);
  const word = useSharedValue(1);
  const mark = useSharedValue(0);
  const markFade = useSharedValue(1);
  const stairs = useSharedValue(0);
  const dotX = useSharedValue(MARK_DOT.cx);
  const dotY = useSharedValue(MARK_DOT.cy);
  const dotR = useSharedValue(0);
  const glow = useSharedValue(0);
  const tagline = useSharedValue(0);
  const screen = useSharedValue(1);

  const start = () => {
    if (started) return;
    setStarted(true);
    SplashScreen.hideAsync().catch(() => {});
    const finish = () => {
      'worklet';
      scheduleOnRN(onDone);
    };

    if (reduceMotion) {
      const top = STEPS[STEPS.length - 1];
      word.value = 0;
      markFade.value = 0;
      stairs.value = 1;
      dotX.value = top.x;
      dotY.value = top.y;
      dotR.value = DOT_R;
      glow.value = 1;
      tagline.value = 1;
      screen.value = withDelay(700, withTiming(0, { duration: 250 }, finish));
      return;
    }

    letters.value = withTiming(1, {
      duration: 550,
      easing: Easing.out(Easing.cubic),
    });
    word.value = withDelay(1000, withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) }));

    mark.value = withDelay(1100, withTiming(1, { duration: 450, easing: Easing.inOut(Easing.cubic) }));
    // Delays sit outside sequences: on web a sequence that opens with a delay jumps straight to its end values
    dotR.value = withDelay(
      1500,
      withSequence(
        withTiming(MARK_DOT.r * 1.35, { duration: 160, easing: ease }),
        withTiming(MARK_DOT.r, { duration: 160 }),
        withTiming(MARK_DOT.r, { duration: 30 }),
        withTiming(DOT_R, { duration: 200 }),
      ),
    );

    markFade.value = withDelay(1850, withTiming(0, { duration: 300 }));
    stairs.value = withDelay(1850, withTiming(1, { duration: 420, easing: Easing.inOut(Easing.cubic) }));

    // The sun drops to the first step, then hops up one step at a time
    const first = STEPS[0];
    const xs = [withTiming(first.x, { duration: DROP, easing: Easing.inOut(Easing.cubic) })];
    const ys = [withTiming(first.y, { duration: DROP, easing: Easing.in(Easing.quad) })];
    STEPS.slice(1).forEach((step, i) => {
      const from = STEPS[i];
      xs.push(withTiming(from.x, { duration: REST }), withTiming(step.x, { duration: HOP, easing: Easing.linear }));
      ys.push(
        withTiming(from.y, { duration: REST }),
        withTiming(Math.min(from.y, step.y) - 12, { duration: HOP / 2, easing: Easing.out(Easing.quad) }),
        withTiming(step.y, { duration: HOP / 2, easing: Easing.in(Easing.quad) }),
      );
    });
    dotX.value = withDelay(1900, withSequence(...xs));
    dotY.value = withDelay(1900, withSequence(...ys));
    const climbed = 1900 + DROP + (STEPS.length - 1) * (REST + HOP);

    glow.value = withDelay(climbed, withTiming(1, { duration: 450, easing: ease }));
    tagline.value = withDelay(climbed - 100, withTiming(1, { duration: 400, easing: ease }));
    screen.value = withDelay(climbed + 650, withTiming(0, { duration: 320, easing: Easing.in(Easing.quad) }, finish));
  };

  const wordStyle = useAnimatedStyle(() => ({
    opacity: word.value,
    transform: [{ scale: interpolate(word.value, [0, 1], [0.92, 1]) }],
  }));
  const markProps = useAnimatedProps(() => ({
    strokeDashoffset: MARK_LENGTH * (1 - mark.value),
    // A round cap still paints at the start of a fully hidden dash
    strokeOpacity: mark.value > 0 ? markFade.value : 0,
  }));
  const stairsProps = useAnimatedProps(() => ({
    strokeDashoffset: STAIRS_LENGTH * (1 - stairs.value),
    strokeOpacity: stairs.value > 0 ? 1 : 0,
  }));
  // Plain views on top of the SVG: transforms animate reliably on every platform, SVG circle props do not
  const dotStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: dotX.value * UNIT - DOT_SIZE / 2 },
      { translateY: dotY.value * UNIT - DOT_SIZE / 2 },
      { scale: dotR.value / MARK_DOT.r },
    ],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.22 * glow.value,
    transform: [
      { translateX: dotX.value * UNIT - GLOW_SIZE / 2 },
      { translateY: dotY.value * UNIT - GLOW_SIZE / 2 },
      { scale: glow.value },
    ],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: tagline.value,
    transform: [{ translateY: 10 * (1 - tagline.value) }],
  }));
  const screenStyle = useAnimatedStyle(() => ({ opacity: screen.value }));

  return (
    <Animated.View pointerEvents="none" style={[styles.overlay, screenStyle]} onLayout={start}>
      <View style={styles.stage}>
        <Animated.View style={[styles.glow, glowStyle]} />
        <Svg width={STAGE} height={STAGE} viewBox="0 0 100 100">
          <AnimatedPath
            d={STAIRS}
            fill="none"
            stroke="#ffffff"
            strokeWidth={STAIRS_STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[STAIRS_LENGTH, STAIRS_LENGTH]}
            strokeOpacity={0}
            animatedProps={stairsProps}
          />
          <AnimatedPath
            d={MARK_PATH}
            fill="none"
            stroke="#ffffff"
            strokeWidth={MARK_STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[MARK_LENGTH, MARK_LENGTH]}
            strokeOpacity={0}
            animatedProps={markProps}
          />
        </Svg>
        <Animated.View style={[styles.dot, dotStyle]} />
      </View>

      <Animated.View style={[styles.word, wordStyle]}>
        {NAME.split('').map((char, i) => (
          <Letter key={i} char={char} index={i} progress={letters} />
        ))}
      </Animated.View>

      <View style={styles.taglineWrap}>
        <Animated.Text style={[styles.tagline, taglineStyle]}>One steady step at a time.</Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.night,
  },
  stage: {
    width: STAGE,
    height: STAGE,
  },
  dot: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: BRAND.sun,
  },
  glow: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: GLOW_SIZE,
    height: GLOW_SIZE,
    borderRadius: GLOW_SIZE / 2,
    backgroundColor: BRAND.sun,
    opacity: 0,
  },
  word: {
    position: 'absolute',
    flexDirection: 'row',
  },
  letter: {
    fontFamily: fontFamily.bold,
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: -1,
    color: '#ffffff',
  },
  taglineWrap: {
    position: 'absolute',
    top: '50%',
    marginTop: STAGE / 2 + 8,
    alignItems: 'center',
  },
  tagline: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.8)',
  },
});
