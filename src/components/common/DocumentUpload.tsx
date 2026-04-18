import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {theme} from '../../theme';

interface DocumentUploadProps {
  onPress: () => void;
  fileName?: string;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({onPress, fileName}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      disabled={false}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{disabled: false}}
      accessibilityLabel={fileName ? `Dokumen terpilih: ${fileName}` : "Ketuk untuk mengunggah dokumen"}>
      <View style={styles.iconContainer}>
        <MaterialIcons
          name="insert-drive-file"
          size={40}
          color={theme.colors.primary}
        />
      </View>
      <Text style={styles.title}>
        {fileName || 'Ketuk untuk mengunggah dokumen'}
      </Text>
      <Text style={styles.subtitle}>Maks. ukuran file 5MB</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
});

export default DocumentUpload;
