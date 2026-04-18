import {Camera} from 'react-native-vision-camera';
import {Platform, PermissionsAndroid, Linking} from 'react-native';

interface CameraPermissionResult {
  granted: boolean;
  canAskAgain: boolean;
}

class CameraService {
  async requestPermission(): Promise<CameraPermissionResult> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Izin Akses Kamera',
            message: 'Aplikasi memerlukan akses kamera untuk foto absensi',
            buttonPositive: 'Izinkan',
            buttonNegative: 'Tolak',
          },
        );

        return {
          granted: granted === PermissionsAndroid.RESULTS.GRANTED,
          canAskAgain: granted !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN,
        };
      } catch {
        return {granted: false, canAskAgain: false};
      }
    }

    const permission = await Camera.requestCameraPermission();
    return {
      granted: permission === 'granted',
      canAskAgain: permission !== 'denied',
    };
  }

  async checkPermission(): Promise<boolean> {
    const permission = await Camera.getCameraPermissionStatus();
    return permission === 'granted';
  }

  async openSettings(): Promise<void> {
    await Linking.openSettings();
  }
}

export default new CameraService();
