import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { COLORS } from '../constants/colors';
import { getWeekDay } from '../utils/formatDate';

export default function WeeklyChart({ data = [] }) {
  if (!data || data.length === 0) return null;

  const screenWidth = Dimensions.get('window').width - 48;

  const labels = data.map(d => getWeekDay(d.date));
  const values = data.map(d => d.completed);

  const chartData = {
    labels,
    datasets: [{ data: values.length > 0 && values.some(v => v > 0) ? values : [0, 0, 0, 0, 0, 0, 0] }],
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>本周学习情况</Text>
      <BarChart
        data={chartData}
        width={screenWidth}
        height={180}
        fromZero
        showValuesOnTopOfBars
        chartConfig={{
          backgroundColor: COLORS.surface,
          backgroundGradientFrom: COLORS.surface,
          backgroundGradientTo: COLORS.surface,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(74, 144, 217, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
          barPercentage: 0.6,
          propsForBackgroundLines: {
            strokeDasharray: '',
            stroke: COLORS.divider,
          },
        }}
        style={styles.chart}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  chart: {
    borderRadius: 8,
    marginLeft: -16,
  },
});
