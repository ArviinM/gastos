import React from 'react';
import { Platform } from 'react-native';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useColors } from '@/utils/colors';
import { useTheme } from '@/contexts/ThemeContext';

export default function TabLayout() {
  const colors = useColors();
  const { isDark } = useTheme();
  const isAndroid = Platform.OS === 'android';
  return (
    <NativeTabs
      blurEffect={!isAndroid ? 'systemDefault' : undefined}
      minimizeBehavior={!isAndroid ? 'onScrollDown' : undefined}
      backgroundColor={isAndroid ? colors.card : undefined}
      iconColor={isAndroid ? {
        default: isDark ? '#8E8E93' : '#8E8E93',
        selected: '#007AFF',
      } : undefined}
      labelStyle={isAndroid ? {
        default: { color: isDark ? '#8E8E93' : '#8E8E93' },
        selected: { color: '#007AFF' },
      } : undefined}
      indicatorColor={isAndroid ? (isDark ? '#2C2C2E' : '#E5E5EA') : undefined}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        <NativeTabs.Trigger.Label>Dashboard</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="add">
        <NativeTabs.Trigger.Icon sf="plus.circle.fill" md="add_circle" />
        <NativeTabs.Trigger.Label>Add Expense</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="budget">
        <NativeTabs.Trigger.Icon sf="target" md="track_changes" />
        <NativeTabs.Trigger.Label>Budget Goals</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
