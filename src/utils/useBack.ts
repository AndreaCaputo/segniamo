import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

/** Android back button. Return true when handled, false to let the next handler (or the system) act. */
export function useBack(handler: () => boolean) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => latest.current());
    return () => sub.remove();
  }, []);
}
