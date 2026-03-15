import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  variant?: ToastVariant;
  onHide: () => void;
}

const VARIANT_CONFIG: Record<
  ToastVariant,
  { emoji: string; backgroundColor: string }
> = {
  success: { emoji: '\u2705', backgroundColor: 'rgba(52, 199, 89, 0.92)' },
  error: { emoji: '\u274C', backgroundColor: 'rgba(255, 59, 48, 0.92)' },
  info: { emoji: '\u2139\uFE0F', backgroundColor: 'rgba(0, 122, 255, 0.92)' },
};

const AUTO_DISMISS_MS = 2500;

export default function Toast({
  visible,
  title,
  subtitle,
  variant = 'info',
  onHide,
}: ToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!visible) return;

    // Fire haptic feedback
    if (variant === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (variant === 'error') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Auto-dismiss
    timerRef.current = setTimeout(() => {
      onHide();
    }, AUTO_DISMISS_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [visible, variant, onHide]);

  if (!visible) return null;

  const config = VARIANT_CONFIG[variant];

  return (
    <Animated.View
      entering={SlideInUp.springify().damping(28).stiffness(180).mass(0.8)}
      exiting={SlideOutUp.duration(300)}
      style={[styles.container, { backgroundColor: config.backgroundColor }]}
    >
      <Text style={styles.emoji}>{config.emoji}</Text>
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
  emoji: {
    fontSize: 20,
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    fontWeight: '400',
    marginTop: 2,
  },
});
