import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface DropdownProps {
  label: string;
  value: string;
  placeholder?: string;
  onPress: () => void;
  error?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  label,
  value,
  placeholder = 'Pilih opsi',
  onPress,
  error,
}) => {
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
        accessibilityLabel={`Pilih ${label}`}>
        <Text style={[styles.value, !value && styles.placeholder]}>
          {value || placeholder}
        </Text>
        <MaterialIcons
          name="arrow-drop-down"
          size={24}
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
    flex: 1,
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

export default Dropdown;
