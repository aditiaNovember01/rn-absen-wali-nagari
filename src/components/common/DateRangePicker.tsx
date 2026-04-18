import React, {useState} from 'react';
import {View, Text, StyleSheet, Modal, TouchableOpacity} from 'react-native';
import {Calendar} from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface DateRangePickerProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (startDate: string, endDate: string, totalDays: number) => void;
  minDate?: string;
  title?: string;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  visible,
  onClose,
  onConfirm,
  minDate,
  title = 'Pilih Periode Dinas',
}) => {
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  const handleDayPress = (day: any) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day.dateString);
      setEndDate(null);
    } else {
      if (day.dateString < startDate) {
        setStartDate(day.dateString);
        setEndDate(null);
      } else {
        setEndDate(day.dateString);
      }
    }
  };

  const getMarkedDates = () => {
    const marked: {[key: string]: any} = {};

    if (startDate) {
      marked[startDate] = {
        startingDay: true,
        color: theme.colors.primaryContainer,
        textColor: theme.colors.onPrimary,
      };
    }

    if (startDate && endDate) {
      marked[startDate] = {
        startingDay: true,
        color: theme.colors.primaryContainer,
        textColor: theme.colors.onPrimary,
      };
      marked[endDate] = {
        endingDay: true,
        color: theme.colors.primaryContainer,
        textColor: theme.colors.onPrimary,
      };

      const start = new Date(startDate);
      const end = new Date(endDate);
      const current = new Date(start);
      current.setDate(current.getDate() + 1);

      while (current < end) {
        const dateString = current.toISOString().split('T')[0];
        marked[dateString] = {
          color: theme.colors.primaryFixed,
          textColor: theme.colors.onSurface,
        };
        current.setDate(current.getDate() + 1);
      }
    }

    return marked;
  };

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleConfirm = () => {
    if (startDate && endDate) {
      const totalDays = calculateDays();
      onConfirm(startDate, endDate, totalDays);
      setStartDate(null);
      setEndDate(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setStartDate(null);
    setEndDate(null);
    onClose();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    };
    return date.toLocaleDateString('id-ID', options);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity 
              onPress={handleCancel}
              disabled={false}
              accessibilityRole="button"
              accessibilityState={{disabled: false}}
              accessibilityLabel="Tutup pemilih tanggal">
              <MaterialIcons
                name="close"
                size={24}
                color={theme.colors.onSurface}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.infoContainer}>
            {startDate && !endDate && (
              <Text style={styles.infoText}>
                Pilih tanggal selesai dinas
              </Text>
            )}
            {startDate && endDate && (
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedLabel}>Periode Dinas:</Text>
                <Text style={styles.selectedDate}>
                  {formatDate(startDate)} - {formatDate(endDate)}
                </Text>
                <Text style={styles.selectedDays}>
                  Total: {calculateDays()} hari
                </Text>
              </View>
            )}
          </View>

          <Calendar
            minDate={minDate || new Date().toISOString().split('T')[0]}
            markedDates={getMarkedDates()}
            onDayPress={handleDayPress}
            markingType="period"
            renderArrow={(direction) => (
              <MaterialIcons
                name={direction === 'left' ? 'chevron-left' : 'chevron-right'}
                size={24}
                color={theme.colors.primary}
              />
            )}
            theme={{
              backgroundColor: theme.colors.surfaceContainerLowest,
              calendarBackground: theme.colors.surfaceContainerLowest,
              textSectionTitleColor: theme.colors.onSurfaceVariant,
              selectedDayBackgroundColor: theme.colors.primaryContainer,
              selectedDayTextColor: theme.colors.onPrimary,
              todayTextColor: theme.colors.primary,
              dayTextColor: theme.colors.onSurface,
              textDisabledColor: theme.colors.surfaceContainerHigh,
              dotColor: theme.colors.primary,
              selectedDotColor: theme.colors.onPrimary,
              arrowColor: theme.colors.primary,
              monthTextColor: theme.colors.onSurface,
              textDayFontFamily: 'PlusJakartaSans-VariableFont_wght',
              textMonthFontFamily: 'PlusJakartaSans-VariableFont_wght',
              textDayHeaderFontFamily: 'PlusJakartaSans-VariableFont_wght',
              textDayFontWeight: '400',
              textMonthFontWeight: '700',
              textDayHeaderFontWeight: '600',
              textDayFontSize: 14,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 12,
            }}
            style={styles.calendar}
          />

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
              disabled={false}
              accessibilityRole="button"
              accessibilityState={{disabled: false}}
              accessibilityLabel="Batal pemilihan tanggal">
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmButton,
                (!startDate || !endDate) && styles.disabledButton,
              ]}
              onPress={handleConfirm}
              disabled={!!(!startDate || !endDate)}
              accessibilityRole="button"
              accessibilityState={{disabled: !!(!startDate || !endDate)}}
              accessibilityLabel="Konfirmasi pemilihan tanggal">
              <Text style={styles.confirmButtonText}>Konfirmasi</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    width: '90%',
    maxWidth: 400,
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  infoContainer: {
    minHeight: 60,
    marginBottom: theme.spacing.sm,
  },
  infoText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  selectedInfo: {
    backgroundColor: theme.colors.primaryFixed,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  selectedLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurface,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  selectedDate: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
  },
  selectedDays: {
    ...theme.typography.bodyMedium,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  calendar: {
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  button: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  confirmButton: {
    backgroundColor: theme.colors.primaryContainer,
  },
  disabledButton: {
    opacity: 0.5,
  },
  cancelButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
  },
  confirmButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
});

export default DateRangePicker;
