import React from 'react';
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
}

const TextInput: React.FC<CustomTextInputProps> = ({
  label,
  error,
  ...props
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <RNTextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={theme.colors.onSurfaceVariant}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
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
  inputError: {
    borderWidth: 1,
    borderColor: theme.colors.tertiary,
  },
  errorText: {
    ...theme.typography.bodySmall,
    color: theme.colors.tertiary,
    marginTop: theme.spacing.xs,
  },
});

export default TextInput;
