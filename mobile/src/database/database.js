import * as SQLite from 'expo-sqlite';

let db = null;

export async function getDatabase() {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('study_todo.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  return db;
}

// 初始化数据库表结构
export async function initDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS subjects (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      category    TEXT    NOT NULL DEFAULT 'custom',
      color       TEXT    NOT NULL DEFAULT '#4A90D9',
      icon        TEXT    DEFAULT NULL,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_subjects_name ON subjects(name);

    CREATE TABLE IF NOT EXISTS tasks (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      title        TEXT    NOT NULL,
      subject_id   INTEGER NOT NULL,
      task_date    TEXT    NOT NULL,
      is_recurring INTEGER NOT NULL DEFAULT 0,
      recur_pattern TEXT   DEFAULT NULL,
      priority     INTEGER NOT NULL DEFAULT 2,
      note         TEXT    DEFAULT NULL,
      is_completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT    DEFAULT NULL,
      created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_date ON tasks(task_date);
    CREATE INDEX IF NOT EXISTS idx_tasks_subject ON tasks(subject_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(is_completed);

    CREATE TABLE IF NOT EXISTS reminders (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id      INTEGER NOT NULL,
      remind_time  TEXT    NOT NULL,
      is_triggered INTEGER NOT NULL DEFAULT 0,
      created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_reminders_time ON reminders(remind_time);
    CREATE INDEX IF NOT EXISTS idx_reminders_triggered ON reminders(is_triggered);

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // 插入默认设置
  await db.runAsync(
    `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
    'reminder_interval', '60'
  );
  await db.runAsync(
    `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
    'default_reminder_minutes', '15'
  );

  return db;
}
