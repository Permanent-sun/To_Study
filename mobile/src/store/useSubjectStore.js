import { create } from 'zustand';
import { getDatabase } from '../database/database';

const useSubjectStore = create((set, get) => ({
  subjects: [],
  isLoading: false,
  error: null,

  // 获取所有科目
  fetchSubjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const db = await getDatabase();
      const subjects = await db.getAllAsync(
        'SELECT * FROM subjects ORDER BY sort_order ASC, id ASC'
      );
      set({ subjects, isLoading: false });
      return subjects;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return [];
    }
  },

  // 添加自定义科目
  addSubject: async (name, color = '#4A90D9') => {
    set({ error: null });
    try {
      const db = await getDatabase();
      const maxOrder = await db.getFirstAsync(
        'SELECT MAX(sort_order) as maxOrder FROM subjects'
      );
      const sortOrder = (maxOrder?.maxOrder || 0) + 1;

      const result = await db.runAsync(
        'INSERT INTO subjects (name, category, color, sort_order) VALUES (?, ?, ?, ?)',
        name, 'custom', color, sortOrder
      );

      await get().fetchSubjects();
      return result.lastInsertRowId;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // 更新科目
  updateSubject: async (id, data) => {
    set({ error: null });
    try {
      const db = await getDatabase();
      const fields = [];
      const values = [];

      if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
      if (data.color !== undefined) { fields.push('color = ?'); values.push(data.color); }
      if (data.sort_order !== undefined) { fields.push('sort_order = ?'); values.push(data.sort_order); }

      if (fields.length > 0) {
        fields.push("updated_at = datetime('now', 'localtime')");
        values.push(id);
        await db.runAsync(
          `UPDATE subjects SET ${fields.join(', ')} WHERE id = ?`,
          ...values
        );
      }

      await get().fetchSubjects();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // 删除科目（仅自定义）
  deleteSubject: async (id) => {
    set({ error: null });
    try {
      const db = await getDatabase();

      // 检查是否是预设科目
      const subject = await db.getFirstAsync(
        'SELECT category FROM subjects WHERE id = ?', id
      );
      if (subject?.category === 'preset') {
        throw new Error('预设科目不能删除');
      }

      await db.runAsync('DELETE FROM subjects WHERE id = ?', id);
      await get().fetchSubjects();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // 获取单个科目
  getSubjectById: (id) => {
    return get().subjects.find(s => s.id === id) || null;
  },
}));

export default useSubjectStore;
