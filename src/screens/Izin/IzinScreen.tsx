import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, RefreshControl} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {pick, types} from '@react-native-documents/picker';
import {
  Container,
  ProfileHeader,
  DateInput,
  Dropdown,
  TextInput,
  DocumentUpload,
  Button,
  DutyStatusItem,
  DateRangePicker,
  PickerModal,
  CustomAlert,
  DetailModal,
  LoadingOverlay,
  DeveloperFooter,
} from '../../components/common';
import {theme} from '../../theme';
import authService from '../../services/authService';
import {leaveService} from '../../services';
import {useAlert} from '../../hooks/useAlert';
import {useScreenTransition} from '../../hooks/useScreenTransition';

const LEAVE_TYPES = [
  {label: 'Sakit', value: 'sakit'},
  {label: 'Izin', value: 'izin'},
  {label: 'Cuti', value: 'cuti'},
];

const IzinScreen: React.FC<{navigation?: any}> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const isTransitioning = useScreenTransition();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leaves, setLeaves] = useState<any[]>([]);
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showLeaveTypePicker, setShowLeaveTypePicker] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalDays, setTotalDays] = useState(0);
  const [leaveType, setLeaveType] = useState('');
  const [reason, setReason] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    uri: string;
    type: string;
    size: number;
  } | null>(null);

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
      const user = await authService.getUser();
      if (user) {
        setProfile(user);
      }
      
      const leavesResponse = await leaveService.getHistory(3);
      if (leavesResponse?.success && leavesResponse.data) {
        setLeaves(leavesResponse.data);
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
      const leavesResponse = await leaveService.getHistory(3);
      if (leavesResponse?.success && leavesResponse.data) {
        setLeaves(leavesResponse.data);
      }
    } catch {
      // Error handled silently
    } finally {
      setRefreshing(false);
    }
  };

  const handleDatePress = () => {
    setShowDatePicker(true);
  };

  const handleDateConfirm = (start: string, end: string, days: number) => {
    setStartDate(start);
    setEndDate(end);
    setTotalDays(days);
  };

  const formatDateRange = () => {
    if (!startDate || !endDate) return '';
    
    const formatDate = (dateString: string) => {
      const date = new Date(dateString);
      const day = date.getDate();
      const month = date.toLocaleDateString('id-ID', {month: 'short'});
      const year = date.getFullYear();
      return `${day} ${month} ${year}`;
    };

    return `${formatDate(startDate)} - ${formatDate(endDate)} (${totalDays} hari)`;
  };

  const handleLeaveTypePress = () => {
    setShowLeaveTypePicker(true);
  };

  const handleLeaveTypeSelect = (value: string) => {
    setLeaveType(value);
  };

  const getLeaveTypeLabel = () => {
    const selected = LEAVE_TYPES.find(type => type.value === leaveType);
    return selected ? selected.label : '';
  };

  const handleDocumentUpload = async () => {
    try {
      const result = await pick({
        type: [types.pdf, types.images],
        allowMultiSelection: false,
      });

      if (result && result.length > 0) {
        const file = result[0];
        
        const fileSizeInMB = file.size ? file.size / (1024 * 1024) : 0;
        if (fileSizeInMB > 5) {
          showAlert({
            title: 'Ukuran File Terlalu Besar',
            message: 'Maksimal ukuran file adalah 5MB',
            type: 'error',
          });
          return;
        }

        setSelectedFile({
          name: file.name || 'document',
          uri: file.uri,
          type: file.type || 'application/octet-stream',
          size: file.size || 0,
        });
      }
    } catch (err: any) {
      if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
        showAlert({
          title: 'Error',
          message: 'Gagal memilih file',
          type: 'error',
        });
      }
    }
  };

  const getLeaveTypeInfo = () => {
    switch (leaveType) {
      case 'sakit':
        return {
          title: 'Izin Sakit',
          info: 'Untuk keperluan sakit atau berobat. Dokumen pendukung (surat dokter) sangat direkomendasikan.',
          documentRequired: false,
        };
      case 'izin':
        return {
          title: 'Izin',
          info: 'Untuk keperluan mendadak atau urusan pribadi yang tidak dapat ditunda.',
          documentRequired: false,
        };
      case 'cuti':
        return {
          title: 'Cuti',
          info: 'Untuk keperluan liburan atau istirahat. Pastikan saldo cuti Anda mencukupi.',
          documentRequired: false,
        };
      default:
        return {
          title: 'Izin/Cuti',
          info: 'Pilih jenis izin/cuti terlebih dahulu',
          documentRequired: false,
        };
    }
  };

  const handleSubmitLeave = async () => {
    if (!startDate || !endDate || !leaveType || !reason) {
      showAlert({
        title: 'Perhatian',
        message: 'Mohon lengkapi semua field wajib',
        type: 'alert',
      });
      return;
    }

    try {
      setSubmitting(true);
      
      const submitData: any = {
        start_date: startDate,
        end_date: endDate,
        type: leaveType as 'sakit' | 'izin' | 'cuti',
        reason: reason,
      };

      if (selectedFile) {
        submitData.document = {
          uri: selectedFile.uri,
          type: selectedFile.type,
          name: selectedFile.name,
        };
      }

      const response = await leaveService.submit(submitData);

      if (response.success) {
        const typeLabel = LEAVE_TYPES.find(t => t.value === leaveType)?.label || 'Izin/Cuti';
        
        setStartDate('');
        setEndDate('');
        setTotalDays(0);
        setLeaveType('');
        setReason('');
        setSelectedFile(null);
        
        await onRefresh();
        
        showAlert({
          title: 'Berhasil',
          message: response.message || `Pengajuan ${typeLabel} berhasil dikirim`,
          type: 'success',
        });
      } else {
        showAlert({
          title: 'Gagal',
          message: response.message || 'Terjadi kesalahan saat mengirim pengajuan',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat mengirim pengajuan',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNotification = () => {
    navigation?.navigate('Notification');
  };

  const handleLeavePress = (leaveId: string) => {
    const leave = leaves.find(l => l.id === leaveId);
    if (leave) {
      setSelectedLeave(leave);
      setShowDetailModal(true);
    }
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

        <View style={styles.formSection}>
          <Text style={styles.formTitle}>Pengajuan Izin & Cuti</Text>
          <Text style={styles.formSubtitle}>
            Lengkapi formulir di bawah ini untuk mengajukan izin atau cuti.
          </Text>

          <DateInput
            label="Periode Izin/Cuti"
            value={formatDateRange()}
            onPress={handleDatePress}
          />

          {totalDays > 0 && (
            <View style={styles.infoCard}>
              <MaterialIcons
                name="info-outline"
                size={20}
                color={theme.colors.primary}
              />
              <Text style={styles.infoText}>
                Absensi akan otomatis dinonaktifkan selama {totalDays} hari periode izin/cuti
              </Text>
            </View>
          )}

          <Dropdown
            label="Jenis Izin/Cuti"
            value={getLeaveTypeLabel()}
            placeholder="Pilih Sakit/Izin/Cuti"
            onPress={handleLeaveTypePress}
          />

          {leaveType && (
            <View style={styles.infoCard}>
              <MaterialIcons
                name="info-outline"
                size={20}
                color={theme.colors.primary}
              />
              <Text style={styles.infoText}>
                {getLeaveTypeInfo().info}
              </Text>
            </View>
          )}

          <TextInput
            label="Alasan/Keterangan"
            value={reason}
            onChangeText={setReason}
            placeholder="Jelaskan alasan izin atau cuti Anda..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.textArea}
          />

          <View style={styles.uploadContainer}>
            <Text style={styles.uploadLabel}>
              Dokumen Pendukung (Opsional)
            </Text>
            <Text style={styles.uploadSubtitle}>
              Surat keterangan dokter, undangan, dll (PDF/JPG)
            </Text>
            <DocumentUpload
              onPress={handleDocumentUpload}
              fileName={selectedFile?.name}
            />
            {selectedFile && (
              <View style={styles.fileInfo}>
                <MaterialIcons
                  name="check-circle"
                  size={16}
                  color={theme.colors.primary}
                />
                <Text style={styles.fileInfoText}>
                  {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Ajukan Izin/Cuti"
            onPress={handleSubmitLeave}
            variant="primary"
            icon="arrow-forward"
            disabled={!!submitting}
          />
        </View>

        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Status Pengajuan</Text>
          <Text style={styles.statusSubtitle}>3 Pengajuan Terbaru</Text>

          {leaves.length > 0 ? (
            leaves.map((leave) => (
              <DutyStatusItem
                key={leave.id}
                date={leave.date}
                title={leave.type ? leave.type.charAt(0).toUpperCase() + leave.type.slice(1) : leave.title}
                description={leave.reason || leave.description}
                status={leave.status}
                onPress={() => handleLeavePress(leave.id)}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons
                name="event-note"
                size={48}
                color={theme.colors.outlineVariant}
              />
              <Text style={styles.emptyText}>Belum ada pengajuan izin/cuti</Text>
            </View>
          )}
        </View>

        {/* Developer Footer */}
        <DeveloperFooter showCopyright={false} />
      </ScrollView>

      <DateRangePicker
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onConfirm={handleDateConfirm}
        minDate={new Date().toISOString().split('T')[0]}
        title="Pilih Periode Izin/Cuti"
      />

      <PickerModal
        visible={showLeaveTypePicker}
        title="Pilih Jenis Izin/Cuti"
        options={LEAVE_TYPES}
        selectedValue={leaveType}
        onSelect={handleLeaveTypeSelect}
        onClose={() => setShowLeaveTypePicker(false)}
      />

      <DetailModal
        visible={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        data={selectedLeave}
        type="leave"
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
  formSection: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  formTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  formSubtitle: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.lg,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primaryFixed,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  infoText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    flex: 1,
  },
  textArea: {
    minHeight: 120,
    paddingTop: theme.spacing.md,
  },
  uploadContainer: {
    marginTop: theme.spacing.sm,
  },
  uploadLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
  },
  uploadSubtitle: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
  },
  fileInfoText: {
    ...theme.typography.bodySmall,
    color: theme.colors.primary,
    flex: 1,
  },
  buttonContainer: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  statusSection: {
    paddingHorizontal: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  statusSubtitle: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.md,
  },
});

export default IzinScreen;
