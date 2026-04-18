import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Camera, useCameraFormat} from 'react-native-vision-camera';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface CameraViewProps {
  cameraRef: React.RefObject<Camera | null>;
  device: any;
  isActive: boolean;
  hasPermission: boolean;
  onRequestPermission: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({
  cameraRef,
  device,
  isActive,
  hasPermission,
  onRequestPermission,
}) => {
  const format = useCameraFormat(device, [
    { videoAspectRatio: 4 / 3 },
    { photoResolution: { width: 1280, height: 960 } },
  ]);
  if (!hasPermission) {
    return (
      <View style={styles.permissionContainer}>
        <MaterialIcons
          name="camera-alt"
          size={64}
          color={theme.colors.onSurfaceVariant}
        />
        <Text style={styles.permissionTitle}>Izin Kamera Diperlukan</Text>
        <Text style={styles.permissionText}>
          Aplikasi memerlukan akses kamera untuk foto absensi
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={onRequestPermission}
          disabled={false}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{disabled: false}}
          accessibilityLabel="Berikan izin kamera">
          <Text style={styles.permissionButtonText}>Berikan Izin</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons
          name="error-outline"
          size={64}
          color={theme.colors.error}
        />
        <Text style={styles.errorText}>Kamera tidak tersedia</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        device={device}
        isActive={isActive}
        photo={true}
        format={format}
        photoQualityBalance="balanced"
        enableZoomGesture={false}
      />
      <View style={styles.overlay}>
        <View style={styles.frame} />
        <Text style={styles.instructionText}>
          Posisikan wajah di dalam lingkaran
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 400,
    borderRadius: theme.radius.lg,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceContainerHigh,
    position: 'relative',
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: 280,
    height: 280,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    borderRadius: theme.radius.full,
    backgroundColor: 'transparent',
  },
  instructionText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onPrimary,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.xl,
    textAlign: 'center',
  },
  permissionContainer: {
    width: '100%',
    height: 400,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceContainerLow,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  permissionTitle: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurface,
    fontWeight: '700',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  permissionText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  permissionButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.lg,
  },
  permissionButtonText: {
    ...theme.typography.labelLarge,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  errorContainer: {
    width: '100%',
    height: 400,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceContainerLow,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorText: {
    ...theme.typography.bodyLarge,
    color: theme.colors.error,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
});

export default CameraView;
