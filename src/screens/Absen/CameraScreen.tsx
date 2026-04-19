import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  BackHandler,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Camera, useCameraFormat} from 'react-native-vision-camera';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';
import {useCamera} from '../../hooks/useCamera';
import {useLocation} from '../../hooks/useLocation';
import {CustomAlert, SuccessAnimation} from '../../components/common';
import {useAlert} from '../../hooks/useAlert';
import {attendanceService} from '../../services';

interface CameraScreenProps {
  navigation: any;
  route: {
    params: {
      type: 'check-in' | 'check-out';
    };
  };
}

const CameraScreen: React.FC<CameraScreenProps> = ({navigation, route}) => {
  const {type} = route.params;
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const {
    camera,
    device,
    hasPermission,
    isActive,
    takePhoto,
    requestPermission,
  } = useCamera();

  const {
    location,
    isWithinRadius,
    distance,
    officeName,
    allowedRadius,
  } = useLocation({
    autoFetch: true,
  });

  const format = useCameraFormat(device, [
    { videoAspectRatio: 4 / 3 },
    { photoResolution: { width: 1280, height: 960 } },
  ]);

  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [navigation]);

  const handleCapturePhoto = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        showAlert({
          title: 'Izin Kamera Diperlukan',
          message: 'Aplikasi memerlukan akses kamera untuk foto absensi.',
          type: 'alert',
        });
        return;
      }
    }

    if (!location) {
      showAlert({
        title: 'Lokasi Tidak Tersedia',
        message: 'Lokasi Anda belum terdeteksi. Silakan aktifkan GPS.',
        type: 'alert',
      });
      return;
    }

    if (!isWithinRadius) {
      showAlert({
        title: 'Di Luar Radius Kantor',
        message: `Anda harus berada dalam radius ${allowedRadius} meter dari ${officeName}.\n\nJarak saat ini: ${distance} meter`,
        type: 'alert',
      });
      return;
    }

    try {
      setSubmitting(true);

      const photoPath = await takePhoto();
      if (!photoPath) {
        showAlert({
          title: 'Gagal Mengambil Foto',
          message: 'Tidak dapat mengambil foto. Silakan coba lagi.',
          type: 'error',
        });
        return;
      }

      const attendanceData = {
        latitude: location.latitude,
        longitude: location.longitude,
        photo: {
          uri: `file://${photoPath}`,
          type: 'image/jpeg',
          name: `attendance_${Date.now()}.jpg`,
        },
      };

      const response = type === 'check-in'
        ? await attendanceService.checkIn(attendanceData)
        : await attendanceService.checkOut(attendanceData);

      if (response.success) {
        setSuccessMessage(response.message || `${type === 'check-in' ? 'Absen masuk' : 'Absen keluar'} berhasil dicatat`);
        setShowSuccess(true);
      } else {
        showAlert({
          title: 'Gagal',
          message: response.message || 'Terjadi kesalahan saat mencatat absensi',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat melakukan absensi. Periksa koneksi internet Anda.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'Asia/Jakarta',
    });
  };

  const getCurrentDate = () => {
    const now = new Date();
    return now.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Jakarta',
    });
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.permissionContainer}>
          <MaterialIcons
            name="camera-alt"
            size={80}
            color={theme.colors.onSurface}
          />
          <Text style={styles.permissionTitle}>Izin Kamera Diperlukan</Text>
          <Text style={styles.permissionText}>
            Aplikasi memerlukan akses kamera untuk foto absensi
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
            disabled={false}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{disabled: false}}
            accessibilityLabel="Berikan izin kamera">
            <Text style={styles.permissionButtonText}>Berikan Izin</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.errorContainer}>
          <MaterialIcons
            name="error-outline"
            size={80}
            color={theme.colors.error}
          />
          <Text style={styles.errorText}>Kamera tidak tersedia</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            disabled={false}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{disabled: false}}
            accessibilityLabel="Kembali ke halaman sebelumnya">
            <Text style={styles.backButtonText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      <Camera
        ref={camera}
        style={styles.camera}
        device={device}
        isActive={isActive}
        photo={true}
        format={format}
        photoQualityBalance="balanced"
        enableZoomGesture={false}
      />

      {/* Header */}
      <SafeAreaView style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          disabled={false}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{disabled: false}}
          accessibilityLabel="Tutup kamera">
          <MaterialIcons name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {type === 'check-in' ? 'Absen Masuk' : 'Absen Keluar'}
        </Text>
        <View style={styles.placeholder} />
      </SafeAreaView>

      {/* Watermark */}
      <View style={styles.watermarkContainer}>
        <Text style={styles.watermarkTitle}>SIWALI</Text>
        <Text style={styles.watermarkSubtitle}>Sistem Informasi Wali Nagari</Text>
        <Text style={styles.watermarkTime}>{getCurrentTime()}</Text>
        <Text style={styles.watermarkDate}>{getCurrentDate()}</Text>
        <Text style={styles.watermarkLocation}>
          📍 {officeName || 'Kantor Wali Nagari'}
        </Text>
        <Text style={styles.watermarkDistance}>
          📏 {distance}m dari kantor ({isWithinRadius ? '✅' : '❌'})
        </Text>
      </View>

      {/* Camera Frame */}
      <View style={styles.frameContainer}>
        <View style={styles.frame} />
        <Text style={styles.instructionText}>
          Posisikan wajah di dalam lingkaran
        </Text>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomContainer}>
        <View style={styles.controls}>
          <View style={styles.controlItem} />
          
          <TouchableOpacity
            style={[
              styles.captureButton,
              submitting && styles.captureButtonDisabled,
            ]}
            onPress={handleCapturePhoto}
            disabled={!!submitting}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{disabled: !!submitting}}
            accessibilityLabel={submitting ? 'Memproses foto' : 'Ambil foto absensi'}>
            {submitting ? (
              <MaterialIcons name="hourglass-empty" size={32} color="#fff" />
            ) : (
              <MaterialIcons name="camera" size={32} color="#fff" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => {}}
            disabled={false}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{disabled: false}}
            accessibilityLabel="Ganti kamera">
            <MaterialIcons name="flip-camera-ios" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.statusText}>
          {isWithinRadius 
            ? `✅ Dalam radius ${allowedRadius}m` 
            : `❌ Di luar radius (${distance}m)`
          }
        </Text>
      </View>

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

      <SuccessAnimation
        visible={showSuccess}
        message={successMessage}
        onAnimationFinish={() => {
          setShowSuccess(false);
          navigation.goBack();
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    zIndex: 10,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...theme.typography.titleLarge,
    color: '#fff',
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 3,
  },
  placeholder: {
    width: 44,
  },
  watermarkContainer: {
    position: 'absolute',
    top: 100,
    left: theme.spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    zIndex: 5,
  },
  watermarkTitle: {
    ...theme.typography.titleLarge,
    color: '#fff',
    fontWeight: '800',
    marginBottom: 2,
  },
  watermarkSubtitle: {
    ...theme.typography.bodySmall,
    color: '#fff',
    opacity: 0.9,
    marginBottom: theme.spacing.xs,
  },
  watermarkTime: {
    ...theme.typography.titleMedium,
    color: theme.colors.primary,
    fontWeight: '700',
    marginBottom: 2,
  },
  watermarkDate: {
    ...theme.typography.bodySmall,
    color: '#fff',
    opacity: 0.9,
    marginBottom: theme.spacing.xs,
  },
  watermarkLocation: {
    ...theme.typography.bodySmall,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 2,
  },
  watermarkDistance: {
    ...theme.typography.bodySmall,
    color: '#fff',
    fontWeight: '600',
  },
  frameContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  frame: {
    width: 280,
    height: 280,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    borderRadius: theme.radius.full,
    backgroundColor: 'transparent',
  },
  instructionText: {
    ...theme.typography.bodyMedium,
    color: '#fff',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.xl,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: theme.spacing.xl,
    zIndex: 10,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  controlItem: {
    width: 44,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  captureButtonDisabled: {
    backgroundColor: theme.colors.onSurfaceVariant,
  },
  switchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    ...theme.typography.bodyMedium,
    color: '#fff',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginHorizontal: theme.spacing.xl,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  permissionTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  permissionText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  permissionButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.lg,
  },
  permissionButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorText: {
    ...theme.typography.titleMedium,
    color: theme.colors.error,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: theme.colors.surfaceContainerHigh,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.lg,
  },
  backButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
  },
});

export default CameraScreen;