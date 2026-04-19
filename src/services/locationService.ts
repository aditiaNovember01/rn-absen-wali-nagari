import Geolocation from '@react-native-community/geolocation';
import {Platform, PermissionsAndroid} from 'react-native';
import {API_CONFIG} from './api.config';
import authService from './authService';

interface LocationCoords {
  latitude: number;
  longitude: number;
  accuracy: number;
}

interface LocationResult {
  success: boolean;
  coords?: LocationCoords;
  error?: string;
}

interface OfficeLocation {
  latitude: number;
  longitude: number;
  radius: number;
  name: string;
}

interface OfficeLocationResponse {
  success: boolean;
  data?: OfficeLocation;
  message?: string;
}

class LocationService {
  private initialized = false;
  private officeLocation: OfficeLocation | null = null;
  private abortControllers: Map<string, AbortController> = new Map();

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

  private createAbortController(key: string): AbortController {
    const existing = this.abortControllers.get(key);
    if (existing) {
      existing.abort();
    }
    
    const controller = new AbortController();
    this.abortControllers.set(key, controller);
    return controller;
  }

  private clearAbortController(key: string): void {
    this.abortControllers.delete(key);
  }

  async getOfficeLocation(): Promise<OfficeLocationResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/office/location`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      
      if (data.success && data.data) {
        this.officeLocation = data.data;
        return {
          success: true,
          data: data.data,
          message: data.message || 'Lokasi kantor berhasil dimuat',
        };
      }
      
      return {
        success: false,
        message: data.message || 'Gagal mendapatkan lokasi kantor',
      };
    } catch {
      return {
        success: false,
        message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      };
    }
  }

  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Izin Akses Lokasi',
            message: 'Aplikasi memerlukan akses lokasi untuk absensi',
            buttonPositive: 'Izinkan',
            buttonNegative: 'Tolak',
          },
        );
        
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          return true;
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          return false;
        } else {
          return false;
        }
      } catch {
        return false;
      }
    }

    return new Promise(resolve => {
      Geolocation.requestAuthorization(
        () => resolve(true),
        () => resolve(false),
      );
    });
  }

  async checkPermissionStatus(): Promise<string> {
    if (Platform.OS === 'android') {
      try {
        const result = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        return result ? 'granted' : 'denied';
      } catch {
        return 'denied';
      }
    }
    return 'granted';
  }

  async getCurrentLocation(): Promise<LocationResult> {
    try {
      await this.initialize();

      const hasPermission = await this.checkPermissionStatus();
      if (hasPermission === 'denied') {
        return {
          success: false,
          error: 'Izin lokasi belum diberikan. Silakan restart aplikasi dan berikan izin lokasi.',
        };
      }

      return this.getCurrentLocationWithRetry();
    } catch {
      return {
        success: false,
        error: 'Gagal mendapatkan lokasi. Silakan coba lagi.',
      };
    }
  }

  private async getCurrentLocationWithRetry(retryCount = 0): Promise<LocationResult> {
    const maxRetries = 3;
    const timeouts = [15000, 25000, 30000];
    const maxAges = [10000, 30000, 60000];
    const requestKey = `getCurrentLocation_${Date.now()}_${Math.random()}`;

    return new Promise(resolve => {
      const controller = this.createAbortController(requestKey);
      const currentTimeout = timeouts[retryCount] || timeouts[timeouts.length - 1];
      const currentMaxAge = maxAges[retryCount] || maxAges[maxAges.length - 1];

      const timeoutId = setTimeout(() => {
        controller.abort();
        this.clearAbortController(requestKey);
        resolve({
          success: false,
          error: 'Waktu permintaan lokasi habis. Pindah ke area terbuka dan coba lagi.',
        });
      }, currentTimeout + 1000);

      if (controller.signal.aborted) {
        clearTimeout(timeoutId);
        this.clearAbortController(requestKey);
        resolve({
          success: false,
          error: 'Permintaan lokasi dibatalkan',
        });
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          clearTimeout(timeoutId);
          this.clearAbortController(requestKey);
          
          if (!controller.signal.aborted) {
            resolve({
              success: true,
              coords: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
              },
            });
          }
        },
        async error => {
          clearTimeout(timeoutId);
          
          if (controller.signal.aborted) {
            this.clearAbortController(requestKey);
            return;
          }

          let errorMessage = 'Gagal mendapatkan lokasi Anda';
          
          if (error.code === 1) {
            errorMessage = 'Izin lokasi ditolak. Silakan restart aplikasi dan berikan izin lokasi di pengaturan.';
            this.clearAbortController(requestKey);
            resolve({
              success: false,
              error: errorMessage,
            });
            return;
          } else if (error.code === 2) {
            errorMessage = 'Layanan GPS tidak tersedia. Pastikan GPS aktif dan coba lagi.';
          } else if (error.code === 3) {
            errorMessage = 'Waktu permintaan lokasi habis. Pindah ke area terbuka dan coba lagi.';
          }

          if (retryCount < maxRetries && (error.code === 2 || error.code === 3)) {
            const retryDelay = 1000 * (retryCount + 1);
            const retryTimeoutId = setTimeout(async () => {
              if (!controller.signal.aborted) {
                const retryResult = await this.getCurrentLocationWithRetry(retryCount + 1);
                this.clearAbortController(requestKey);
                resolve(retryResult);
              } else {
                this.clearAbortController(requestKey);
              }
            }, retryDelay);

            controller.signal.addEventListener('abort', () => {
              clearTimeout(retryTimeoutId);
            });
          } else {
            this.clearAbortController(requestKey);
            resolve({
              success: false,
              error: errorMessage,
            });
          }
        },
        {
          enableHighAccuracy: retryCount === 0,
          timeout: currentTimeout,
          maximumAge: currentMaxAge,
          distanceFilter: 0,
        },
      );
    });
  }

  async getCurrentLocationFallback(): Promise<LocationResult> {
    try {
      await this.initialize();

      const hasPermission = await this.checkPermissionStatus();
      if (hasPermission === 'denied') {
        return {
          success: false,
          error: 'Izin lokasi belum diberikan. Silakan restart aplikasi dan berikan izin lokasi.',
        };
      }

      const requestKey = `getCurrentLocationFallback_${Date.now()}_${Math.random()}`;
      return new Promise(resolve => {
        const controller = this.createAbortController(requestKey);

        const timeoutId = setTimeout(() => {
          controller.abort();
          this.clearAbortController(requestKey);
          resolve({
            success: false,
            error: 'Tidak dapat mendapatkan lokasi. Coba lagi nanti.',
          });
        }, 11000);

        if (controller.signal.aborted) {
          clearTimeout(timeoutId);
          this.clearAbortController(requestKey);
          resolve({
            success: false,
            error: 'Permintaan lokasi dibatalkan',
          });
          return;
        }

        Geolocation.getCurrentPosition(
          position => {
            clearTimeout(timeoutId);
            this.clearAbortController(requestKey);
            
            if (!controller.signal.aborted) {
              resolve({
                success: true,
                coords: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  accuracy: position.coords.accuracy,
                },
              });
            }
          },
          error => {
            clearTimeout(timeoutId);
            this.clearAbortController(requestKey);
            
            if (controller.signal.aborted) {
              return;
            }

            let errorMessage = 'Gagal mendapatkan lokasi dengan akurasi rendah';
            
            if (error.code === 1) {
              errorMessage = 'Izin lokasi ditolak. Silakan restart aplikasi dan berikan izin lokasi.';
            } else if (error.code === 2) {
              errorMessage = 'Layanan lokasi tidak tersedia. Periksa pengaturan lokasi perangkat.';
            } else if (error.code === 3) {
              errorMessage = 'Tidak dapat mendapatkan lokasi. Coba lagi nanti.';
            }

            resolve({
              success: false,
              error: errorMessage,
            });
          },
          {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 60000,
          },
        );
      });
    } catch {
      return {
        success: false,
        error: 'Gagal mendapatkan lokasi. Silakan coba lagi.',
      };
    }
  }

  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  async validateLocationWithOffice(
    userLat: number,
    userLon: number,
  ): Promise<{
    isValid: boolean;
    distance: number;
    officeName: string;
    allowedRadius: number;
  }> {
    if (!this.officeLocation) {
      const officeResponse = await this.getOfficeLocation();
      if (!officeResponse.success || !officeResponse.data) {
        return {
          isValid: false,
          distance: 0,
          officeName: 'Lokasi kantor tidak tersedia',
          allowedRadius: 0,
        };
      }
    }

    const office = this.officeLocation!;
    const distance = this.calculateDistance(
      userLat,
      userLon,
      office.latitude,
      office.longitude,
    );

    return {
      isValid: distance <= office.radius,
      distance: Math.round(distance),
      officeName: office.name,
      allowedRadius: office.radius,
    };
  }

  getOfficeLocationCache(): OfficeLocation | null {
    return this.officeLocation;
  }

  clearOfficeLocationCache(): void {
    this.officeLocation = null;
  }

  cancelAllRequests(): void {
    this.abortControllers.forEach(controller => {
      controller.abort();
    });
    this.abortControllers.clear();
  }
}

export default new LocationService();
