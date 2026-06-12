import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

export default function SubjectChip({ name, color, size = 'medium' }) {
  const sizeStyles = {
    small: { dot: 5, fontSize: 11, paddingH: 6, paddingV: 2 },
    medium: { dot: 7, fontSize: 12, paddingH: 10, paddingV: 4 },
    large: { dot: 9, fontSize: 14, paddingH: 12, paddingV: 6 },
  };

  const s = sizeStyles[size] || sizeStyles.medium;

  return (
    <View style={[styles.chip, { paddingHorizontal: s.paddingH, paddingVertical: s.paddingV, backgroundColor: color + '18' }]}>
      <View style={[styles.dot, { width: s.dot, height: s.dot, borderRadius: s.dot / 2, backgroundColor: color }]} />
      <Text style={[styles.text, { fontSize: s.fontSize, color }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
  },
  dot: {
    marginRight: 5,
  },
  text: {
    fontWeight: '600',
  },
});
