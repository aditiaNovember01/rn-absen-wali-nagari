import messaging, {FirebaseMessagingTypes} from '@react-native-firebase/messaging';
import {API_CONFIG} from './api.config';
import authService from './authService';

class NotificationService {
  private fcmToken: string | null = null;

  /**
   * Initialize FCM and request permission
   */
  async initialize(): Promise<void> {
    try {
      // Register device for remote messages (required before getToken)
      await messaging().registerDeviceForRemoteMessages();

      // Request permission (iOS only, Android auto-granted)
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        console.log('FCM permission not granted');
        return;
      }

      // Get FCM token
      const token = await messaging().getToken();
      this.fcmToken = token;
      console.log('FCM Token:', token);

      // Send token to backend
      await this.sendTokenToBackend(token);

      // Listen for token refresh
      messaging().onTokenRefresh(async (newToken) => {
        this.fcmToken = newToken;
        console.log('FCM Token refreshed:', newToken);
        await this.sendTokenToBackend(newToken);
      });
    } catch (error) {
      console.error('FCM initialization error:', error);
    }
  }

  /**
   * Send FCM token to backend
   */
  private async sendTokenToBackend(token: string): Promise<void> {
    try {
      const authToken = await authService.getToken();
      if (!authToken) {
        console.log('No auth token, skipping FCM token send');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/notifications/update-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          fcm_token: token,
        }),
      });

      const data = await response.json();
      if (data.success) {
        console.log('FCM token sent to backend successfully');
      } else {
        console.error('Failed to send FCM token:', data.message);
      }
    } catch (error) {
      console.error('Error sending FCM token to backend:', error);
    }
  }

  /**
   * Setup foreground message handler
   */
  setupForegroundHandler(
    callback: (message: FirebaseMessagingTypes.RemoteMessage) => void
  ): () => void {
    return messaging().onMessage(callback);
  }

  /**
   * Setup notification opened handler (background/quit state)
   */
  setupNotificationOpenedHandler(
    callback: (message: FirebaseMessagingTypes.RemoteMessage | null) => void
  ): () => void {
    return messaging().onNotificationOpenedApp(callback);
  }

  /**
   * Get initial notification (app opened from quit state)
   */
  async getInitialNotification(): Promise<FirebaseMessagingTypes.RemoteMessage | null> {
    return await messaging().getInitialNotification();
  }

  /**
   * Get current FCM token
   */
  getFCMToken(): string | null {
    return this.fcmToken;
  }

  /**
   * Delete FCM token (on logout)
   */
  async deleteToken(): Promise<void> {
    try {
      await messaging().deleteToken();
      this.fcmToken = null;
      console.log('FCM token deleted');
    } catch (error) {
      console.error('Error deleting FCM token:', error);
    }
  }
}

export default new NotificationService();
