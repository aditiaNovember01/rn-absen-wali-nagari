import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {Container, Card, Button, CustomAlert, LoadingOverlay, DeveloperFooter} from '../../components/common';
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
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  // Reload profile when screen is focused
  React.useEffect(() => {
    const unsubscribe = navigation?.addListener('focus', () => {
      loadProfile();
    });

    return unsubscribe;
  }, [navigation]);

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

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const user = await authService.getUser();
      if (user) {
        setProfile(user);
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Gagal memuat data profil',
        type: 'error',
      });
    } finally {
      setRefreshing(false);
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
    <Container>
      <LoadingOverlay visible={isTransitioning || loading} />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profil</Text>
        </View>
        
        {/* Profile Card */}
        <Card style={styles.profileCard}>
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
          </View>
          
          <Text style={styles.profileName}>{profile?.name || 'User'}</Text>
          <Text style={styles.profilePosition}>{profile?.position || 'Pegawai'}</Text>
          
          <View style={styles.profileBadge}>
            <MaterialIcons name="verified" size={16} color={theme.colors.primary} />
            <Text style={styles.badgeText}>Terverifikasi</Text>
          </View>
        </Card>

        {/* Profile Details */}
        <Card style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Informasi Pribadi</Text>
          
          <View style={styles.detailItem}>
            <View style={styles.detailIcon}>
              <MaterialIcons name="person" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Nama Lengkap</Text>
              <Text style={styles.detailValue}>{profile?.name || '-'}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <View style={styles.detailIcon}>
              <MaterialIcons name="email" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Email</Text>
              <Text style={styles.detailValue}>{profile?.email || '-'}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <View style={styles.detailIcon}>
              <MaterialIcons name="badge" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>NIP</Text>
              <Text style={styles.detailValue}>{profile?.nip || '-'}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <View style={styles.detailIcon}>
              <MaterialIcons name="work" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Jabatan</Text>
              <Text style={styles.detailValue}>{profile?.position || '-'}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <View style={styles.detailIcon}>
              <MaterialIcons name="business" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Bagian</Text>
              <Text style={styles.detailValue}>{profile?.department || '-'}</Text>
            </View>
          </View>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            title="Edit Profil"
            onPress={handleEditProfile}
            variant="primary"
            style={styles.actionButton}
            icon="edit"
          />
          
          <Button
            title="Ubah Password"
            onPress={handleChangePassword}
            variant="secondary"
            style={styles.actionButton}
            icon="lock"
          />
          
          <Button
            title="Logout"
            onPress={handleLogout}
            variant="secondary"
            style={styles.logoutButton}
            icon="logout"
          />
        </View>

        {/* Developer Footer */}
        <DeveloperFooter showCopyright={false} />
      </ScrollView>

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
    </Container>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  title: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  profileCard: {
    alignItems: 'center',
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  avatarContainer: {
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  avatarText: {
    ...theme.typography.displayMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  profileName: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  profilePosition: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryContainer,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    gap: theme.spacing.xs,
  },
  badgeText: {
    ...theme.typography.bodySmall,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  detailsCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  cardTitle: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outlineVariant,
    gap: theme.spacing.md,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
  },
  detailValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    fontWeight: '600',
  },
  actionButtons: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  actionButton: {
    marginBottom: 0,
  },
  logoutButton: {
    marginBottom: 0,
    borderColor: theme.colors.error,
  },
});

export default ProfilScreen;