import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Linking} from 'react-native';
import {theme} from '../../theme';

interface DeveloperFooterProps {
  style?: any;
  showCopyright?: boolean;
}

const DeveloperFooter: React.FC<DeveloperFooterProps> = ({
  style,
  showCopyright = true,
}) => {
  const handleInstagramLink = () => {
    Linking.openURL('https://www.instagram.com/aditya_novirman');
  };

  return (
    <View style={[styles.footer, style]}>
      {showCopyright && (
        <Text style={styles.footerText}>
          © 2026 Solusi Digital Absensi Wali Nagari
        </Text>
      )}
      <View style={styles.footerSubtextContainer}>
        <Text style={styles.footerSubtext}>Developers @ </Text>
        <TouchableOpacity onPress={handleInstagramLink}>
          <Text style={styles.linkText}>Aditya Novirman</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
  },
  footerText: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
  },
  footerSubtextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerSubtext: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
  },
  linkText: {
    ...theme.typography.bodySmall,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
});

export default DeveloperFooter;