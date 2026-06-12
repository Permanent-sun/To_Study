import { create } from 'zustand';
import { getDatabase } from '../database/database';

const useReminderStore = create((set, get) => ({
  pendingReminders: [],
  activeReminder: null,
  reminderQueue: [],
  lastCheckTime: null,

  // 检查待触发的提醒
  checkPendingReminders: async () => {
    try {
      const db = await getDatabase();
      const now = new Date().toISOString();

      const reminders = await db.getAllAsync(
        `SELECT r.*, t.title as task_title, t.subject_id, t.priority,
                s.name as subject_name, s.color as subject_color
         FROM reminders r
         JOIN tasks t ON r.task_id = t.id
         LEFT JOIN subjects s ON t.subject_id = s.id
         WHERE r.remind_time <= ? AND r.is_triggered = 0
         ORDER BY r.remind_time ASC`,
        now
      );

      if (reminders.length > 0) {
        // 标记为已触发
        for (const reminder of reminders) {
          await db.runAsync(
            'UPDATE reminders SET is_triggered = 1 WHERE id = ?',
            reminder.id
          );
        }

        // 如果当前没有显示的提醒，显示第一个
        const currentActive = get().activeReminder;
        if (!currentActive) {
          set({
            activeReminder: reminders[0],
            reminderQueue: reminders.slice(1),
            lastCheckTime: Date.now(),
          });
        } else {
          // 将新提醒加入队列
          set(state => ({
            reminderQueue: [...state.reminderQueue, ...reminders],
            lastCheckTime: Date.now(),
          }));
        }
      } else {
        set({ lastCheckTime: Date.now() });
      }

      return reminders;
    } catch (error) {
      console.error('检查提醒失败:', error);
      return [];
    }
  },

  // 关闭当前提醒，显示下一个
  dismissReminder: async () => {
    const { reminderQueue } = get();

    if (reminderQueue.length > 0) {
      set({
        activeReminder: reminderQueue[0],
        reminderQueue: reminderQueue.slice(1),
      });
    } else {
      set({ activeReminder: null, reminderQueue: [] });
    }
  },

  // 稍后提醒（延迟）
  snoozeReminder: async (reminderId, minutes = 10) => {
    try {
      const db = await getDatabase();
      const newTime = new Date(Date.now() + minutes * 60 * 1000).toISOString();

      await db.runAsync(
        'UPDATE reminders SET remind_time = ?, is_triggered = 0 WHERE id = ?',
        newTime, reminderId
      );

      await get().dismissReminder();
    } catch (error) {
      console.error('稍后提醒失败:', error);
    }
  },

  // 清除活跃提醒（用于标记完成后）
  clearActiveReminder: () => {
    const { reminderQueue } = get();
    if (reminderQueue.length > 0) {
      set({
        activeReminder: reminderQueue[0],
        reminderQueue: reminderQueue.slice(1),
      });
    } else {
      set({ activeReminder: null, reminderQueue: [] });
    }
  },
}));

export default useReminderStore;
