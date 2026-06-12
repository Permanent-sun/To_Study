import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { getDatabase } from '../database/database';

export default function SettingsScreen({ navigation }) {
  const [reminderInterval, setReminderInterval] = useState(30);
  const [defaultReminderMin, setDefaultReminderMin] = useState(15);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const db = await getDatabase();
      const interval = await db.getFirstAsync(
        "SELECT value FROM settings WHERE key = 'reminder_interval'"
      );
      const minutes = await db.getFirstAsync(
        "SELECT value FROM settings WHERE key = 'default_reminder_minutes'"
      );
      if (interval) setReminderInterval(Number(interval.value));
      if (minutes) setDefaultReminderMin(Number(minutes.value));
    } catch (e) {
      console.error('加载设置失败:', e);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      const db = await getDatabase();
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        key, String(value)
      );
    } catch (e) {
      console.error('保存设置失败:', e);
    }
  };

  const intervalOptions = [
    { label: '15秒', value: 15 },
    { label: '30秒', value: 30 },
    { label: '60秒', value: 60 },
    { label: '2分钟', value: 120 },
  ];

  const minuteOptions = [
    { label: '准时', value: 0 },
    { label: '5分钟', value: 5 },
    { label: '10分钟', value: 10 },
    { label: '15分钟', value: 15 },
    { label: '30分钟', value: 30 },
  ];

  const renderOptionRow = (label, options, currentValue, onChange) => (
    <View style={styles.optionRow}>
      <Text style={styles.optionLabel}>{label}</Text>
      <View style={styles.optionChips}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.optionChip,
              currentValue === opt.value && styles.optionChipActive,
            ]}
            onPress={() => {
              onChange(opt.value);
            }}
          >
            <Text style={[
              styles.optionChipText,
              currentValue === opt.value && styles.optionChipTextActive,
            ]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>设置</Text>

      {/* 提醒设置 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
          <Text style={styles.cardTitle}>提醒设置</Text>
        </View>

        {renderOptionRow('提醒检查频率', intervalOptions, reminderInterval, (val) => {
          setReminderInterval(val);
          updateSetting('reminder_interval', val);
        })}

        {renderOptionRow('默认提前提醒', minuteOptions, defaultReminderMin, (val) => {
          setDefaultReminderMin(val);
          updateSetting('default_reminder_minutes', val);
        })}

        <Text style={styles.settingHint}>
          提醒检查频率越短，提醒越及时，但会略微增加电量消耗
        </Text>
      </View>

      {/* 科目管理 */}
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Subject')}
      >
        <View style={styles.menuLeft}>
          <Ionicons name="book-outline" size={22} color={COLORS.primary} />
          <Text style={styles.menuText}>科目管理</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      {/* 关于 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.textSecondary} />
          <Text style={styles.cardTitle}>关于</Text>
        </View>
        <Text style={styles.aboutText}>To Study v1.0.0</Text>
        <Text style={styles.aboutDesc}>
          一款专注学习的任务管理工具，帮助你高效规划每日学习计划，追踪学习进度。
        </Text>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  optionRow: {
    marginBottom: 16,
  },
  optionLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  optionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceVariant,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionChipActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  optionChipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  optionChipTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  settingHint: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  menuText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  aboutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  aboutDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
});
