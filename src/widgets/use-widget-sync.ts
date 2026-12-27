import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useSetting } from '@/data/settings';
import { useAppLanguage } from '@/i18n';

import { syncWidgets } from './sync';

/**
 * Keeps the home screen widgets current: when the app opens, when the goal, translation or
 * language changes, and whenever the app leaves the screen (so the day's reading shows).
 */
export function useWidgetSync() {
  const db = useSQLiteContext();
  const goal = useSetting('goal');
  const translation = useSetting('translation');
  const language = useAppLanguage();

  useEffect(() => {
    syncWidgets(db);
  }, [db, goal, translation, language]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') syncWidgets(db);
    });
    return () => sub.remove();
  }, [db]);
}
