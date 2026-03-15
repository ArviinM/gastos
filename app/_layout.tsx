import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-reanimated';

import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    // Always show onboarding for demo purposes
    setOnboarded(false);
  }, []);

  useEffect(() => {
    if (loaded && onboarded !== null) {
      SplashScreen.hideAsync();
    }
  }, [loaded, onboarded]);

  if (!loaded || onboarded === null) {
    return null;
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <RootLayoutNav onboarded={onboarded} />
      </ToastProvider>
    </ThemeProvider>
  );
}

function RootLayoutNav({ onboarded }: { onboarded: boolean }) {
  const { isDark } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (!onboarded) {
      router.replace('/onboarding' as any);
    }
  }, [onboarded]);

  return (
    <NavThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <StatusBar
        style={isDark ? 'light' : 'dark'}
        backgroundColor={isDark ? '#121212' : '#F2F2F7'}
      />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="onboarding"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="edit-expense"
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: 'Edit Expense',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </NavThemeProvider>
  );
}
