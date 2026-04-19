import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';
import NotificationButton from './NotificationButton';

interface ProfileHeaderProps {
  name: string;
  greeting: string;
  position?: string;
  avatarUrl?: string;
  onNotificationPress?: () => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  name,
  greeting,
  position,
  avatarUrl,
  onNotificationPress,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          {avatarUrl ? (
            <Image source={{uri: avatarUrl}} style={styles.avatarImage} />
          ) : (
            <MaterialIcons
              name="person"
              size={24}
              color={theme.colors.onPrimary}
            />
          )}
        </View>
        <View style={styles.textSection}>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.name}>{name}</Text>
          {position && <Text style={styles.position}>{position}</Text>}
        </View>
      </View>
      {onNotificationPress && (
        <NotificationButton 
          onPress={onNotificationPress}
          size="medium"
          variant="default"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  textSection: {
    gap: 2,
  },
  greeting: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  name: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  position: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginTop: 2,
  },
});

export default ProfileHeader;
