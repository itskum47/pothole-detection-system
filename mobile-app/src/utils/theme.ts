import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const colors = {
  // Primary Colors
  primary: '#667eea',
  primaryDark: '#764ba2',
  primaryGradient: ['#667eea', '#764ba2'],
  
  // Status Colors
  pending: '#FF6B6B',
  verified: '#4ECDC4',
  fixed: '#45B7D1',
  rejected: '#96CEB4',
  
  // Text Colors
  textPrimary: '#2D3748',
  textSecondary: '#718096',
  textLight: '#A0AEC0',
  textWhite: '#FFFFFF',
  
  // Background Colors
  background: '#F7FAFC',
  backgroundDark: '#EDF2F7',
  
  // Glassmorphism
  glassBackground: 'rgba(255, 255, 255, 0.25)',
  glassBorder: 'rgba(255, 255, 255, 0.18)',
  
  // Other Colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  shadow: 'rgba(31, 38, 135, 0.37)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography = {
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  weights: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  fontFamily: {
    primary: 'Inter',
  },
};

export const layout = {
  screenWidth: width,
  screenHeight: height,
  headerHeight: 60,
  tabBarHeight: 80,
  isSmallDevice: width < 375,
  isLargeDevice: width > 414,
};

export const shadows = {
  small: {
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  medium: {
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5.46,
    elevation: 9,
  },
  large: {
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.37,
    shadowRadius: 16,
    elevation: 16,
  },
};

export const glassmorphism = {
  background: colors.glassBackground,
  backdropFilter: 'blur(10px)',
  borderRadius: borderRadius.lg,
  borderWidth: 1,
  borderColor: colors.glassBorder,
  ...shadows.large,
};

export default {
  colors,
  spacing,
  borderRadius,
  typography,
  layout,
  shadows,
  glassmorphism,
};
