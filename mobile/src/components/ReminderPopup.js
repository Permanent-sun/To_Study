import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export default function ReminderPopup({ reminder, onMarkDone, onDismiss, onSnooze }) {
  if (!reminder) return null;

  return (
    <Modal
      visible={!!reminder}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* 顶部图标 */}
          <View style={styles.iconContainer}>
            <Ionicons name="notifications" size={32} color={COLORS.warning} />
          </View>

          {/* 提醒内容 */}
          <Text style={styles.title}>学习提醒</Text>
          <Text style={styles.taskTitle}>{reminder.task_title}</Text>

          {reminder.subject_name && (
            <View style={styles.subjectRow}>
              <View style={[styles.subjectDot, { backgroundColor: reminder.subject_color }]} />
              <Text style={[styles.subjectText, { color: reminder.subject_color }]}>
                {reminder.subject_name}
              </Text>
            </View>
          )}

          <Text style={styles.message}>该学习了，加油！📚</Text>

          {/* 操作按钮 */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.doneButton]}
              onPress={onMarkDone}
            >
              <Ionicons name="checkmark-circle" size={20} color={COLORS.surface} />
              <Text style={styles.doneButtonText}>完成</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.snoozeButton]}
              onPress={onSnooze}
            >
              <Ionicons name="time" size={20} color={COLORS.primary} />
              <Text style={styles.snoozeButtonText}>10分钟后</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.dismissButton]}
              onPress={onDismiss}
            >
              <Text style={styles.dismissButtonText}>知道了</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  subjectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  subjectText: {
    fontSize: 14,
    fontWeight: '600',
  },
  message: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  buttons: {
    width: '100%',
    gap: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  doneButton: {
    backgroundColor: COLORS.success,
  },
  doneButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  snoozeButton: {
    backgroundColor: COLORS.primary + '12',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  snoozeButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  dismissButton: {
    backgroundColor: 'transparent',
  },
  dismissButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
