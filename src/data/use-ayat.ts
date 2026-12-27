import { useSQLiteContext } from 'expo-sqlite';

import { loadAyat, type Ayah } from '@/data/ayat';
import { ARABIC_ONLY, useSetting } from '@/data/settings';
import { TRANSLITERATION, translationDownloads } from '@/data/translations';

/**
 * The ayat for some verse ids with the user's translation and transliteration choices. The
 * translation id passed down only becomes the chosen one once it is on the phone, so pages
 * re-read when a download finishes.
 */
export function useAyat(ids: readonly number[]): { ayat: Ayah[]; translationPending: boolean } {
  const db = useSQLiteContext();
  const chosen = useSetting('translation');
  const translit = useSetting('transliteration');
  const ready = translationDownloads.useValue((s) => s.ready);
  const translation = chosen !== ARABIC_ONLY && ready.has(chosen) ? chosen : ARABIC_ONLY;
  const ayat = loadAyat(db, ids, translation, translit && ready.has(TRANSLITERATION));
  return { ayat, translationPending: chosen !== ARABIC_ONLY && translation === ARABIC_ONLY };
}

export function useAyah(id: number): { ayah: Ayah | null; translationPending: boolean } {
  const { ayat, translationPending } = useAyat([id]);
  return { ayah: ayat[0] ?? null, translationPending };
}
