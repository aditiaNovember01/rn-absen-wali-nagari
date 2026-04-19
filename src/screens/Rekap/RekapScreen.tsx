import React, {useEffect, useState, useCallback} from 'react';
import {View, Text, StyleSheet, ScrollView, RefreshControl} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  Container,
  ProfileHeader,
  AttendanceCalendar,
  AttendanceDetailModal,
  CustomAlert,
  LoadingOverlay,
} from '../../components/common';
import {theme} from '../../theme';
import {authService, attendanceService} from '../../services';
import {useAlert} from '../../hooks/useAlert';
import {useScreenTransition} from '../../hooks/useScreenTransition';

const RekapScreen: React.FC<{navigation?: any}> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const isTransitioning = useScreenTransition();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [recapData, setRecapData] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<any>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [userResponse, recapResponse] = await Promise.all([
        authService.getUser(),
        attendanceService.getMonthlyRecap({month: selectedMonth}),
      ]);

      if (userResponse) {
        setProfile(userResponse);
      }

      if (recapResponse.success && recapResponse.data) {
        setRecapData(recapResponse.data);
      } else {
        showAlert({
          title: 'Gagal Memuat Data',
          message: recapResponse.message || 'Tidak dapat memuat rekapitulasi absensi',
          type: 'error',
        });
      }
    } catch (error: any) {
      showAlert({
        title: 'Error',
        message: error.message || 'Terjadi kesalahan saat memuat data',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, showAlert]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDayPress = async (day: any) => {
    const dateString = day.dateString;
    
    if (recapData?.calendar && recapData.calendar[dateString]) {
      const attendanceData = recapData.calendar[dateString];
      const detailData = recapData.details?.find((d: any) => d.date === dateString);
      
      // Untuk field_duty, leave, dan absent, tidak perlu fetch API
      // Karena tidak ada data attendance di database
      if (attendanceData.status === 'field_duty' || 
          attendanceData.status === 'leave' || 
          attendanceData.status === 'absent') {
        setSelectedAttendance({
          date: dateString,
          day_name: detailData?.day_name || '',
          status: attendanceData.status,
          description: attendanceData.description || detailData?.description || null,
          check_in: null,
          check_out: null,
          check_in_time: null,
          check_out_time: null,
          working_hours: null,
          check_in_photo: null,
          check_out_photo: null,
          check_in_location: null,
          check_out_location: null,
          is_late: false,
          notes: null,
        });
        setDetailModalVisible(true);
        return;
      }
      
      // Untuk present dan late, fetch detail dari API
      try {
        // Show modal with loading state
        setDetailModalVisible(true);
        setSelectedAttendance({ 
          loading: true,
          date: dateString,
          day_name: '',
          status: 'present'
        } as any);
        
        // Fetch detail dari API
        const detailResponse = await attendanceService.getAttendanceDetail(dateString);
        
        if (detailResponse.success && detailResponse.data) {
          setSelectedAttendance(detailResponse.data);
        } else {
          // Show error in modal
          setSelectedAttendance({ 
            error: true,
            date: dateString,
            day_name: detailData?.day_name || '',
            status: attendanceData.status,
            message: detailResponse.message || 'Gagal memuat detail kehadiran',
          } as any);
        }
      } catch (error: any) {
        setSelectedAttendance({ 
          error: true,
          date: dateString,
          day_name: detailData?.day_name || '',
          status: attendanceData.status,
          message: error.message || 'Terjadi kesalahan saat memuat detail',
        } as any);
      }
    }
  };

  const getMarkedDates = () => {
    if (!recapData?.calendar) return {};

    const marked: {[key: string]: any} = {};
    
    Object.entries(recapData.calendar).forEach(([date, info]: [string, any]) => {
      let dotColor: string = theme.colors.primary;
      
      switch (info.status) {
        case 'present':
          dotColor = theme.colors.primary;
          break;
        case 'late':
          dotColor = theme.colors.tertiary;
          break;
        case 'field_duty':
          dotColor = theme.colors.secondaryContainer;
          break;
        case 'leave':
          dotColor = theme.colors.primaryFixed;
          break;
        case 'absent':
          dotColor = theme.colors.surfaceContainerHigh;
          break;
      }
      
      marked[date] = {
        marked: true,
        dotColor,
      };
    });
    
    return marked;
  };

  const handleNotification = () => {
    navigation?.navigate('Notification');
  };

  const handleMonthChange = (month: any) => {
    // month format dari calendar: {year: 2024, month: 10}
    const monthString = `${month.year}-${String(month.month).padStart(2, '0')}`;
    setSelectedMonth(monthString);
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
        <ProfileHeader
          avatarUrl={profile?.avatar}
          name={profile?.name || 'User'}
          position={profile?.position}
          greeting=""
          onNotificationPress={handleNotification}
        />
        
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Rekapitulasi</Text>
            <Text style={styles.subtitle}>
              Bulan {recapData?.month_name || 'Oktober'} {recapData?.year || '2024'}
            </Text>
          </View>
          {/* TODO: Implementasi Month Picker
            - Tambahkan TouchableOpacity untuk buka month picker
            - Gunakan DateTimePicker atau custom modal untuk pilih bulan
            - Update selectedMonth state saat bulan dipilih
            - loadData() akan otomatis dipanggil karena useCallback dependency
            - Format: YYYY-MM (contoh: 2024-10)
          */}
        </View>
        
        {recapData?.summary && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Ringkasan Bulan Ini</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{recapData.summary.present}</Text>
                <Text style={styles.summaryLabel}>Hadir</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, {color: theme.colors.tertiary}]}>
                  {recapData.summary.late}
                </Text>
                <Text style={styles.summaryLabel}>Terlambat</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, {color: theme.colors.secondaryContainer}]}>
                  {recapData.summary.field_duty}
                </Text>
                <Text style={styles.summaryLabel}>Dinas</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, {color: theme.colors.onSurfaceVariant}]}>
                  {recapData.summary.absent}
                </Text>
                <Text style={styles.summaryLabel}>Tidak Hadir</Text>
              </View>
            </View>
          </View>
        )}
        
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <Text style={styles.monthLabel}>{recapData?.month_name || 'Oktober'}</Text>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, {backgroundColor: theme.colors.primary}]} />
                <Text style={styles.legendText}>Hadir</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, {backgroundColor: theme.colors.tertiary}]} />
                <Text style={styles.legendText}>Terlambat</Text>
              </View>
            </View>
          </View>
          <AttendanceCalendar
            markedDates={getMarkedDates()}
            currentMonth={selectedMonth}
            onDayPress={handleDayPress}
            onMonthChange={handleMonthChange}
          />
          <View style={styles.calendarFooter}>
            <MaterialIcons name="info-outline" size={16} color={theme.colors.onSurfaceVariant} />
            <Text style={styles.calendarHint}>Ketuk tanggal untuk melihat detail kehadiran</Text>
          </View>
        </View>
      </ScrollView>

      <AttendanceDetailModal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        data={selectedAttendance}
      />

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
    paddingBottom: theme.spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  title: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
  summaryCard: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  summaryTitle: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    ...theme.typography.displayMedium,
    color: theme.colors.primary,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  summaryLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
  },
  calendarCard: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  monthLabel: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  legendContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
  },
  calendarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.outlineVariant,
  },
  calendarHint: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    flex: 1,
  },
});

export default RekapScreen;
