import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

export function CaptureFlash({ onComplete }: { onComplete?: () => void }) {
  const opacity = useSharedValue(1);
  const [isRendered, setIsRendered] = useState(true);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(0, { duration: 200 }, () => {
        runOnJS(setIsRendered)(false);
        if (onComplete) runOnJS(onComplete)();
      })
    );
  }, [opacity, onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!isRendered) return null;

  return <Animated.View style={[styles.flash, animatedStyle]} />;
}

const styles = StyleSheet.create({
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    zIndex: 999,
  },
});
