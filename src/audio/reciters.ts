/**
 * Two kinds of reciter:
 * - Quran.com (`qdc:<id>`): one file per surah with verse and word timings, so one ayah plays on its
 *   own and its words light up. Ids and names as used by Rattil Quran (/api/qdc/audio/reciters).
 * - everyayah.com (`ea:<folder>`): one file per ayah and no word timings. Folders from
 *   https://everyayah.com/data/recitations.js, each checked to have every surah (Hafs only).
 */
export type Reciter = {
  id: string;
  name: string;
  /** The name in Arabic script, shown when the app is in Arabic or Urdu (see reciter-name.ts). */
  arabic: string;
  style: 'murattal' | 'mujawwad' | 'muallim';
  /** True when the words can light up as they're recited. */
  wordTimings: boolean;
};

const qdc = (id: number, name: string, arabic: string, style: Reciter['style'] = 'murattal'): Reciter => ({
  id: `qdc:${id}`,
  name,
  arabic,
  style,
  wordTimings: true,
});
const everyAyah = (folder: string, name: string, arabic: string, style: Reciter['style'] = 'murattal'): Reciter => ({
  id: `ea:${folder}`,
  name,
  arabic,
  style,
  wordTimings: false,
});

export const RECITERS: readonly Reciter[] = [
  qdc(7, 'Mishari Rashid al-Afasy', 'مشاري راشد العفاسي'),
  qdc(2, 'AbdulBaset AbdulSamad', 'عبد الباسط عبد الصمد'),
  qdc(10, "Sa'ud ash-Shuraim", 'سعود الشريم'),
  qdc(3, 'Abdur-Rahman as-Sudais', 'عبد الرحمن السديس'),
  qdc(9, 'Mohamed Siddiq al-Minshawi', 'محمد صديق المنشاوي'),
  qdc(97, 'Yasser Ad-Dussary', 'ياسر الدوسري'),
  qdc(6, 'Mahmoud Khalil Al-Husary', 'محمود خليل الحصري'),
  qdc(12, 'Mahmoud Khalil Al-Husary', 'محمود خليل الحصري', 'muallim'),
  everyAyah('MaherAlMuaiqly128kbps', 'Maher Al-Muaiqly', 'ماهر المعيقلي'),
  everyAyah('Ghamadi_40kbps', "Sa'd Al-Ghamdi", 'سعد الغامدي'),
  everyAyah('Abu_Bakr_Ash-Shaatree_128kbps', 'Abu Bakr Ash-Shatri', 'أبو بكر الشاطري'),
  everyAyah('ahmed_ibn_ali_al_ajamy_128kbps', 'Ahmed Al-Ajamy', 'أحمد العجمي'),
  everyAyah('Hudhaify_128kbps', 'Ali Al-Hudhaifi', 'علي الحذيفي'),
  everyAyah('Nasser_Alqatami_128kbps', 'Nasser Al-Qatami', 'ناصر القطامي'),
  everyAyah('Abdullaah_3awwaad_Al-Juhaynee_128kbps', 'Abdullah Al-Juhany', 'عبد الله الجهني'),
  everyAyah('Salah_Al_Budair_128kbps', 'Salah Al-Budair', 'صلاح البدير'),
  everyAyah('Khaalid_Abdullaah_al-Qahtaanee_192kbps', 'Khalid Al-Qahtani', 'خالد القحطاني'),
  everyAyah('Hani_Rifai_192kbps', 'Hani Ar-Rifai', 'هاني الرفاعي'),
  everyAyah('Muhammad_Ayyoub_128kbps', 'Muhammad Ayyub', 'محمد أيوب'),
  everyAyah('Muhammad_Jibreel_128kbps', 'Muhammad Jibreel', 'محمد جبريل'),
  everyAyah('Abdullah_Basfar_192kbps', 'Abdullah Basfar', 'عبد الله بصفر'),
  everyAyah('Salaah_AbdulRahman_Bukhatir_128kbps', 'Salah Bukhatir', 'صلاح بو خاطر'),
  everyAyah('Fares_Abbad_64kbps', 'Fares Abbad', 'فارس عباد'),
  everyAyah('Ali_Jaber_64kbps', 'Ali Jaber', 'علي جابر'),
  everyAyah('Mohammad_al_Tablaway_128kbps', 'Muhammad Al-Tablawi', 'محمد الطبلاوي'),
  everyAyah('Abdul_Basit_Mujawwad_128kbps', 'AbdulBaset AbdulSamad', 'عبد الباسط عبد الصمد', 'mujawwad'),
  everyAyah('Minshawy_Mujawwad_192kbps', 'Mohamed Siddiq al-Minshawi', 'محمد صديق المنشاوي', 'mujawwad'),
  everyAyah('Husary_128kbps_Mujawwad', 'Mahmoud Khalil Al-Husary', 'محمود خليل الحصري', 'mujawwad'),
];

export const DEFAULT_RECITER = RECITERS[0];

export const findReciter = (id: string) => RECITERS.find((r) => r.id === id) ?? DEFAULT_RECITER;

/** Where one ayah's recording lives for an everyayah reciter, e.g. …/002255.mp3 for 2:255. */
export function everyAyahUrl(reciter: Reciter, surah: number, ayah: number): string | null {
  if (!reciter.id.startsWith('ea:')) return null;
  const pad = (n: number) => String(n).padStart(3, '0');
  return `https://everyayah.com/data/${reciter.id.slice(3)}/${pad(surah)}${pad(ayah)}.mp3`;
}

/** Two-letter badge from the name, e.g. "MA" (skips "al-", "ad-", "as-" and "ash-"). */
export function initials(name: string): string {
  const parts = name
    .replace(/'/g, '')
    .split(/[\s-]+/)
    .filter((p) => p && !/^(al|ad|as|ash|ar|an)$/i.test(p));
  return ((parts[0]?.[0] ?? '') + (parts.at(-1)?.[0] ?? '')).toUpperCase();
}
