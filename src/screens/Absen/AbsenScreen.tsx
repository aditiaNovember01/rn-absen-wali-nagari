import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, RefreshControl} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  Container,
  Button,
  ProfileHeader,
  ClockDisplay,
  CustomAlert,
  LoadingOverlay,
  DeveloperFooter,
} from '../../components/common';
import {LocationStatusCard} from '../../components/Absen';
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
  const [refreshing, setRefreshing] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const {
    location,
    loading: locationLoading,
    error: locationError,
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
  }, []);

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

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadData(), refreshLocation()]);
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const handleNotification = () => {
  };

  const handleAbsen = () => {
    if (!hasLocationPermission) {
      showAlert({
        title: 'Izin Lokasi Diperlukan',
        message: 'Aplikasi memerlukan akses lokasi untuk validasi kehadiran. Silakan restart aplikasi dan berikan izin lokasi.',
        type: 'alert',
      });
      return;
    }

    if (!location) {
      showAlert({
        title: 'Lokasi Tidak Tersedia',
        message: 'Lokasi Anda belum terdeteksi. Silakan aktifkan GPS dan perbarui lokasi.',
        type: 'alert',
      });
      return;
    }

    if (!isWithinRadius) {
      showAlert({
        title: 'Di Luar Radius Kantor',
        message: `Anda harus berada dalam radius ${allowedRadius} meter dari ${officeName} untuk melakukan absensi.\n\nJarak saat ini: ${distance} meter`,
        type: 'alert',
      });
      return;
    }

    const isCheckIn = !attendanceStatus?.check_in_time;
    const cameraType = isCheckIn ? 'check-in' : 'check-out';
    
    navigation.navigate('CameraScreen', { type: cameraType });
  };

  const getButtonTitle = () => {
    // Cek status holiday/weekend
    if (attendanceStatus?.is_holiday) {
      return attendanceStatus?.holiday_name || 'Hari Libur';
    }
    
    // Cek status dinas atau cuti
    if (attendanceStatus?.status === 'field_duty') return 'Sedang Dinas Luar';
    if (attendanceStatus?.status === 'leave') return 'Sedang Cuti/Izin';
    
    if (!attendanceStatus?.check_in_time) return 'Absen Masuk';
    if (!attendanceStatus?.check_out_time) return 'Absen Keluar';
    return 'Absensi Selesai';
  };

  const isButtonDisabled = () => {
    // Nonaktifkan tombol jika hari libur/weekend
    if (attendanceStatus?.is_holiday) {
      return true;
    }
    
    // Nonaktifkan tombol jika sedang dinas atau cuti
    if (attendanceStatus?.status === 'field_duty' || attendanceStatus?.status === 'leave') {
      return true;
    }
    
    return (
      !hasLocationPermission ||
      !location ||
      !isWithinRadius ||
      (!!attendanceStatus?.check_in_time && !!attendanceStatus?.check_out_time)
    );
  };

  return (
    <Container>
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
        <ProfileHeader
          avatarUrl={profile?.avatar}
          name={profile?.name || 'User'}
          position={profile?.position}
          greeting={getGreeting()}
          onNotificationPress={handleNotification}
        />
        
        <ClockDisplay />
        
        <LocationStatusCard
          isInRadius={isWithinRadius}
          locationName={officeName || 'Kantor Wali Nagari'}
          loading={locationLoading}
          error={locationError}
          accuracy={location?.accuracy}
          distance={distance}
          allowedRadius={allowedRadius}
          onRefresh={refreshLocation}
        />

        {attendanceStatus && (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>Status Absensi Hari Ini</Text>
            
            {/* Status Holiday/Weekend */}
            {attendanceStatus.is_holiday && (
              <View style={[styles.specialStatusBanner, styles.holidayBanner]}>
                <View style={styles.specialStatusHeader}>
                  <MaterialIcons 
                    name="event-busy" 
                    size={24} 
                    color={theme.colors.error} 
                  />
                  <Text style={[styles.specialStatusText, {color: theme.colors.error}]}>
                    {attendanceStatus.holiday_name || 'Hari Libur'}
                  </Text>
                </View>
                <Text style={styles.specialStatusDescription}>
                  Absensi tidak tersedia pada hari libur
                </Text>
              </View>
            )}
            
            {/* Status Dinas atau Cuti */}
            {!attendanceStatus.is_holiday && (attendanceStatus.status === 'field_duty' || attendanceStatus.status === 'leave') && (
              <View style={[
                styles.specialStatusBanner,
                attendanceStatus.status === 'field_duty' 
                  ? styles.fieldDutyBanner 
                  : styles.leaveBanner
              ]}>
                <View style={styles.specialStatusHeader}>
                  <MaterialIcons 
                    name={attendanceStatus.status === 'field_duty' ? 'business-center' : 'event-note'} 
                    size={24} 
                    color={theme.colors.onSurface} 
                  />
                  <Text style={styles.specialStatusText}>
                    {attendanceStatus.status === 'field_duty' 
                      ? 'Sedang Dinas Luar' 
                      : 'Sedang Cuti/Izin'}
                  </Text>
                </View>
                {attendanceStatus.description && (
                  <Text style={styles.specialStatusDescription}>
                    {attendanceStatus.description}
                  </Text>
                )}
              </View>
            )}
            
            {/* Status Absensi Normal */}
            {!attendanceStatus.is_holiday && attendanceStatus.status !== 'field_duty' && attendanceStatus.status !== 'leave' && (
              <>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Masuk:</Text>
                  <Text style={styles.statusValue}>
                    {attendanceStatus.check_in_time || '-'}
                  </Text>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Keluar:</Text>
                  <Text style={styles.statusValue}>
                    {attendanceStatus.check_out_time || '-'}
                  </Text>
                </View>
              </>
            )}
          </View>
        )}
        
        <View style={styles.buttonContainer}>
          <Button
            title={getButtonTitle()}
            onPress={handleAbsen}
            variant="primary"
            disabled={isButtonDisabled()}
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

      <LoadingOverlay visible={isTransitioning || loading} />
    </Container>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.md,
  },
  statusCard: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statusTitle: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statusLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  statusValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    fontWeight: '600',
  },
  specialStatusBanner: {
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  fieldDutyBanner: {
    backgroundColor: theme.colors.secondaryContainer,
  },
  leaveBanner: {
    backgroundColor: theme.colors.primaryFixed,
  },
  holidayBanner: {
    backgroundColor: theme.colors.errorContainer,
  },
  specialStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  specialStatusText: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  specialStatusDescription: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  buttonContainer: {
    paddingHorizontal: theme.spacing.md,
  },
});

export default AbsenScreen;
