import messaging from '@react-native-firebase/messaging';
import {Platform, PermissionsAndroid} from 'react-native';
import {API_CONFIG} from './api.config';
import authService from './authService';

class NotificationService {
  private fcmToken: string | null = null;

  async initialize(): Promise<void> {
    try {
      // Request permission for iOS
      if (Platform.OS === 'ios') {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (!enabled) {
          return;
        }
      }

      // Request permission for Android 13+
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          return;
        }
      }

      // Get FCM token
      await this.getFCMToken();

      // Listen for token refresh
      messaging().onTokenRefresh(token => {
        this.fcmToken = token;
        this.sendTokenToBackend(token);
      });
    } catch {
      // Notification initialization failed
    }
  }

  async getFCMToken(): Promise<string | null> {
    try {
      const token = await messaging().getToken();
      this.fcmToken = token;
      
      // Send token to backend
      await this.sendTokenToBackend(token);
      
      return token;
    } catch {
      return null;
    }
  }

  async sendTokenToBackend(token: string): Promise<void> {
    try {
      const authToken = await authService.getToken();
      
      if (!authToken) {
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/notifications/update-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ fcm_token: token }),
      });

      await response.json();
    } catch {
      // Failed to send token to backend
    }
  }

  async deleteToken(): Promise<void> {
    try {
      await messaging().deleteToken();
      this.fcmToken = null;
    } catch {
      // Failed to delete token
    }
  }

  getToken(): string | null {
    return this.fcmToken;
  }

  setupForegroundHandler(callback: (message: any) => void): () => void {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      callback(remoteMessage);
    });

    return unsubscribe;
  }

  async getInitialNotification(): Promise<any> {
    try {
      const remoteMessage = await messaging().getInitialNotification();
      if (remoteMessage) {
        return remoteMessage;
      }
      return null;
    } catch {
      return null;
    }
  }

  setupNotificationOpenedHandler(callback: (message: any) => void): () => void {
    const unsubscribe = messaging().onNotificationOpenedApp(remoteMessage => {
      callback(remoteMessage);
    });

    return unsubscribe;
  }
}

export default new NotificationService();
