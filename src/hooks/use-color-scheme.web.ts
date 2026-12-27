import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

const noSubscribe = () => () => {};

/**
 * Static web rendering has no colour scheme, so the server renders light and the client
 * switches to the real scheme after hydration (no extra effect-driven render).
 */
export function useColorScheme() {
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const scheme = useRNColorScheme();
  return hydrated ? scheme : 'light';
}
