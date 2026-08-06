import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';

interface Props {
  label: string;
  status: 'success' | 'warning' | 'error' | 'default';
}

export function StatusChip({ label, status }: Props) {
  const getColor = () => {
    switch (status) {
      case 'success':
        return Colors.success;
      case 'warning':
        return Colors.warning;
      case 'error':
        return Colors.error;
      default:
        return Colors.textMuted;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getColor() }]}>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  label: {
    color: Colors.white,
    fontSize: 11,
    fontFamily: Typography.fontFamily.semiBold,
  },
});
