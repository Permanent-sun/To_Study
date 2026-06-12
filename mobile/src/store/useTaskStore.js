import { create } from 'zustand';
import { getDatabase } from '../database/database';
import { getToday } from '../utils/formatDate';

const useTaskStore = create((set, get) => ({
  tasks: [],
  todayTasks: [],
  selectedDate: getToday(),
  isLoading: false,
  error: null,

  // 获取指定日期的任务
  fetchTasks: async (date) => {
    set({ isLoading: true, error: null });
    try {
      const db = await getDatabase();
      const tasks = await db.getAllAsync(
        `SELECT t.*, s.name as subject_name, s.color as subject_color
         FROM tasks t
         LEFT JOIN subjects s ON t.subject_id = s.id
         WHERE t.task_date = ?
         ORDER BY t.is_completed ASC, t.priority ASC, t.id ASC`,
        date
      );
      set({ tasks, isLoading: false });
      return tasks;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return [];
    }
  },

  // 获取今天的任务
  fetchTodayTasks: async () => {
    const today = getToday();
    const tasks = await get().fetchTasks(today);
    set({ todayTasks: tasks, selectedDate: today });
    return tasks;
  },

  // 设置选中的日期
  setSelectedDate: async (date) => {
    set({ selectedDate: date });
    await get().fetchTasks(date);
  },

  // 创建任务
  createTask: async (taskData) => {
    set({ error: null });
    try {
      const db = await getDatabase();

      const result = await db.runAsync(
        `INSERT INTO tasks (title, subject_id, task_date, is_recurring, recur_pattern, priority, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        taskData.title,
        taskData.subject_id,
        taskData.task_date,
        taskData.is_recurring || 0,
        taskData.recur_pattern || null,
        taskData.priority || 2,
        taskData.note || null
      );

      const taskId = result.lastInsertRowId;

      // 创建提醒
      if (taskData.reminders && taskData.reminders.length > 0) {
        for (const reminder of taskData.reminders) {
          await db.runAsync(
            'INSERT INTO reminders (task_id, remind_time) VALUES (?, ?)',
            taskId, reminder.remind_time
          );
        }
      }

      // 如果是重复任务，生成后续实例
      if (taskData.is_recurring && taskData.recur_pattern) {
        await get().generateRecurringInstances(taskId, taskData);
      }

      // 刷新当前日期的任务列表
      await get().fetchTasks(get().selectedDate);

      return taskId;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // 生成重复任务实例
  generateRecurringInstances: async (taskId, taskData) => {
    const db = await getDatabase();
    const instances = [];
    const startDate = new Date(taskData.task_date);
    const horizon = 30; // 生成未来30天

    for (let i = 1; i <= horizon; i++) {
      const nextDate = new Date(startDate);
      nextDate.setDate(startDate.getDate() + i);

      const dayOfWeek = nextDate.getDay();

      let shouldCreate = false;
      if (taskData.recur_pattern === 'daily') {
        shouldCreate = true;
      } else if (taskData.recur_pattern === 'weekday') {
        shouldCreate = dayOfWeek >= 1 && dayOfWeek <= 5;
      } else if (taskData.recur_pattern === 'weekly') {
        shouldCreate = dayOfWeek === startDate.getDay();
      }

      if (shouldCreate) {
        const dateStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(nextDate.getDate()).padStart(2, '0')}`;
        instances.push(dateStr);
      }
    }

    // 批量插入
    for (const dateStr of instances) {
      await db.runAsync(
        `INSERT INTO tasks (title, subject_id, task_date, is_recurring, recur_pattern, priority, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        taskData.title, taskData.subject_id, dateStr,
        1, taskData.recur_pattern, taskData.priority, taskData.note
      );
    }
  },

  // 更新任务
  updateTask: async (id, data) => {
    set({ error: null });
    try {
      const db = await getDatabase();
      const fields = [];
      const values = [];

      if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
      if (data.subject_id !== undefined) { fields.push('subject_id = ?'); values.push(data.subject_id); }
      if (data.task_date !== undefined) { fields.push('task_date = ?'); values.push(data.task_date); }
      if (data.priority !== undefined) { fields.push('priority = ?'); values.push(data.priority); }
      if (data.note !== undefined) { fields.push('note = ?'); values.push(data.note); }

      if (fields.length > 0) {
        fields.push("updated_at = datetime('now', 'localtime')");
        values.push(id);
        await db.runAsync(
          `UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`,
          ...values
        );
      }

      // 更新提醒：删除旧的，插入新的
      if (data.reminders !== undefined) {
        await db.runAsync('DELETE FROM reminders WHERE task_id = ?', id);
        for (const reminder of data.reminders) {
          await db.runAsync(
            'INSERT INTO reminders (task_id, remind_time) VALUES (?, ?)',
            id, reminder.remind_time
          );
        }
      }

      await get().fetchTasks(get().selectedDate);
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // 切换任务完成状态
  toggleTask: async (id) => {
    set({ error: null });
    try {
      const db = await getDatabase();
      const task = await db.getFirstAsync('SELECT is_completed FROM tasks WHERE id = ?', id);
      if (!task) return;

      const newStatus = task.is_completed === 0 ? 1 : 0;
      await db.runAsync(
        `UPDATE tasks SET is_completed = ?, completed_at = ?, updated_at = datetime('now', 'localtime') WHERE id = ?`,
        newStatus,
        newStatus === 1 ? new Date().toISOString() : null,
        id
      );

      // 更新本地状态，避免重新查询
      const updateTask = (tasks) =>
        tasks.map(t =>
          t.id === id
            ? { ...t, is_completed: newStatus, completed_at: newStatus === 1 ? new Date().toISOString() : null }
            : t
        );

      set(state => ({
        tasks: updateTask(state.tasks),
        todayTasks: updateTask(state.todayTasks),
      }));
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // 删除任务
  deleteTask: async (id) => {
    set({ error: null });
    try {
      const db = await getDatabase();
      await db.runAsync('DELETE FROM tasks WHERE id = ?', id);

      set(state => ({
        tasks: state.tasks.filter(t => t.id !== id),
        todayTasks: state.todayTasks.filter(t => t.id !== id),
      }));
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));

export default useTaskStore;
