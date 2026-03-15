import BarChart from '@/components/BarChart';
import DonutChart from '@/components/DonutChart';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/contexts/ToastContext';
import { useColors } from '@/utils/colors';
import {
  BudgetGoal,
  CATEGORIES,
  deleteExpense,
  Expense,
  getBudgetGoals,
  getCategoryTotal,
  getCurrentMonth,
  getExpenses,
  getMonthExpenses,
  resetAllData,
  seedSampleData,
} from '@/utils/storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function getWeeklyData(expenses: Expense[]): Array<{ label: string; value: number; maxValue: number; color: string }> {
  const today = new Date();
  const days: Array<{ label: string; value: number; maxValue: number; color: string }> = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString('en-PH', { weekday: 'short' });
    const total = expenses
      .filter((e) => e.date.startsWith(dateStr))
      .reduce((sum, e) => sum + e.amount, 0);
    days.push({ label: dayLabel, value: total, maxValue: 0, color: '#007AFF' });
  }

  const maxVal = Math.max(...days.map((d) => d.value), 1);
  return days.map((d) => ({ ...d, maxValue: maxVal }));
}

export default function DashboardScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [goals, setGoals] = useState<BudgetGoal[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const currentMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    const [allExpenses, allGoals] = await Promise.all([
      getExpenses(),
      getBudgetGoals(),
    ]);
    setExpenses(allExpenses);
    setGoals(allGoals);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const monthExpenses = getMonthExpenses(expenses, currentMonth);
  const totalSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalBudget = goals
    .filter((g) => g.month === currentMonth)
    .reduce((sum, g) => sum + g.limit, 0);

  const handleDelete = (id: string) => {
    Alert.alert('Delete Expense', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteExpense(id);
          await loadData();
        },
      },
    ]);
  };

  const handleEdit = (expense: Expense) => {
    router.push({
      pathname: '/edit-expense' as any,
      params: { expense: JSON.stringify(expense) },
    });
  };

  const categoryBreakdown = CATEGORIES.map((cat) => {
    const spent = getCategoryTotal(monthExpenses, cat);
    const goal = goals.find(
      (g) => g.category === cat && g.month === currentMonth
    );
    return { category: cat, spent, limit: goal?.limit ?? 0 };
  }).filter((c) => c.spent > 0 || c.limit > 0);

  const remaining = totalBudget > 0 ? totalBudget - totalSpent : null;

  const donutData = categoryBreakdown
    .filter((c) => c.spent > 0)
    .map((c) => ({
      label: c.category,
      value: c.spent,
      color: CATEGORY_COLORS[c.category] || '#8E8E93',
    }));

  const weeklyData = getWeeklyData(monthExpenses);

  // Stats
  const expenseCount = monthExpenses.length;
  const daysInMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0
  ).getDate();
  const dayOfMonth = new Date().getDate();
  const dailyAvg = dayOfMonth > 0 ? totalSpent / dayOfMonth : 0;

  return (
    <FlatList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: Platform.OS === 'android' ? insets.top : 0, paddingBottom: 100 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListHeaderComponent={
        <View>
          {/* Summary Card */}
          <Animated.View entering={FadeInDown.duration(600).springify()}>
            <LinearGradient
              colors={['#007AFF', '#5856D6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.summaryCard}>
              <Text style={styles.monthLabel}>
                {new Date().toLocaleString('default', {
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
              <Text style={styles.totalSpent}>
                ₱{totalSpent.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
              </Text>
              <Text style={styles.subLabel}>Spening in this month</Text>

              {/* Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{expenseCount}</Text>
                  <Text style={styles.statLabel}>Expenses</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    ₱{dailyAvg.toLocaleString('en-PH', { maximumFractionDigits: 0 })}
                  </Text>
                  <Text style={styles.statLabel}>Daily Avg</Text>
                </View>
                {totalBudget > 0 && (
                  <>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>
                        {Math.round((totalSpent / totalBudget) * 100)}%
                      </Text>
                      <Text style={styles.statLabel}>Budget Used</Text>
                    </View>
                  </>
                )}
              </View>

              {remaining !== null && (
                <View
                  style={[
                    styles.remainingBadge,
                    {
                      backgroundColor:
                        remaining >= 0
                          ? 'rgba(52,199,89,0.25)'
                          : 'rgba(255,59,48,0.25)',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.remainingText,
                      { color: remaining >= 0 ? '#34C759' : '#FF6B6B' },
                    ]}>
                    {remaining >= 0
                      ? `₱${remaining.toLocaleString('en-PH', { minimumFractionDigits: 2 })} remaining`
                      : `₱${Math.abs(remaining).toLocaleString('en-PH', { minimumFractionDigits: 2 })} over budget!`}
                  </Text>
                </View>
              )}
            </LinearGradient>
          </Animated.View>

          {/* Weekly Chart */}
          {monthExpenses.length > 0 && (
            <Animated.View
              entering={FadeInUp.delay(150).duration(500).springify()}
              style={[styles.weeklyCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.weeklyTitle, { color: colors.text }]}>Last 7 Days</Text>
              <BarChart
                data={weeklyData}
                formatValue={(v) =>
                  v > 0
                    ? `₱${v.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`
                    : '—'
                }
              />
            </Animated.View>
          )}

          {/* Donut Chart */}
          {donutData.length > 0 && (
            <Animated.View
              entering={FadeInUp.delay(250).duration(500).springify()}
              style={[styles.chartCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Spending Overview</Text>
              <View style={styles.donutContainer}>
                <DonutChart
                  data={donutData}
                  size={SCREEN_WIDTH * 0.41}
                  strokeWidth={20}
                  centerLabel="Spent"
                  centerValue={`₱${totalSpent.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`}
                />
                <View style={styles.legendContainer}>
                  {donutData.map((item) => (
                    <View key={item.label} style={styles.legendRow}>
                      <View
                        style={[styles.legendDot, { backgroundColor: item.color }]}
                      />
                      <View style={styles.legendTextContainer}>
                        <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>{item.label}</Text>
                        <Text style={[styles.legendValue, { color: colors.textTertiary }]}>
                          ₱{item.value.toLocaleString('en-PH', { minimumFractionDigits: 0 })}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </Animated.View>
          )}

          {/* Category Breakdown */}
          {categoryBreakdown.length > 0 && (
            <Animated.View
              entering={FadeInUp.delay(400).duration(500).springify()}
              style={styles.section}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Category Breakdown</Text>
              <View style={[styles.breakdownCard, { backgroundColor: colors.card }]}>
                {categoryBreakdown.map((c, idx) => (
                  <View
                    key={c.category}
                    style={[
                      styles.categoryRow,
                      idx < categoryBreakdown.length - 1 && styles.categoryRowBorder,
                      idx < categoryBreakdown.length - 1 && { borderBottomColor: colors.border },
                    ]}>

                    <View style={styles.categoryHeader}>
                      <View style={styles.categoryLeft}>
                        <View
                          style={[
                            styles.categoryDot,
                            { backgroundColor: CATEGORY_COLORS[c.category] || '#8E8E93' },
                          ]}
                        />
                        <Text style={[styles.categoryName, { color: colors.textSecondary }]}>{c.category}</Text>
                      </View>
                      <Text style={[styles.categoryAmount, { color: colors.textTertiary }]}>
                        ₱{c.spent.toLocaleString('en-PH', { minimumFractionDigits: 0 })}
                        {c.limit > 0 &&
                          ` / ₱${c.limit.toLocaleString('en-PH', { minimumFractionDigits: 0 })}`}
                      </Text>
                    </View>
                    <View style={[styles.barContainer, { backgroundColor: colors.barTrack }]}>
                      <View
                        style={[
                          styles.bar,
                          {
                            width:
                              c.limit > 0
                                ? `${Math.min((c.spent / c.limit) * 100, 100)}%`
                                : '100%',
                            backgroundColor:
                              c.limit > 0 && c.spent > c.limit
                                ? '#FF3B30'
                                : CATEGORY_COLORS[c.category] || '#007AFF',
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Demo Tools */}
          <Animated.View
            entering={FadeInUp.delay(450).duration(500)}
            style={[styles.demoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.demoTitle, { color: colors.textTertiary }]}>Demo Tools</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={async () => {
                  await seedSampleData();
                  await loadData();
                  showToast({ title: 'Sample Data Loaded!', subtitle: '20 expenses & 6 budget goals', variant: 'success' });
                }}
                activeOpacity={0.7}>
                <Text style={styles.demoBtnEmoji}>📦</Text>
                <Text style={[styles.demoBtnText, { color: colors.textSecondary }]}>Load Sample</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => {
                  Alert.alert('Reset All Data', 'This will delete all expenses and budget goals.', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Reset',
                      style: 'destructive',
                      onPress: async () => {
                        await resetAllData();
                        await loadData();
                        showToast({ title: 'Data Reset!', subtitle: 'All expenses and goals cleared', variant: 'info' });
                      },
                    },
                  ]);
                }}
                activeOpacity={0.7}>
                <Text style={styles.demoBtnEmoji}>🗑️</Text>
                <Text style={[styles.demoBtnText, { color: colors.textSecondary }]}>Reset Data</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={toggleTheme}
                activeOpacity={0.7}>
                <Text style={styles.demoBtnEmoji}>{isDark ? '☀️' : '🌙'}</Text>
                <Text style={[styles.demoBtnText, { color: colors.textSecondary }]}>{isDark ? 'Light' : 'Dark'}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(500).duration(500)}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Expenses</Text>
            {monthExpenses.length > 0 && (
              <Text style={[styles.sectionHint, { color: colors.textTertiary }]}>Tap to edit, long press to delete</Text>
            )}
          </Animated.View>
        </View>
      }
      data={monthExpenses.slice(0, 20)}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <Animated.View entering={FadeInUp.delay(550 + index * 50).duration(400)}>
          <TouchableOpacity
            style={[styles.expenseRow, { backgroundColor: colors.card }]}
            onPress={() => handleEdit(item)}
            onLongPress={() => handleDelete(item.id)}
            activeOpacity={0.7}>
            <View
              style={[
                styles.expenseIcon,
                {
                  backgroundColor:
                    (CATEGORY_COLORS[item.category] || '#8E8E93') + '20',
                },
              ]}>
              <Text style={styles.expenseIconText}>
                {CATEGORY_EMOJIS[item.category] || '📦'}
              </Text>
            </View>
            <View style={styles.expenseInfo}>
              <Text style={[styles.expenseDesc, { color: colors.text }]}>
                {item.description || item.category}
              </Text>
              <Text style={[styles.expenseMeta, { color: colors.textTertiary }]}>
                {item.category} &middot;{' '}
                {new Date(item.date).toLocaleDateString('en-PH', {
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
            </View>
            <Text style={styles.expenseAmount}>
              -₱{item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
      ListEmptyComponent={
        <Animated.View entering={FadeInUp.delay(300).duration(500)}>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={[styles.emptyText, { color: colors.text }]}>No expenses yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Tap "Add Expense" to start tracking!
            </Text>
          </View>
        </Animated.View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  summaryCard: {
    margin: 16,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  monthLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  totalSpent: {
    color: '#fff',
    fontSize: 40,
    fontWeight: '800',
    marginTop: 6,
    letterSpacing: -1,
  },
  subLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    marginTop: 4,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  statLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  remainingBadge: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  remainingText: { fontSize: 14, fontWeight: '700' },
  chartCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  donutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendContainer: {
    flex: 1,
    marginLeft: 20,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendTextContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendLabel: { fontSize: 13, color: '#3A3A3C', fontWeight: '500' },
  legendValue: { fontSize: 13, color: '#8E8E93', fontWeight: '600' },
  section: { marginHorizontal: 16, marginBottom: 16 },
  breakdownCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryRow: { paddingVertical: 10 },
  categoryRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryLeft: { flexDirection: 'row', alignItems: 'center' },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  categoryName: { fontSize: 14, color: '#3A3A3C', fontWeight: '500' },
  barContainer: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: { height: 6, borderRadius: 3 },
  categoryAmount: { fontSize: 13, color: '#8E8E93', fontWeight: '600' },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginHorizontal: 16,
    marginBottom: 4,
    marginTop: 4,
    color: '#1C1C1E',
  },
  sectionHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 14,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  expenseIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  expenseIconText: { fontSize: 20 },
  expenseInfo: { flex: 1 },
  expenseDesc: { fontSize: 15, color: '#1C1C1E', fontWeight: '600' },
  expenseMeta: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  expenseAmount: { fontSize: 15, fontWeight: '700', color: '#FF3B30' },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
  },
  demoCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 0.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  demoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  demoBtn: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  demoBtnEmoji: { fontSize: 24, marginBottom: 4 },
  demoBtnText: { fontSize: 12, fontWeight: '600', color: '#3A3A3C' },
  weeklyCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  weeklyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 10,
  },
});
