import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Modal from 'react-native-modal';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  type?: 'alert' | 'confirm' | 'success' | 'error';
  onConfirm: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  type = 'alert',
  onConfirm,
  onCancel,
  confirmText = 'OK',
  cancelText = 'Batal',
}) => {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return {name: 'check-circle', color: theme.colors.primary};
      case 'error':
        return {name: 'error', color: theme.colors.error};
      case 'confirm':
        return {name: 'help', color: theme.colors.secondary};
      default:
        return {name: 'info', color: theme.colors.primary};
    }
  };

  const icon = getIcon();

  return (
    <Modal
      isVisible={visible}
      animationIn="fadeIn"
      animationOut="fadeOut"
      backdropOpacity={0.5}
      onBackdropPress={type === 'alert' || type === 'success' ? onConfirm : onCancel}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <MaterialIcons name={icon.name} size={64} color={icon.color} />
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>

        <View style={styles.buttonContainer}>
          {type === 'confirm' && onCancel && (
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={cancelText}>
              <Text style={styles.cancelButtonText}>{cancelText}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.button,
              styles.confirmButton,
              type === 'confirm' && styles.confirmButtonHalf,
            ]}
            onPress={onConfirm}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={confirmText}>
            <Text style={styles.confirmButtonText}>{confirmText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginHorizontal: theme.spacing.md,
  },
  iconContainer: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  message: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: theme.spacing.sm,
  },
  button: {
    height: 48,
    borderRadius: theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
  },
  confirmButtonHalf: {
    flex: 1,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: theme.colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  confirmButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  cancelButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onSurfaceVariant,
    fontWeight: '600',
  },
});

export default CustomAlert;
