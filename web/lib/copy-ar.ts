import type { Surah, Verse } from '@/lib/content';
import { copy, type Copy } from '@/lib/copy';

/**
 * The Arabic home page (/ar). Written in Arabic, not translated line by line; feature names follow
 * the app's own Arabic dictionary (src/i18n/ar.ts). The legal pages and forms stay in English, so
 * those parts are the English ones.
 */

/** "آية واحدة", "آيتان", "3 آيات", "11 آية": the noun follows the number. */
export function ayatAr(n: number): string {
  if (n === 1) return 'آية واحدة';
  if (n === 2) return 'آيتان';
  const rest = n % 100;
  return rest >= 3 && rest <= 10 ? `${n.toLocaleString('en')} آيات` : `${n.toLocaleString('en')} آية`;
}

/** The reciters' names in Arabic (the app's list is in English, lib/content.ts RECITERS). */
const RECITER_NAMES: Record<string, string> = {
  'Mishari Rashid al-Afasy': 'مشاري راشد العفاسي',
  'AbdulBaset AbdulSamad': 'عبد الباسط عبد الصمد',
  "Sa'ud ash-Shuraim": 'سعود الشريم',
  'Abdur-Rahman as-Sudais': 'عبد الرحمن السديس',
  'Mohamed Siddiq al-Minshawi': 'محمد صديق المنشاوي',
  'Yasser Ad-Dussary': 'ياسر الدوسري',
  'Mahmoud Khalil Al-Husary': 'محمود خليل الحصري',
  'Maher Al-Muaiqly': 'ماهر المعيقلي',
  "Sa'd Al-Ghamdi": 'سعد الغامدي',
  'Abu Bakr Ash-Shatri': 'أبو بكر الشاطري',
  'Ahmed Al-Ajamy': 'أحمد العجمي',
  'Ali Al-Hudhaifi': 'علي الحذيفي',
  'Nasser Al-Qatami': 'ناصر القطامي',
  'Abdullah Al-Juhany': 'عبد الله الجهني',
  'Salah Al-Budair': 'صلاح البدير',
  'Khalid Al-Qahtani': 'خالد القحطاني',
  'Hani Ar-Rifai': 'هاني الرفاعي',
  'Muhammad Ayyub': 'محمد أيوب',
  'Muhammad Jibreel': 'محمد جبريل',
  'Abdullah Basfar': 'عبد الله بصفر',
  'Salah Bukhatir': 'صلاح بو خاطر',
  'Fares Abbad': 'فارس عباد',
  'Ali Jaber': 'علي جابر',
  'Muhammad Al-Tablawi': 'محمد الطبلاوي',
};

export const copyAr: Copy = {
  ...copy,
  quran: {
    // Arabic readers see the ayah alone, as with the app's "Arabic only" setting.
    translation: false,
    ref: (v: Verse) => `${v.surahArabic} ${v.key}`,
  },
  surahName: (s: Pick<Surah, 'name' | 'arabic'>) => s.arabic,
  reciterName: (name: string) => RECITER_NAMES[name] ?? name,
  meta: {
    title: 'Scroll Ayah | تطبيق القرآن الكريم، آيةً آية',
    description:
      'تطبيق هادئ للقرآن الكريم على iPhone وAndroid: آية واحدة في كل شاشة. اسحب للأعلى إلى الآية التالية، واستمع إلى التلاوة والكلمات تُضاء، والتزم بوِرد يومي.',
    ogAlt: 'Scroll Ayah: القرآن الكريم آيةً آية',
    ogTagline: copy.meta.ogTagline,
    appSummary:
      'تطبيق للقرآن الكريم يعرض آية واحدة في كل شاشة: اسحب للأعلى إلى الآية التالية، و28 تلاوة تُضاء فيها الكلمات، وترجمات بعشر لغات، ووِرد يومي، وحفظ بالمراجعة المتباعدة. بلا حساب وبلا إعلانات.',
  },
  nav: {
    ...copy.nav,
    download: 'حمّل التطبيق',
    links: [
      { label: 'كيف يعمل', href: '#how' },
      { label: 'القرّاء', href: '#reciters' },
      { label: 'الخصوصية', href: '/privacy' },
      { label: 'تواصل معنا', href: '/contact' },
    ],
    home: 'الصفحة الرئيسية',
    toLight: 'التبديل إلى الوضع الفاتح',
    toDark: 'التبديل إلى الوضع الداكن',
    menu: 'القائمة',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    language: { label: 'English', href: '/', lang: 'en' },
    recitation: {
      title: 'التلاوة',
      reciter: 'سعود الشريم',
      play: (reciter: string) => `تشغيل القرآن بصوت ${reciter}`,
      pause: 'إيقاف التلاوة مؤقتًا',
      previous: 'السورة السابقة',
      next: 'السورة التالية',
    },
  },
  hero: {
    title: ['القرآن الكريم،', 'آيةً آية.'],
    body: 'تصفّحٌ هادئ للقرآن: اسحب للأعلى إلى الآية التالية، واضغط تشغيل لتسمع تلاوتها، واحتفظ بالآيات التي تبقى معك.',
    privacy: 'بلا حساب. كل شيء يبقى على هاتفك.',
    getApp: 'حمّل التطبيق',
    howItWorks: 'شاهد كيف يعمل',
    sections: 'الأقسام',
    appStore: ['حمّله من', 'App Store'],
    googlePlay: ['احصل عليه من', 'Google Play'],
    rise: {
      badge: 'آية واحدة في كل شاشة',
      title: (ayat: string) => [`${ayat} آية.`, 'لكل آية منها الشاشة كاملة.'],
      label: 'عدد الآيات في كل سورة',
      longest: 'الأطول',
      shortest: 'الأقصر',
      average: 'في المتوسط',
      perSurah: 'في السورة',
      ayat: (n: number) => ayatAr(n),
      about: (n: number) => `نحو ${ayatAr(n)}`,
    },
    chart: {
      surahs: (n: number) => `${n} سورة`,
      tip: (n: number, name: string, verses: number) => `${n}. ${name} · ${ayatAr(verses)}`,
      summary: (surahs: number, ayat: string, longest: string, most: number) =>
        `مخطط بأعمدة لسور القرآن الـ${surahs} حسب طولها: ${ayat} آية في المجموع، وأطولها سورة ${longest} وفيها ${ayatAr(most)}.`,
    },
  },
  phone: {
    forYou: 'لك',
    today: (n: number, goal: number) => `${n} من ${goal} اليوم`,
    swipeUp: 'اسحب للأعلى',
    memorizeAdded: 'أُضيفت إلى قائمة الحفظ',
    review: 'مراجعة',
    shareTitle: 'مشاركة',
    image: 'صورة',
    video: 'فيديو',
    save: 'حفظ',
    copyText: 'نسخ النص',
    share: 'مشاركة',
    label: 'شاشة تطبيق Scroll Ayah',
  },
  story: {
    eyebrow: 'كيف يعمل',
    steps: [
      {
        title: 'آية واحدة. الشاشة كلها.',
        body: 'كل آية بحجم يناسب الشاشة، ومعناها تحتها إن شئت. اسحب للأعلى حين تكون مستعدًا للتي تليها.',
      },
      {
        title: 'استمع والكلمات تُضاء.',
        body: (all: number, timed: number) =>
          `${all} تلاوة. ومع ${timed} منها تُضاء كل كلمة لحظة تلاوتها، وينتقل بك التشغيل التلقائي إلى الآية التالية.`,
      },
      {
        title: 'احتفظ بما يبقى معك.',
        body: 'أعجبتك آية؟ احفظها لتعود إليها. آياتك المحفوظة تنتظرك في القائمة.',
      },
      {
        title: 'احفظها عن ظهر قلب.',
        body: 'اضغط مرتين على الآية لتضيفها إلى الحفظ. تعود إليك بعد يوم ثم 3 و7 و14 و30 يومًا، وتُخفى كلمات أكثر في كل مرة.',
      },
      {
        title: 'شاركها بطاقةً أو فيديو.',
        body: 'بطاقة أنيقة بالأبيض والأسود، أو مقطع قصير تُضاء فيه الكلمات مع التلاوة.',
      },
    ],
  },
  statement: { caption: (ref: string) => ref },
  feelings: {
    eyebrow: 'تصفّح حسب شعورك',
    title: 'ابدأ من حالك.',
    tabs: 'المشاعر',
    body: 'اختر شعورًا من القائمة، فيعرض لك التطبيق آيات قليلة مختارة لتلك الحال.',
    names: {
      anxious: 'القلق',
      grateful: 'الامتنان',
      sad: 'الحزن',
      hopeful: 'الأمل',
      lonely: 'الوحدة',
      tired: 'التعب',
      guidance: 'طلب الهداية',
    },
  },
  goal: {
    eyebrow: 'الوِرد اليومي',
    title: 'قليلٌ كل يوم.',
    body: 'اختر آية أو 3 أو 7 أو 10 آيات في اليوم، وحافظ على أيامك المتتالية، وضع آية اليوم على شاشتك الرئيسية.',
    widgetAyah: 'آية اليوم',
    streak: 'أيام متتالية',
    today: (n: number, goal: number) => `${n}/${goal} اليوم`,
    homeLabel: 'شاشة رئيسية فيها أداة آية اليوم وأداة الأيام المتتالية',
  },
  promises: {
    eyebrow: 'صُمّم ليكون هادئًا',
    items: [
      {
        title: 'بلا حساب.',
        body: 'لا شيء تسجّل فيه. افتح التطبيق وابدأ القراءة.',
      },
      {
        title: 'كل شيء يبقى على هاتفك.',
        body: 'محفوظاتك وأيامك وتقدّمك على الجهاز وحده. بلا تحليلات، وبلا تتبّع.',
      },
      {
        title: 'يعمل دون إنترنت.',
        body: 'نص القرآن وترجمة Pickthall الإنجليزية مع التطبيق. أما التلاوات فتعمل عند الاتصال.',
      },
      {
        title: 'إحدى عشرة لغة.',
        body: copy.promises.items[3].body,
      },
    ],
  },
  promiseArt: {
    ...copy.promiseArt,
    signUp: 'إنشاء حساب',
    emailField: 'البريد الإلكتروني',
    passwordField: 'كلمة المرور',
    start: 'افتح واقرأ',
    onPhone: 'على هذا الهاتف',
    kept: ['الآيات المحفوظة', 'الإعجابات', 'الحفظ', 'الأيام المتتالية', 'الوِرد اليومي', 'الإعدادات'],
    offline: 'دون اتصال',
    readsOffline: 'القراءة دون إنترنت',
  },
  reciters: {
    eyebrow: 'التلاوة',
    title: 'أصواتٌ تعرفها.',
    body: 'تسجيلات من Quran.com وeveryayah.com. اختر قارئك في التطبيق واستمع إليه قبل أن تبدأ.',
  },
  stats: {
    label: 'Scroll Ayah بالأرقام',
    title: 'القرآن كله، معك.',
    body: 'كل آية بالرسم العثماني على هاتفك، ومعها 13 ترجمة بعشر لغات، والنطق بالحروف اللاتينية، وتفسير ابن كثير المختصر بالإنجليزية بلمسة.',
    ayat: 'آية',
    surahs: 'سورة',
    reciters: 'تلاوة',
    languages: 'لغة للتطبيق',
  },
  download: {
    title: 'احمل معك آيةً اليوم.',
    body: 'مجاني على iPhone وAndroid. بلا حساب، وبلا إعلانات، ولا شيء تضبطه.',
  },
  footer: {
    sources: 'نص القرآن: الرسم العثماني برواية حفص، عن Quran.com. الترجمة الإنجليزية: مارمادوك بكتال. التلاوات: Quran.com وeveryayah.com.',
    rights: (year: number) => `© ${year} Scroll Ayah`,
    label: 'روابط الموقع',
    links: {
      contact: 'تواصل معنا',
      report: 'الإبلاغ عن مشكلة',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الاستخدام',
    },
  },
};
