# Gastos - Budget & Expense Tracker

A mobile budget and expense tracking app built with **Expo React Native**, designed for Filipino users. Track your daily spending, set monthly budget goals per category, and visualize where your money goes — all in Philippine Peso.

Built for the **Codefest at STI College Carmona** to inspire fellow STIers to build real-world mobile apps.

---

## Features

- **Dashboard** — Monthly summary card, daily average, budget usage percentage
- **Spending Charts** — Donut chart for category breakdown, weekly bar chart for the last 7 days
- **Add Expenses** — Quick entry with amount, category selection (emoji chips), and optional description
- **Budget Goals** — Set monthly spending limits per category with progress tracking
- **Edit & Delete** — Tap any expense to edit, long press to delete
- **Dark Mode** — Full dark mode support with a toggle
- **Onboarding** — Animated 3-slide walkthrough for new users
- **Toast Notifications** — Smooth animated toasts with haptic feedback
- **Cross-Platform** — Works on both iOS and Android
- **iOS 26 Liquid Glass** — Native tab bar with Liquid Glass effect on iOS
- **Sample Data** — Load realistic Filipino sample expenses (Jollibee, Grab, SM, etc.) for demo

## Screenshots

| Dashboard | Add Expense | Budget Goals |
|-----------|-------------|--------------|
| Monthly summary, charts, recent expenses | Amount input with emoji category chips | Set limits per category with progress bars |

## Tech Stack

- **Expo SDK 55** + React Native 0.83
- **TypeScript**
- **expo-router** — File-based routing with native tab navigation
- **AsyncStorage** — All data stored locally on device (no backend needed)
- **react-native-reanimated** — Smooth animations throughout
- **react-native-svg** — Donut and bar charts
- **expo-haptics** — Tactile feedback
- **expo-linear-gradient** — Gradient cards and buttons

## Categories

| Category | Emoji |
|----------|-------|
| Food | :hamburger: |
| Transport | :car: |
| Shopping | :shopping_bags: |
| Bills | :receipt: |
| Entertainment | :clapper: |
| Health | :hospital: |
| Education | :books: |
| Other | :package: |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v22+)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- iOS Simulator (Xcode 16+) or Android Emulator (Android Studio)
- Expo SDK 55 compatible environment

### Installation

```bash
# Clone the repo
git clone https://github.com/ArviinM/gastos.git
cd gastos

# Install dependencies
npm install

# Generate native projects
npx expo prebuild

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Build APK (Android)

```bash
cd android
./gradlew assembleRelease
```

The APK will be at `android/app/build/outputs/apk/release/app-release.apk`

## Project Structure

```
app/
  _layout.tsx          # Root layout (Stack + Theme + Toast providers)
  onboarding.tsx       # 3-slide onboarding flow
  edit-expense.tsx     # Edit expense modal
  (tabs)/
    _layout.tsx        # Tab navigator (Native Tabs + Liquid Glass)
    index.tsx          # Dashboard screen
    add.tsx            # Add expense screen
    budget.tsx         # Budget goals screen
components/
  DonutChart.tsx       # Animated SVG donut chart
  BarChart.tsx         # Animated horizontal bar chart
  Toast.tsx            # Animated toast notification
contexts/
  ThemeContext.tsx      # Dark/light mode state
  ToastContext.tsx      # Toast notification state
utils/
  storage.ts           # AsyncStorage CRUD + sample data seeder
  colors.ts            # Theme-aware color palette hook
```

## Data Storage

All data is stored locally using AsyncStorage — no account, no server, no internet required:

- **Expenses** — `{ id, amount, category, description, date }`
- **Budget Goals** — `{ id, category, limit, month }`

## License

MIT

---

Made with :heart: for STI College Carmona Codefest
