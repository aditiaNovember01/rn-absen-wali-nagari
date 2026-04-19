import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Modal, Text} from 'react-native';
import LottieView from 'lottie-react-native';
import {theme} from '../../theme';

interface SuccessAnimationProps {
  visible: boolean;
  message: string;
  onAnimationFinish?: () => void;
}

export const SuccessAnimation: React.FC<SuccessAnimationProps> = ({
  visible,
  message,
  onAnimationFinish,
}) => {
  const animationRef = useRef<LottieView>(null);

  useEffect(() => {
    if (visible && animationRef.current) {
      animationRef.current.play();
    }
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.container}>
        <View style={styles.content}>
          <LottieView
            ref={animationRef}
            source={require('../../assets/lottie/success.json')}
            autoPlay
            loop={false}
            style={styles.lottie}
            onAnimationFinish={onAnimationFinish}
          />
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    minWidth: 280,
  },
  lottie: {
    width: 150,
    height: 150,
  },
  message: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.onSurface,
    textAlign: 'center',
    marginTop: 10,
  },
});
