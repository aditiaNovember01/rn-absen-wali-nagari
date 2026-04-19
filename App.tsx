import React, {useEffect, useState, useCallback} from 'react';
import {StatusBar, ActivityIndicator, View, StyleSheet} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {RootNavigator} from './src/navigation';
import {LoginScreen} from './src/screens/Auth';
import {SplashScreen} from './src/screens/Auth/SplashScreen';
import {CustomAlert} from './src/components/common';
import authService from './src/services/authService';
import permissionService from './src/services/permissionService';
import notificationService from './src/services/notificationService';
import {useAlert} from './src/hooks/useAlert';
import {theme} from './src/theme';

const App = (): React.JSX.Element => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const initializeNotifications = useCallback(async () => {
    try {
      await notificationService.initialize();
      
      notificationService.setupForegroundHandler((message) => {
        const title = message.notification?.title || 'Notifikasi';
        const body = message.notification?.body || '';
        
        showAlert({
          title,
          message: body,
          type: 'success',
        });
      });

      notificationService.setupNotificationOpenedHandler(() => {
        // Handle notification opened
      });

      await notificationService.getInitialNotification();
    } catch {
      // Notification initialization failed
    }
  }, [showAlert]);

  const initializeApp = useCallback(async () => {
    try {
      const permissionResult = await permissionService.requestAllPermissions();
      
      if (!permissionResult.granted) {
        if (permissionResult.needsSettings) {
          showAlert({
            title: 'Izin Diperlukan',
            message: permissionResult.message,
            type: 'confirm',
            confirmText: 'Buka Pengaturan',
            cancelText: 'Keluar',
            onConfirm: async () => {
              try {
                await permissionService.openAppSettings();
                setTimeout(() => initializeApp(), 1000);
              } catch {
                showAlert({
                  title: 'Error',
                  message: 'Tidak dapat membuka pengaturan',
                  type: 'error',
                });
              }
            },
            onCancel: () => {
              setIsLoading(false);
            },
          });
        } else {
          showAlert({
            title: 'Izin Diperlukan',
            message: permissionResult.message + '. Aplikasi memerlukan izin untuk berfungsi dengan baik.',
            type: 'confirm',
            confirmText: 'Coba Lagi',
            cancelText: 'Keluar',
            onConfirm: () => initializeApp(),
            onCancel: () => {
              setIsLoading(false);
            },
          });
        }
        return;
      }

      setPermissionsGranted(true);
      
      const authenticated = await authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      
      // Initialize Firebase Cloud Messaging
      if (authenticated) {
        await initializeNotifications();
      }
    } catch {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, [initializeNotifications, showAlert]);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    initializeNotifications();
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
  };

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={theme.colors.primary}
        />
        <SplashScreen onFinish={handleSplashFinish} />
      </SafeAreaProvider>
    );
  }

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
      
      {alertConfig && (
        <CustomAlert
          visible={visible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
        />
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
