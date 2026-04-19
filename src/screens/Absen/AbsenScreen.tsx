import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  StatusBar,
  Image,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  Button,
  CustomAlert,
  LoadingOverlay,
  DeveloperFooter,
  NotificationButton,
} from '../../components/common';
import {theme} from '../../theme';
import {useLocation} from '../../hooks/useLocation';
import {useAlert} from '../../hooks/useAlert';
import {useScreenTransition} from '../../hooks/useScreenTransition';
import {authService, attendanceService} from '../../services';

interface AbsenScreenProps {
  navigation: any;
}

const AbsenScreen: React.FC<AbsenScreenProps> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const isTransitioning = useScreenTransition();
  const [profile, setProfile] = useState<any>(null);
  const [attendanceStatus, setAttendanceStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Animations
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  const {
    location,
    loading: locationLoading,
    isWithinRadius,
    distance,
    officeName,
    allowedRadius,
    hasPermission: hasLocationPermission,
    refreshLocation,
  } = useLocation({
    autoFetch: true,
  });

  useEffect(() => {
    loadData();
    
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => clearInterval(timer);
  }, [fadeAnim, scaleAnim, pulseAnim]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const user = await authService.getUser();
      if (user) {
        setProfile(user);
      }

      const statusResponse = await attendanceService.getTodayStatus();
      if (statusResponse.success) {
        setAttendanceStatus(statusResponse.data);
      }
    } catch {
      // Error handled silently
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 11) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const formatTime = () => {
    return currentTime.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = () => {
    return currentTime.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleAbsen = () => {
    if (!hasLocationPermission) {
      showAlert({
        title: 'Izin Lokasi Diperlukan',
        message: 'Aplikasi memerlukan akses lokasi untuk validasi kehadiran.',
        type: 'alert',
      });
      return;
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
        message: `Anda harus berada dalam radius ${allowedRadius}m dari ${officeName}.\n\nJarak: ${distance}m`,
        type: 'alert',
      });
      return;
    }

    const isCheckIn = !attendanceStatus?.check_in_time;
    navigation.navigate('CameraScreen', { type: isCheckIn ? 'check-in' : 'check-out' });
  };

  const getButtonTitle = () => {
    if (attendanceStatus?.is_holiday) return attendanceStatus?.holiday_name || 'Hari Libur';
    if (attendanceStatus?.status === 'field_duty') return 'Sedang Dinas Luar';
    if (attendanceStatus?.status === 'leave') return 'Sedang Cuti/Izin';
    if (!attendanceStatus?.check_in_time) return 'Absen Masuk';
    if (!attendanceStatus?.check_out_time) return 'Absen Keluar';
    return 'Absensi Selesai';
  };

  const isButtonDisabled = () => {
    if (attendanceStatus?.is_holiday) return true;
    if (attendanceStatus?.status === 'field_duty' || attendanceStatus?.status === 'leave') return true;
    return (
      !hasLocationPermission ||
      !location ||
      !isWithinRadius ||
      (!!attendanceStatus?.check_in_time && !!attendanceStatus?.check_out_time)
    );
  };

  const getStatusColor = () => {
    if (attendanceStatus?.is_holiday) return '#FF5252';
    if (attendanceStatus?.status === 'field_duty') return '#FF9800';
    if (attendanceStatus?.status === 'leave') return '#9C27B0';
    if (attendanceStatus?.check_in_time && attendanceStatus?.check_out_time) return '#4CAF50';
    if (attendanceStatus?.check_in_time) return theme.colors.primary;
    return theme.colors.onSurfaceVariant;
  };

  const getProgressWidth = (): string => {
    if (attendanceStatus?.check_in_time && attendanceStatus?.check_out_time) {
      return '100%';
    }
    if (attendanceStatus?.check_in_time) {
      return '50%';
    }
    return '0%';
  };

  const getProgressStyle = () => {
    const width = getProgressWidth() as any;
    const backgroundColor = getStatusColor();
    return {
      width,
      backgroundColor,
    };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.surface} />
      
      {/* Header */}
      <Animated.View style={[styles.header, {opacity: fadeAnim}]}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {profile?.avatar ? (
              <Image 
                source={{uri: profile.avatar}} 
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{profile?.name || 'User'}</Text>
            {profile?.position && (
              <Text style={styles.userPosition}>{profile.position}</Text>
            )}
          </View>
        </View>
        <NotificationButton 
          onPress={() => navigation.navigate('Notification')}
          size="medium"
          variant="default"
        />
      </Animated.View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Clock Display */}
        <Animated.View style={[styles.clockSection, {opacity: fadeAnim, transform: [{scale: scaleAnim}]}]}>
          <Text style={styles.timeDisplay}>{formatTime()}</Text>
          <Text style={styles.dateDisplay}>{formatDate()}</Text>
        </Animated.View>

        {/* Status Cards */}
        <Animated.View style={[styles.cardsContainer, {opacity: fadeAnim}]}>
          {/* Location Card */}
          <View style={[styles.card, styles.locationCard]}>
            <View style={styles.cardHeader}>
              <MaterialIcons 
                name="location-on" 
                size={20} 
                color={isWithinRadius ? '#4CAF50' : '#FF5252'} 
              />
              <Text style={styles.cardTitle}>Lokasi</Text>
              <TouchableOpacity 
                style={styles.reloadLocationButton}
                onPress={refreshLocation}
                disabled={locationLoading}>
                <MaterialIcons 
                  name="my-location" 
                  size={18} 
                  color={locationLoading ? theme.colors.onSurfaceVariant : theme.colors.primary} 
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.locationName} numberOfLines={1}>
              {officeName || 'Kantor Wali Nagari'}
            </Text>
            <View style={styles.locationStatus}>
              <View style={[styles.statusDot, isWithinRadius ? styles.statusDotSuccess : styles.statusDotError]} />
              <Text style={[styles.locationDistance, isWithinRadius ? styles.locationDistanceSuccess : styles.locationDistanceError]}>
                {locationLoading ? 'Memuat...' : `${distance}m • ${isWithinRadius ? 'Dalam radius' : 'Di luar radius'}`}
              </Text>
            </View>
          </View>

          {/* Attendance Status Card */}
          <View style={[styles.card, styles.statusCard]}>
            <View style={styles.cardHeader}>
              <MaterialIcons 
                name="event-available" 
                size={20} 
                color={getStatusColor()} 
              />
              <Text style={styles.cardTitle}>Status Hari Ini</Text>
            </View>
            
            {attendanceStatus?.is_holiday ? (
              <View style={styles.specialStatus}>
                <Text style={[styles.specialStatusText, styles.holidayText]}>
                  {attendanceStatus.holiday_name || 'Hari Libur'}
                </Text>
              </View>
            ) : attendanceStatus?.status === 'field_duty' || attendanceStatus?.status === 'leave' ? (
              <View style={styles.specialStatus}>
                <Text style={[styles.specialStatusText, {color: getStatusColor()}]}>
                  {attendanceStatus.status === 'field_duty' ? 'Dinas Luar' : 'Cuti/Izin'}
                </Text>
              </View>
            ) : (
              <View style={styles.timeGrid}>
                <View style={styles.timeItem}>
                  <Text style={styles.timeLabel}>Masuk</Text>
                  <Text style={[styles.timeValue, attendanceStatus?.check_in_time && styles.timeValueActive]}>
                    {attendanceStatus?.check_in_time || '--:--'}
                  </Text>
                </View>
                <View style={styles.timeDivider} />
                <View style={styles.timeItem}>
                  <Text style={styles.timeLabel}>Keluar</Text>
                  <Text style={[styles.timeValue, attendanceStatus?.check_out_time && styles.timeValueActive]}>
                    {attendanceStatus?.check_out_time || '--:--'}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Progress Indicator */}
        {!attendanceStatus?.is_holiday && attendanceStatus?.status !== 'field_duty' && attendanceStatus?.status !== 'leave' && (
          <Animated.View style={[styles.progressSection, {opacity: fadeAnim}]}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, getProgressStyle()]} />
            </View>
            <Text style={styles.progressText}>
              {attendanceStatus?.check_in_time && attendanceStatus?.check_out_time 
                ? '✓ Absensi Lengkap' 
                : attendanceStatus?.check_in_time 
                  ? '⏳ Menunggu Absen Keluar' 
                  : '○ Belum Absen'}
            </Text>
          </Animated.View>
        )}
      </View>

      {/* Action Button */}
      <Animated.View style={[
        styles.buttonContainer,
        {
          opacity: fadeAnim,
          transform: [{scale: isButtonDisabled() ? 1 : pulseAnim}]
        }
      ]}>
        <Button
          title={getButtonTitle()}
          onPress={handleAbsen}
          variant={!attendanceStatus?.check_in_time ? 'primary' : !attendanceStatus?.check_out_time ? 'danger' : 'primary'}
          disabled={isButtonDisabled()}
          icon={!attendanceStatus?.check_in_time ? 'login' : !attendanceStatus?.check_out_time ? 'logout' : 'check-circle'}
        />
      </Animated.View>

      {/* Footer */}
      <Animated.View style={[styles.footerContainer, {opacity: fadeAnim}]}>
        <DeveloperFooter showCopyright={false} />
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

      <LoadingOverlay visible={isTransitioning || loading} />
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
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    marginRight: theme.spacing.md,
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...theme.typography.titleLarge,
    color: theme.colors.onPrimary,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  greeting: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: 2,
  },
  userName: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: 2,
  },
  userPosition: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    justifyContent: 'center',
  },
  clockSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  timeDisplay: {
    fontSize: 64,
    fontWeight: '700',
    color: theme.colors.primary,
    letterSpacing: -2,
    marginBottom: theme.spacing.xs,
  },
  dateDisplay: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  cardsContainer: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  card: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    ...theme.shadows.soft,
  },
  locationCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  statusCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: theme.spacing.md,
  },
  cardTitle: {
    ...theme.typography.labelLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  reloadLocationButton: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  locationName: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  locationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationDistance: {
    ...theme.typography.bodyMedium,
    fontWeight: '600',
  },
  locationDistanceSuccess: {
    color: '#4CAF50',
  },
  locationDistanceError: {
    color: '#FF5252',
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
  specialStatus: {
    paddingVertical: theme.spacing.sm,
  },
  specialStatusText: {
    ...theme.typography.titleLarge,
    fontWeight: '700',
    textAlign: 'center',
  },
  holidayText: {
    color: '#FF5252',
  },
  timeGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeItem: {
    flex: 1,
    alignItems: 'center',
  },
  timeDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.outlineVariant,
    marginHorizontal: theme.spacing.md,
  },
  timeLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timeValue: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurfaceVariant,
    fontWeight: '700',
  },
  timeValueActive: {
    color: theme.colors.onSurface,
  },
  progressSection: {
    marginBottom: theme.spacing.lg,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.surfaceContainerHigh,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    fontWeight: '600',
  },
  buttonContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  footerContainer: {
    paddingBottom: theme.spacing.sm,
  },
});

export default AbsenScreen;
