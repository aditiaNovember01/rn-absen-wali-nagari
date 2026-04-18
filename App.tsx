import React, {useEffect, useState, useCallback} from 'react';
import {StatusBar, ActivityIndicator, View, StyleSheet, Alert} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {RootNavigator} from './src/navigation';
import {LoginScreen} from './src/screens/Auth';
import authService from './src/services/authService';
import permissionService from './src/services/permissionService';
import {theme} from './src/theme';

const App = (): React.JSX.Element => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionsGranted, setPermissionsGranted] = useState(false);

  const initializeApp = useCallback(async () => {
    try {
      const permissionResult = await permissionService.requestAllPermissions();
      
      if (!permissionResult.granted) {
        if (permissionResult.needsSettings) {
          Alert.alert(
            'Izin Diperlukan',
            permissionResult.message,
            [
              {
                text: 'Keluar',
                style: 'cancel',
                onPress: () => {
                  setIsLoading(false);
                  return;
                },
              },
              {
                text: 'Buka Pengaturan',
                onPress: async () => {
                  try {
                    await permissionService.openAppSettings();
                    setTimeout(() => initializeApp(), 1000);
                  } catch {
                    Alert.alert('Error', 'Tidak dapat membuka pengaturan');
                  }
                },
              },
            ],
          );
        } else {
          Alert.alert(
            'Izin Diperlukan',
            permissionResult.message + '. Aplikasi memerlukan izin untuk berfungsi dengan baik.',
            [
              {
                text: 'Keluar',
                style: 'cancel',
                onPress: () => {
                  setIsLoading(false);
                  return;
                },
              },
              {
                text: 'Coba Lagi',
                onPress: () => initializeApp(),
              },
            ],
          );
        }
        return;
      }

      setPermissionsGranted(true);
      
      const authenticated = await authService.isAuthenticated();
      setIsAuthenticated(authenticated);
    } catch {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={theme.colors.background}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!permissionsGranted) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={theme.colors.background}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
      />
      {isAuthenticated ? (
        <RootNavigator onLogout={handleLogout} />
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
  },
});

export default App;
