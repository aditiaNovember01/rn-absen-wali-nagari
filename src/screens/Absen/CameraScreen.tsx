import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  BackHandler,
  Animated,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Camera, useCameraFormat} from 'react-native-vision-camera';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Marker, {Position, TextBackgroundType, ImageFormat} from 'react-native-image-marker';
import {theme} from '../../theme';
import {useCamera} from '../../hooks/useCamera';
import {useLocation} from '../../hooks/useLocation';
import {CustomAlert, SuccessAnimation} from '../../components/common';
import {useAlert} from '../../hooks/useAlert';
import {attendanceService} from '../../services';

const {width, height} = Dimensions.get('window');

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
  
  // Animations
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(-50)).current;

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
    // Fade in animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for frame
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    const backAction = () => {
      navigation.goBack();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [navigation, fadeAnim, slideAnim, pulseAnim]);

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

      // Add watermark to photo
      const watermarkedPhotoPath = await addWatermarkToPhoto(photoPath);

      const attendanceData = {
        latitude: location.latitude,
        longitude: location.longitude,
        photo: {
          uri: `file://${watermarkedPhotoPath}`,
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

  const addWatermarkToPhoto = async (photoPath: string): Promise<string> => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const timeStr = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const locationStr = `${officeName || 'Kantor'} (${distance}m)`;
    
    const watermarkText = `${dateStr}\n${timeStr}\n${locationStr}\nLat: ${location?.latitude.toFixed(6)}, Lng: ${location?.longitude.toFixed(6)}`;

    const result = await Marker.markText({
      backgroundImage: {
        src: `file://${photoPath}`,
        scale: 1,
      },
      watermarkTexts: [{
        text: watermarkText,
        position: {
          position: Position.bottomLeft,
        },
        style: {
          color: '#FFFFFF',
          fontSize: 16,
          fontName: 'Arial',
          shadowStyle: {
            dx: 2,
            dy: 2,
            radius: 4,
            color: '#000000',
          },
          textBackgroundStyle: {
            padding: '5% 3%',
            type: TextBackgroundType.stretchX,
            color: '#000000AA',
          },
        },
      }],
      quality: 90,
      saveFormat: ImageFormat.jpg,
    });

    return result;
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
        <Animated.View style={[styles.permissionContainer, {opacity: fadeAnim}]}>
          <View style={styles.permissionIconContainer}>
            <MaterialIcons
              name="camera-alt"
              size={80}
              color={theme.colors.primary}
            />
          </View>
          <Text style={styles.permissionTitle}>Izin Kamera Diperlukan</Text>
          <Text style={styles.permissionText}>
            Aplikasi memerlukan akses kamera untuk mengambil foto absensi Anda
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
            activeOpacity={0.8}>
            <MaterialIcons name="check-circle" size={20} color="#fff" />
            <Text style={styles.permissionButtonText}>Berikan Izin Kamera</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <Animated.View style={[styles.errorContainer, {opacity: fadeAnim}]}>
          <View style={styles.errorIconContainer}>
            <MaterialIcons
              name="error-outline"
              size={80}
              color={theme.colors.error}
            />
          </View>
          <Text style={styles.errorTitle}>Kamera Tidak Tersedia</Text>
          <Text style={styles.errorText}>
            Perangkat kamera tidak dapat diakses. Pastikan tidak ada aplikasi lain yang menggunakan kamera.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}>
            <MaterialIcons name="arrow-back" size={20} color={theme.colors.onSurface} />
            <Text style={styles.backButtonText}>Kembali</Text>
          </TouchableOpacity>
        </Animated.View>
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

      {/* Gradient Overlays */}
      <View style={styles.topGradient} />
      <View style={styles.bottomGradient} />

      {/* Header */}
      <SafeAreaView style={styles.header}>
        <Animated.View style={[styles.headerContent, {opacity: fadeAnim, transform: [{translateY: slideAnim}]}]}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}>
            <MaterialIcons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              {type === 'check-in' ? 'Absen Masuk' : 'Absen Keluar'}
            </Text>
            <View style={[styles.typeBadge, type === 'check-in' ? styles.checkInBadge : styles.checkOutBadge]}>
              <MaterialIcons 
                name={type === 'check-in' ? 'login' : 'logout'} 
                size={14} 
                color="#fff" 
              />
              <Text style={styles.typeBadgeText}>
                {type === 'check-in' ? 'MASUK' : 'KELUAR'}
              </Text>
            </View>
          </View>
          
          <View style={styles.placeholder} />
        </Animated.View>
      </SafeAreaView>

      {/* Info Cards */}
      <Animated.View style={[styles.infoContainer, {opacity: fadeAnim}]}>
        {/* Time Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <MaterialIcons name="access-time" size={16} color={theme.colors.primary} />
            <Text style={styles.infoCardTitle}>Waktu</Text>
          </View>
          <Text style={styles.infoCardTime}>{getCurrentTime()}</Text>
          <Text style={styles.infoCardDate}>{getCurrentDate()}</Text>
        </View>

        {/* Location Card */}
        <View style={[styles.infoCard, styles.locationCard]}>
          <View style={styles.infoCardHeader}>
            <MaterialIcons 
              name="location-on" 
              size={16} 
              color={isWithinRadius ? '#4CAF50' : '#FF5252'} 
            />
            <Text style={styles.infoCardTitle}>Lokasi</Text>
          </View>
          <Text style={styles.locationName} numberOfLines={1}>
            {officeName || 'Kantor Wali Nagari'}
          </Text>
          <View style={styles.distanceContainer}>
            <View style={[styles.statusDot, isWithinRadius ? styles.statusDotSuccess : styles.statusDotError]} />
            <Text style={[styles.distanceText, isWithinRadius ? styles.distanceTextSuccess : styles.distanceTextError]}>
              {distance}m {isWithinRadius ? '• Dalam radius' : '• Di luar radius'}
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* Camera Frame with Pulse Animation */}
      <Animated.View style={[styles.frameContainer, {transform: [{scale: pulseAnim}]}]}>
        <View style={styles.frame}>
          {/* Corner Indicators */}
          <View style={[styles.corner, styles.cornerTopLeft]} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />
        </View>
      </Animated.View>

      {/* Instruction */}
      <Animated.View style={[styles.instructionContainer, {opacity: fadeAnim}]}>
        <View style={styles.instructionBadge}>
          <MaterialIcons name="face" size={20} color={theme.colors.primary} />
          <Text style={styles.instructionText}>
            Posisikan wajah di dalam bingkai
          </Text>
        </View>
      </Animated.View>

      {/* Bottom Controls */}
      <Animated.View style={[styles.bottomContainer, {opacity: fadeAnim}]}>
        {/* Status Bar */}
        <View style={[styles.statusBar, isWithinRadius ? styles.statusBarSuccess : styles.statusBarError]}>
          <MaterialIcons 
            name={isWithinRadius ? 'check-circle' : 'error'} 
            size={18} 
            color="#fff" 
          />
          <Text style={styles.statusBarText}>
            {isWithinRadius 
              ? `Siap untuk absensi • Radius ${allowedRadius}m` 
              : `Terlalu jauh dari kantor • ${distance}m`
            }
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <View style={styles.controlSpacer} />
          
          {/* Capture Button */}
          <TouchableOpacity
            style={[
              styles.captureButton,
              submitting && styles.captureButtonDisabled,
            ]}
            onPress={handleCapturePhoto}
            disabled={!!submitting}
            activeOpacity={0.8}>
            <View style={styles.captureButtonInner}>
              {submitting ? (
                <MaterialIcons name="hourglass-empty" size={36} color="#fff" />
              ) : (
                <MaterialIcons name="camera" size={36} color="#fff" />
              )}
            </View>
          </TouchableOpacity>

          <View style={styles.controlSpacer} />
        </View>

        {/* Hint Text */}
        {!submitting && (
          <Text style={styles.hintText}>
            Ketuk tombol untuk mengambil foto
          </Text>
        )}
        {submitting && (
          <Text style={styles.hintText}>
            Memproses foto absensi...
          </Text>
        )}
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
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 1,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 250,
    backgroundColor: 'rgba(0,0,0,0.9)',
    zIndex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...theme.typography.titleLarge,
    color: '#fff',
    fontWeight: '700',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 4,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  checkInBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
  },
  checkOutBadge: {
    backgroundColor: 'rgba(255, 152, 0, 0.9)',
  },
  typeBadgeText: {
    ...theme.typography.labelMedium,
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.5,
    fontSize: 11,
  },
  placeholder: {
    width: 44,
  },
  infoContainer: {
    position: 'absolute',
    top: 110,
    left: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: 'row',
    gap: theme.spacing.sm,
    zIndex: 5,
  },
  infoCard: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  locationCard: {
    flex: 1.2,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  infoCardTitle: {
    ...theme.typography.labelMedium,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
  },
  infoCardTime: {
    ...theme.typography.titleLarge,
    color: theme.colors.primary,
    fontWeight: '700',
    marginBottom: 2,
  },
  infoCardDate: {
    ...theme.typography.bodySmall,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  locationName: {
    ...theme.typography.bodyMedium,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 6,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotSuccess: {
    backgroundColor: '#4CAF50',
  },
  statusDotError: {
    backgroundColor: '#FF5252',
  },
  distanceText: {
    ...theme.typography.bodySmall,
    fontWeight: '600',
  },
  distanceTextSuccess: {
    color: '#4CAF50',
  },
  distanceTextError: {
    color: '#FF5252',
  },
  frameContainer: {
    position: 'absolute',
    top: height * 0.35,
    left: (width - 300) / 2,
    width: 300,
    height: 300,
    zIndex: 5,
  },
  frame: {
    width: '100%',
    height: '100%',
    borderWidth: 3,
    borderColor: theme.colors.primary,
    borderRadius: 150,
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#fff',
  },
  cornerTopLeft: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 150,
  },
  cornerTopRight: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 150,
  },
  cornerBottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 150,
  },
  cornerBottomRight: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 150,
  },
  instructionContainer: {
    position: 'absolute',
    top: height * 0.35 + 320,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  instructionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  instructionText: {
    ...theme.typography.bodyMedium,
    color: '#fff',
    fontWeight: '500',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: theme.spacing.xl,
    zIndex: 10,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: theme.spacing.sm,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.radius.lg,
  },
  statusBarSuccess: {
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
  },
  statusBarError: {
    backgroundColor: 'rgba(255, 82, 82, 0.9)',
  },
  statusBarText: {
    ...theme.typography.bodyMedium,
    color: '#fff',
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.sm,
  },
  controlSpacer: {
    flex: 1,
  },
  captureButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },
  captureButtonInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintText: {
    ...theme.typography.bodySmall,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: theme.spacing.xs,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  permissionIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  permissionTitle: {
    ...theme.typography.titleLarge,
    color: '#fff',
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
    fontSize: 24,
  },
  permissionText: {
    ...theme.typography.bodyMedium,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 22,
  },
  permissionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.full,
  },
  permissionButtonText: {
    ...theme.typography.labelLarge,
    color: '#fff',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  errorTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.error,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
    fontSize: 24,
  },
  errorText: {
    ...theme.typography.bodyMedium,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 22,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  backButtonText: {
    ...theme.typography.labelLarge,
    color: '#fff',
    fontWeight: '600',
  },
});

export default CameraScreen;
