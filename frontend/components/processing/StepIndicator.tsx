import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';

interface Props {
  label: string;
  status: 'pending' | 'active' | 'done';
}

function Spinner() {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
      false
    );
  }, [rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Ionicons name="sync" size={20} color={Colors.primary} />
    </Animated.View>
  );
}

export function StepIndicator({ label, status }: Props) {
  const translateX = useSharedValue(-20);
  const opacity = useSharedValue(0.5);
  const checkScale = useSharedValue(0);

  useEffect(() => {
    if (status !== 'pending') {
      translateX.value = withTiming(0, { duration: 400 });
      opacity.value = withTiming(1, { duration: 400 });
    }
    if (status === 'done') {
      checkScale.value = withSpring(1, { damping: 10, stiffness: 200 });
    }
  }, [status, translateX, opacity, checkScale]);

  const animatedRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedRowStyle]}>
      <Ionicons
        name="sparkles"
        size={16}
        color={status === 'pending' ? Colors.textMuted : Colors.primary}
        style={styles.icon}
      />
      <Text
        style={[
          styles.label,
          { color: status === 'pending' ? Colors.textMuted : Colors.textPrimary },
        ]}
      >
        {label}
      </Text>
      <View style={styles.statusContainer}>
        {status === 'active' && <Spinner />}
        {status === 'done' && (
          <Animated.View style={checkAnimatedStyle}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  icon: {
    marginRight: 12,
  },
  label: {
    flex: 1,
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.body,
  },
  statusContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
