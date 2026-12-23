import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import type { Coordinates } from '@/api/types';

type LocationState =
  | { status: 'loading' }
  | { status: 'denied' }
  | { status: 'error'; error: Error }
  | { status: 'ready'; coords: Coordinates };

/** Зөвшөөрөл асуугаад одоогийн байршлыг нэг удаа авна. */
export function useCurrentLocation(): LocationState {
  const [state, setState] = useState<LocationState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== Location.PermissionStatus.GRANTED) {
          if (!cancelled) setState({ status: 'denied' });
          return;
        }
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!cancelled) {
          setState({
            status: 'ready',
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            },
          });
        }
      } catch (error) {
        if (!cancelled) setState({ status: 'error', error: error as Error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
