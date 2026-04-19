import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import {pick, types} from '@react-native-documents/picker';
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
import authService from '../../services/authService';

interface EditProfileScreenProps {
  navigation: any;
}

const EditProfileScreen: React.FC<EditProfileScreenProps> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nip: '',
    position: '',
    department: '',
    avatar: '',
  });

  const loadUserData = React.useCallback(async () => {
    try {
      const user = await authService.getUser();
      if (user) {
        setFormData({
          name: user.name || '',
          email: user.email || '',
          nip: user.nip || '',
          position: user.position || '',
          department: user.department || '',
          avatar: user.avatar || '',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Gagal memuat data profil',
        type: 'error',
      });
    }
  }, [showAlert]);

  React.useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAvatarPress = async () => {
    try {
      const result = await pick({
        type: [types.images],
        allowMultiSelection: false,
      });

      if (result && result.length > 0) {
        const file = result[0];
        
        const fileSizeInMB = file.size ? file.size / (1024 * 1024) : 0;
        if (fileSizeInMB > 2) {
          showAlert({
            title: 'Ukuran File Terlalu Besar',
            message: 'Maksimal ukuran file gambar adalah 2MB',
            type: 'error',
          });
          return;
        }

        if (file.uri) {
          uploadAvatar(file.uri);
        }
      }
    } catch (err: any) {
      if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
        showAlert({
          title: 'Error',
          message: 'Gagal memilih gambar',
          type: 'error',
        });
      }
    }
  };

  const uploadAvatar = async (imageUri: string) => {
    try {
      setAvatarLoading(true);
      const response = await profileService.updateAvatar(imageUri);
      
      if (response.success) {
        setFormData(prev => ({
          ...prev,
          avatar: response.data.avatar,
        }));
        
        showAlert({
          title: 'Berhasil',
          message: response.message || 'Avatar berhasil diperbarui',
          type: 'success',
        });
      } else {
        showAlert({
          title: 'Gagal',
          message: response.message || 'Gagal memperbarui avatar',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat memperbarui avatar',
        type: 'error',
      });
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.nip.trim()) {
      showAlert({
        title: 'Perhatian',
        message: 'Nama, email, dan NIP wajib diisi',
        type: 'alert',
      });
      return;
    }

    try {
      setLoading(true);
      const response = await profileService.updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        nip: formData.nip.trim(),
        position: formData.position.trim(),
        department: formData.department.trim(),
      });

      if (response.success) {
        showAlert({
          title: 'Berhasil',
          message: response.message || 'Profil berhasil diperbarui',
          type: 'success',
          onConfirm: () => {
            navigation.goBack();
          },
        });
      } else {
        showAlert({
          title: 'Gagal',
          message: response.message || 'Gagal memperbarui profil',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat memperbarui profil',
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
        <Text style={styles.headerTitle}>Edit Profil</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <TouchableOpacity 
            style={styles.avatarContainer}
            onPress={handleAvatarPress}
            disabled={avatarLoading}
          >
            {formData.avatar ? (
              <Image source={{uri: formData.avatar}} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {formData.name.charAt(0).toUpperCase() || 'A'}
                </Text>
              </View>
            )}
            
            <View style={styles.avatarOverlay}>
              {avatarLoading ? (
                <MaterialIcons name="hourglass-empty" size={24} color="#FFFFFF" />
              ) : (
                <MaterialIcons name="camera-alt" size={24} color="#FFFFFF" />
              )}
            </View>
          </TouchableOpacity>
          
          <Text style={styles.avatarHint}>Ketuk untuk mengubah foto profil</Text>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          <TextInput
            label="Nama Lengkap"
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="Masukkan nama lengkap"
            autoCapitalize="words"
            returnKeyType="next"
          />

          <TextInput
            label="Email"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            placeholder="Masukkan alamat email"
            keyboardType="email-address"
            autoCapitalize="none"
            returnKeyType="next"
          />

          <TextInput
            label="NIP"
            value={formData.nip}
            onChangeText={(value) => handleInputChange('nip', value)}
            placeholder="Masukkan NIP"
            returnKeyType="next"
          />

          <TextInput
            label="Jabatan"
            value={formData.position}
            onChangeText={(value) => handleInputChange('position', value)}
            placeholder="Masukkan jabatan (opsional)"
            returnKeyType="next"
          />

          <TextInput
            label="Bagian"
            value={formData.department}
            onChangeText={(value) => handleInputChange('department', value)}
            placeholder="Masukkan bagian (opsional)"
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Simpan Perubahan"
            onPress={handleSave}
            variant="primary"
            disabled={loading || avatarLoading}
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
  avatarSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    backgroundColor: theme.colors.surfaceContainerLowest,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...theme.typography.displayMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: theme.colors.surface,
  },
  avatarHint: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  formSection: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  buttonContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
});

export default EditProfileScreen;