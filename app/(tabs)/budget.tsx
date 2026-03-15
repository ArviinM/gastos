import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  BudgetGoal,
  getBudgetGoals,
  saveBudgetGoal,
  deleteBudgetGoal,
  getCurrentMonth,
  getExpenses,
  getMonthExpenses,
  getCategoryTotal,
  CATEGORIES,
} from '@/utils/storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToast } from '@/contexts/ToastContext';
import { useColors } from '@/utils/colors';

const CATEGORY_EMOJIS: Record<string, string> = {
  Food: '🍔',
  Transport: '🚗',
  Shopping: '🛍️',
  Bills: '📄',
  Entertainment: '🎬',
  Health: '💊',
  Education: '📚',
  Other: '📦',
};

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#FF9500',
  Transport: '#007AFF',
  Shopping: '#AF52DE',
  Bills: '#FF3B30',
  Entertainment: '#FF2D55',
  Health: '#34C759',
  Education: '#5856D6',
  Other: '#8E8E93',
};

export default function BudgetScreen() {
  const { showToast } = useToast();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [goals, setGoals] = useState<BudgetGoal[]>([]);
  const [monthExpenses, setMonthExpenses] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [limitAmount, setLimitAmount] = useState('');
  const currentMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    const [allGoals, allExpenses] = await Promise.all([
      getBudgetGoals(),
      getExpenses(),
    ]);
    setGoals(allGoals.filter((g) => g.month === currentMonth));
    setMonthExpenses(getMonthExpenses(allExpenses, currentMonth));
  }, [currentMonth]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  const handleSaveGoal = async () => {
    const num = parseFloat(limitAmount);
    if (!num || num <= 0) {
      showToast({ title: 'Invalid Amount', subtitle: 'Please enter a valid budget limit.', variant: 'error' });
      return;
    }

    await saveBudgetGoal({
      id: `${currentMonth}-${selectedCategory}`,
      category: selectedCategory,
      limit: num,
      month: currentMonth,
    });

    showToast({
      title: editingGoalId ? 'Budget Updated!' : 'Budget Set!',
      subtitle: `₱${num.toFixed(2)} for ${selectedCategory}`,
      variant: 'success',
    });
    setLimitAmount('');
    setEditingGoalId(null);
    await loadData();
  };

  const handleEditGoal = (goal: BudgetGoal) => {
    setSelectedCategory(goal.category);
    setLimitAmount(goal.limit.toString());
    setEditingGoalId(goal.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Remove Budget Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteBudgetGoal(id);
          await loadData();
        },
      },
    ]);
  };

  return (
    <FlatList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: Platform.OS === 'android' ? insets.top : 0, paddingBottom: 120 }}
      ListHeaderComponent={
        <View style={styles.formSection}>
          <Animated.View entering={FadeInDown.duration(500).springify()}>
            <View style={[styles.formCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.heading, { color: colors.text }]}>
                {editingGoalId ? 'Edit Budget Goal' : 'Set Monthly Budget'}
              </Text>

              <Text style={[styles.label, { color: colors.textTertiary }]}>CATEGORY</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat, idx) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <Animated.View
                      key={cat}
                      entering={ZoomIn.delay(100 + idx * 30).duration(250)}>
                      <TouchableOpacity
                        style={[
                          styles.chip,
                          { backgroundColor: colors.barTrack, borderColor: colors.border },
                          isSelected && {
                            backgroundColor: CATEGORY_COLORS[cat],
                            borderColor: CATEGORY_COLORS[cat],
                          },
                        ]}
                        onPress={() => {
                          setSelectedCategory(cat);
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Light
                          );
                        }}
                        activeOpacity={0.7}>
                        <Text style={styles.chipEmoji}>
                          {CATEGORY_EMOJIS[cat]}
                        </Text>
                        <Text
                          style={[
                            styles.chipText,
                            { color: colors.textSecondary },
                            isSelected && styles.chipTextActive,
                          ]}>
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: colors.textTertiary }]}>BUDGET LIMIT</Text>
              <View style={[styles.inputRow, { backgroundColor: colors.barTrack }]}>
                <Text style={styles.inputCurrency}>₱</Text>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="0.00"
                  placeholderTextColor="#C7C7CC"
                  keyboardType="decimal-pad"
                  value={limitAmount}
                  onChangeText={setLimitAmount}
                />
              </View>

              <TouchableOpacity onPress={handleSaveGoal} activeOpacity={0.85}>
                <LinearGradient
                  colors={editingGoalId ? ['#007AFF', '#5856D6'] : ['#34C759', '#30D158']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.saveBtn}>
                  <Text style={styles.saveBtnText}>
                    {editingGoalId ? 'Update Budget Goal' : 'Save Budget Goal'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
              {editingGoalId && (
                <TouchableOpacity
                  onPress={() => {
                    setEditingGoalId(null);
                    setLimitAmount('');
                    setSelectedCategory('Food');
                  }}
                  style={styles.cancelBtn}>
                  <Text style={styles.cancelBtnText}>Cancel Edit</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(500)}>
            <Text style={[styles.goalsHeading, { color: colors.text }]}>Current Month Goals</Text>
            {goals.length > 0 && (
              <Text style={[styles.goalsHint, { color: colors.textTertiary }]}>Tap to edit, long press to delete</Text>
            )}
          </Animated.View>
        </View>
      }
      data={goals}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => {
        const spent = getCategoryTotal(monthExpenses, item.category);
        const pct = item.limit > 0 ? (spent / item.limit) * 100 : 0;
        const overBudget = spent > item.limit;
        const color = CATEGORY_COLORS[item.category] || '#8E8E93';

        return (
          <Animated.View
            entering={FadeInUp.delay(400 + index * 80).duration(400).springify()}>
            <TouchableOpacity
              style={[
                styles.goalCard,
                { backgroundColor: colors.card },
                editingGoalId === item.id && styles.goalCardEditing,
              ]}
              onPress={() => handleEditGoal(item)}
              onLongPress={() => handleDelete(item.id)}
              activeOpacity={0.7}>
              <View style={styles.goalHeader}>
                <View style={styles.goalLeft}>
                  <Text style={styles.goalEmoji}>
                    {CATEGORY_EMOJIS[item.category]}
                  </Text>
                  <View>
                    <Text style={[styles.goalCategory, { color: colors.text }]}>{item.category}</Text>
                    <Text style={[styles.goalDetail, { color: colors.textTertiary }]}>
                      ₱
                      {spent.toLocaleString('en-PH', {
                        minimumFractionDigits: 0,
                      })}{' '}
                      / ₱
                      {item.limit.toLocaleString('en-PH', {
                        minimumFractionDigits: 0,
                      })}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.pctBadge,
                    {
                      backgroundColor: overBudget
                        ? 'rgba(255,59,48,0.12)'
                        : 'rgba(52,199,89,0.12)',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.goalPct,
                      { color: overBudget ? '#FF3B30' : '#34C759' },
                    ]}>
                    {pct.toFixed(0)}%
                  </Text>
                </View>
              </View>
              <View style={[styles.barBg, { backgroundColor: colors.barTrack }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.min(pct, 100)}%`,
                      backgroundColor: overBudget ? '#FF3B30' : color,
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          </Animated.View>
        );
      }}
      ListEmptyComponent={
        <Animated.View entering={FadeInUp.delay(300).duration(500)}>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={[styles.emptyText, { color: colors.text }]}>No budget goals yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Set limits above to start tracking
            </Text>
          </View>
        </Animated.View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  formSection: { padding: 16 },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 16,
  },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  chipEmoji: { fontSize: 14, marginRight: 4 },
  chipText: { fontSize: 13, color: '#3A3A3C', fontWeight: '500' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  inputCurrency: {
    fontSize: 24,
    fontWeight: '300',
    color: '#C7C7CC',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    padding: 14,
    color: '#1C1C1E',
  },
  saveBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelBtnText: {
    color: '#8E8E93',
    fontSize: 15,
    fontWeight: '600',
  },
  goalsHeading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    marginTop: 24,
    marginBottom: 4,
  },
  goalsHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 12,
  },
  goalCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  goalCardEditing: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalLeft: { flexDirection: 'row', alignItems: 'center' },
  goalEmoji: { fontSize: 28, marginRight: 12 },
  goalCategory: { fontSize: 16, fontWeight: '700', color: '#1C1C1E' },
  goalDetail: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
  pctBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  goalPct: { fontSize: 15, fontWeight: '800' },
  barBg: {
    height: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: 8, borderRadius: 4 },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  emptySubtext: { fontSize: 14, color: '#8E8E93' },
});
