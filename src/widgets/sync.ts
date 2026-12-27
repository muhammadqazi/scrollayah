import { requireOptionalNativeModule } from 'expo';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Widget } from 'expo-widgets';
import { Platform } from 'react-native';

import { loadAyah, reference } from '@/data/ayat';
import { PICKTHALL, verseIdsForKeys } from '@/data/content-db';
import { ARABIC_ONLY, settings } from '@/data/settings';
import { translationInfo } from '@/data/translations';
import { openReadingLog, readingLog } from '@/data/user-db';
import { dayKey } from '@/feed/order';
import { t } from '@/i18n';

import { WIDGET_PALETTE } from './palette';
import type { AyahWidgetProps, StreakWidgetProps } from './types';
import { midnightIn, streakStates, widgetAyahKey } from './widget-data';

type Widgets = { ayah: Widget<AyahWidgetProps>; streak: Widget<StreakWidgetProps> };

let loaded: Widgets | null | undefined;

/**
 * The two widgets, or null where there are none (Expo Go and the web have no widget module, and
 * just loading expo-widgets there throws). Loaded on first use; Metro picks the .ios or .android
 * file, since each platform draws with its own components.
 */
function widgets(): Widgets | null {
  if (loaded !== undefined) return loaded;
  loaded = null;
  if (Platform.OS === 'web' || !requireOptionalNativeModule('ExpoWidgets')) return null;
  try {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const ayah = require('./ayah-widget') as { default: Widget<AyahWidgetProps> };
    const streak = require('./streak-widget') as { default: Widget<StreakWidgetProps> };
    /* eslint-enable @typescript-eslint/no-require-imports */
    loaded = { ayah: ayah.default, streak: streak.default };
  } catch (err) {
    console.warn('Widgets failed to load', err);
  }
  return loaded;
}

/** The widget's ayah for a given day, in the reader's translation (Pickthall while theirs downloads). */
function ayahProps(db: SQLiteDatabase, day: string): AyahWidgetProps | null {
  const chosen = settings.get().translation;
  const id = verseIdsForKeys(db, [widgetAyahKey(day)])[0];
  if (id == null) return null;
  const ayah = loadAyah(db, id, chosen, false);
  if (!ayah) return null;
  let translation = ayah.translation;
  let translationId = chosen;
  if (chosen !== ARABIC_ONLY && translation == null) {
    translation = loadAyah(db, id, PICKTHALL, false)?.translation ?? null;
    translationId = PICKTHALL;
  }
  return {
    id,
    arabic: ayah.text,
    translation: translation ?? '',
    translationRtl: translationInfo(translationId)?.rtl === true,
    reference: reference(ayah),
    label: t('widget.todaysAyah'),
    palette: WIDGET_PALETTE,
  };
}

/**
 * Redraws both widgets from what's current. iOS gets a timeline so the ayah and the day's count
 * change at midnight without the app; Android redraws only when the app calls this.
 *
 * Called when the app opens, goes to the background and when a setting the widgets show changes,
 * not on every ayah read: iOS limits how often an app may refresh its widgets.
 */
export function syncWidgets(db: SQLiteDatabase) {
  const w = widgets();
  if (!w) return;
  try {
    const now = new Date();
    const today = dayKey(now);
    openReadingLog(today);
    const counts = readingLog.get()?.dayCounts ?? new Map<string, number>();
    const goal = settings.get().goal;

    const streak = streakStates(counts, goal, now).map(
      (s): StreakWidgetProps => ({
        streak: s.streak,
        count: s.count,
        goal,
        streakLabel: t('done.streak'),
        todayLabel: t('feed.today', { n: s.count, goal }),
        palette: WIDGET_PALETTE,
      }),
    );
    // Three days ahead: today, then the next two midnights.
    const days = [0, 1, 2];
    const ayat = days.map((ahead) => ayahProps(db, dayKey(midnightIn(now, ahead))));

    if (Platform.OS === 'ios') {
      const at = (ahead: number) => (ahead === 0 ? now : midnightIn(now, ahead));
      w.streak.updateTimeline(days.map((ahead) => ({ date: at(ahead), props: streak[ahead] })));
      w.ayah.updateTimeline(
        days.flatMap((ahead) => {
          const props = ayat[ahead];
          return props ? [{ date: at(ahead), props }] : [];
        }),
      );
    } else {
      w.streak.updateSnapshot(streak[0]);
      if (ayat[0]) w.ayah.updateSnapshot(ayat[0]);
    }
  } catch (err) {
    console.warn('Widgets failed to update', err);
  }
}
