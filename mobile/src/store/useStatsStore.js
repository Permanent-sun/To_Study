import { create } from 'zustand';
import { getDatabase } from '../database/database';
import { getToday, getWeekStart, formatDate } from '../utils/formatDate';

const useStatsStore = create((set, get) => ({
  dailyStats: null,
  weeklyStats: null,
  streak: 0,
  isLoading: false,
  error: null,

  // 获取今日统计
  fetchDailyStats: async (date) => {
    set({ isLoading: true, error: null });
    try {
      const db = await getDatabase();
      const targetDate = date || getToday();

      const tasks = await db.getAllAsync(
        `SELECT t.*, s.name as subject_name, s.color as subject_color
         FROM tasks t
         LEFT JOIN subjects s ON t.subject_id = s.id
         WHERE t.task_date = ?`,
        targetDate
      );

      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.is_completed === 1).length;
      const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0;

      // 按科目统计
      const bySubject = {};
      tasks.forEach(task => {
        const key = task.subject_id || 'unknown';
        if (!bySubject[key]) {
          bySubject[key] = {
            subject_id: task.subject_id,
            name: task.subject_name || '未分类',
            color: task.subject_color || '#9CA3AF',
            total: 0,
            completed: 0,
          };
        }
        bySubject[key].total++;
        if (task.is_completed === 1) bySubject[key].completed++;
      });

      const stats = {
        date: targetDate,
        totalTasks,
        completedTasks,
        completionRate,
        bySubject: Object.values(bySubject),
      };

      set({ dailyStats: stats, isLoading: false });
      return stats;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  // 获取本周统计
  fetchWeeklyStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const db = await getDatabase();
      const weekStart = getWeekStart();
      const weekDays = [];

      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        const dateStr = formatDate(date);

        const tasks = await db.getAllAsync(
          'SELECT is_completed FROM tasks WHERE task_date = ?',
          dateStr
        );

        weekDays.push({
          date: dateStr,
          total: tasks.length,
          completed: tasks.filter(t => t.is_completed === 1).length,
        });
      }

      set({ weeklyStats: weekDays, isLoading: false });
      return weekDays;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return [];
    }
  },

  // 获取连续学习天数
  fetchStreak: async () => {
    try {
      const db = await getDatabase();
      let streak = 0;
      let currentDate = new Date();

      while (true) {
        const dateStr = formatDate(currentDate);
        const tasks = await db.getFirstAsync(
          'SELECT COUNT(*) as total FROM tasks WHERE task_date = ? AND is_completed = 1',
          dateStr
        );

        if (tasks.total > 0) {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else {
          break;
        }
      }

      set({ streak });
      return streak;
    } catch (error) {
      console.error('获取连续天数失败:', error);
      return 0;
    }
  },
}));

export default useStatsStore;
