import React from 'react';
import {View, StyleSheet, ViewStyle} from 'react-native';
import {theme} from '../../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevation?: 'none' | 'soft' | 'ambient';
}

const Card: React.FC<CardProps> = ({
  children,
  style,
  elevation = 'soft',
}) => {
  return (
    <View style={[styles.card, theme.shadows[elevation], style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
  },
});

export default Card;
