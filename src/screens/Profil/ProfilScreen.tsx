import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import {Container, Card, Button, CustomAlert} from '../../components/common';
import {theme} from '../../theme';
import authService from '../../services/authService';
import {useAlert} from '../../hooks/useAlert';

interface ProfilScreenProps {
  onLogout: () => void;
}

const ProfilScreen: React.FC<ProfilScreenProps> = ({onLogout}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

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

  if (loading) {
    return (
      <Container>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </Container>
    );

  }

  return (
    <Container>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }>
        <Text style={styles.title}>Profil</Text>
        <Card style={styles.card}>
          <View style={styles.avatarPlaceholder}>
            {profile?.avatar ? (
              <Image
                source={{uri: profile.avatar}}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarText}>
                {profile?.name?.charAt(0) || 'A'}
              </Text>
            )}
          </View>
          <Text style={styles.name}>{profile?.name}</Text>
          <Text style={styles.position}>{profile?.position}</Text>
        </Card>
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Informasi</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{profile?.username}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{profile?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>NIP</Text>
            <Text style={styles.infoValue}>{profile?.nip}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bagian</Text>
            <Text style={styles.infoValue}>{profile?.department}</Text>
          </View>
        </Card>
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="secondary"
          style={styles.logoutButton}
        />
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
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.lg,
  },
  card: {
    marginBottom: theme.spacing.md,
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarText: {
    ...theme.typography.displayMedium,
    color: theme.colors.onPrimary,
  },
  name: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
  },
  position: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  cardTitle: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.md,
    alignSelf: 'flex-start',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceContainerHigh,
  },
  infoLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  infoValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
});

export default ProfilScreen;
