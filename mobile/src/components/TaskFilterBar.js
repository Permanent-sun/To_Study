import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export default function TaskFilterBar({
  subjects = [],
  selectedSubject,
  selectedStatus,
  onSubjectChange,
  onStatusChange,
}) {
  const statusOptions = [
    { id: null, label: '全部' },
    { id: 0, label: '待完成' },
    { id: 1, label: '已完成' },
  ];

  return (
    <View style={styles.container}>
      {/* 状态筛选 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusRow}>
        {statusOptions.map((option) => (
          <TouchableOpacity
            key={option.id ?? 'all'}
            style={[
              styles.statusChip,
              selectedStatus === option.id && styles.statusChipActive,
            ]}
            onPress={() => onStatusChange?.(option.id)}
          >
            <Text style={[
              styles.statusChipText,
              selectedStatus === option.id && styles.statusChipTextActive,
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* 科目筛选 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectRow}>
        <TouchableOpacity
          style={[
            styles.subjectChip,
            !selectedSubject && styles.subjectChipActive,
          ]}
          onPress={() => onSubjectChange?.(null)}
        >
          <Ionicons name="grid" size={14} color={!selectedSubject ? COLORS.surface : COLORS.textSecondary} />
          <Text style={[
            styles.subjectChipText,
            !selectedSubject && styles.subjectChipTextActive,
          ]}>
            全部科目
          </Text>
        </TouchableOpacity>

        {subjects.map((subject) => (
          <TouchableOpacity
            key={subject.id}
            style={[
              styles.subjectChip,
              selectedSubject === subject.id && { backgroundColor: subject.color + '20', borderColor: subject.color },
            ]}
            onPress={() => onSubjectChange?.(subject.id)}
          >
            <View style={[styles.dot, { backgroundColor: subject.color }]} />
            <Text style={[
              styles.subjectChipText,
              selectedSubject === subject.id && { color: subject.color },
            ]}>
              {subject.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  statusRow: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  subjectRow: {
    paddingHorizontal: 16,
  },
  statusChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceVariant,
    marginRight: 8,
  },
  statusChipActive: {
    backgroundColor: COLORS.primary,
  },
  statusChipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  statusChipTextActive: {
    color: COLORS.surface,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceVariant,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  subjectChipActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  subjectChipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  subjectChipTextActive: {
    color: COLORS.primary,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
});
