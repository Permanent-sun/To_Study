// 日期格式化工具

// 获取今天的日期字符串 YYYY-MM-DD
export function getToday() {
  const now = new Date();
  return formatDate(now);
}

// Date 对象转 YYYY-MM-DD
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// YYYY-MM-DD 转 Date 对象
export function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// 获取日期的中文显示
export function formatDateChinese(dateStr) {
  const date = parseDate(dateStr);
  const today = new Date(getToday());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === getToday()) return '今天';
  if (dateStr === formatDate(tomorrow)) return '明天';
  if (dateStr === formatDate(yesterday)) return '昨天';

  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const weekDay = weekDays[date.getDay()];

  return `${month}月${day}日 周${weekDay}`;
}

// 获取星期几
export function getWeekDay(dateStr) {
  const date = parseDate(dateStr);
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  return weekDays[date.getDay()];
}

// 获取当前时间 HH:MM
export function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// 格式化时间为 HH:MM
export function formatTime(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// 获取今天是星期几的索引（0-6, 0=周日）
export function getDayOfWeek(dateStr) {
  return parseDate(dateStr).getDay();
}

// 生成日期范围内的日期列表
export function getDateRange(startDate, endDate) {
  const dates = [];
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const current = new Date(start);

  while (current <= end) {
    dates.push(formatDate(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

// 获取本周一的日期
export function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day; // 周一为一周开始
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  return formatDate(monday);
}
