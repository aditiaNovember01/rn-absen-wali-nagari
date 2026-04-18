import React from 'react';
import {View, StyleSheet} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface TabIconProps {
  name: string;
  isFocused: boolean;
}

const getIconName = (routeName: string): string => {
  switch (routeName) {
    case 'Absen':
      return 'camera-alt';
    case 'Dinas':
      return 'work';
    case 'Rekap':
      return 'assessment';
    case 'Izin':
      return 'event-note';
    case 'Profil':
      return 'person';
    default:
      return 'circle';
  }
};

const TabIcon: React.FC<TabIconProps> = ({name, isFocused}) => {
  const iconName = getIconName(name);
  
  return (
    <View style={styles.container}>
      <MaterialIcons
        name={iconName}
        size={24}
        color={isFocused ? theme.colors.primary : theme.colors.onSurfaceVariant}
      />
      {isFocused && <View style={styles.activeDot} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  activeDot: {
    width: 14,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.secondaryContainer,
    marginTop: theme.spacing.xs,
  },
});

export default TabIcon;
