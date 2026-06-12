import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../constants/colors';
import { PRIORITY_COLORS } from '../constants/config';

export default function TaskCard({ task, onToggle, onPress, onLongPress }) {
  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle?.(task.id);
  };

  const handlePress = () => {
    onPress?.(task);
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLongPress?.(task);
  };

  const isCompleted = task.is_completed === 1;

  return (
    <TouchableOpacity
      style={[styles.container, isCompleted && styles.completedContainer]}
      onPress={handlePress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
    >
      {/* 优先级颜色条 */}
      <View style={[styles.priorityStrip, { backgroundColor: PRIORITY_COLORS[task.priority] || PRIORITY_COLORS[2] }]} />

      {/* 完成复选框 */}
      <TouchableOpacity style={styles.checkbox} onPress={handleToggle}>
        <Ionicons
          name={isCompleted ? 'checkbox' : 'square-outline'}
          size={26}
          color={isCompleted ? COLORS.success : COLORS.textLight}
        />
      </TouchableOpacity>

      {/* 任务信息 */}
      <View style={styles.content}>
        <Text style={[styles.title, isCompleted && styles.completedTitle]} numberOfLines={2}>
          {task.title}
        </Text>
        <View style={styles.meta}>
          {task.subject_name && (
            <View style={[styles.subjectChip, { backgroundColor: task.subject_color + '20' }]}>
              <View style={[styles.subjectDot, { backgroundColor: task.subject_color }]} />
              <Text style={[styles.subjectText, { color: task.subject_color }]}>
                {task.subject_name}
              </Text>
            </View>
          )}
          {task.note ? (
            <Text style={styles.note} numberOfLines={1}>
              {task.note}
            </Text>
          ) : null}
        </View>
      </View>

      {/* 右侧箭头 */}
      <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    paddingLeft: 0,
    paddingVertical: 12,
    paddingRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  completedContainer: {
    opacity: 0.6,
  },
  priorityStrip: {
    width: 5,
    height: '100%',
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    marginRight: 8,
  },
  checkbox: {
    padding: 8,
    marginRight: 4,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 6,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  subjectDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '500',
  },
  note: {
    fontSize: 12,
    color: COLORS.textLight,
    flex: 1,
  },
});
