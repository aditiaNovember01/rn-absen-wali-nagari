export const colors = {
  primary: '#0d631b',
  primaryContainer: '#2e7d32',
  primaryFixed: '#a3f69c',
  primaryFixedDim: '#88d982',
  
  secondary: '#705d00',
  secondaryContainer: '#fdd400',
  secondaryFixed: '#ffe170',
  secondaryFixedDim: '#e9c400',
  
  tertiary: '#ab1118',
  tertiaryContainer: '#cf2f2d',
  tertiaryFixed: '#ffdad6',
  
  background: '#f9faf5',
  surface: '#f9faf5',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f4f4ef',
  surfaceContainer: '#eeeeea',
  surfaceContainerHigh: '#e8e8e4',
  surfaceContainerHighest: '#e2e3de',
  surfaceDim: '#dadad6',
  surfaceBright: '#f9faf5',
  
  onSurface: '#1a1c1a',
  onSurfaceVariant: '#40493d',
  onBackground: '#1a1c1a',
  onPrimary: '#ffffff',
  onSecondary: '#ffffff',
  
  outline: '#707a6c',
  outlineVariant: '#bfcaba',
  
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  onErrorContainer: '#93000a',
} as const;

export type ColorKey = keyof typeof colors;
