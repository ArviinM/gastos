# Budget & Expense Monitoring App - Technical Spec

## Overview
A mobile-first budget and expense tracker built with Expo React Native (expo-router). All data stored locally via AsyncStorage — no backend needed.

## Tech Stack
- **Framework**: Expo SDK (React Native)
- **Navigation**: expo-router (file-based, tab layout)
- **Storage**: @react-native-async-storage/async-storage
- **Language**: TypeScript

## Architecture

```
budget-app/
├── app/
│   ├── _layout.tsx          # Root layout (Stack + ThemeProvider)
│   └── (tabs)/
│       ├── _layout.tsx      # Tab navigator (3 tabs)
│       ├── index.tsx        # Dashboard - monthly summary + expense list
│       ├── add.tsx          # Add new expense form
│       └── budget.tsx       # Set & view monthly budget goals per category
├── utils/
│   └── storage.ts           # AsyncStorage CRUD + helpers
└── constants/
    └── Colors.ts            # Theme colors (from template)
```

## Features

### 1. Dashboard (Tab 1 - Home)
- **Monthly summary card**: total spent this month, remaining budget
- **Category breakdown**: horizontal bars showing spend vs budget per category
- **Recent expenses list**: scrollable list with swipe/long-press to delete
- Pull-to-refresh to reload data
- Currency: Philippine Peso (₱)

### 2. Add Expense (Tab 2)
- Amount input (numeric keypad)
- Category selector (chip/pill UI): Food, Transport, Shopping, Bills, Entertainment, Health, Education, Other
- Optional description text field
- Auto-timestamps with current date
- Navigates back to dashboard on save

### 3. Budget Goals (Tab 3)
- Set monthly budget limit per category
- Visual progress bars (green = under budget, red = over)
- Percentage indicator per category
- Long-press to remove a goal

## Data Models

```typescript
interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string; // ISO string
}

interface BudgetGoal {
  id: string;
  category: string;
  limit: number;
  month: string; // "YYYY-MM"
}
```

## Running the App

```bash
cd budget-app
npm start
# Then press 'i' for iOS simulator or 'a' for Android emulator
# Or scan QR code with Expo Go app on your phone
```

## Design
- iOS-native feel with system colors (#007AFF blue, #34C759 green, #FF3B30 red)
- Light gray background (#F2F2F7)
- Card-based UI with rounded corners
- Dark mode supported via React Navigation ThemeProvider
