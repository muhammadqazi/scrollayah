/**
 * "Scroll by feeling": short lists of well-known ayat for a state of heart. Editorial content,
 * picked by reading each verse's meaning (checked against the bundled translation); it should be
 * reviewed by a scholar before release. Keys are surah:ayah.
 */
export const FEELINGS = {
  anxious: ['13:28', '2:286', '65:3', '94:5', '94:6', '9:51', '2:153', '20:46', '3:173'],
  grateful: ['14:7', '2:152', '16:18', '55:13', '31:12', '93:11'],
  sad: ['93:3', '93:4', '93:5', '12:86', '3:139', '2:155', '2:156', '2:157', '9:40'],
  hopeful: ['39:53', '12:87', '15:56', '2:186', '65:3', '93:5', '94:5', '40:60'],
  lonely: ['2:186', '50:16', '57:4', '58:7', '20:46', '9:40', '13:28'],
  tired: ['2:286', '94:5', '94:6', '94:7', '94:8', '2:45', '20:2', '13:28', '3:200'],
  guidance: ['1:6', '1:7', '2:2', '3:8', '17:9', '20:114', '29:69', '2:201', '6:162'],
} as const;

export type Feeling = keyof typeof FEELINGS;

export const FEELING_NAMES = Object.keys(FEELINGS) as Feeling[];

export const isFeeling = (v: unknown): v is Feeling => typeof v === 'string' && v in FEELINGS;
