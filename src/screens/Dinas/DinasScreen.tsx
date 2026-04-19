import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, RefreshControl} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {pick, types} from '@react-native-documents/picker';
import {
  Container,
  ProfileHeader,
  DateInput,
  TextInput,
  DocumentUpload,
  Button,
  DutyStatusItem,
  DateRangePicker,
  CustomAlert,
  DetailModal,
  LoadingOverlay,
  DeveloperFooter,
} from '../../components/common';
import {theme} from '../../theme';
import authService from '../../services/authService';
import {fieldDutyService} from '../../services';
import {useAlert} from '../../hooks/useAlert';
import {useScreenTransition} from '../../hooks/useScreenTransition';

const DinasScreen: React.FC<{navigation?: any}> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const isTransitioning = useScreenTransition();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [duties, setDuties] = useState<any[]>([]);
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDuty, setSelectedDuty] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalDays, setTotalDays] = useState(0);
  const [destination, setDestination] = useState('');
  const [purpose, setPurpose] = useState('');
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
      
      const dutiesResponse = await fieldDutyService.getList(3);
      if (dutiesResponse?.success && dutiesResponse.data) {
        setDuties(dutiesResponse.data);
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
      const dutiesResponse = await fieldDutyService.getList(3);
      if (dutiesResponse?.success && dutiesResponse.data) {
        setDuties(dutiesResponse.data);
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

  const handleSubmitDuty = async () => {
    if (!startDate || !endDate || !destination || !purpose || !selectedFile) {
      showAlert({
        title: 'Perhatian',
        message: 'Mohon lengkapi semua field',
        type: 'alert',
      });
      return;
    }

    try {
      setSubmitting(true);
      
      const response = await fieldDutyService.submit({
        start_date: startDate,
        end_date: endDate,
        destination: destination,
        purpose: purpose,
        document: {
          uri: selectedFile.uri,
          type: selectedFile.type,
          name: selectedFile.name,
        },
      });

      if (response.success) {
        setStartDate('');
        setEndDate('');
        setTotalDays(0);
        setDestination('');
        setPurpose('');
        setSelectedFile(null);
        
        await onRefresh();
        
        showAlert({
          title: 'Berhasil',
          message: response.message || 'Pengajuan dinas berhasil dikirim',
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

  const handleDutyPress = (dutyId: string) => {
    const duty = duties.find(d => d.id === dutyId);
    if (duty) {
      setSelectedDuty(duty);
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
          <Text style={styles.formTitle}>Pengajuan Dinas Luar</Text>
          <Text style={styles.formSubtitle}>
            Lengkapi formulir di bawah ini untuk mengajukan perjalanan dinas resmi.
          </Text>

          <DateInput
            label="Periode Dinas"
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
                Absensi akan otomatis dinonaktifkan selama {totalDays} hari periode dinas
              </Text>
            </View>
          )}

          <TextInput
            label="Tujuan Dinas"
            value={destination}
            onChangeText={setDestination}
            placeholder="Contoh: Kantor Bupati, Kementerian Desa, dll"
          />

          <TextInput
            label="Maksud & Tujuan"
            value={purpose}
            onChangeText={setPurpose}
            placeholder="Jelaskan secara singkat tujuan perjalanan dinas ini..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.textArea}
          />

          <View style={styles.uploadContainer}>
            <Text style={styles.uploadLabel}>Dokumen Surat Tugas (PDF/JPG)</Text>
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
            title="Ajukan Dinas"
            onPress={handleSubmitDuty}
            variant="primary"
            icon="arrow-forward"
            disabled={!!submitting}
          />
        </View>

        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Status Pengajuan Dinas</Text>
          <Text style={styles.statusSubtitle}>3 Pengajuan Terbaru</Text>

          {duties.length > 0 ? (
            duties.map((duty) => (
              <DutyStatusItem
                key={duty.id}
                date={duty.date}
                title={duty.destination || duty.title}
                description={duty.purpose || duty.description}
                status={duty.status}
                onPress={() => handleDutyPress(duty.id)}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons
                name="assignment"
                size={48}
                color={theme.colors.outlineVariant}
              />
              <Text style={styles.emptyText}>Belum ada pengajuan dinas</Text>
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
        minDate={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
      />

      <DetailModal
        visible={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        data={selectedDuty}
        type="duty"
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

export default DinasScreen;
