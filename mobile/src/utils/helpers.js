// 按科目分组任务
export function groupTasksBySubject(tasks, subjects) {
  const subjectMap = {};
  subjects.forEach(s => {
    subjectMap[s.id] = { ...s, tasks: [] };
  });

  const ungrouped = [];

  tasks.forEach(task => {
    if (subjectMap[task.subject_id]) {
      subjectMap[task.subject_id].tasks.push(task);
    } else {
      ungrouped.push(task);
    }
  });

  // 只返回有任务的科目，按 sort_order 排序
  const groups = Object.values(subjectMap)
    .filter(g => g.tasks.length > 0)
    .sort((a, b) => a.sort_order - b.sort_order);

  // 未分组的任务放在最后
  if (ungrouped.length > 0) {
    groups.push({
      id: -1,
      name: '未分类',
      color: '#9CA3AF',
      icon: 'help-circle',
      tasks: ungrouped,
    });
  }

  return groups;
}

// 计算完成率
export function calcCompletionRate(tasks) {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter(t => t.is_completed === 1).length;
  return completed / tasks.length;
}

// 按优先级排序
export function sortByPriority(tasks) {
  return [...tasks].sort((a, b) => a.priority - b.priority);
}

// 按时间格式化提醒文本
export function formatReminderText(minutes) {
  if (minutes === 0) return '准时提醒';
  if (minutes < 60) return `提前${minutes}分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `提前${hours}小时`;
  return `提前${hours}小时${mins}分钟`;
}
