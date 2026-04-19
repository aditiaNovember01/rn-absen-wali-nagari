import {useState, useEffect, useRef, useCallback} from 'react';
import locationService from '../services/locationService';
import permissionService from '../services/permissionService';

interface LocationCoords {
  latitude: number;
  longitude: number;
  accuracy: number;
}

interface UseLocationReturn {
  location: LocationCoords | null;
  loading: boolean;
  error: string | null;
  isWithinRadius: boolean;
  distance: number;
  officeName: string;
  allowedRadius: number;
  hasPermission: boolean;
  refreshLocation: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
}

interface UseLocationOptions {
  autoFetch?: boolean;
}

export const useLocation = (options: UseLocationOptions = {}): UseLocationReturn => {
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isWithinRadius, setIsWithinRadius] = useState(false);
  const [distance, setDistance] = useState(0);
  const [officeName, setOfficeName] = useState('');
  const [allowedRadius, setAllowedRadius] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);
  const lastFetchTime = useRef<number>(0);
  const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef<boolean>(true);
  const isRefreshing = useRef<boolean>(false);

  const fetchLocation = useCallback(async () => {
    // Prevent multiple simultaneous fetches
    if (isRefreshing.current) {
      return;
    }

    if (!hasPermission) {
      if (isMounted.current) {
        setError('Izin lokasi belum diberikan. Silakan berikan izin lokasi terlebih dahulu.');
      }
      return;
    }

    const now = Date.now();
    if (now - lastFetchTime.current < 2000) {
      return;
    }
    lastFetchTime.current = now;

    isRefreshing.current = true;
    
    if (isMounted.current) {
      setLoading(true);
      setError(null);
    }

    try {
      // Fetch office location first to ensure we have latest data
      const officeResponse = await locationService.getOfficeLocation();
      
      if (!officeResponse.success) {
        throw new Error(officeResponse.message || 'Gagal mendapatkan data kantor');
      }
      
      let locationResult = await locationService.getCurrentLocation();

      if (!locationResult.success) {
        if (isMounted.current) {
          setError('Mencoba dengan akurasi rendah...');
        }
        locationResult = await locationService.getCurrentLocationFallback();
      }

      if (locationResult.success && locationResult.coords) {
        if (isMounted.current) {
          setLocation(locationResult.coords);
        }

        const validation = await locationService.validateLocationWithOffice(
          locationResult.coords.latitude,
          locationResult.coords.longitude,
        );

        if (isMounted.current) {
          setIsWithinRadius(validation.isValid);
          setDistance(validation.distance);
          setOfficeName(validation.officeName);
          setAllowedRadius(validation.allowedRadius);
          setError(null);
        }
      } else {
        if (isMounted.current) {
          setError(locationResult.error || 'Gagal mendapatkan lokasi Anda. Pastikan GPS aktif dan coba lagi.');
        }
      }
    } catch (err: any) {
      if (isMounted.current) {
        setError(err.message || 'Terjadi kesalahan saat mendapatkan lokasi. Silakan coba lagi.');
      }
    } finally {
      isRefreshing.current = false;
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, [hasPermission]);

  const checkPermissionAndFetch = useCallback(async () => {
    try {
      const permissionGranted = await permissionService.checkLocationPermission();
      if (isMounted.current) {
        setHasPermission(permissionGranted);
      }
      
      if (permissionGranted && options.autoFetch && isMounted.current) {
        await fetchLocation();
      }
    } catch {
      if (isMounted.current) {
        setError('Gagal memeriksa izin lokasi');
      }
    }
  }, [options.autoFetch, fetchLocation]);

  useEffect(() => {
    isMounted.current = true;
    checkPermissionAndFetch();
    
    return () => {
      isMounted.current = false;
      isRefreshing.current = false;
      
      // Cancel all pending location requests
      locationService.cancelAllRequests();
      
      // Clear debounce timeout
      const timeout = debounceTimeout.current;
      if (timeout) {
        clearTimeout(timeout);
        debounceTimeout.current = null;
      }
    };
  }, [checkPermissionAndFetch]);

  useEffect(() => {
    if (options.autoFetch && hasPermission) {
      fetchLocation();
    }
  }, [options.autoFetch, hasPermission, fetchLocation]);

  const requestPermission = async (): Promise<boolean> => {
    try {
      const result = await permissionService.requestLocationPermissionOnly();
      if (isMounted.current) {
        setHasPermission(result.granted);
        
        if (!result.granted) {
          setError(result.message);
        }
      }
      
      return result.granted;
    } catch {
      if (isMounted.current) {
        setError('Gagal meminta izin lokasi');
      }
      return false;
    }
  };

  const refreshLocationImmediate = async () => {
    try {
      // Prevent multiple simultaneous refreshes
      if (isRefreshing.current) {
        return;
      }

      // Clear debounce and fetch immediately
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
        debounceTimeout.current = null;
      }
      
      // Reset lastFetchTime to allow immediate fetch
      lastFetchTime.current = 0;
      
      await fetchLocation();
    } catch {
      if (isMounted.current) {
        setError('Gagal memperbarui lokasi. Silakan coba lagi.');
      }
    }
  };

  return {
    location,
    loading,
    error,
    isWithinRadius,
    distance,
    officeName,
    allowedRadius,
    hasPermission,
    refreshLocation: refreshLocationImmediate,
    requestPermission,
  };
};
