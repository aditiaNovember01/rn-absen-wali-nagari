import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking} from 'react-native';
import Modal from 'react-native-modal';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface DetailModalProps {
  visible: boolean;
  onClose: () => void;
  data: {
    id: string;
    date: string;
    start_date: string;
    end_date: string;
    total_days: number;
    title?: string;
    destination?: string;
    purpose?: string;
    type?: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    document_url?: string;
    submitted_at: string;
  } | null;
  type: 'duty' | 'leave';
}

const DetailModal: React.FC<DetailModalProps> = ({
  visible,
  onClose,
  data,
  type,
}) => {
  if (!data) return null;

  const getStatusConfig = () => {
    switch (data.status) {
      case 'pending':
        return {
          label: 'Menunggu Persetujuan',
          color: theme.colors.secondaryContainer,
          textColor: theme.colors.onSurface,
          icon: 'schedule',
        };
      case 'approved':
        return {
          label: 'Disetujui',
          color: '#a3f69c',
          textColor: theme.colors.onSurface,
          icon: 'check-circle',
        };
      case 'rejected':
        return {
          label: 'Ditolak',
          color: theme.colors.tertiaryFixed,
          textColor: theme.colors.onSurface,
          icon: 'cancel',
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

  const handleDownloadDocument = () => {
    if (data.document_url) {
      Linking.openURL(data.document_url);
    }
  };

  const getTypeLabel = (typeValue?: string) => {
    switch (typeValue) {
      case 'sakit':
        return 'Sakit';
      case 'izin':
        return 'Izin';
      case 'cuti':
        return 'Cuti';
      default:
        return typeValue;
    }
  };

  return (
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
          <Text style={styles.headerTitle}>
            {type === 'duty' ? 'Detail Dinas Luar' : 'Detail Izin & Cuti'}
          </Text>
          <TouchableOpacity 
            onPress={onClose} 
            disabled={false}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{disabled: false}}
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
              color={statusConfig.textColor}
            />
            <Text style={[styles.statusText, {color: statusConfig.textColor}]}>
              {statusConfig.label}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informasi Periode</Text>
            <View style={styles.infoRow}>
              <MaterialIcons name="event" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Tanggal Mulai</Text>
                <Text style={styles.infoValue}>{formatDate(data.start_date)}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <MaterialIcons name="event" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Tanggal Selesai</Text>
                <Text style={styles.infoValue}>{formatDate(data.end_date)}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <MaterialIcons name="today" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Total Hari</Text>
                <Text style={styles.infoValue}>{data.total_days} hari</Text>
              </View>
            </View>
          </View>

          {type === 'duty' && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Detail Dinas</Text>
                <View style={styles.infoRow}>
                  <MaterialIcons name="place" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Tujuan Dinas</Text>
                    <Text style={styles.infoValue}>{data.destination}</Text>
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <MaterialIcons name="description" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Maksud & Tujuan</Text>
                    <Text style={styles.infoValue}>{data.purpose}</Text>
                  </View>
                </View>
              </View>
            </>
          )}

          {type === 'leave' && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Detail Izin</Text>
                <View style={styles.infoRow}>
                  <MaterialIcons name="category" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Jenis</Text>
                    <Text style={styles.infoValue}>{getTypeLabel(data.type)}</Text>
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <MaterialIcons name="description" size={20} color={theme.colors.primary} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Alasan/Keterangan</Text>
                    <Text style={styles.infoValue}>{data.reason}</Text>
                  </View>
                </View>
              </View>
            </>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informasi Pengajuan</Text>
            <View style={styles.infoRow}>
              <MaterialIcons name="access-time" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Tanggal Pengajuan</Text>
                <Text style={styles.infoValue}>{data.date}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <MaterialIcons name="fingerprint" size={20} color={theme.colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>ID Pengajuan</Text>
                <Text style={styles.infoValue}>#{data.id}</Text>
              </View>
            </View>
          </View>

          {data.document_url && (
            <TouchableOpacity
              style={styles.downloadButton}
              onPress={handleDownloadDocument}
              disabled={false}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{disabled: false}}
              accessibilityLabel="Unduh dokumen">
              <MaterialIcons name="download" size={20} color={theme.colors.onPrimary} />
              <Text style={styles.downloadButtonText}>Unduh Dokumen</Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            disabled={false}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{disabled: false}}
            accessibilityLabel="Tutup modal">
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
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
    maxHeight: '90%',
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
  },
  content: {
    padding: theme.spacing.lg,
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
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  downloadButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.outlineVariant,
  },
  closeButton: {
    backgroundColor: theme.colors.surfaceContainerHigh,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  closeButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
  },
});

export default DetailModal;
