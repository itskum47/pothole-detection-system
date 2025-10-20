import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import theme from '../utils/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  style, 
  padding = theme.spacing.lg 
}) => {
  return (
    <View style={[styles.glassCard, { padding }, style]}>
      {children}
    </View>
  );
};

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  variant = 'primary',
  disabled = false,
}) => {
  const buttonStyle = variant === 'primary' ? styles.primaryButton : styles.secondaryButton;
  const buttonTextStyle = variant === 'primary' ? styles.primaryButtonText : styles.secondaryButtonText;
  
  return (
    <TouchableOpacity
      style={[buttonStyle, style, disabled && styles.disabledButton]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={[buttonTextStyle, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

interface StatusBadgeProps {
  status: 'pending' | 'verified' | 'fixed' | 'rejected';
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, style }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'pending': return theme.colors.pending;
      case 'verified': return theme.colors.verified;
      case 'fixed': return theme.colors.fixed;
      case 'rejected': return theme.colors.rejected;
      default: return theme.colors.textSecondary;
    }
  };

  return (
    <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }, style]}>
      <Text style={styles.statusText}>{status.toUpperCase()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  glassCard: {
    backgroundColor: theme.colors.glassBackground,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
    ...theme.shadows.large,
    margin: theme.spacing.md,
  },
  primaryButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.medium,
    // Note: Linear gradient would be implemented with react-native-linear-gradient
    backgroundColor: theme.colors.primary,
  },
  secondaryButton: {
    backgroundColor: theme.colors.glassBackground,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.small,
  },
  primaryButtonText: {
    color: theme.colors.textWhite,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
  },
  secondaryButtonText: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.medium,
  },
  disabledButton: {
    opacity: 0.5,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: theme.colors.textWhite,
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
  },
});
