import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { getToday, formatDate, formatDateChinese, parseDate } from '../utils/formatDate';
import useStatsStore from '../store/useStatsStore';
import ProgressRing from '../components/ProgressRing';
import WeeklyChart from '../components/WeeklyChart';

export default function ProgressScreen() {
  const { dailyStats, weeklyStats, streak, fetchDailyStats, fetchWeeklyStats, fetchStreak } = useStatsStore();
  const [selectedDate, setSelectedDate] = useState(getToday());

  useFocusEffect(
    useCallback(() => {
      fetchDailyStats(selectedDate);
      fetchWeeklyStats();
      fetchStreak();
    }, [selectedDate])
  );

  const changeDate = (offset) => {
    const current = parseDate(selectedDate);
    current.setDate(current.getDate() + offset);
    const newDate = formatDate(current);
    // 不允许查看未来日期
    if (newDate <= getToday()) {
      setSelectedDate(newDate);
    }
  };

  const isToday = selectedDate === getToday();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <ScrollView contentContainerStyle={styles.content}>
      {/* 标题 + 日期切换 */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>学习进度</Text>
      </View>

      {/* 日期导航 */}
      <View style={styles.dateNav}>
        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.arrowBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setSelectedDate(getToday())}>
          <Text style={styles.dateText}>
            {formatDateChinese(selectedDate)}
            {!isToday && <Text style={styles.todayHint}>  · 点击回到今天</Text>}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => changeDate(1)}
          style={[styles.arrowBtn, isToday && styles.arrowBtnDisabled]}
          disabled={isToday}
        >
          <Ionicons name="chevron-forward" size={24} color={isToday ? COLORS.border : COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* 完成率环形图 */}
      <View style={styles.ringCard}>
        <ProgressRing
          percentage={dailyStats?.completionRate || 0}
          size={150}
          strokeWidth={12}
          color={COLORS.primary}
        />
        <View style={styles.ringInfo}>
          <Text style={styles.ringLabel}>{isToday ? '今日完成率' : '完成率'}</Text>
          <Text style={styles.ringCount}>
            {dailyStats?.completedTasks || 0} / {dailyStats?.totalTasks || 0}
          </Text>
          {streak > 0 && isToday && (
            <View style={styles.streakRow}>
              <Ionicons name="flame" size={18} color={COLORS.warning} />
              <Text style={styles.streakText}>连续学习 {streak} 天</Text>
            </View>
          )}
        </View>
      </View>

      {/* 本周图表（始终显示本周） */}
      {isToday && <WeeklyChart data={weeklyStats || []} />}

      {/* 各科目进度 */}
      <View style={styles.subjectSection}>
        <Text style={styles.sectionTitle}>{isToday ? '今日科目进度' : '科目进度'}</Text>
        {dailyStats?.bySubject?.map((subject) => {
          const rate = subject.total > 0 ? subject.completed / subject.total : 0;
          return (
            <View key={subject.subject_id} style={styles.subjectRow}>
              <View style={styles.subjectLeft}>
                <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                <Text style={styles.subjectName}>{subject.name}</Text>
              </View>
              <View style={styles.subjectRight}>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${Math.round(rate * 100)}%`,
                        backgroundColor: subject.color,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.subjectPercent}>
                  {subject.completed}/{subject.total}
                </Text>
              </View>
            </View>
          );
        })}

        {(!dailyStats?.bySubject || dailyStats.bySubject.length === 0) && (
          <View style={styles.emptySubject}>
            <Ionicons name="document-text-outline" size={40} color={COLORS.textLight} />
            <Text style={styles.emptyText}>{isToday ? '今天还没有任务' : '该日没有任务'}</Text>
          </View>
        )}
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
  headerRow: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  arrowBtn: {
    padding: 8,
  },
  arrowBtnDisabled: {
    opacity: 0.3,
  },
  dateText: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
    paddingHorizontal: 16,
  },
  todayHint: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '400',
  },
  ringCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  ringInfo: {
    marginLeft: 24,
    flex: 1,
  },
  ringLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  ringCount: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    fontSize: 14,
    color: COLORS.warning,
    fontWeight: '600',
  },
  subjectSection: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  subjectLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 80,
  },
  subjectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  subjectName: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  subjectRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  subjectPercent: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    width: 40,
    textAlign: 'right',
  },
  emptySubject: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 12,
  },
});
