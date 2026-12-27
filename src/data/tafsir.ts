import { useEffect, useState } from 'react';

import { getCached, setCached } from '@/data/user-db';

/**
 * Tafsir from the Quran.com API, fetched per ayah on demand and kept on the phone (same source
 * as Rattil Quran). Ibn Kathir (abridged, English) is the book shown under an ayah.
 */
export const TAFSIR_ID = 169;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name: string) => ENTITIES[name.toLowerCase()] ?? m);

/** The API's light HTML as plain paragraphs (headings become their own paragraph). */
export function tafsirParagraphs(html: string): string[] {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/<\/(?:p|h[1-6])>|\n{2,}/i)
    .map((part) =>
      decode(part.replace(/<[^>]+>/g, ''))
        .replace(/[ \t]+/g, ' ')
        .trim(),
    )
    .filter(Boolean);
}

async function fetchTafsir(verseKey: string): Promise<string> {
  const res = await fetch(`https://api.quran.com/api/v4/tafsirs/${TAFSIR_ID}/by_ayah/${verseKey}`);
  if (!res.ok) throw new Error(`Tafsir request failed (${res.status})`);
  const json = (await res.json()) as { tafsir?: { text?: string } };
  return json.tafsir?.text ?? '';
}

export type TafsirState = { status: 'loading' } | { status: 'ready'; paragraphs: string[] } | { status: 'error' };

/** The tafsir of one ayah: from the phone when saved before, otherwise downloaded once. */
export function useTafsir(verseKey: string, attempt: number): TafsirState {
  const source = `tafsir:${TAFSIR_ID}`;
  const [state, setState] = useState<{ key: string; html?: string; failed?: boolean }>(() => {
    const cached = getCached(source, verseKey);
    return cached === null ? { key: '' } : { key: verseKey, html: cached };
  });

  useEffect(() => {
    if (state.key === verseKey && state.html !== undefined) return;
    let live = true;
    fetchTafsir(verseKey).then(
      (html) => {
        setCached(source, verseKey, html);
        if (live) setState({ key: verseKey, html });
      },
      () => live && setState({ key: verseKey, failed: true }),
    );
    return () => {
      live = false;
    };
    // `attempt` re-runs the request after a failure.
  }, [verseKey, attempt, source, state.key, state.html]);

  if (state.key !== verseKey) return { status: 'loading' };
  if (state.html !== undefined) return { status: 'ready', paragraphs: tafsirParagraphs(state.html) };
  return state.failed ? { status: 'error' } : { status: 'loading' };
}
