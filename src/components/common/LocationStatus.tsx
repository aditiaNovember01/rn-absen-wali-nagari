import React from 'react';
import {View, Text, StyleSheet, Switch} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface LocationStatusProps {
  isInRadius: boolean;
  locationName: string;
  fakeGpsEnabled: boolean;
  onToggleFakeGps: (value: boolean) => void;
}

const LocationStatus: React.FC<LocationStatusProps> = ({
  isInRadius,
  locationName,
  fakeGpsEnabled,
  onToggleFakeGps,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.statusSection}>
        <View style={[styles.iconContainer, isInRadius && styles.iconActive]}>
          <MaterialIcons
            name="location-on"
            size={24}
            color={isInRadius ? theme.colors.onPrimary : theme.colors.onSurfaceVariant}
          />
        </View>
        <View style={styles.textSection}>
          <Text style={styles.label}>STATUS LOKASI</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>{locationName}</Text>
            {isInRadius && (
              <MaterialIcons
                name="check-circle"
                size={20}
                color={theme.colors.primary}
              />
            )}
          </View>
        </View>
      </View>
      
      <View style={styles.toggleSection}>
        <Text style={styles.toggleLabel}>Simulasi Luar Radius (Fake GPS)</Text>
        <Switch
          value={fakeGpsEnabled}
          onValueChange={onToggleFakeGps}
          trackColor={{
            false: theme.colors.surfaceContainerHigh,
            true: theme.colors.primaryContainer,
          }}
          thumbColor={fakeGpsEnabled ? theme.colors.primary : theme.colors.surfaceContainerHighest}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.md,
  },
  statusSection: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surfaceContainerHigh,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconActive: {
    backgroundColor: theme.colors.primaryContainer,
  },
  textSection: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  label: {
    ...theme.typography.labelMedium,
    color: theme.colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  locationText: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
    flex: 1,
  },
  toggleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceContainerHigh,
  },
  toggleLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    flex: 1,
  },
});

export default LocationStatus;
