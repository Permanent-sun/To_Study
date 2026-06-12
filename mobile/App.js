import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './src/constants/colors';

// 数据库初始化
import { initDatabase } from './src/database/database';
import { seedPresetSubjects } from './src/database/seed';

// Hooks
import useReminderScheduler from './src/hooks/useReminderScheduler';
import useReminderStore from './src/store/useReminderStore';
import useTaskStore from './src/store/useTaskStore';

// 页面
import HomeScreen from './src/screens/HomeScreen';
import TaskListScreen from './src/screens/TaskListScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TaskFormScreen from './src/screens/TaskFormScreen';
import SubjectScreen from './src/screens/SubjectScreen';

// 组件
import ReminderPopup from './src/components/ReminderPopup';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// 底部标签导航
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = focused ? 'today' : 'today-outline';
          } else if (route.name === 'TaskList') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Progress') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.divider,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: '今日' }}
      />
      <Tab.Screen
        name="TaskList"
        component={TaskListScreen}
        options={{ tabBarLabel: '任务' }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ tabBarLabel: '进度' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarLabel: '设置' }}
      />
    </Tab.Navigator>
  );
}

// 提醒管理器组件（在根级别运行）
function ReminderManager() {
  useReminderScheduler();
  return null;
}

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const { activeReminder, dismissReminder, snoozeReminder } = useReminderStore();
  const { toggleTask } = useTaskStore();

  // 初始化数据库
  useEffect(() => {
    async function setup() {
      try {
        await initDatabase();
        await seedPresetSubjects();
      } catch (error) {
        console.error('数据库初始化失败:', error);
      }
      setIsReady(true);
    }
    setup();
  }, []);

  // 提醒弹窗 - 标记完成
  const handleMarkDone = async () => {
    if (activeReminder?.task_id) {
      await toggleTask(activeReminder.task_id);
    }
    dismissReminder();
  };

  // 提醒弹窗 - 稍后提醒
  const handleSnooze = async () => {
    if (activeReminder?.id) {
      await snoozeReminder(activeReminder.id, 10);
    }
  };

  // 加载中
  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen
            name="TaskForm"
            component={TaskFormScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="Subject"
            component={SubjectScreen}
            options={{ presentation: 'modal', animation: 'slide_from_right' }}
          />
        </Stack.Navigator>
      </NavigationContainer>

      {/* 全局提醒弹窗 */}
      <ReminderPopup
        reminder={activeReminder}
        onMarkDone={handleMarkDone}
        onDismiss={dismissReminder}
        onSnooze={handleSnooze}
      />

      {/* 提醒调度器 */}
      <ReminderManager />
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
