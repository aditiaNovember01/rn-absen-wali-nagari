import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {MainTabParamList} from '../types';
import AbsenScreen from '../screens/Absen/AbsenScreen';
import DinasScreen from '../screens/Dinas/DinasScreen';
import RekapScreen from '../screens/Rekap/RekapScreen';
import IzinScreen from '../screens/Izin/IzinScreen';
import ProfilScreen from '../screens/Profil/ProfilScreen';
import CustomTabBar from '../components/navigation/CustomTabBar';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface MainTabNavigatorProps {
  onLogout: () => void;
}

const ProfilScreenWrapper = React.memo<{onLogout: () => void}>(({onLogout}) => {
  return <ProfilScreen onLogout={onLogout} />;
});

ProfilScreenWrapper.displayName = 'ProfilScreenWrapper';

const MainTabNavigator: React.FC<MainTabNavigatorProps> = ({onLogout}) => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen name="Absen" component={AbsenScreen} />
      <Tab.Screen name="Dinas" component={DinasScreen} />
      <Tab.Screen name="Rekap" component={RekapScreen} />
      <Tab.Screen name="Izin" component={IzinScreen} />
      <Tab.Screen name="Profil">
        {() => <ProfilScreenWrapper onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
