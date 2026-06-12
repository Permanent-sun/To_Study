import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, StatusBar, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import { PRIORITY_LABELS } from '../constants/config';
import { formatDateChinese, formatDate, getToday, parseDate } from '../utils/formatDate';
import { calcCompletionRate } from '../utils/helpers';
import { getDatabase } from '../database/database';
import useTaskStore from '../store/useTaskStore';
import useSubjectStore from '../store/useSubjectStore';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';

export default function HomeScreen({ navigation }) {
  const { tasks, selectedDate, isLoading, fetchTasks, setSelectedDate, toggleTask, deleteTask } = useTaskStore();
  const { subjects, fetchSubjects } = useSubjectStore();
  const [refreshing, setRefreshing] = useState(false);
  const [overdueTasks, setOverdueTasks] = useState([]);
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const [hasCheckedOverdue, setHasCheckedOverdue] = useState(false);

  // 检查未完成的历史任务
  const checkOverdueTasks = async () => {
    if (hasCheckedOverdue) return;
    try {
      const db = await getDatabase();
      const today = getToday();
      const tasks = await db.getAllAsync(
        `SELECT t.*, s.name as subject_name, s.color as subject_color
         FROM tasks t
         LEFT JOIN subjects s ON t.subject_id = s.id
         WHERE t.task_date < ? AND t.is_completed = 0
         ORDER BY t.task_date ASC, t.priority ASC`,
        today
      );
      if (tasks.length > 0) {
        setOverdueTasks(tasks);
        setShowOverdueModal(true);
      }
      setHasCheckedOverdue(true);
    } catch (e) {
      console.error('检查未完成任务失败:', e);
    }
  };

  // 移动未完成任务到今天
  const moveOverdueToToday = async () => {
    try {
      const db = await getDatabase();
      const today = getToday();
      for (const task of overdueTasks) {
        await db.runAsync(
          "UPDATE tasks SET task_date = ?, updated_at = datetime('now', 'localtime') WHERE id = ?",
          today, task.id
        );
      }
      setShowOverdueModal(false);
      setOverdueTasks([]);
      await fetchTasks(selectedDate);
    } catch (e) {
      Alert.alert('错误', '移动任务失败');
    }
  };

  // 忽略未完成任务
  const dismissOverdue = () => {
    setShowOverdueModal(false);
    setOverdueTasks([]);
  };

  useFocusEffect(
    useCallback(() => {
      fetchSubjects();
      fetchTasks(selectedDate);
      if (selectedDate === getToday()) {
        checkOverdueTasks();
      }
    }, [selectedDate])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTasks(selectedDate);
    setRefreshing(false);
  };

  // 切换日期
  const changeDate = (offset) => {
    const current = parseDate(selectedDate);
    current.setDate(current.getDate() + offset);
    setSelectedDate(formatDate(current));
  };

  // 切换任务完成状态
  const handleToggle = async (taskId) => {
    await toggleTask(taskId);
  };

  // 长按任务 - 操作菜单
  const handleLongPress = (task) => {
    Alert.alert(
      task.title,
      '选择操作',
      [
        { text: '编辑', onPress: () => navigation.navigate('TaskForm', { task }) },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            Alert.alert('确认删除', `确定要删除任务"${task.title}"吗？`, [
              { text: '取消', style: 'cancel' },
              { text: '删除', style: 'destructive', onPress: () => deleteTask(task.id) },
            ]);
          },
        },
        { text: '取消', style: 'cancel' },
      ]
    );
  };

  const completionRate = calcCompletionRate(tasks);
  const completedCount = tasks.filter(t => t.is_completed === 1).length;

  // 渲染顶部日期选择器
  const renderHeader = () => (
    <View style={styles.header}>
      {/* 日期导航 */}
      <View style={styles.dateNav}>
        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.arrowBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setSelectedDate(formatDate(new Date()))}>
          <Text style={styles.dateText}>{formatDateChinese(selectedDate)}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => changeDate(1)} style={styles.arrowBtn}>
          <Ionicons name="chevron-forward" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* 进度概览 */}
      <View style={styles.progressCard}>
        <View style={styles.progressLeft}>
          <Text style={styles.progressLabel}>今日进度</Text>
          <Text style={styles.progressCount}>
            {completedCount} / {tasks.length} 项
          </Text>
        </View>
        <View style={styles.progressRight}>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.round(completionRate * 100)}%`,
                  backgroundColor: completionRate >= 1 ? COLORS.success : COLORS.primary,
                },
              ]}
            />
          </View>
          <Text style={styles.progressPercent}>
            {Math.round(completionRate * 100)}%
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggle={handleToggle}
            onPress={() => navigation.navigate('TaskForm', { task: item })}
            onLongPress={handleLongPress}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            icon="clipboard-outline"
            message="今天还没有学习任务"
            subMessage="点击右下角 + 添加新任务"
          />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* 浮动添加按钮 */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('TaskForm', { date: selectedDate })}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color={COLORS.surface} />
      </TouchableOpacity>

      {/* 未完成任务提醒弹窗 */}
      <Modal
        visible={showOverdueModal}
        transparent
        animationType="fade"
        onRequestClose={dismissOverdue}
      >
        <View style={styles.overdueOverlay}>
          <View style={styles.overdueCard}>
            <View style={styles.overdueIconBox}>
              <Ionicons name="alert-circle" size={36} color={COLORS.warning} />
            </View>

            <Text style={styles.overdueTitle}>有未完成的任务</Text>
            <Text style={styles.overdueSubtitle}>
              你有 {overdueTasks.length} 个任务还没完成
            </Text>

            {/* 任务列表 */}
            <View style={styles.overdueList}>
              {overdueTasks.slice(0, 5).map((task) => (
                <View key={task.id} style={styles.overdueItem}>
                  <View style={[styles.overdueDot, { backgroundColor: task.subject_color || COLORS.textLight }]} />
                  <Text style={styles.overdueItemText} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <Text style={styles.overdueItemDate}>
                    {formatDateChinese(task.task_date)}
                  </Text>
                </View>
              ))}
              {overdueTasks.length > 5 && (
                <Text style={styles.overdueMore}>还有 {overdueTasks.length - 5} 个...</Text>
              )}
            </View>

            {/* 按钮 */}
            <View style={styles.overdueButtons}>
              <TouchableOpacity
                style={styles.overdueMoveBtn}
                onPress={moveOverdueToToday}
              >
                <Ionicons name="arrow-forward-circle" size={20} color={COLORS.surface} />
                <Text style={styles.overdueMoveBtnText}>全部移到今天</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.overdueDismissBtn}
                onPress={dismissOverdue}
              >
                <Text style={styles.overdueDismissBtnText}>暂时不管</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  arrowBtn: {
    padding: 8,
  },
  dateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingHorizontal: 20,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  progressLeft: {
    marginRight: 18,
  },
  progressLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  progressCount: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  progressRight: {
    flex: 1,
    alignItems: 'center',
  },
  progressBarBg: {
    width: '100%',
    height: 10,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressPercent: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  // 未完成任务弹窗
  overdueOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  overdueCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
  },
  overdueIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  overdueTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 6,
  },
  overdueSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  overdueList: {
    width: '100%',
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
  },
  overdueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  overdueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  overdueItemText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  overdueItemDate: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 8,
  },
  overdueMore: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    paddingTop: 6,
  },
  overdueButtons: {
    width: '100%',
    gap: 10,
  },
  overdueMoveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  overdueMoveBtnText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  overdueDismissBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  overdueDismissBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
