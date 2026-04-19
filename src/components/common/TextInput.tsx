import React, {forwardRef} from 'react';
import {
  View,
  Text,
  TextInput as RNTextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import {theme} from '../../theme';

interface CustomTextInputProps extends TextInputProps {
  label: string;
  error?: string;
  rightIcon?: React.ReactNode;
  required?: boolean;
}

const TextInput = forwardRef<RNTextInput, CustomTextInputProps>(({
  label,
  error,
  rightIcon,
  required,
  ...props
}, ref) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <View style={styles.inputContainer}>
        <RNTextInput
          ref={ref}
          style={[styles.input, error && styles.inputError, rightIcon && styles.inputWithIcon]}
          placeholderTextColor={theme.colors.onSurfaceVariant}
          {...props}
        />
        {rightIcon && (
          <View style={styles.rightIconContainer}>
            {rightIcon}
          </View>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
  },
  required: {
    color: theme.colors.error,
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    backgroundColor: theme.colors.surfaceContainerHighest,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    minHeight: 56,
  },
  inputWithIcon: {
    paddingRight: 48,
  },
  inputError: {
    borderWidth: 1,
    borderColor: theme.colors.tertiary,
  },
  rightIconContainer: {
    position: 'absolute',
    right: theme.spacing.sm,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...theme.typography.bodySmall,
    color: theme.colors.tertiary,
    marginTop: theme.spacing.xs,
  },
});

export default TextInput;
