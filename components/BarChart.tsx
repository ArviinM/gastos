import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '@/utils/colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface BarDatum {
  label: string;
  value: number;
  maxValue: number;
  color: string;
}

interface BarChartProps {
  data: BarDatum[];
  formatValue?: (v: number) => string;
}

const ANIMATION_DURATION = 600;
const STAGGER_DELAY = 60;

function Bar({
  item,
  index,
  formatValue,
  trackColor,
  labelColor,
  valueColor,
}: {
  item: BarDatum;
  index: number;
  formatValue: (v: number) => string;
  trackColor: string;
  labelColor: string;
  valueColor: string;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const target = item.maxValue > 0 ? Math.min(item.value / item.maxValue, 1) : 0;
    progress.value = withDelay(
      index * STAGGER_DELAY,
      withTiming(target, {
        duration: ANIMATION_DURATION,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [item.value, item.maxValue, index]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: labelColor }]} numberOfLines={1}>
        {item.label}
      </Text>
      <View style={[styles.track, { backgroundColor: trackColor }]}>
        <Animated.View
          style={[styles.bar, { backgroundColor: item.color }, animatedStyle]}
        />
      </View>
      <Text style={[styles.value, { color: valueColor }]}>{formatValue(item.value)}</Text>
    </View>
  );
}

export default function BarChart({ data, formatValue }: BarChartProps) {
  const colors = useColors();
  const formatter = formatValue ?? ((v: number) => v.toString());

  return (
    <View style={styles.container}>
      {data.map((item, index) => (
        <Bar
          key={`${item.label}-${index}`}
          item={item}
          index={index}
          formatValue={formatter}
          trackColor={colors.barTrack}
          labelColor={colors.textTertiary}
          valueColor={colors.textSecondary}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    width: 32,
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '600',
  },
  track: {
    flex: 1,
    height: 14,
    backgroundColor: '#F2F2F7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
    minWidth: 0,
  },
  value: {
    width: 50,
    fontSize: 11,
    fontWeight: '600',
    color: '#3A3A3C',
    textAlign: 'right',
  },
});
