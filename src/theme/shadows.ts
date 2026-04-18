import {ViewStyle} from 'react-native';

export const shadows = {
  ambient: {
    shadowColor: '#1a1c1a',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 6,
  } as ViewStyle,
  
  soft: {
    shadowColor: '#1a1c1a',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  } as ViewStyle,
  
  none: {
    shadowColor: 'transparent',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  } as ViewStyle,
} as const;

export type ShadowKey = keyof typeof shadows;
