import { useTheme } from '@/contexts/ThemeContext';

const palette = {
  light: {
    background: '#F2F2F7',
    card: '#FFFFFF',
    text: '#1C1C1E',
    textSecondary: '#3A3A3C',
    textTertiary: '#8E8E93',
    border: '#E5E5EA',
    inputBg: '#FFFFFF',
    barTrack: '#F2F2F7',
  },
  dark: {
    background: '#121212',
    card: '#1E1E1E',
    text: '#F2F2F7',
    textSecondary: '#D1D1D6',
    textTertiary: '#8E8E93',
    border: '#38383A',
    inputBg: '#2C2C2E',
    barTrack: '#2C2C2E',
  },
};

export function useColors() {
  const { isDark } = useTheme();
  return isDark ? palette.dark : palette.light;
}
