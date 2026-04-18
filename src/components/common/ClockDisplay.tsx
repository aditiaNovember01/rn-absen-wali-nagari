import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {theme} from '../../theme';

const ClockDisplay: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getWIBTime = (date: Date) => {
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const wibOffset = 7 * 60 * 60000;
    return new Date(utc + wibOffset);
  };

  const formatTime = (date: Date) => {
    const wibTime = getWIBTime(date);
    const hours = wibTime.getHours().toString().padStart(2, '0');
    const minutes = wibTime.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const formatDate = (date: Date) => {
    const wibTime = getWIBTime(date);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    
    const dayName = days[wibTime.getDay()];
    const day = wibTime.getDate();
    const month = months[wibTime.getMonth()];
    const year = wibTime.getFullYear();
    
    return `${dayName}, ${day} ${month} ${year}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.timeContainer}>
        <Text style={styles.time}>{formatTime(time)}</Text>
        <Text style={styles.wib}>WIB</Text>
      </View>
      <Text style={styles.date}>{formatDate(time)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.xs,
  },
  time: {
    ...theme.typography.displayLarge,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  wib: {
    ...theme.typography.titleLarge,
    color: theme.colors.primary,
    fontWeight: '600',
    marginTop: theme.spacing.sm,
  },
  date: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.xs,
  },
});

export default ClockDisplay;
