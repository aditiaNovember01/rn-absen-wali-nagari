import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  Container,
  TextInput,
  Button,
  CustomAlert,
  LoadingOverlay,
} from '../../components/common';
import {theme} from '../../theme';
import {useAlert} from '../../hooks/useAlert';
import profileService from '../../services/profileService';

interface ChangePasswordScreenProps {
  navigation: any;
}

const ChangePasswordScreen: React.FC<ChangePasswordScreenProps> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const [loading, setLoading] = useState(false);
  
  // Form refs for navigation
  const newPasswordRef = useRef<any>(null);
  const confirmPasswordRef = useRef<any>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Show/hide password states
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const validateForm = () => {
    if (!formData.currentPassword.trim()) {
      showAlert({
        title: 'Perhatian',
        message: 'Password lama wajib diisi',
        type: 'alert',
      });
      return false;
    }

    if (!formData.newPassword.trim()) {
      showAlert({
        title: 'Perhatian',
        message: 'Password baru wajib diisi',
        type: 'alert',
      });
      return false;
    }

    if (formData.newPassword.length < 8) {
      showAlert({
        title: 'Perhatian',
        message: 'Password baru minimal 8 karakter',
        type: 'alert',
      });
      return false;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      showAlert({
        title: 'Perhatian',
        message: 'Konfirmasi password tidak sesuai',
        type: 'alert',
      });
      return false;
    }

    if (formData.currentPassword === formData.newPassword) {
      showAlert({
        title: 'Perhatian',
        message: 'Password baru harus berbeda dengan password lama',
        type: 'alert',
      });
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const response = await profileService.updatePassword({
        current_password: formData.currentPassword,
        new_password: formData.newPassword,
        new_password_confirmation: formData.confirmPassword,
      });

      if (response.success) {
        showAlert({
          title: 'Berhasil',
          message: response.message || 'Password berhasil diperbarui',
          type: 'success',
          onConfirm: () => {
            navigation.goBack();
          },
        });
      } else {
        showAlert({
          title: 'Gagal',
          message: response.message || 'Gagal memperbarui password',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat memperbarui password',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <LoadingOverlay visible={loading} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={theme.colors.onSurface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ubah Password</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Section */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <MaterialIcons name="security" size={24} color={theme.colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Keamanan Password</Text>
              <Text style={styles.infoText}>
                Gunakan password yang kuat dengan minimal 8 karakter, kombinasi huruf besar, huruf kecil, angka, dan simbol.
              </Text>
            </View>
          </View>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          <TextInput
            label="Password Lama"
            value={formData.currentPassword}
            onChangeText={(value) => handleInputChange('currentPassword', value)}
            placeholder="Masukkan password lama"
            secureTextEntry={!showPasswords.current}
            returnKeyType="next"
            onSubmitEditing={() => newPasswordRef.current?.focus()}
            rightIcon={
              <TouchableOpacity
                onPress={() => togglePasswordVisibility('current')}
                style={styles.eyeButton}
              >
                <MaterialIcons 
                  name={showPasswords.current ? 'visibility-off' : 'visibility'} 
                  size={24} 
                  color={theme.colors.onSurfaceVariant} 
                />
              </TouchableOpacity>
            }
            required
          />

          <TextInput
            ref={newPasswordRef}
            label="Password Baru"
            value={formData.newPassword}
            onChangeText={(value) => handleInputChange('newPassword', value)}
            placeholder="Masukkan password baru (min. 8 karakter)"
            secureTextEntry={!showPasswords.new}
            returnKeyType="next"
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            rightIcon={
              <TouchableOpacity
                onPress={() => togglePasswordVisibility('new')}
                style={styles.eyeButton}
              >
                <MaterialIcons 
                  name={showPasswords.new ? 'visibility-off' : 'visibility'} 
                  size={24} 
                  color={theme.colors.onSurfaceVariant} 
                />
              </TouchableOpacity>
            }
            required
          />

          <TextInput
            ref={confirmPasswordRef}
            label="Konfirmasi Password Baru"
            value={formData.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            placeholder="Masukkan ulang password baru"
            secureTextEntry={!showPasswords.confirm}
            returnKeyType="done"
            onSubmitEditing={handleSave}
            rightIcon={
              <TouchableOpacity
                onPress={() => togglePasswordVisibility('confirm')}
                style={styles.eyeButton}
              >
                <MaterialIcons 
                  name={showPasswords.confirm ? 'visibility-off' : 'visibility'} 
                  size={24} 
                  color={theme.colors.onSurfaceVariant} 
                />
              </TouchableOpacity>
            }
            required
          />
        </View>

        {/* Password Strength Indicator */}
        {formData.newPassword.length > 0 && (
          <View style={styles.strengthSection}>
            <Text style={styles.strengthTitle}>Kekuatan Password:</Text>
            <View style={styles.strengthIndicator}>
              <View style={[
                styles.strengthBar,
                {
                  backgroundColor: formData.newPassword.length >= 8 
                    ? (formData.newPassword.length >= 12 ? theme.colors.primary : theme.colors.tertiary)
                    : theme.colors.error,
                  width: `${Math.min((formData.newPassword.length / 12) * 100, 100)}%`
                }
              ]} />
            </View>
            <Text style={[
              styles.strengthText,
              {
                color: formData.newPassword.length >= 8 
                  ? (formData.newPassword.length >= 12 ? theme.colors.primary : theme.colors.tertiary)
                  : theme.colors.error
              }
            ]}>
              {formData.newPassword.length < 8 
                ? 'Lemah' 
                : formData.newPassword.length >= 12 
                  ? 'Kuat' 
                  : 'Sedang'}
            </Text>
          </View>
        )}

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Ubah Password"
            onPress={handleSave}
            variant="primary"
            disabled={loading}
          />
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outlineVariant,
  },
  backButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginRight: theme.spacing.lg,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
  },
  infoSection: {
    padding: theme.spacing.md,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primaryContainer,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    ...theme.typography.titleSmall,
    color: theme.colors.onPrimaryContainer,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    ...theme.typography.bodySmall,
    color: theme.colors.onPrimaryContainer,
    lineHeight: 20,
  },
  formSection: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  eyeButton: {
    padding: theme.spacing.xs,
  },
  strengthSection: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  strengthTitle: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
  },
  strengthIndicator: {
    height: 4,
    backgroundColor: theme.colors.outlineVariant,
    borderRadius: 2,
    marginBottom: theme.spacing.xs,
  },
  strengthBar: {
    height: '100%',
    borderRadius: 2,
    transition: 'width 0.3s ease',
  },
  strengthText: {
    ...theme.typography.bodySmall,
    fontWeight: '600',
  },
  buttonContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
});

export default ChangePasswordScreen;