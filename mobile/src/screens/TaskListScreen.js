import React, { useCallback, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import { formatDateChinese } from '../utils/formatDate';
import useTaskStore from '../store/useTaskStore';
import useSubjectStore from '../store/useSubjectStore';
import TaskCard from '../components/TaskCard';
import TaskFilterBar from '../components/TaskFilterBar';
import EmptyState from '../components/EmptyState';
import { getDatabase } from '../database/database';

export default function TaskListScreen({ navigation }) {
  const [allTasks, setAllTasks] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null); // null=全部, 0=待完成, 1=已完成
  const [refreshing, setRefreshing] = useState(false);

  const { toggleTask, deleteTask } = useTaskStore();
  const { subjects, fetchSubjects } = useSubjectStore();

  const loadTasks = async () => {
    try {
      const db = await getDatabase();
      let query = `
        SELECT t.*, s.name as subject_name, s.color as subject_color
        FROM tasks t
        LEFT JOIN subjects s ON t.subject_id = s.id
      `;
      const conditions = [];
      const params = [];

      if (selectedSubject) {
        conditions.push('t.subject_id = ?');
        params.push(selectedSubject);
      }
      if (selectedStatus !== null) {
        conditions.push('t.is_completed = ?');
        params.push(selectedStatus);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      query += ' ORDER BY t.task_date DESC, t.priority ASC, t.id DESC';

      const tasks = await db.getAllAsync(query, ...params);
      setAllTasks(tasks);
    } catch (error) {
      console.error('加载任务失败:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchSubjects();
      loadTasks();
    }, [selectedSubject, selectedStatus])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const handleToggle = async (taskId) => {
    await toggleTask(taskId);
    await loadTasks();
  };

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
              {
                text: '删除',
                style: 'destructive',
                onPress: async () => {
                  await deleteTask(task.id);
                  await loadTasks();
                },
              },
            ]);
          },
        },
        { text: '取消', style: 'cancel' },
      ]
    );
  };

  // 按日期分组
  const groupedTasks = useMemo(() => {
    const groups = {};
    allTasks.forEach(task => {
      const date = task.task_date;
      if (!groups[date]) groups[date] = [];
      groups[date].push(task);
    });

    return Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, tasks]) => ({ date, tasks }));
  }, [allTasks]);

  const renderHeader = () => (
    <View style={styles.headerRow}>
      <Text style={styles.headerTitle}>全部任务</Text>
      <Text style={styles.headerCount}>{allTasks.length} 项</Text>
    </View>
  );

  const renderDateGroup = ({ item }) => (
    <View style={styles.dateGroup}>
      <Text style={styles.dateLabel}>{formatDateChinese(item.date)}</Text>
      {item.tasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          onToggle={handleToggle}
          onPress={() => navigation.navigate('TaskForm', { task })}
          onLongPress={handleLongPress}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TaskFilterBar
        subjects={subjects}
        selectedSubject={selectedSubject}
        selectedStatus={selectedStatus}
        onSubjectChange={setSelectedSubject}
        onStatusChange={setSelectedStatus}
      />

      <FlatList
        data={groupedTasks}
        keyExtractor={(item) => item.date}
        renderItem={renderDateGroup}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            message="没有找到任务"
            subMessage="试试调整筛选条件"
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
        onPress={() => navigation.navigate('TaskForm', {})}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color={COLORS.surface} />
      </TouchableOpacity>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  dateGroup: {
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    paddingHorizontal: 20,
    paddingVertical: 8,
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
});
