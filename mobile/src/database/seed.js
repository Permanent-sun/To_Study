import { getDatabase } from './database';

// 预设考研科目
const PRESET_SUBJECTS = [
  { name: '政治', category: 'preset', color: '#E74C3C', icon: 'book-open-page-variant', sort_order: 1 },
  { name: '英语', category: 'preset', color: '#3498DB', icon: 'alphabetical', sort_order: 2 },
  { name: '数学', category: 'preset', color: '#2ECC71', icon: 'math-compass', sort_order: 3 },
  { name: '专业课', category: 'preset', color: '#F39C12', icon: 'school', sort_order: 4 },
];

export async function seedPresetSubjects() {
  const db = await getDatabase();

  const existing = await db.getFirstAsync(
    `SELECT COUNT(*) as count FROM subjects WHERE category = 'preset'`
  );

  if (existing.count === 0) {
    for (const subject of PRESET_SUBJECTS) {
      await db.runAsync(
        `INSERT INTO subjects (name, category, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)`,
        subject.name, subject.category, subject.color, subject.icon, subject.sort_order
      );
    }
  }
}
