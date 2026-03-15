import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string; // ISO string
}

export interface BudgetGoal {
  id: string;
  category: string;
  limit: number;
  month: string; // "YYYY-MM"
}

const EXPENSES_KEY = 'budget_app_expenses';
const GOALS_KEY = 'budget_app_goals';

export const CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Education',
  'Other',
];

// Expenses
export async function getExpenses(): Promise<Expense[]> {
  const data = await AsyncStorage.getItem(EXPENSES_KEY);
  return data ? JSON.parse(data) : [];
}

export async function addExpense(expense: Expense): Promise<void> {
  const expenses = await getExpenses();
  expenses.unshift(expense);
  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
}

export async function updateExpense(updated: Expense): Promise<void> {
  const expenses = await getExpenses();
  const idx = expenses.findIndex((e) => e.id === updated.id);
  if (idx >= 0) {
    expenses[idx] = updated;
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  }
}

export async function deleteExpense(id: string): Promise<void> {
  const expenses = await getExpenses();
  await AsyncStorage.setItem(
    EXPENSES_KEY,
    JSON.stringify(expenses.filter((e) => e.id !== id))
  );
}

// Budget Goals
export async function getBudgetGoals(): Promise<BudgetGoal[]> {
  const data = await AsyncStorage.getItem(GOALS_KEY);
  return data ? JSON.parse(data) : [];
}

export async function saveBudgetGoal(goal: BudgetGoal): Promise<void> {
  const goals = await getBudgetGoals();
  const idx = goals.findIndex(
    (g) => g.category === goal.category && g.month === goal.month
  );
  if (idx >= 0) {
    goals[idx] = goal;
  } else {
    goals.push(goal);
  }
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export async function deleteBudgetGoal(id: string): Promise<void> {
  const goals = await getBudgetGoals();
  await AsyncStorage.setItem(
    GOALS_KEY,
    JSON.stringify(goals.filter((g) => g.id !== id))
  );
}

// Helpers
export function getCurrentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthExpenses(expenses: Expense[], month: string): Expense[] {
  return expenses.filter((e) => e.date.startsWith(month));
}

export function getCategoryTotal(expenses: Expense[], category: string): number {
  return expenses
    .filter((e) => e.category === category)
    .reduce((sum, e) => sum + e.amount, 0);
}

// Seed & Reset
export async function seedSampleData(): Promise<void> {
  // Generate realistic Filipino expenses for the current month
  // spread across different days and categories
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const currentMonth = getCurrentMonth();

  const sampleExpenses: Expense[] = [
    // Food
    { id: 'seed-1', amount: 199, category: 'Food', description: 'Jollibee Chickenjoy', date: new Date(year, month, 1, 12, 30).toISOString() },
    { id: 'seed-2', amount: 350, category: 'Food', description: 'Grocery - SM Supermarket', date: new Date(year, month, 3, 16, 0).toISOString() },
    { id: 'seed-3', amount: 89, category: 'Food', description: 'Morning coffee & pandesal', date: new Date(year, month, 5, 7, 30).toISOString() },
    { id: 'seed-4', amount: 250, category: 'Food', description: 'Mang Inasal dinner', date: new Date(year, month, 8, 19, 0).toISOString() },
    { id: 'seed-5', amount: 450, category: 'Food', description: 'Weekly groceries', date: new Date(year, month, 10, 11, 0).toISOString() },
    { id: 'seed-6', amount: 159, category: 'Food', description: 'McDonalds BTS Meal', date: new Date(year, month, 12, 12, 0).toISOString() },
    // Transport
    { id: 'seed-7', amount: 150, category: 'Transport', description: 'Grab to office', date: new Date(year, month, 2, 8, 0).toISOString() },
    { id: 'seed-8', amount: 50, category: 'Transport', description: 'Jeepney fare', date: new Date(year, month, 4, 7, 45).toISOString() },
    { id: 'seed-9', amount: 200, category: 'Transport', description: 'Grab home late night', date: new Date(year, month, 7, 22, 0).toISOString() },
    { id: 'seed-10', amount: 100, category: 'Transport', description: 'Gas load - Shell', date: new Date(year, month, 11, 15, 0).toISOString() },
    // Shopping
    { id: 'seed-11', amount: 799, category: 'Shopping', description: 'Uniqlo shirts', date: new Date(year, month, 6, 14, 0).toISOString() },
    { id: 'seed-12', amount: 350, category: 'Shopping', description: 'Lazada phone case', date: new Date(year, month, 9, 20, 0).toISOString() },
    // Bills
    { id: 'seed-13', amount: 2500, category: 'Bills', description: 'Meralco electricity', date: new Date(year, month, 5, 10, 0).toISOString() },
    { id: 'seed-14', amount: 1299, category: 'Bills', description: 'Globe internet', date: new Date(year, month, 5, 10, 30).toISOString() },
    { id: 'seed-15', amount: 599, category: 'Bills', description: 'Netflix subscription', date: new Date(year, month, 1, 9, 0).toISOString() },
    // Entertainment
    { id: 'seed-16', amount: 380, category: 'Entertainment', description: 'SM Cinema tickets', date: new Date(year, month, 7, 18, 0).toISOString() },
    { id: 'seed-17', amount: 500, category: 'Entertainment', description: 'KTV night out', date: new Date(year, month, 10, 20, 0).toISOString() },
    // Health
    { id: 'seed-18', amount: 750, category: 'Health', description: 'Mercury Drug vitamins', date: new Date(year, month, 3, 11, 0).toISOString() },
    // Education
    { id: 'seed-19', amount: 499, category: 'Education', description: 'Udemy course', date: new Date(year, month, 2, 21, 0).toISOString() },
    // Other
    { id: 'seed-20', amount: 200, category: 'Other', description: 'Laundry service', date: new Date(year, month, 8, 9, 0).toISOString() },
  ];

  // Only include expenses up to today's date
  const today = now.getTime();
  const validExpenses = sampleExpenses.filter(e => new Date(e.date).getTime() <= today);

  // Sort by date descending (newest first)
  validExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const sampleGoals: BudgetGoal[] = [
    { id: `${currentMonth}-Food`, category: 'Food', limit: 3000, month: currentMonth },
    { id: `${currentMonth}-Transport`, category: 'Transport', limit: 1500, month: currentMonth },
    { id: `${currentMonth}-Shopping`, category: 'Shopping', limit: 2000, month: currentMonth },
    { id: `${currentMonth}-Bills`, category: 'Bills', limit: 5000, month: currentMonth },
    { id: `${currentMonth}-Entertainment`, category: 'Entertainment', limit: 1000, month: currentMonth },
    { id: `${currentMonth}-Health`, category: 'Health', limit: 1000, month: currentMonth },
  ];

  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(validExpenses));
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(sampleGoals));
}

export async function resetAllData(): Promise<void> {
  await AsyncStorage.multiRemove([EXPENSES_KEY, GOALS_KEY]);
}
