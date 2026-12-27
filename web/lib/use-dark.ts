'use client';

import { useSyncExternalStore } from 'react';

const DARK = '(prefers-color-scheme: dark)';

function isDark() {
  const set = document.documentElement.dataset.theme;
  return set ? set === 'dark' : window.matchMedia(DARK).matches;
}

function subscribe(on: () => void) {
  const mq = window.matchMedia(DARK);
  mq.addEventListener('change', on);
  const watch = new MutationObserver(on);
  watch.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => {
    mq.removeEventListener('change', on);
    watch.disconnect();
  };
}

/** Whether the page is dark right now: the visitor's choice from the header switch, else their device's. */
export function useDark() {
  return useSyncExternalStore(subscribe, isDark, () => true);
}
