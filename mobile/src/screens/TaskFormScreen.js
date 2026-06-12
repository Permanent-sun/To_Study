import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, Platform, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { PRIORITY_LABELS, PRIORITY_COLORS, RECUR_LABELS } from '../constants/config';
import { getToday } from '../utils/formatDate';
import useTaskStore from '../store/useTaskStore';
import useSubjectStore from '../store/useSubjectStore';
import SubjectPicker from '../components/SubjectPicker';

export default function TaskFormScreen({ navigation, route }) {
  const task = route.params?.task; // 编辑模式时传入
  const defaultDate = route.params?.date || getToday();
  const isEdit = !!task;

  const { createTask, updateTask } = useTaskStore();
  const { subjects, fetchSubjects } = useSubjectStore();

  // 表单状态
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(null);
  const [taskDate, setTaskDate] = useState(defaultDate);
  const [priority, setPriority] = useState(2);
  const [note, setNote] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurPattern, setRecurPattern] = useState('daily');
  const [reminders, setReminders] = useState([]);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingReminderIndex, setEditingReminderIndex] = useState(null);
  const [pickerHour, setPickerHour] = useState(8);
  const [pickerMinute, setPickerMinute] = useState(0);
  const [saving, setSaving] = useState(false);

  // 编辑模式 - 填充表单
  useEffect(() => {
    fetchSubjects();
    if (task) {
      setTitle(task.title || '');
      setSubjectId(task.subject_id);
      setTaskDate(task.task_date);
      setPriority(task.priority || 2);
      setNote(task.note || '');
      setIsRecurring(task.is_recurring === 1);
      setRecurPattern(task.recur_pattern || 'daily');
      loadReminders(task.id);
    }
  }, [task]);

  const loadReminders = async (taskId) => {
    try {
      const db = await (await import('../database/database')).getDatabase();
      const reminderList = await db.getAllAsync(
        'SELECT * FROM reminders WHERE task_id = ?', taskId
      );
      setReminders(reminderList);
    } catch (e) {
      console.error('加载提醒失败:', e);
    }
  };

  // 保存任务
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('提示', '请输入任务名称');
      return;
    }
    if (!subjectId) {
      Alert.alert('提示', '请选择科目');
      return;
    }

    setSaving(true);
    try {
      const taskData = {
        title: title.trim(),
        subject_id: subjectId,
        task_date: taskDate,
        priority,
        note: note.trim() || null,
        is_recurring: isRecurring ? 1 : 0,
        recur_pattern: isRecurring ? recurPattern : null,
        reminders: reminders.map(r => ({ remind_time: r.remind_time })),
      };

      if (isEdit) {
        await updateTask(task.id, taskData);
      } else {
        await createTask(taskData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('错误', error.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  // 添加提醒 - 打开时间选择器
  const addReminder = () => {
    setEditingReminderIndex(null); // 新增模式
    const now = new Date();
    setPickerHour(now.getHours());
    setPickerMinute(0);
    setShowTimePicker(true);
  };

  // 编辑已有提醒时间
  const editReminderTime = (index) => {
    const time = new Date(reminders[index].remind_time);
    setPickerHour(time.getHours());
    setPickerMinute(time.getMinutes());
    setEditingReminderIndex(index);
    setShowTimePicker(true);
  };

  // 确认时间选择
  const confirmTimePicker = () => {
    const remindTime = new Date(taskDate);
    remindTime.setHours(pickerHour, pickerMinute, 0, 0);

    if (editingReminderIndex !== null) {
      // 编辑已有提醒
      const updated = [...reminders];
      updated[editingReminderIndex] = {
        ...updated[editingReminderIndex],
        remind_time: remindTime.toISOString(),
      };
      setReminders(updated);
    } else {
      // 新增提醒
      setReminders([
        ...reminders,
        { id: Date.now(), remind_time: remindTime.toISOString() },
      ]);
    }
    setShowTimePicker(false);
  };

  // 删除提醒
  const removeReminder = (index) => {
    setReminders(reminders.filter((_, i) => i !== index));
  };

  // 获取选中的科目名称
  const selectedSubject = subjects.find(s => s.id === subjectId);

  // 日期选项
  const dateOptions = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = i === 0 ? '今天' : i === 1 ? '明天' : `${d.getMonth() + 1}/${d.getDate()}`;
    dateOptions.push({ value: dateStr, label });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn}>
          <Ionicons name="close" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>{isEdit ? '编辑任务' : '新建任务'}</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.navBtn, styles.saveBtn]}
        >
          <Text style={[styles.saveBtnText, saving && { opacity: 0.5 }]}>
            {saving ? '保存中...' : '保存'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
        {/* 任务名称 */}
        <View style={styles.section}>
          <Text style={styles.label}>任务名称</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="例如：背单词50个、做真题一套"
            placeholderTextColor={COLORS.textLight}
            autoFocus
          />
        </View>

        {/* 选择科目 */}
        <View style={styles.section}>
          <Text style={styles.label}>科目</Text>
          <TouchableOpacity
            style={styles.subjectBtn}
            onPress={() => setShowSubjectPicker(true)}
          >
            {selectedSubject ? (
              <View style={styles.subjectBtnContent}>
                <View style={[styles.subjectDot, { backgroundColor: selectedSubject.color }]} />
                <Text style={styles.subjectBtnText}>{selectedSubject.name}</Text>
              </View>
            ) : (
              <Text style={styles.subjectBtnPlaceholder}>选择科目</Text>
            )}
            <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* 选择日期 */}
        <View style={styles.section}>
          <Text style={styles.label}>日期</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
            {dateOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.dateChip,
                  taskDate === option.value && styles.dateChipActive,
                ]}
                onPress={() => setTaskDate(option.value)}
              >
                <Text style={[
                  styles.dateChipText,
                  taskDate === option.value && styles.dateChipTextActive,
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 优先级 */}
        <View style={styles.section}>
          <Text style={styles.label}>优先级</Text>
          <View style={styles.priorityRow}>
            {[1, 2, 3].map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityChip,
                  priority === p && { backgroundColor: PRIORITY_COLORS[p], borderColor: PRIORITY_COLORS[p] },
                ]}
                onPress={() => setPriority(p)}
              >
                <Text style={[
                  styles.priorityChipText,
                  priority === p && { color: '#fff' },
                ]}>
                  {PRIORITY_LABELS[p]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 备注 */}
        <View style={styles.section}>
          <Text style={styles.label}>备注（可选）</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={note}
            onChangeText={setNote}
            placeholder="添加备注..."
            placeholderTextColor={COLORS.textLight}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* 重复任务 */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>重复任务</Text>
            <TouchableOpacity
              style={[styles.toggle, isRecurring && styles.toggleActive]}
              onPress={() => setIsRecurring(!isRecurring)}
            >
              <View style={[styles.toggleThumb, isRecurring && styles.toggleThumbActive]} />
            </TouchableOpacity>
          </View>

          {isRecurring && (
            <View style={styles.recurOptions}>
              {Object.entries(RECUR_LABELS).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.recurChip,
                    recurPattern === key && styles.recurChipActive,
                  ]}
                  onPress={() => setRecurPattern(key)}
                >
                  <Text style={[
                    styles.recurChipText,
                    recurPattern === key && styles.recurChipTextActive,
                  ]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* 提醒 */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>提醒</Text>
            <TouchableOpacity style={styles.addReminderBtn} onPress={addReminder}>
              <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
              <Text style={styles.addReminderText}>添加提醒</Text>
            </TouchableOpacity>
          </View>

          {reminders.length > 0 && (
            <View style={styles.reminderList}>
              {reminders.map((reminder, index) => {
                const time = new Date(reminder.remind_time);
                const timeStr = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`;
                return (
                  <View key={index} style={styles.reminderItem}>
                    <Ionicons name="notifications-outline" size={18} color={COLORS.warning} />
                    <TouchableOpacity style={styles.timeBtn} onPress={() => editReminderTime(index)}>
                      <Text style={styles.reminderTime}>{timeStr}</Text>
                      <Ionicons name="pencil-outline" size={14} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeReminder(index)}>
                      <Ionicons name="close-circle" size={20} color={COLORS.error} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 时间选择器弹窗 */}
      <Modal
        visible={showTimePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.timePickerOverlay}>
          <View style={styles.timePickerCard}>
            <Text style={styles.timePickerTitle}>选择提醒时间</Text>

            <View style={styles.timePickerRow}>
              {/* 小时 */}
              <View style={styles.timePickerColumn}>
                <TouchableOpacity
                  style={styles.timeArrowBtn}
                  onPress={() => setPickerHour((pickerHour + 1) % 24)}
                >
                  <Ionicons name="chevron-up" size={28} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.timePickerValue}>
                  {String(pickerHour).padStart(2, '0')}
                </Text>
                <TouchableOpacity
                  style={styles.timeArrowBtn}
                  onPress={() => setPickerHour((pickerHour - 1 + 24) % 24)}
                >
                  <Ionicons name="chevron-down" size={28} color={COLORS.primary} />
                </TouchableOpacity>
              </View>

              <Text style={styles.timePickerSeparator}>:</Text>

              {/* 分钟 */}
              <View style={styles.timePickerColumn}>
                <TouchableOpacity
                  style={styles.timeArrowBtn}
                  onPress={() => setPickerMinute((pickerMinute + 5) % 60)}
                >
                  <Ionicons name="chevron-up" size={28} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.timePickerValue}>
                  {String(pickerMinute).padStart(2, '0')}
                </Text>
                <TouchableOpacity
                  style={styles.timeArrowBtn}
                  onPress={() => setPickerMinute((pickerMinute - 5 + 60) % 60)}
                >
                  <Ionicons name="chevron-down" size={28} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* 快捷时间 */}
            <View style={styles.quickTimeRow}>
              {[
                { label: '07:00', h: 7, m: 0 },
                { label: '08:00', h: 8, m: 0 },
                { label: '12:00', h: 12, m: 0 },
                { label: '14:00', h: 14, m: 0 },
                { label: '18:00', h: 18, m: 0 },
                { label: '21:00', h: 21, m: 0 },
              ].map((qt) => (
                <TouchableOpacity
                  key={qt.label}
                  style={[
                    styles.quickTimeChip,
                    pickerHour === qt.h && pickerMinute === qt.m && styles.quickTimeChipActive,
                  ]}
                  onPress={() => { setPickerHour(qt.h); setPickerMinute(qt.m); }}
                >
                  <Text style={[
                    styles.quickTimeText,
                    pickerHour === qt.h && pickerMinute === qt.m && styles.quickTimeTextActive,
                  ]}>
                    {qt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.timePickerButtons}>
              <TouchableOpacity
                style={styles.timePickerCancelBtn}
                onPress={() => setShowTimePicker(false)}
              >
                <Text style={styles.timePickerCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.timePickerConfirmBtn}
                onPress={confirmTimePicker}
              >
                <Text style={styles.timePickerConfirmText}>确定</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 科目选择器 */}
      <SubjectPicker
        subjects={subjects}
        selectedId={subjectId}
        onSelect={setSubjectId}
        visible={showSubjectPicker}
        onClose={() => setShowSubjectPicker(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  navBtn: {
    padding: 6,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
  },
  saveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '600',
  },
  form: {
    flex: 1,
  },
  formContent: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 10,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  subjectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subjectBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subjectDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  subjectBtnText: {
    fontSize: 16,
    color: COLORS.text,
  },
  subjectBtnPlaceholder: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  dateScroll: {
    marginBottom: 4,
  },
  dateChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  dateChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateChipText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  dateChipTextActive: {
    color: COLORS.surface,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  priorityChipText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleActive: {
    backgroundColor: COLORS.primary,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  recurOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  recurChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recurChipActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  recurChipText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  recurChipTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  addReminderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addReminderText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  reminderList: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  reminderTime: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  timeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  // 时间选择器弹窗
  timePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  timePickerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  timePickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 24,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  timePickerColumn: {
    alignItems: 'center',
  },
  timeArrowBtn: {
    padding: 8,
  },
  timePickerValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.text,
    minWidth: 72,
    textAlign: 'center',
  },
  timePickerSeparator: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    marginHorizontal: 8,
  },
  quickTimeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  quickTimeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceVariant,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickTimeChipActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  quickTimeText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  quickTimeTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  timePickerButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  timePickerCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceVariant,
    alignItems: 'center',
  },
  timePickerCancelText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  timePickerConfirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  timePickerConfirmText: {
    fontSize: 15,
    color: COLORS.surface,
    fontWeight: '600',
  },
});
