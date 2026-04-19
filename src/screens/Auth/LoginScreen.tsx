import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import {Container, TextInput, Button, CustomAlert, DeveloperFooter} from '../../components/common';
import {theme} from '../../theme';
import authService from '../../services/authService';
import {useAlert} from '../../hooks/useAlert';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({onLoginSuccess}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      showAlert({
        title: 'Perhatian',
        message: 'Username dan password harus diisi',
        type: 'alert',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await authService.login({username, password});

      if (response.success) {
        onLoginSuccess();
      } else {
        showAlert({
          title: 'Login Gagal',
          message: response.message || 'Username atau password salah',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat login',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Image
              source={require('../../assets/images/logo-transparan.webp')}
              style={styles.logo}
              resizeMode="contain"
            />
          
             <Text style={styles.title}>Wali Nagari Barung Barung Balantai Selatan</Text>
            <Text style={styles.subtitle}>Solusi Digital Absensi Pegawai</Text>
            <Text style={styles.description}>
              Silakan login dengan username dan password Anda
            </Text>
          </View>

          <View style={styles.form}>
            <TextInput
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Masukkan username"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan password"
              secureTextEntry
              autoCapitalize="none"
            />

            <View style={styles.buttonContainer}>
              <Button
                title={loading ? 'Memproses...' : 'Login'}
                onPress={handleLogin}
                variant="primary"
                disabled={!!loading}
              />
            </View>

            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Memverifikasi...</Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <DeveloperFooter />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxxl,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: theme.spacing.md,
  },
  title: {
    ...theme.typography.bodyMedium,
    color: theme.colors.primary,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
    titleBawah: {
    ...theme.typography.bodyMedium,
    color: theme.colors.primary,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.md,
  },
  description: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  form: {
    marginBottom: theme.spacing.xl,
  },
  buttonContainer: {
    marginTop: theme.spacing.lg,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  loadingText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  footer: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
});

export default LoginScreen;
