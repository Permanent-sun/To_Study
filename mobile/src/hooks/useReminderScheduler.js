import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import useReminderStore from '../store/useReminderStore';
import { REMINDER_CHECK_INTERVAL } from '../constants/config';

export default function useReminderScheduler() {
  const intervalRef = useRef(null);
  const { checkPendingReminders } = useReminderStore();

  const startPolling = () => {
    stopPolling();
    // 启动2秒后首次检查
    setTimeout(() => checkPendingReminders(), 2000);
    intervalRef.current = setInterval(() => {
      checkPendingReminders();
    }, REMINDER_CHECK_INTERVAL);
  };

  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    startPolling();

    // 监听应用状态变化
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        // 从后台恢复时立即检查
        checkPendingReminders();
        startPolling();
      } else {
        stopPolling();
      }
    });

    return () => {
      stopPolling();
      subscription.remove();
    };
  }, []);
}
