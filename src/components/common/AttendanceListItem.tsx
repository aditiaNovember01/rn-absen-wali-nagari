import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface AttendanceListItemProps {
  date: string;
  day: string;
  status: 'hadir' | 'terlambat' | 'dinas';
  checkIn?: string;
  checkOut?: string;
  description?: string;
  onPress?: () => void;
}

const AttendanceListItem: React.FC<AttendanceListItemProps> = ({
  date,
  day,
  status,
  checkIn,
  checkOut,
  description,
  onPress,
}) => {
  const getStatusColor = () => {
    switch (status) {
      case 'hadir':
        return theme.colors.primary;
      case 'terlambat':
        return theme.colors.tertiary;
      case 'dinas':
        return theme.colors.secondaryContainer;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'hadir':
        return 'Hadir';
      case 'terlambat':
        return 'Terlambat';
      case 'dinas':
        return 'Dinas Luar';
      default:
        return '';
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`Detail kehadiran ${day} ${date}, status ${getStatusLabel()}`}>
      <View style={[styles.dateSection, {borderLeftColor: getStatusColor()}]}>
        <Text style={styles.month}>{day}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      
      <View style={styles.contentSection}>
        <View style={styles.statusRow}>
          <Text style={[styles.statusLabel, {color: getStatusColor()}]}>
            {getStatusLabel()}
          </Text>
        </View>
        
        {checkIn && checkOut && (
          <View style={styles.timeRow}>
            <View style={styles.timeItem}>
              <MaterialIcons
                name="login"
                size={16}
                color={theme.colors.onSurfaceVariant}
              />
              <Text style={styles.timeText}>{checkIn}</Text>
            </View>
            <View style={styles.timeItem}>
              <MaterialIcons
                name="logout"
                size={16}
                color={theme.colors.onSurfaceVariant}
              />
              <Text style={styles.timeText}>{checkOut}</Text>
            </View>
          </View>
        )}
        
        {description && (
          <Text style={styles.description}>{description}</Text>
        )}
      </View>
      
      <MaterialIcons
        name="chevron-right"
        size={24}
        color={theme.colors.onSurfaceVariant}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  dateSection: {
    alignItems: 'center',
    paddingLeft: theme.spacing.sm,
    borderLeftWidth: 4,
    minWidth: 60,
  },
  month: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  date: {
    ...theme.typography.displayMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    lineHeight: 44,
  },
  contentSection: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    ...theme.typography.titleMedium,
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  timeText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  description: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
});

export default AttendanceListItem;
