import { SURAHS } from '@/lib/content';
import { SITE } from '@/lib/site';

/**
 * Background recitation by Sa'ud ash-Shuraim: whole-surah recordings from Quran.com's audio CDN
 * (the same source the app uses, reciter 10). Starts only when the visitor taps play, since browsers
 * refuse sound before a tap, and goes on to the next surah when one ends.
 *
 * It starts on its own (autoStart): at once where the browser allows sound, otherwise on the
 * visitor's first tap, click or key press. A visitor who pauses it isn't played to again.
 *
 * One player for the whole visit, kept outside React so it carries on across pages.
 */
export const RECITER = "Sa'ud ash-Shuraim";
const url = (surah: number) => `https://download.quranicaudio.com/qdc/saud_ash-shuraym/murattal/${String(surah).padStart(3, '0')}.mp3`;

type State = { playing: boolean; surah: number };
const FIRST: State = { playing: false, surah: 1 };
let state = FIRST;
let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function player() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'none';
  audio.addEventListener('play', () => set({ playing: true }));
  audio.addEventListener('pause', () => set({ playing: false }));
  audio.addEventListener('ended', () => load(state.surah === SURAHS.length ? 1 : state.surah + 1, true));
  audio.addEventListener('error', () => set({ playing: false }));
  return audio;
}

function load(surah: number, play: boolean) {
  const a = player();
  a.src = url(surah);
  set({ surah });
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: SURAHS[surah - 1]?.name ?? '', artist: RECITER, album: SITE.name });
  }
  if (play) a.play().catch(() => set({ playing: false }));
}

/** localStorage key: 'off' once the visitor pauses the recitation, so it doesn't start by itself again. */
const KEY = 'scrollayah-recitation';
const remember = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Storage can be refused (private windows); the choice then lasts for this visit only.
  }
};
const declined = () => {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
};

/** The visitor's own play/pause. */
export function toggleRecitation() {
  const a = player();
  const play = !a.src || a.paused;
  started = true;
  if (!a.src) load(state.surah, true);
  else if (play) a.play().catch(() => set({ playing: false }));
  else a.pause();
  remember(play);
}

/** The surah before (-1) or after (1) the one loaded, wrapping round; keeps playing if it was. */
export function stepRecitation(by: -1 | 1) {
  const a = player();
  const n = SURAHS.length;
  started = true;
  load(((state.surah - 1 + by + n) % n) + 1, !a.paused);
}

let started = false;
const GESTURES = ['pointerdown', 'keydown'] as const;

/** Start the recitation without being asked (see the note at the top). Safe to call more than once. */
export function autoStart() {
  if (started || declined()) return;
  started = true;
  const a = player();
  const onGesture = (e: Event) => {
    // A tap on the recitation button itself is the visitor choosing; leave it to the button.
    if (!(e.target instanceof Element && e.target.closest('[data-recitation]'))) {
      if (a.paused) a.play().catch(() => set({ playing: false }));
    }
    GESTURES.forEach((g) => document.removeEventListener(g, onGesture, true));
  };
  load(state.surah, false);
  a.play().catch(() => GESTURES.forEach((g) => document.addEventListener(g, onGesture, true)));
}

export const recitation = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => state,
  server: () => FIRST,
};
