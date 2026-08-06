import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';

interface Props {
  label: string;
  value: string;
  iconName: keyof typeof Ionicons.glyphMap;
  isPrimary?: boolean;
}

export function MedicineInfoRow({ label, value, iconName, isPrimary }: Props) {
  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, isPrimary && styles.primaryIcon]}>
        <Ionicons
          name={iconName}
          size={isPrimary ? 24 : 20}
          color={isPrimary ? Colors.white : Colors.primary}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, isPrimary && styles.primaryValue]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryGlow,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  primaryIcon: {
    backgroundColor: Colors.primary,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: Typography.size.label,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  value: {
    fontSize: Typography.size.body,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.textPrimary,
  },
  primaryValue: {
    fontSize: Typography.size.h1,
    fontFamily: Typography.fontFamily.bold,
  },
});
