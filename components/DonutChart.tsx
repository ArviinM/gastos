import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useColors } from '@/utils/colors';
import Svg, { Circle, G } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: Array<DonutSegment>;
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
}

interface SegmentProps {
  radius: number;
  circumference: number;
  strokeWidth: number;
  color: string;
  arcLength: number;
  rotationOffset: number;
  center: number;
  delay: number;
}

function AnimatedSegment({
  radius,
  circumference,
  strokeWidth,
  color,
  arcLength,
  rotationOffset,
  center,
  delay,
}: SegmentProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
  }, []);

  const animatedProps = useAnimatedProps(() => {
    const currentArc = arcLength * progress.value;
    return {
      strokeDashoffset: circumference - currentArc,
    };
  });

  // Convert the rotation offset from a fraction of circumference to degrees
  const rotationDegrees = (rotationOffset / circumference) * 360;

  return (
    <AnimatedCircle
      cx={center}
      cy={center}
      r={radius}
      stroke={color}
      strokeWidth={strokeWidth}
      fill="none"
      strokeDasharray={`${circumference}`}
      strokeLinecap="round"
      rotation={rotationDegrees - 90}
      origin={`${center}, ${center}`}
      animatedProps={animatedProps}
    />
  );
}

export default function DonutChart({
  data,
  size = 200,
  strokeWidth = 24,
  centerLabel,
  centerValue,
}: DonutChartProps) {
  const colors = useColors();
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const total = data.reduce((sum, item) => sum + item.value, 0);

  // Small gap in pixels between segments so rounded caps don't overlap
  const gap = data.length > 1 ? 4 : 0;
  const totalGap = gap * data.length;
  const availableCircumference = circumference - totalGap;

  // Build segment layout: arc lengths and rotation offsets
  let cumulativeOffset = 0;
  const segments = data
    .filter((item) => item.value > 0)
    .map((item, index) => {
      const proportion = total > 0 ? item.value / total : 0;
      const arcLength = availableCircumference * proportion;
      const rotationOffset = cumulativeOffset;
      cumulativeOffset += arcLength + gap;

      return {
        ...item,
        arcLength,
        rotationOffset,
        index,
      };
    });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background track */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.barTrack}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.4}
        />
        <G>
          {segments.map((segment) => (
            <AnimatedSegment
              key={segment.label}
              radius={radius}
              circumference={circumference}
              strokeWidth={strokeWidth}
              color={segment.color}
              arcLength={segment.arcLength}
              rotationOffset={segment.rotationOffset}
              center={center}
              delay={segment.index * 100}
            />
          ))}
        </G>
      </Svg>
      {(centerLabel || centerValue) && (
        <View style={styles.centerTextContainer}>
          {centerLabel && <Text style={[styles.centerLabel, { color: colors.textTertiary }]}>{centerLabel}</Text>}
          {centerValue && <Text style={[styles.centerValue, { color: colors.text }]}>{centerValue}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTextContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  centerValue: {
    fontSize: 20,
    color: '#1C1C1E',
    fontWeight: '700',
    marginTop: 2,
  },
});
