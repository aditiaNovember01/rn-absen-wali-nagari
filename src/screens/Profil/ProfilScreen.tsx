import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Animated,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {CustomAlert, LoadingOverlay, DeveloperFooter, NotificationButton} from '../../components/common';
import {theme} from '../../theme';
import authService from '../../services/authService';
import {useAlert} from '../../hooks/useAlert';
import {useScreenTransition} from '../../hooks/useScreenTransition';

interface ProfilScreenProps {
  onLogout: () => void;
  navigation?: any;
}

const ProfilScreen: React.FC<ProfilScreenProps> = ({onLogout, navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const isTransitioning = useScreenTransition();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Animations
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    loadProfile();

    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  // Reload profile when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    try {
      const user = await authService.getUser();
      if (user) {
        setProfile(user);
      }
    } catch {
      // Error handled silently
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    navigation?.navigate('EditProfile');
  };

  const handleChangePassword = () => {
    navigation?.navigate('ChangePassword');
  };

  const handleLogout = () => {
    showAlert({
      title: 'Konfirmasi Logout',
      message: 'Apakah Anda yakin ingin keluar dari aplikasi?',
      type: 'confirm',
      confirmText: 'Logout',
      cancelText: 'Batal',
      onConfirm: async () => {
        try {
          await authService.logout();
          onLogout();
        } catch {
          showAlert({
            title: 'Error',
            message: 'Gagal logout. Silakan coba lagi.',
            type: 'error',
          });
        }
      },
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.surface} />
      <LoadingOverlay visible={isTransitioning || loading} />

      {/* Header */}
      <Animated.View style={[styles.header, {opacity: fadeAnim}]}>
        <Text style={styles.title}>Profil</Text>
        <NotificationButton 
          onPress={() => navigation?.navigate('Notification')}
          size="medium"
          variant="default"
        />
      </Animated.View>

      {/* Profile Card */}
      <Animated.View style={[styles.profileCard, {opacity: fadeAnim, transform: [{scale: scaleAnim}]}]}>
        <View style={styles.avatarContainer}>
          {profile?.avatar ? (
            <Image
              source={{uri: profile.avatar}}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {profile?.name ? getInitials(profile.name) : 'A'}
              </Text>
            </View>
          )}
          <View style={styles.verifiedBadge}>
            <MaterialIcons name="verified" size={20} color={theme.colors.primary} />
          </View>
        </View>

        <Text style={styles.profileName}>{profile?.name || 'User'}</Text>
        <Text style={styles.profilePosition}>{profile?.position || 'Pegawai'}</Text>
        <Text style={styles.profileNip}>NIP: {profile?.nip || '-'}</Text>
      </Animated.View>

      {/* Info Grid */}
      <Animated.View style={[styles.infoGrid, {opacity: fadeAnim}]}>
        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <MaterialIcons name="email" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue} numberOfLines={1}>{profile?.email || '-'}</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <MaterialIcons name="business" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.infoLabel}>Bagian</Text>
          <Text style={styles.infoValue} numberOfLines={1}>{profile?.department || '-'}</Text>
        </View>
      </Animated.View>

      {/* Action Buttons */}
      <Animated.View style={[styles.actionButtons, {opacity: fadeAnim}]}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleEditProfile}
          activeOpacity={0.8}>
          <View style={styles.actionButtonIcon}>
            <MaterialIcons name="edit" size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.actionButtonText}>Edit Profil</Text>
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleChangePassword}
          activeOpacity={0.8}>
          <View style={styles.actionButtonIcon}>
            <MaterialIcons name="lock" size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.actionButtonText}>Ubah Password</Text>
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.logoutButton]}
          onPress={handleLogout}
          activeOpacity={0.8}>
          <View style={[styles.actionButtonIcon, styles.logoutIcon]}>
            <MaterialIcons name="logout" size={22} color="#FFFFFF" />
          </View>
          <Text style={[styles.actionButtonText, styles.logoutText]}>Logout</Text>
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </Animated.View>

      {/* Footer */}
      <Animated.View style={[styles.footer, {opacity: fadeAnim}]}>
        <DeveloperFooter showCopyright={true} />
      </Animated.View>

      {alertConfig && (
        <CustomAlert
          visible={visible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  title: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.xl,
    ...theme.shadows.soft,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: theme.spacing.md,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  avatarText: {
    fontSize: 32,
    color: theme.colors.onPrimary,
    fontWeight: '700',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  profileName: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  profilePosition: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: 4,
    textAlign: 'center',
  },
  profileNip: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  infoCard: {
    flex: 1,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    ...theme.shadows.soft,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  infoLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: 4,
    textAlign: 'center',
  },
  infoValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionButtons: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    ...theme.shadows.soft,
  },
  actionButtonIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
    flex: 1,
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: theme.colors.errorContainer,
  },
  logoutIcon: {
    backgroundColor: theme.colors.error,
  },
  logoutText: {
    color: theme.colors.error,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
});

export default ProfilScreen;