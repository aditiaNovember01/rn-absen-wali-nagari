import {Platform, PermissionsAndroid, Linking} from 'react-native';
import Geolocation from '@react-native-community/geolocation';

interface PermissionResult {
  granted: boolean;
  message: string;
  needsSettings?: boolean;
}

interface PermissionStatus {
  location: 'granted' | 'denied' | 'never_ask_again' | 'unknown';
  camera: 'granted' | 'denied' | 'never_ask_again' | 'unknown';
}

class PermissionService {
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (Platform.OS === 'android') {
      Geolocation.setRNConfiguration({
        skipPermissionRequests: false,
        locationProvider: 'playServices',
      });
    } else {
      Geolocation.setRNConfiguration({
        skipPermissionRequests: false,
        authorizationLevel: 'whenInUse',
      });
    }

    this.initialized = true;
  }

  async checkAllPermissions(): Promise<PermissionStatus> {
    await this.initialize();

    if (Platform.OS === 'android') {
      try {
        const locationStatus = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        const cameraStatus = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );

        return {
          location: locationStatus ? 'granted' : 'denied',
          camera: cameraStatus ? 'granted' : 'denied',
        };
      } catch {
        return {
          location: 'unknown',
          camera: 'unknown',
        };
      }
    }

    return {
      location: 'granted',
      camera: 'granted',
    };
  }

  async requestAllPermissions(): Promise<PermissionResult> {
    try {
      await this.initialize();

      const currentStatus = await this.checkAllPermissions();
      
      if (currentStatus.location === 'granted' && currentStatus.camera === 'granted') {
        return {
          granted: true,
          message: 'Semua izin sudah diberikan',
        };
      }

      if (Platform.OS === 'android') {
        const permissions = [];
        
        if (currentStatus.location !== 'granted') {
          permissions.push(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        }
        
        if (currentStatus.camera !== 'granted') {
          permissions.push(PermissionsAndroid.PERMISSIONS.CAMERA);
        }

        if (permissions.length === 0) {
          return {
            granted: true,
            message: 'Semua izin sudah diberikan',
          };
        }

        const results = await PermissionsAndroid.requestMultiple(permissions as any);

        const locationResult = results[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
        const cameraResult = results[PermissionsAndroid.PERMISSIONS.CAMERA];

        const locationGranted = !permissions.includes(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION) || 
                               locationResult === PermissionsAndroid.RESULTS.GRANTED;
        const cameraGranted = !permissions.includes(PermissionsAndroid.PERMISSIONS.CAMERA) || 
                             cameraResult === PermissionsAndroid.RESULTS.GRANTED;

        const locationNeverAsk = locationResult === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;
        const cameraNeverAsk = cameraResult === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;

        if (locationNeverAsk || cameraNeverAsk) {
          return {
            granted: false,
            message: 'Izin ditolak permanen. Silakan aktifkan di pengaturan aplikasi.',
            needsSettings: true,
          };
        }

        if (!locationGranted) {
          return {
            granted: false,
            message: 'Izin lokasi diperlukan untuk absensi',
          };
        }

        if (!cameraGranted) {
          return {
            granted: false,
            message: 'Izin kamera diperlukan untuk foto absensi',
          };
        }

        return {
          granted: true,
          message: 'Semua izin berhasil diberikan',
        };
      }

      return new Promise(resolve => {
        Geolocation.requestAuthorization(
          () => resolve({
            granted: true,
            message: 'Izin lokasi berhasil diberikan',
          }),
          () => resolve({
            granted: false,
            message: 'Izin lokasi diperlukan untuk absensi',
          }),
        );
      });
    } catch {
      return {
        granted: false,
        message: 'Gagal meminta izin aplikasi',
      };
    }
  }

  async openAppSettings(): Promise<void> {
    try {
      await Linking.openSettings();
    } catch {
      throw new Error('Tidak dapat membuka pengaturan aplikasi');
    }
  }

  async checkLocationPermission(): Promise<boolean> {
    const status = await this.checkAllPermissions();
    return status.location === 'granted';
  }

  async checkCameraPermission(): Promise<boolean> {
    const status = await this.checkAllPermissions();
    return status.camera === 'granted';
  }

  async requestLocationPermissionOnly(): Promise<PermissionResult> {
    await this.initialize();

    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Izin Akses Lokasi',
            message: 'Aplikasi memerlukan akses lokasi untuk absensi dan validasi kehadiran',
            buttonPositive: 'Izinkan',
            buttonNegative: 'Tolak',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          return {
            granted: true,
            message: 'Izin lokasi berhasil diberikan',
          };
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          return {
            granted: false,
            message: 'Izin lokasi ditolak permanen. Silakan aktifkan di pengaturan.',
            needsSettings: true,
          };
        } else {
          return {
            granted: false,
            message: 'Izin lokasi diperlukan untuk absensi',
          };
        }
      } catch {
        return {
          granted: false,
          message: 'Gagal meminta izin lokasi',
        };
      }
    }

    return new Promise(resolve => {
      Geolocation.requestAuthorization(
        () => resolve({
          granted: true,
          message: 'Izin lokasi berhasil diberikan',
        }),
        () => resolve({
          granted: false,
          message: 'Izin lokasi diperlukan untuk absensi',
        }),
      );
    });
  }
}

export default new PermissionService();