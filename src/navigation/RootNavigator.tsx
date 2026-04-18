import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {RootStackParamList} from '../types';
import MainTabNavigator from './MainTabNavigator';
import {CameraScreen} from '../screens/Absen';

const Stack = createNativeStackNavigator<RootStackParamList>();

interface RootNavigatorProps {
  onLogout: () => void;
}

const RootNavigator: React.FC<RootNavigatorProps> = ({onLogout}) => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="MainTabs">
          {(props) => <MainTabNavigator {...props} onLogout={onLogout} />}
        </Stack.Screen>
        <Stack.Screen 
          name="CameraScreen" 
          component={CameraScreen}
          options={{
            presentation: 'fullScreenModal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
