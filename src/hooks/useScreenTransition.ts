import {useState, useEffect} from 'react';
import {useIsFocused} from '@react-navigation/native';

export const useScreenTransition = (delay: number = 500) => { // Diperlama dari 300ms menjadi 500ms
  const [isTransitioning, setIsTransitioning] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      setIsTransitioning(true);
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [isFocused, delay]);

  return isTransitioning;
};
