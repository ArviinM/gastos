import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { updateExpense, deleteExpense, CATEGORIES } from '@/utils/storage';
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

export default function EditExpenseScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const colors = useColors();
  const { expense: expenseJson } = useLocalSearchParams<{ expense: string }>();
  const expense = JSON.parse(expenseJson);

  const [amount, setAmount] = useState(expense.amount.toString());
  const [description, setDescription] = useState(expense.description);
  const [selectedCategory, setSelectedCategory] = useState(expense.category);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSave = async () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      showToast({ title: 'Invalid Amount', subtitle: 'Please enter a valid amount.', variant: 'error' });
      return;
    }

    await updateExpense({
      id: expense.id,
      amount: numAmount,
      category: selectedCategory,
      description: description.trim(),
      date: expense.date,
    });

    showToast({ title: 'Expense Updated!', subtitle: `₱${numAmount.toFixed(2)} for ${selectedCategory}`, variant: 'success' });
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await deleteExpense(expense.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.duration(500).springify()}>
          <View style={[styles.amountCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.label, { color: colors.textTertiary }]}>AMOUNT</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currencySymbol}>₱</Text>
              <TextInput
                style={[styles.amountInput, { color: colors.text }]}
                placeholder="0.00"
                placeholderTextColor="rgba(0,0,0,0.2)"
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
              />
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(150).duration(500).springify()}>
          <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>CATEGORY</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat, idx) => {
              const isSelected = selectedCategory === cat;
              return (
                <Animated.View
                  key={cat}
                  entering={ZoomIn.delay(200 + idx * 40).duration(300)}>
                  <TouchableOpacity
                    style={[
                      styles.categoryChip,
                      { backgroundColor: colors.card, borderColor: colors.border },
                      isSelected && {
                        backgroundColor: CATEGORY_COLORS[cat],
                        borderColor: CATEGORY_COLORS[cat],
                        shadowColor: CATEGORY_COLORS[cat],
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 8,
                        elevation: 4,
                      },
                    ]}
                    onPress={() => handleCategorySelect(cat)}
                    activeOpacity={0.7}>
                    <Text style={styles.chipEmoji}>
                      {CATEGORY_EMOJIS[cat]}
                    </Text>
                    <Text
                      style={[
                        styles.categoryChipText,
                        { color: colors.textSecondary },
                        isSelected && styles.categoryChipTextActive,
                      ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(500).springify()}>
          <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>DESCRIPTION (OPTIONAL)</Text>
          <TextInput
            style={[styles.descInput, { backgroundColor: colors.card, color: colors.text }]}
            placeholder="What was this for?"
            placeholderTextColor="#C7C7CC"
            value={description}
            onChangeText={setDescription}
            returnKeyType="done"
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(550).duration(500)}>
          <TouchableOpacity onPress={handleSave} activeOpacity={0.85}>
            <LinearGradient
              colors={['#007AFF', '#5856D6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitBtn}>
              <Text style={styles.submitText}>Save Changes</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(650).duration(500)}>
          <TouchableOpacity
            style={[styles.deleteBtn, { backgroundColor: colors.card }]}
            onPress={handleDelete}
            activeOpacity={0.85}>
            <Text style={styles.deleteText}>Delete Expense</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  content: { padding: 16, paddingBottom: 120 },
  amountCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 8,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: '300',
    color: '#C7C7CC',
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 42,
    fontWeight: '800',
    color: '#1C1C1E',
    padding: 0,
    letterSpacing: -1,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 24,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  chipEmoji: { fontSize: 16, marginRight: 6 },
  categoryChipText: { fontSize: 14, color: '#3A3A3C', fontWeight: '500' },
  categoryChipTextActive: { color: '#fff', fontWeight: '700' },
  descInput: {
    backgroundColor: '#fff',
    fontSize: 16,
    padding: 16,
    borderRadius: 14,
    color: '#1C1C1E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  submitBtn: {
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 32,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  deleteBtn: {
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#FF3B30',
  },
  deleteText: { color: '#FF3B30', fontSize: 17, fontWeight: '700' },
});
