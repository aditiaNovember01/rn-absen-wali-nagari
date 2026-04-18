import {TextStyle} from 'react-native';

const FONT_FAMILY = 'PlusJakartaSans-VariableFont_wght';

export const typography = {
  displayLarge: {
    fontFamily: FONT_FAMILY,
    fontSize: 56,
    fontWeight: '700',
    letterSpacing: -1.12,
    lineHeight: 64,
  } as TextStyle,
  
  displayMedium: {
    fontFamily: FONT_FAMILY,
    fontSize: 44,
    fontWeight: '700',
    letterSpacing: -0.88,
    lineHeight: 52,
  } as TextStyle,
  
  titleLarge: {
    fontFamily: FONT_FAMILY,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.44,
    lineHeight: 28,
  } as TextStyle,
  
  titleMedium: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.36,
    lineHeight: 24,
  } as TextStyle,
  
  bodyLarge: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 24,
  } as TextStyle,
  
  bodyMedium: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 20,
  } as TextStyle,
  
  bodySmall: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 16,
  } as TextStyle,
  
  labelLarge: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.7,
    lineHeight: 20,
  } as TextStyle,
  
  labelMedium: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.6,
    lineHeight: 16,
  } as TextStyle,
} as const;

export type TypographyKey = keyof typeof typography;
