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

  const fetchLocation = useCallback(async () => {
    if (!hasPermission) {
      setError('Izin lokasi belum diberikan. Silakan berikan izin lokasi terlebih dahulu.');
      return;
    }

    const now = Date.now();
    if (now - lastFetchTime.current < 2000) {
      return;
    }
    lastFetchTime.current = now;

    setLoading(true);
    setError(null);

    try {
      let locationResult = await locationService.getCurrentLocation();

      if (!locationResult.success) {
        setError('Mencoba dengan akurasi rendah...');
        locationResult = await locationService.getCurrentLocationFallback();
      }

      if (locationResult.success && locationResult.coords) {
        setLocation(locationResult.coords);

        const validation = await locationService.validateLocationWithOffice(
          locationResult.coords.latitude,
          locationResult.coords.longitude,
        );

        setIsWithinRadius(validation.isValid);
        setDistance(validation.distance);
        setOfficeName(validation.officeName);
        setAllowedRadius(validation.allowedRadius);
        setError(null);
      } else {
        setError(locationResult.error || 'Gagal mendapatkan lokasi Anda. Pastikan GPS aktif dan coba lagi.');
      }
    } catch {
      setError('Terjadi kesalahan saat mendapatkan lokasi. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [hasPermission]);

  const checkPermissionAndFetch = useCallback(async () => {
    const permissionGranted = await permissionService.checkLocationPermission();
    setHasPermission(permissionGranted);
    
    if (permissionGranted && options.autoFetch) {
      await fetchLocation();
    }
  }, [options.autoFetch, fetchLocation]);

  useEffect(() => {
    checkPermissionAndFetch();
    
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [checkPermissionAndFetch]);

  useEffect(() => {
    if (options.autoFetch && hasPermission) {
      fetchLocation();
    }
  }, [options.autoFetch, hasPermission, fetchLocation]);

  const requestPermission = async (): Promise<boolean> => {
    const result = await permissionService.requestLocationPermissionOnly();
    setHasPermission(result.granted);
    
    if (!result.granted) {
      setError(result.message);
    }
    
    return result.granted;
  };

  const debouncedRefreshLocation = async () => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      fetchLocation();
    }, 500);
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
    refreshLocation: debouncedRefreshLocation,
    requestPermission,
  };
};
