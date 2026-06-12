import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export default function useRefreshOnFocus(callback) {
  useFocusEffect(
    useCallback(() => {
      callback();
    }, [callback])
  );
}
