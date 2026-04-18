import {useState, useEffect, useRef} from 'react';
import {Camera, useCameraDevice} from 'react-native-vision-camera';
import {useIsFocused} from '@react-navigation/native';
import {AppState} from 'react-native';
import cameraService from '../services/cameraService';

interface UseCameraReturn {
  camera: React.RefObject<Camera | null>;
  device: any;
  hasPermission: boolean;
  isActive: boolean;
  takePhoto: () => Promise<string | null>;
  requestPermission: () => Promise<boolean>;
}

export const useCamera = (): UseCameraReturn => {
  const camera = useRef<Camera>(null);
  const device = useCameraDevice('front');
  const isFocused = useIsFocused();
  const [hasPermission, setHasPermission] = useState(false);
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    checkPermission();

    const subscription = AppState.addEventListener('change', nextAppState => {
      setAppState(nextAppState);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const checkPermission = async () => {
    const granted = await cameraService.checkPermission();
    setHasPermission(granted);
  };

  const requestPermission = async (): Promise<boolean> => {
    const result = await cameraService.requestPermission();
    setHasPermission(result.granted);
    return result.granted;
  };

  const takePhoto = async (): Promise<string | null> => {
    if (!camera.current) return null;

    try {
      const photo = await camera.current.takePhoto({
        flash: 'off',
        enableShutterSound: false,
        enableAutoRedEyeReduction: true,
        enableAutoDistortionCorrection: true,
      });

      return photo.path;
    } catch {
      return null;
    }
  };

  const isActive = isFocused && appState === 'active' && hasPermission;

  return {
    camera,
    device,
    hasPermission,
    isActive,
    takePhoto,
    requestPermission,
  };
};
