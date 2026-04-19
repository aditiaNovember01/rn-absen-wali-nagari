import React from 'react';
import {TouchableOpacity, View, Text, StyleSheet} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';
import {useNotificationCount} from '../../hooks/useNotificationCount';

interface NotificationButtonProps {
  onPress: () => void;
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'filled' | 'outlined';
}

const NotificationButton: React.FC<NotificationButtonProps> = ({
  onPress,
  size = 'medium',
  variant = 'default',
}) => {
  const {unreadCount} = useNotificationCount();

  const getButtonSize = () => {
    switch (size) {
      case 'small':
        return {width: 36, height: 36, borderRadius: 18};
      case 'large':
        return {width: 48, height: 48, borderRadius: 24};
      default:
        return {width: 44, height: 44, borderRadius: 22};
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 20;
      case 'large':
        return 26;
      default:
        return 24;
    }
  };

  const getBadgeSize = () => {
    switch (size) {
      case 'small':
        return {width: 14, height: 14, borderRadius: 7, fontSize: 8, top: 4, right: 4};
      case 'large':
        return {width: 18, height: 18, borderRadius: 9, fontSize: 10, top: 6, right: 6};
      default:
        return {width: 16, height: 16, borderRadius: 8, fontSize: 9, top: 6, right: 6};
    }
  };

  const getButtonStyle = () => {
    const baseSize = getButtonSize();
    
    switch (variant) {
      case 'filled':
        return {
          ...baseSize,
          backgroundColor: theme.colors.primary,
        };
      case 'outlined':
        return {
          ...baseSize,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: theme.colors.outline,
        };
      default:
        return {
          ...baseSize,
          backgroundColor: theme.colors.surfaceContainerHigh,
        };
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case 'filled':
        return theme.colors.onPrimary;
      case 'outlined':
        return theme.colors.onSurface;
      default:
        return theme.colors.onSurface;
    }
  };

  const iconSize = getIconSize();
  const badgeSize = getBadgeSize();
  const buttonStyle = getButtonStyle();
  const iconColor = getIconColor();

  return (
    <TouchableOpacity
      style={[styles.button, buttonStyle]}
      onPress={onPress}
      activeOpacity={0.7}>
      <MaterialIcons 
        name="notifications" 
        size={iconSize} 
        color={iconColor} 
      />
      {unreadCount > 0 && (
        <View style={[
          styles.badge,
          {
            width: badgeSize.width,
            height: badgeSize.height,
            borderRadius: badgeSize.borderRadius,
            top: badgeSize.top,
            right: badgeSize.right,
          }
        ]}>
          <Text style={[styles.badgeText, {fontSize: badgeSize.fontSize}]}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    backgroundColor: theme.colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 16,
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default NotificationButton;