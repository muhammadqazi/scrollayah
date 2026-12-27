import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';

import { everyAyahUrl, findReciter } from '@/audio/reciters';
import { getCached, setCached } from '@/data/user-db';
import { createStore } from '@/utils/store';

/**
 * Plays one ayah at a time. Quran.com serves each reciter's surah as one file with verse and word
 * timings; the player seeks to the ayah's start and pauses at its end. Timings are cached on the
 * phone, so a surah's timings are fetched once. everyayah.com reciters have one file per ayah and
 * no timings: the file plays to its end and no words light up.
 */

type VerseTiming = { key: string; from: number; to: number; words: [number, number, number][] };
type Track = { url: string; timings: VerseTiming[] };

export type Playback = {
  /** The ayah playing or loading, by mushaf id. */
  verseId: number | null;
  status: 'idle' | 'loading' | 'playing' | 'error';
  /** 1-based position of the word being recited, when the recording has word timings. */
  word: number | null;
  /** Seconds into the ayah and its length. */
  position: number;
  length: number;
};

/** Stands in for the timing of a one-ayah file: the whole file, no word timings. */
const wholeFile = (key: string): VerseTiming => ({ key, from: 0, to: Number.POSITIVE_INFINITY, words: [] });

/**
 * Where one ayah is in a reciter's recording: the file, where the ayah starts and ends in it
 * (seconds; `to` is Infinity for a one-ayah file) and its word timings [position, from, to].
 */
export type AyahClip = VerseTiming & { url: string };

export async function ayahClip(verse: { key: string; surah: number }, reciterId: string): Promise<AyahClip> {
  const reciter = findReciter(reciterId);
  const ayahFile = everyAyahUrl(reciter, verse.surah, Number(verse.key.split(':')[1]));
  if (ayahFile) return { ...wholeFile(verse.key), url: ayahFile };
  const track = await loadTrack(Number(reciter.id.slice(4)), verse.surah);
  const found = track.timings.find((x) => x.key === verse.key);
  if (!found) throw new Error('No timing for this ayah');
  return { ...found, url: track.url };
}

const IDLE: Playback = { verseId: null, status: 'idle', word: null, position: 0, length: 0 };

export const playback = createStore<Playback>(IDLE);

async function loadTrack(qdcId: number, surah: number): Promise<Track> {
  const source = 'qdc-track-v1';
  const item = `${qdcId}:${surah}`;
  const cached = getCached(source, item);
  if (cached) return JSON.parse(cached) as Track;
  const res = await fetch(
    `https://api.qurancdn.com/api/qdc/audio/reciters/${qdcId}/audio_files?chapter=${surah}&segments=true`,
  );
  if (!res.ok) throw new Error(`Audio request failed (${res.status})`);
  type File = {
    audio_url: string;
    verse_timings?: { verse_key: string; timestamp_from: number; timestamp_to: number; segments?: number[][] }[];
  };
  const file = ((await res.json()) as { audio_files?: File[] }).audio_files?.[0];
  if (!file) throw new Error('No recording for this surah');
  const track: Track = {
    url: file.audio_url,
    timings: (file.verse_timings ?? []).map((t) => ({
      key: t.verse_key,
      from: t.timestamp_from / 1000,
      to: t.timestamp_to / 1000,
      // Segments are [word, from ms, to ms]; some rows are partial or malformed.
      words: (t.segments ?? [])
        .filter((g) => g.length >= 3 && g.every((n) => Number.isFinite(n)) && g[2] > g[1])
        .map((g) => [g[0], g[1] / 1000, g[2] / 1000] as [number, number, number]),
    })),
  };
  setCached(source, item, JSON.stringify(track));
  return track;
}

let player: AudioPlayer | null = null;
let currentUrl: string | null = null;
let timing: VerseTiming | null = null;
/** Seek target waiting for the new file to load. */
let pendingStart: number | null = null;
let token = 0;
/** True while jumping within the loaded file (status updates still report the old time). */
let seeking = false;
let onEnded: (() => void) | null = null;

function ensurePlayer(): AudioPlayer {
  if (player) return player;
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false, interruptionMode: 'doNotMix' }).catch(
    () => {},
  );
  // 100 ms updates keep the stop point and the word highlight close to the recitation.
  player = createAudioPlayer(null, { updateInterval: 100 });
  player.addListener('playbackStatusUpdate', onStatus);
  return player;
}

function wordAt(t: number): number | null {
  const words = timing?.words;
  if (!words?.length || t < words[0][1] - 0.05) return null;
  let found: number | null = null;
  for (const [position, from] of words) {
    if (t >= from - 0.05) found = position;
    else break;
  }
  return found;
}

function finish(ended: boolean) {
  player?.pause();
  timing = null;
  playback.set(IDLE);
  const callback = onEnded;
  onEnded = null;
  if (ended) callback?.();
}

function onStatus(status: AudioStatus) {
  if (!player || !timing) return;
  if (status.isLoaded && pendingStart !== null) {
    const start = pendingStart;
    pendingStart = null;
    player
      .seekTo(start)
      .then(() => player?.play())
      .catch(() => playback.set((p) => ({ ...p, status: 'error' })));
    return;
  }
  if (pendingStart !== null || seeking) return;
  const t = status.currentTime;
  // Stop a little before the next ayah begins.
  if (status.didJustFinish || t >= timing.to - 0.04) {
    finish(true);
    return;
  }
  const p = playback.get();
  // A one-ayah file's length is only known once it has loaded.
  const length = Number.isFinite(timing.to) ? p.length : status.duration > 0 ? status.duration : p.length;
  const next: Playback = {
    ...p,
    status: status.playing ? 'playing' : 'loading',
    word: wordAt(t),
    position: Math.max(0, t - timing.from),
    length,
  };
  if (
    next.status !== p.status ||
    next.word !== p.word ||
    next.length !== p.length ||
    Math.abs(next.position - p.position) >= 0.25
  )
    playback.set(next);
}

/**
 * Plays one ayah with a reciter. `whenDone` runs only when the ayah plays to its end
 * (not when stopped), so the feed can move to the next ayah.
 */
export async function playAyah(verse: { id: number; key: string; surah: number }, reciterId: string, whenDone?: () => void) {
  const mine = ++token;
  const p = ensurePlayer();
  p.pause();
  onEnded = whenDone ?? null;
  playback.set({ ...IDLE, verseId: verse.id, status: 'loading' });
  try {
    const { url, ...t } = await ayahClip(verse, reciterId);
    if (mine !== token) return;
    if (Number.isFinite(t.to)) playback.set((s) => ({ ...s, length: t.to - t.from }));
    timing = t;
    if (currentUrl === url && p.isLoaded) {
      seeking = true;
      try {
        await p.seekTo(t.from);
      } finally {
        seeking = false;
      }
      if (mine === token) p.play();
    } else {
      currentUrl = url;
      pendingStart = t.from;
      p.replace({ uri: url });
    }
  } catch {
    if (mine === token) {
      timing = null;
      playback.set({ ...IDLE, verseId: verse.id, status: 'error' });
    }
  }
}

export function stopPlayback() {
  token++;
  pendingStart = null;
  onEnded = null;
  finish(false);
}

/** Playback state for one ayah, so other pages don't re-render while it plays. */
export const usePlaybackFor = (verseId: number) =>
  playback.useValue((p) => (p.verseId === verseId ? p : IDLE));
