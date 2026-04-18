import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface DateInputProps {
  label: string;
  value: string;
  onPress: () => void;
  error?: string;
}

const DateInput: React.FC<DateInputProps> = ({label, value, onPress, error}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.input, error && styles.inputError]}
        onPress={onPress}
        disabled={false}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{disabled: false}}
        accessibilityLabel={`Pilih tanggal untuk ${label}`}>
        <Text style={[styles.value, !value && styles.placeholder]}>
          {value || 'DD/MM/YYYY'}
        </Text>
        <MaterialIcons
          name="calendar-today"
          size={20}
          color={theme.colors.onSurfaceVariant}
        />
      </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  inputError: {
    borderWidth: 1,
    borderColor: theme.colors.tertiary,
  },
  value: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
  },
  placeholder: {
    color: theme.colors.onSurfaceVariant,
  },
  errorText: {
    ...theme.typography.bodySmall,
    color: theme.colors.tertiary,
    marginTop: theme.spacing.xs,
  },
});

export default DateInput;
