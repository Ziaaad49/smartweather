import { MD3LightTheme as DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#3b82f6',
    secondary: '#60a5fa',
    background: '#0b1220',
    surface: 'rgba(255,255,255,0.12)',
    surfaceVariant: 'rgba(255,255,255,0.18)',
    outline: 'rgba(255,255,255,0.22)',
    onPrimary: '#ffffff',
    onSurface: '#ffffff',
    onSurfaceVariant: 'rgba(255,255,255,0.85)',
  },
  roundness: 16,
};

