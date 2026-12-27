import { RECITERS } from '@/audio/reciters';
import { CardBackgrounds, type CardBackgroundId } from '@/constants/theme';
import { getPref, setPrefs } from '@/data/user-db';
import { isFeedMode, type FeedMode } from '@/feed/order';
import { isLanguage, type Language } from '@/i18n/languages';
import { createStore } from '@/utils/store';

/**
 * Everything the user chooses, stored on the phone in the user database. Each value is checked
 * when read back, because the file can outlive app versions; a bad value falls back to the default.
 */

export const GOALS = [1, 3, 7, 10] as const;
export type Goal = (typeof GOALS)[number];

export const GOAL_TIMES = ['fajr', 'lunch', 'isha', 'sleep'] as const;
export type GoalTime = (typeof GOAL_TIMES)[number];

/** Reminder clock time for each "best time" choice (shown next to the choice, so it isn't hidden). */
export const GOAL_TIME_CLOCK: Record<GoalTime, { hour: number; minute: number }> = {
  fajr: { hour: 6, minute: 30 },
  lunch: { hour: 13, minute: 0 },
  isha: { hour: 21, minute: 0 },
  sleep: { hour: 22, minute: 30 },
};

export const ARABIC_SIZES = ['small', 'medium', 'large'] as const;
export type ArabicSize = (typeof ARABIC_SIZES)[number];
export const ARABIC_SCALE: Record<ArabicSize, number> = { small: 0.86, medium: 1, large: 1.14 };

export const THEMES = ['system', 'light', 'dark'] as const;
export type ThemeSetting = (typeof THEMES)[number];

/** 0 means Arabic only. */
export const ARABIC_ONLY = 0;

export type Settings = {
  onboarded: boolean;
  /** The app's language, or 'system' to follow the phone. */
  language: Language | 'system';
  translation: number;
  transliteration: boolean;
  reciter: string;
  goal: Goal;
  goalTime: GoalTime;
  endAtGoal: boolean;
  autoplay: boolean;
  arabicSize: ArabicSize;
  theme: ThemeSetting;
  reminders: boolean;
  feedMode: FeedMode;
  /** The feeling "For you" is scrolling, or null for the daily shuffle. */
  feeling: string | null;
  /** The background last picked for shared images and videos. */
  shareBackground: CardBackgroundId;
  /** Whether shared images and videos carry the Scroll Ayah mark. */
  shareLogo: boolean;
  /** Memorize shows the hidden words as tiles to tap. */
  memorizeHints: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  language: 'system',
  translation: 19,
  transliteration: false,
  reciter: 'qdc:7',
  goal: 3,
  goalTime: 'fajr',
  endAtGoal: true,
  autoplay: false,
  arabicSize: 'medium',
  theme: 'system',
  reminders: false,
  feedMode: 'forYou',
  feeling: null,
  shareBackground: 'black',
  shareLogo: true,
  memorizeHints: false,
};

type Codec<T> = { read: (raw: string) => T | undefined; write: (value: T) => string };

const bool: Codec<boolean> = {
  read: (r) => (r === '1' ? true : r === '0' ? false : undefined),
  write: (v) => (v ? '1' : '0'),
};
const int: Codec<number> = {
  read: (r) => (/^\d+$/.test(r) ? Number(r) : undefined),
  write: String,
};
const oneOf = <T extends string | number>(values: readonly T[]): Codec<T> => ({
  read: (r) => values.find((v) => String(v) === r),
  write: String,
});

const CODECS: { [K in keyof Settings]: Codec<Settings[K]> } = {
  onboarded: bool,
  language: { read: (r) => (r === 'system' || isLanguage(r) ? r : undefined), write: (v) => v },
  translation: int,
  transliteration: bool,
  // Only a reciter still in the list; one removed in an update falls back to the default.
  reciter: { read: (r) => (RECITERS.some((x) => x.id === r) ? r : undefined), write: (v) => v },
  goal: oneOf(GOALS),
  goalTime: oneOf(GOAL_TIMES),
  endAtGoal: bool,
  autoplay: bool,
  arabicSize: oneOf(ARABIC_SIZES),
  theme: oneOf(THEMES),
  reminders: bool,
  feedMode: { read: (r) => (isFeedMode(r) ? r : undefined), write: (v) => v },
  feeling: { read: (r) => (r === '' ? null : r), write: (v) => v ?? '' },
  shareBackground: oneOf(CardBackgrounds.map((b) => b.id)),
  shareLogo: bool,
  memorizeHints: bool,
};

const keyOf = (name: string) => `setting.${name}`;

function load(): Settings {
  const out = { ...DEFAULT_SETTINGS };
  for (const name of Object.keys(CODECS) as (keyof Settings)[]) {
    const raw = getPref(keyOf(name));
    if (raw == null) continue;
    const value = CODECS[name].read(raw);
    if (value !== undefined) (out as Record<keyof Settings, unknown>)[name] = value;
  }
  return out;
}

export const settings = createStore<Settings>(load);

export function updateSettings(patch: Partial<Settings>) {
  const entries = (Object.keys(patch) as (keyof Settings)[]).map((name) => {
    const codec = CODECS[name] as Codec<Settings[typeof name]>;
    return [keyOf(name), codec.write(patch[name] as Settings[typeof name])] as const;
  });
  setPrefs(entries);
  settings.set((s) => ({ ...s, ...patch }));
}

export function useSetting<K extends keyof Settings>(name: K): Settings[K] {
  return settings.useValue((s) => s[name]);
}

// ---- Where each feed mode was left ---------------------------------------------------------

const PLACE = {
  inOrderVerse: 'feed.inOrder.verseId',
  forYouDay: 'feed.forYou.day',
  forYouIndex: 'feed.forYou.index',
} as const;

export function loadInOrderVerse(): number | null {
  const raw = getPref(PLACE.inOrderVerse);
  return raw && /^\d+$/.test(raw) ? Number(raw) : null;
}

export function loadForYouPlace(): { day: string; index: number } | null {
  const day = getPref(PLACE.forYouDay);
  const index = getPref(PLACE.forYouIndex);
  return day && index && /^\d+$/.test(index) ? { day, index: Number(index) } : null;
}

/** Where "In order" stands, shared by the feed, the menu and the surah list. */
export const inOrderVerse = createStore<number | null>(loadInOrderVerse);

export function saveInOrderVerse(verseId: number) {
  setPrefs([[PLACE.inOrderVerse, String(verseId)]]);
  inOrderVerse.set(verseId);
}

export function saveForYouPlace(day: string, index: number) {
  setPrefs([
    [PLACE.forYouDay, day],
    [PLACE.forYouIndex, String(index)],
  ]);
}
