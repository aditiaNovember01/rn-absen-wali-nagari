import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Dimensions} from 'react-native';
import Modal from 'react-native-modal';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

const {width: screenWidth} = Dimensions.get('window');

interface AttendanceDetailModalProps {
  visible: boolean;
  onClose: () => void;
  data: {
    date: string;
    day_name: string;
    status: 'present' | 'late' | 'field_duty' | 'leave' | 'absent';
    check_in?: string;
    check_out?: string;
    check_in_time?: string;
    check_out_time?: string;
    working_hours?: string;
    description?: string;
    check_in_photo?: string;
    check_out_photo?: string;
    check_in_location?: {
      latitude: number;
      longitude: number;
      address: string;
    };
    check_out_location?: {
      latitude: number;
      longitude: number;
      address: string;
    };
    is_late?: boolean;
    notes?: string | null;
    loading?: boolean;
    error?: boolean;
    message?: string;
  } | null;
}

const AttendanceDetailModal: React.FC<AttendanceDetailModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  if (!data) return null;

  const handlePhotoPress = (photoUri: string) => {
    setSelectedPhoto(photoUri);
    setPhotoModalVisible(true);
  };

  const closePhotoModal = () => {
    setPhotoModalVisible(false);
    setSelectedPhoto(null);
  };

  // Handle loading state
  if (data.loading) {
    return (
      <>
      <Modal
        isVisible={visible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        backdropOpacity={0.5}
        onBackdropPress={onClose}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        style={styles.modal}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Detail Kehadiran</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color={theme.colors.onSurface} />
            </TouchableOpacity>
          </View>
          <View style={styles.loadingContainer}>
            <MaterialIcons name="hourglass-empty" size={48} color={theme.colors.primary} />
            <Text style={styles.loadingText}>Memuat detail...</Text>
          </View>
        </View>
      </Modal>
      </>
    );
  }

  // Handle error state
  if (data.error) {
    return (
      <>
      <Modal
        isVisible={visible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        backdropOpacity={0.5}
        onBackdropPress={onClose}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        style={styles.modal}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Detail Kehadiran</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color={theme.colors.onSurface} />
            </TouchableOpacity>
          </View>
          <View style={styles.errorContainer}>
            <MaterialIcons name="error-outline" size={48} color={theme.colors.error} />
            <Text style={styles.errorText}>{data.message || 'Gagal memuat detail'}</Text>
            <TouchableOpacity style={styles.errorButton} onPress={onClose}>
              <Text style={styles.errorButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      </>
    );
  }

  const getStatusConfig = () => {
    switch (data.status) {
      case 'present':
        return {
          label: 'Hadir',
          color: theme.colors.primary,
          icon: 'check-circle',
        };
      case 'late':
        return {
          label: 'Terlambat',
          color: theme.colors.tertiary,
          icon: 'schedule',
        };
      case 'field_duty':
        return {
          label: 'Dinas Luar',
          color: theme.colors.secondaryContainer,
          icon: 'work',
        };
      case 'leave':
        return {
          label: 'Izin/Cuti',
          color: theme.colors.primaryFixed,
          icon: 'event-busy',
        };
      case 'absent':
        return {
          label: 'Tidak Hadir',
          color: theme.colors.surfaceContainerHigh,
          icon: 'cancel',
        };
      default:
        return {
          label: 'Unknown',
          color: theme.colors.surfaceContainerHigh,
          icon: 'help',
        };
    }
  };

  const statusConfig = getStatusConfig();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('id-ID', {month: 'long'});
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  return (
    <>
    <Modal
      isVisible={visible}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropOpacity={0.5}
      onBackdropPress={onClose}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.modal}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Detail Kehadiran</Text>
          <TouchableOpacity 
            onPress={onClose} 
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Tutup modal">
            <MaterialIcons name="close" size={24} color={theme.colors.onSurface} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={[styles.statusBadge, {backgroundColor: statusConfig.color}]}>
            <MaterialIcons
              name={statusConfig.icon}
              size={20}
              color={theme.colors.onPrimary}
            />
            <Text style={styles.statusText}>
              {statusConfig.label}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informasi Tanggal</Text>
            <View style={styles.infoRow}>
              <MaterialIcons name="event" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Tanggal</Text>
                <Text style={styles.infoValue}>{formatDate(data.date)}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <MaterialIcons name="today" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Hari</Text>
                <Text style={styles.infoValue}>{data.day_name}</Text>
              </View>
            </View>
          </View>

          {(data.status === 'present' || data.status === 'late') && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Waktu Kehadiran</Text>
              {(data.check_in_time || data.check_in) && (
                <View style={styles.infoRow}>
                  <MaterialIcons name="login" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Jam Masuk</Text>
                    <Text style={styles.infoValue}>{data.check_in_time || data.check_in}</Text>
                  </View>
                </View>
              )}
              {data.check_in_location && (
                <View style={styles.infoRow}>
                  <MaterialIcons name="location-on" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Lokasi Masuk</Text>
                    <Text style={styles.infoValue}>{data.check_in_location.address}</Text>
                  </View>
                </View>
              )}
              {(data.check_out_time || data.check_out) && (
                <View style={styles.infoRow}>
                  <MaterialIcons name="logout" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Jam Keluar</Text>
                    <Text style={styles.infoValue}>{data.check_out_time || data.check_out}</Text>
                  </View>
                </View>
              )}
              {data.check_out_location && (
                <View style={styles.infoRow}>
                  <MaterialIcons name="location-on" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Lokasi Keluar</Text>
                    <Text style={styles.infoValue}>{data.check_out_location.address}</Text>
                  </View>
                </View>
              )}
              {data.working_hours && (
                <View style={styles.infoRow}>
                  <MaterialIcons name="access-time" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Total Jam Kerja</Text>
                    <Text style={styles.infoValue}>{data.working_hours}</Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {(data.status === 'field_duty' || data.status === 'leave') && data.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Keterangan</Text>
              <View style={styles.descriptionBox}>
                <Text style={styles.descriptionText}>{data.description}</Text>
              </View>
            </View>
          )}

          {data.status === 'absent' && (
            <View style={styles.section}>
              <View style={styles.absentBox}>
                <MaterialIcons name="info" size={24} color={theme.colors.onSurfaceVariant} />
                <Text style={styles.absentText}>
                  Tidak ada catatan kehadiran pada tanggal ini
                </Text>
              </View>
            </View>
          )}

          {(data.check_in_photo || data.check_out_photo) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Foto Kehadiran</Text>
              <View style={styles.photoGrid}>
                {data.check_in_photo && (
                  <View style={styles.photoItem}>
                    <Text style={styles.photoLabel}>Foto Masuk</Text>
                    <TouchableOpacity 
                      onPress={() => handlePhotoPress(data.check_in_photo!)}
                      activeOpacity={0.8}
                      style={styles.photoContainer}>
                      <Image 
                        source={{uri: data.check_in_photo}} 
                        style={styles.photo}
                        resizeMode="contain"
                      />
                      <View style={styles.photoOverlay}>
                        <MaterialIcons name="zoom-in" size={20} color="#FFFFFF" />
                        <Text style={styles.photoOverlayText}>Tap untuk perbesar</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
                {data.check_out_photo && (
                  <View style={styles.photoItem}>
                    <Text style={styles.photoLabel}>Foto Keluar</Text>
                    <TouchableOpacity 
                      onPress={() => handlePhotoPress(data.check_out_photo!)}
                      activeOpacity={0.8}
                      style={styles.photoContainer}>
                      <Image 
                        source={{uri: data.check_out_photo}} 
                        style={styles.photo}
                        resizeMode="contain"
                      />
                      <View style={styles.photoOverlay}>
                        <MaterialIcons name="zoom-in" size={20} color="#FFFFFF" />
                        <Text style={styles.photoOverlayText}>Tap untuk perbesar</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          )}

          {data.notes && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Catatan</Text>
              <View style={styles.descriptionBox}>
                <Text style={styles.descriptionText}>{data.notes}</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Tutup modal">
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>

    {/* Photo Modal */}
    <Modal
      isVisible={photoModalVisible}
      animationIn="fadeIn"
      animationOut="fadeOut"
      backdropOpacity={0.9}
      onBackdropPress={closePhotoModal}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.photoModal}>
      <View style={styles.photoModalContainer}>
        <TouchableOpacity 
          style={styles.photoModalClose}
          onPress={closePhotoModal}
          activeOpacity={0.7}>
          <MaterialIcons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        {selectedPhoto && (
          <Image 
            source={{uri: selectedPhoto}} 
            style={styles.fullPhoto}
            resizeMode="contain"
          />
        )}
      </View>
    </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    maxHeight: '95%',
    minHeight: '95%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outlineVariant,
  },
  headerTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
    minHeight: 100,
  },
  content: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.lg,
    marginBottom: theme.spacing.lg,
  },
  statusText: {
    ...theme.typography.titleMedium,
    color: theme.colors.onPrimary,
    fontWeight: '700',
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
  },
  infoValue: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    fontWeight: '500',
  },
  descriptionBox: {
    backgroundColor: theme.colors.surfaceContainerHigh,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  descriptionText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    lineHeight: 22,
  },
  absentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surfaceContainerHigh,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  absentText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    flex: 1,
  },
  photoGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    flexWrap: 'wrap',
  },
  photoItem: {
    flex: 1,
    minWidth: 150,
  },
  photoContainer: {
    position: 'relative',
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  photoLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.sm,
  },
  photo: {
    width: '100%',
    height: 200,
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  photoOverlayText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  photoModal: {
    margin: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  photoModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullPhoto: {
    width: screenWidth,
    height: '80%',
    maxHeight: screenWidth * 1.5,
  },
  footer: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.outlineVariant,
  },
  closeButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  closeButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  loadingText: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.md,
  },
  errorContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  errorText: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  errorButton: {
    marginTop: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.lg,
  },
  errorButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
});

export default AttendanceDetailModal;
