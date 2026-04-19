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

// Move component definitions outside of render
const ProfilScreenWrapper: React.FC<{onLogout: () => void; navigation: any}> = ({
  onLogout,
  navigation,
}) => <ProfilScreen onLogout={onLogout} navigation={navigation} />;

const DinasScreenWrapper: React.FC<{navigation: any}> = ({navigation}) => (
  <DinasScreen navigation={navigation} />
);

const RekapScreenWrapper: React.FC<{navigation: any}> = ({navigation}) => (
  <RekapScreen navigation={navigation} />
);

const IzinScreenWrapper: React.FC<{navigation: any}> = ({navigation}) => (
  <IzinScreen navigation={navigation} />
);

const MainTabNavigator: React.FC<MainTabNavigatorProps> = ({onLogout}) => {
  // Create a memoized version of ProfilScreen with onLogout prop
  const ProfilScreenWithLogout = React.useCallback(
    (props: any) => (
      <ProfilScreenWrapper onLogout={onLogout} navigation={props.navigation} />
    ),
    [onLogout]
  );

  const DinasScreenWithNavigation = React.useCallback(
    (props: any) => <DinasScreenWrapper navigation={props.navigation} />,
    []
  );

  const RekapScreenWithNavigation = React.useCallback(
    (props: any) => <RekapScreenWrapper navigation={props.navigation} />,
    []
  );

  const IzinScreenWithNavigation = React.useCallback(
    (props: any) => <IzinScreenWrapper navigation={props.navigation} />,
    []
  );

  const renderTabBar = React.useCallback(
    (props: any) => <CustomTabBar {...props} />,
    []
  );

  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen name="Absen" component={AbsenScreen} />
      <Tab.Screen name="Dinas" children={DinasScreenWithNavigation} />
      <Tab.Screen name="Rekap" children={RekapScreenWithNavigation} />
      <Tab.Screen name="Izin" children={IzinScreenWithNavigation} />
      <Tab.Screen name="Profil" children={ProfilScreenWithLogout} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
