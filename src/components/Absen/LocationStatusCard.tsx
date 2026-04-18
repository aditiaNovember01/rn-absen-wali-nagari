import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ActivityIndicator} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface LocationStatusCardProps {
  isInRadius: boolean;
  locationName: string;
  loading: boolean;
  error: string | null;
  accuracy?: number;
  distance: number;
  allowedRadius: number;
  onRefresh: () => void;
}

const LocationStatusCard: React.FC<LocationStatusCardProps> = ({
  isInRadius,
  locationName,
  loading,
  error,
  accuracy,
  distance,
  allowedRadius,
  onRefresh,
}) => {
  const getStatusConfig = () => {
    if (loading) {
      return {
        icon: 'location-searching',
        color: theme.colors.onSurfaceVariant,
        bgColor: theme.colors.surfaceContainerHigh,
        text: 'Mencari lokasi...',
      };
    }

    if (error) {
      return {
        icon: 'location-off',
        color: theme.colors.error,
        bgColor: theme.colors.tertiaryFixed,
        text: error,
      };
    }

    if (isInRadius) {
      return {
        icon: 'location-on',
        color: theme.colors.onPrimary,
        bgColor: theme.colors.primaryContainer,
        text: locationName,
      };
    }

    return {
      icon: 'location-on',
      color: theme.colors.onSurfaceVariant,
      bgColor: theme.colors.surfaceContainerHigh,
      text: `Di luar radius ${locationName}`,
    };
  };

  const config = getStatusConfig();

  return (
    <View style={styles.container}>
      <View style={styles.statusSection}>
        <View style={[styles.iconContainer, {backgroundColor: config.bgColor}]}>
          {loading ? (
            <ActivityIndicator size="small" color={config.color} />
          ) : (
            <MaterialIcons name={config.icon} size={24} color={config.color} />
          )}
        </View>
        <View style={styles.textSection}>
          <Text style={styles.label}>STATUS LOKASI</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>{config.text}</Text>
            {isInRadius && !loading && !error && (
              <MaterialIcons
                name="check-circle"
                size={20}
                color={theme.colors.primary}
              />
            )}
          </View>
          {!loading && !error && (
            <View style={styles.detailsRow}>
              {accuracy && (
                <Text style={styles.detailText}>
                  Akurasi: {Math.round(accuracy)}m
                </Text>
              )}
              <Text style={styles.detailText}>
                Jarak: {distance}m dari kantor
              </Text>
              <Text style={styles.detailText}>
                Radius: {allowedRadius}m
              </Text>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={onRefresh}
        disabled={!!loading}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{disabled: !!loading}}
        accessibilityLabel="Perbarui lokasi GPS">
        <MaterialIcons
          name="refresh"
          size={20}
          color={theme.colors.primary}
        />
        <Text style={styles.refreshText}>Perbarui Lokasi</Text>
      </TouchableOpacity>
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
    justifyContent: 'center',
    alignItems: 'center',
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
  detailsRow: {
    gap: theme.spacing.xs,
  },
  detailText: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primaryFixed,
  },
  refreshText: {
    ...theme.typography.labelMedium,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});

export default LocationStatusCard;
