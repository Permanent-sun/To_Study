// API 基础配置 - 纯本地 App，无需网络

// 日期格式
export const DATE_FORMAT = 'YYYY-MM-DD';

// 优先级
export const PRIORITY = {
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export const PRIORITY_LABELS = {
  1: '高',
  2: '中',
  3: '低',
};

export const PRIORITY_COLORS = {
  1: '#E74C3C', // 红
  2: '#F39C12', // 橙
  3: '#2ECC71', // 绿
};

// 重复模式
export const RECUR_PATTERNS = {
  DAILY: 'daily',
  WEEKDAY: 'weekday',
  WEEKLY: 'weekly',
};

export const RECUR_LABELS = {
  daily: '每天',
  weekday: '工作日',
  weekly: '每周',
};

// 提醒选项（提前分钟数）
export const REMINDER_OPTIONS = [
  { label: '准时提醒', value: 0 },
  { label: '提前5分钟', value: 5 },
  { label: '提前10分钟', value: 10 },
  { label: '提前15分钟', value: 15 },
  { label: '提前30分钟', value: 30 },
  { label: '提前1小时', value: 60 },
];

// 提醒轮询间隔（毫秒）
export const REMINDER_CHECK_INTERVAL = 30000; // 30秒
