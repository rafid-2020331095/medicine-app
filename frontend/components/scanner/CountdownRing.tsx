import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { COUNTDOWN_SECONDS } from '../../constants/config';

interface Props {
  value: number;
}

// Expanding radar pulse ring
function PulseRing({ delay, color }: { delay: number; color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 1800, easing: Easing.out(Easing.ease) }),
        -1,
        false
      )
    );
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.3, 1.8]) }],
    opacity: interpolate(progress.value, [0, 0.4, 1], [0.6, 0.3, 0]),
    borderColor: color,
  }));

  return <Animated.View style={[styles.pulseRing, animatedStyle]} />;
}

export function CountdownRing({ value }: Props) {
  const numberScale = useSharedValue(0.5);
  const numberOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0.4);
  const colorProgress = useSharedValue(0);
  const progress = useSharedValue(1);

  // Overall progress bar (1 → 0 over total countdown)
  useEffect(() => {
    progress.value = withTiming(0, {
      duration: COUNTDOWN_SECONDS * 1000,
      easing: Easing.linear,
    });
  }, [progress]);

  // Bounce-in on every number change
  useEffect(() => {
    numberScale.value = 0.3;
    numberOpacity.value = 0;

    numberScale.value = withSpring(1, { damping: 8, stiffness: 180 });
    numberOpacity.value = withTiming(1, { duration: 200 });

    // Pulsing glow
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 400 }),
        withTiming(0.25, { duration: 400 })
      ),
      -1,
      true
    );

    // Color progression
    const fraction = 1 - (value - 1) / (COUNTDOWN_SECONDS - 1);
    colorProgress.value = withTiming(fraction, { duration: 300 });
  }, [value, numberScale, numberOpacity, glowOpacity, colorProgress]);

  const numberStyle = useAnimatedStyle(() => ({
    transform: [{ scale: numberScale.value }],
    opacity: numberOpacity.value,
    color: interpolateColor(
      colorProgress.value,
      [0, 0.5, 1],
      [Colors.primary, Colors.warning, Colors.ringRed]
    ),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    backgroundColor: interpolateColor(
      colorProgress.value,
      [0, 0.5, 1],
      [Colors.primaryGlow, '#F59E0B40', '#EF444440']
    ),
    transform: [{ scale: interpolate(glowOpacity.value, [0.25, 0.7], [1, 1.15]) }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
    backgroundColor: interpolateColor(
      colorProgress.value,
      [0, 0.5, 1],
      [Colors.primary, Colors.warning, Colors.ringRed]
    ),
  }));

  const ringColor =
    value === COUNTDOWN_SECONDS
      ? Colors.primary
      : value === 1
      ? Colors.ringRed
      : Colors.warning;

  if (value === 0) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Expanding radar pulses */}
      <PulseRing delay={0} color={ringColor} />
      <PulseRing delay={600} color={ringColor} />
      <PulseRing delay={1200} color={ringColor} />

      {/* Glow backdrop */}
      <Animated.View style={[styles.glowCircle, glowStyle]} />

      {/* Inner glass circle */}
      <View style={styles.innerCircle}>
        <Animated.Text style={[styles.number, numberStyle]}>
          {value}
        </Animated.Text>
      </View>

      {/* Bottom progress bar */}
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, barStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  pulseRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
  },
  glowCircle: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  innerCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  number: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 56,
    textAlign: 'center',
  },
  barTrack: {
    position: 'absolute',
    bottom: '18%',
    width: 140,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
});
