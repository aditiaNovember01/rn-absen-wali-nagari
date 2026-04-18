import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface DutyStatusItemProps {
  date: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  onPress?: () => void;
}

const DutyStatusItem: React.FC<DutyStatusItemProps> = ({
  date,
  title,
  description,
  status,
  onPress,
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          label: 'Menunggu',
          color: theme.colors.secondaryContainer,
          textColor: theme.colors.onSurface,
          icon: 'schedule',
        };
      case 'approved':
        return {
          label: 'Disetujui',
          color: '#a3f69c',
          textColor: theme.colors.onSurface,
          icon: 'check-circle',
        };
      case 'rejected':
        return {
          label: 'Ditolak',
          color: theme.colors.tertiaryFixed,
          textColor: theme.colors.onSurface,
          icon: 'cancel',
        };
      default:
        return {
          label: 'Unknown',
          color: theme.colors.surfaceContainerHigh,
          textColor: theme.colors.onSurface,
          icon: 'help',
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityState={{disabled: !onPress}}
      accessibilityLabel={`Detail ${title}, status ${statusConfig.label}`}>
      <View style={styles.content}>
        <View style={styles.leftContent}>
          <Text style={styles.date}>{date}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        <View style={[styles.statusBadge, {backgroundColor: statusConfig.color}]}>
          <MaterialIcons
            name={statusConfig.icon}
            size={16}
            color={statusConfig.textColor}
          />
          <Text style={[styles.statusText, {color: statusConfig.textColor}]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leftContent: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  date: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
    textTransform: 'uppercase',
  },
  title: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  description: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.md,
  },
  statusText: {
    ...theme.typography.labelMedium,
    fontWeight: '600',
  },
});

export default DutyStatusItem;
