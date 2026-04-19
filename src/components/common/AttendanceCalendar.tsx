import React from 'react';
import {StyleSheet} from 'react-native';
import {Calendar} from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface AttendanceCalendarProps {
  markedDates: {[key: string]: any};
  onDayPress?: (day: any) => void;
  currentMonth?: string;
  onMonthChange?: (month: any) => void;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  markedDates,
  onDayPress,
  currentMonth,
  onMonthChange,
}) => {
  return (
    <Calendar
      current={currentMonth}
      markedDates={markedDates}
      onDayPress={onDayPress}
      onMonthChange={onMonthChange}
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
      hideExtraDays={true}
      enableSwipeMonths={true}
    />
  );
};

const styles = StyleSheet.create({
  calendar: {
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
  },
});

export default AttendanceCalendar;
