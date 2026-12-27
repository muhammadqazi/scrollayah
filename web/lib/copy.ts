import type { Surah, Verse } from '@/lib/content';

/**
 * Every visible string on the site, in one place. This is the English; lib/copy-ar.ts is the
 * Arabic home page (the legal pages and forms stay in English).
 * Wording follows the app's own English dictionary (src/i18n/en.ts) where the app says the same thing.
 */
export const copy = {
  /** How this language shows an ayah: with Pickthall's translation, and its reference. */
  quran: {
    translation: true,
    ref: (v: Verse) => `${v.surahName} ${v.key}`,
  },
  surahName: (s: Pick<Surah, 'name' | 'arabic'>) => s.name,
  reciterName: (name: string) => name,
  meta: {
    title: 'Scroll Ayah: the Quran verses app, one ayah at a time',
    description:
      'A calm Quran app for iPhone and Android: one ayah per screen. Swipe up for the next verse, hear it recited as the words light up, and keep a daily goal.',
    ogAlt: 'Scroll Ayah: the Quran, one ayah at a time',
    ogTagline: 'The Quran, one ayah at a time.',
    /** For search engines (schema.org): what the app is, in one line. */
    appSummary:
      'A Quran app with one ayah per screen: swipe up for the next verse, recitations with words that light up, translations in ten languages, a daily goal and gentle memorization. No account, no ads.',
  },
  nav: {
    download: 'Get the app',
    /** Links starting with # are sections of the home page. */
    links: [
      { label: 'How it works', href: '#how' },
      { label: 'Reciters', href: '#reciters' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Contact', href: '/contact' },
    ],

    home: 'Scroll Ayah home',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    menu: 'Menu',
    openMenu: 'Open the menu',
    closeMenu: 'Close the menu',
    /** The link to the home page in the other language. */
    language: { label: 'العربية', href: '/ar', lang: 'ar' },
    recitation: {
      title: 'Recitation',
      reciter: "Sa'ud ash-Shuraim",
      play: (reciter: string) => `Play the Quran recited by ${reciter}`,
      pause: 'Pause the recitation',
      previous: 'Previous surah',
      next: 'Next surah',
    },
  },
  hero: {
    title: ['The Quran app,', 'one ayah at a time.'],
    body: 'A calm feed for the Quran. Swipe up for the next verse, tap play to hear it recited, and keep the ayat that stay with you.',
    privacy: 'No account needed. Everything stays on your phone.',
    getApp: 'Get the app',
    howItWorks: 'See how it works',
    sections: 'Sections',
    /** Store buttons: the small line, then the store's name. */
    appStore: ['Download on the', 'App Store'],
    googlePlay: ['Get it on', 'Google Play'],
    rise: {
      badge: 'One ayah per screen',
      title: (ayat: string) => [`${ayat} ayat.`, 'Each one gets the whole screen.'],
      label: 'Ayat in each surah',
      longest: 'Longest',
      shortest: 'Shortest',
      average: 'On average',
      perSurah: 'per surah',
      ayat: (n: number) => `${n} ayat`,
      about: (n: number) => `about ${n} ayat`,
    },
    chart: {
      surahs: (n: number) => `${n} surahs`,
      tip: (n: number, name: string, verses: number) => `${n}. ${name} · ${verses} ayat`,
      summary: (surahs: number, ayat: string, longest: string, most: number) =>
        `A bar chart of the ${surahs} surahs by length: ${ayat} ayat in all, the longest being ${longest} with ${most}.`,
    },
  },
  phone: {
    forYou: 'For you',
    today: (n: number, goal: number) => `${n} of ${goal} today`,
    swipeUp: 'Swipe up',
    memorizeAdded: 'Added to Memorize',
    review: 'Review',
    shareTitle: 'Share',
    image: 'Image',
    video: 'Video',
    save: 'Save',
    copyText: 'Copy text',
    share: 'Share',
    label: 'The Scroll Ayah feed',
  },
  story: {
    eyebrow: 'How it works',
    steps: [
      {
        title: 'One ayah. The whole screen.',
        body: 'Each ayah is sized to fit the screen, with its meaning below. Swipe up when you are ready for the next.',
      },
      {
        title: 'Listen as the words light up.',
        body: (all: number, timed: number) =>
          `${all} recitations. With ${timed} of them, each word lights up as it is recited, and auto-play carries you on to the next ayah.`,
      },
      {
        title: 'Keep what stays with you.',
        body: 'Like an ayah, or save it to come back to. Your saved ayat wait for you in the menu.',
      },
      {
        title: 'Learn it by heart.',
        body: 'Double-tap an ayah to memorize it. It comes back after 1, 3, 7, 14 and 30 days, with more words hidden each time.',
      },
      {
        title: 'Share it as a card or a video.',
        body: 'A clean black and white card, or a short video where the words light up with the recitation.',
      },
    ],
  },
  statement: { caption: (ref: string) => `${ref} · translated by Pickthall` },
  feelings: {
    eyebrow: 'Scroll by feeling',
    title: 'Start from how you feel.',
    tabs: 'Feelings',
    body: 'Pick a feeling from the menu and the feed shows a short list of ayat for that state of heart.',
    names: {
      anxious: 'Anxious',
      grateful: 'Grateful',
      sad: 'Sad',
      hopeful: 'Hopeful',
      lonely: 'Lonely',
      tired: 'Tired',
      guidance: 'Seeking guidance',
    },
  },
  goal: {
    eyebrow: 'Daily goal',
    title: 'A little, every day.',
    body: 'Small and steady beats big and rare. Pick 1, 3, 7 or 10 ayat a day, keep a streak, and put today’s ayah on your home screen.',
    widgetAyah: 'Today’s ayah',
    streak: 'day streak',
    today: (n: number, goal: number) => `${n}/${goal} today`,
    homeLabel: 'A home screen with the Today’s ayah and Streak widgets',
  },
  promises: {
    eyebrow: 'Made to be calm',
    items: [
      {
        title: 'No account.',
        body: 'There is nothing to sign up for. Open the app and start reading.',
      },
      {
        title: 'Everything stays on your phone.',
        body: 'Your saves, streak and progress are kept on the device. No analytics, no tracking.',
      },
      {
        title: 'Reads offline.',
        body: 'The Quran and Pickthall’s translation come with the app. Recitations play when you are online.',
      },
      {
        title: 'Eleven languages.',
        body: 'English, العربية, اردو, Français, Español, Deutsch, Русский, Bahasa Indonesia, Türkçe, বাংলা and Bahasa Melayu.',
      },
    ],
  },
  /** Words inside the pictures beside each promise. */
  promiseArt: {
    signUp: 'Create account',
    emailField: 'Email',
    passwordField: 'Password',
    start: 'Open and read',
    onPhone: 'On this phone',
    kept: ['Saved ayat', 'Liked', 'Memorize', 'Streak', 'Daily goal', 'Settings'],
    offline: 'Offline',
    readsOffline: 'Reading without a connection',
    languages: ['English', 'العربية', 'اردو', 'Français', 'Español', 'Deutsch', 'Русский', 'Bahasa Indonesia', 'Türkçe', 'বাংলা', 'Bahasa Melayu'],
  },
  reciters: {
    eyebrow: 'Recitation',
    title: 'Voices you know.',
    body: 'Recordings from Quran.com and everyayah.com. Pick one in the app and preview it first.',
  },
  stats: {
    label: 'Scroll Ayah in numbers',
    title: 'The whole Quran, with you.',
    body: 'Every verse with Pickthall’s translation on the phone, and 12 more translations, transliteration and Ibn Kathir’s tafsir a tap away.',
    ayat: 'ayat',
    surahs: 'surahs',
    reciters: 'recitations',
    languages: 'app languages',
  },
  download: {
    title: 'Carry one ayah with you today.',
    body: 'Free on iPhone and Android. No account, no ads, nothing to set up.',
  },
  footer: {
    sources: 'Quran text: Uthmani script (Hafs), via Quran.com. Translation: Marmaduke Pickthall. Recitations: Quran.com and everyayah.com.',
    rights: (year: number) => `© ${year} Scroll Ayah`,
    label: 'Site links',
    links: {
      contact: 'Contact',
      report: 'Report a problem',
      privacy: 'Privacy policy',
      terms: 'Terms of use',
    },
  },

  /** Shared by the forms. Sending from the site isn't switched on yet; the forms say so and offer email. */
  form: {
    name: 'Your name',
    email: 'Your email',
    emailOptional: 'Your email (optional)',
    emailHint: 'Only if you would like a reply.',
    send: 'Send',
    sending: 'Sending…',
    required: 'Please fill this in.',
    badEmail: 'This doesn’t look like an email address.',
    offTitle: 'Sending from this page isn’t switched on yet.',
    offBody: (email: string) => `Your message is still here. Send it to ${email} from your email app instead, or copy it.`,
    openMail: 'Open in email app',
    copy: 'Copy message',
    copied: 'Copied',
  },
  contact: {
    title: 'Contact us',
    seoTitle: 'Contact the Scroll Ayah team: questions and ideas',
    description:
      'Questions, ideas or a word of thanks about the Scroll Ayah Quran app? Write to the team with the form on this page or by email. We read every message.',
    intro: 'Questions, ideas or a word of thanks. We read every message.',
    direct: 'Or email us directly at',
    message: 'Message',
    subject: 'Scroll Ayah: a message',
  },
  report: {
    title: 'Report a problem',
    seoTitle: 'Report a mistake in an ayah or recitation · Scroll Ayah',
    description:
      'Found a mistake in an ayah, a translation or a recitation, or something in the Scroll Ayah app not working? Tell us. We check every report against the source.',
    intro:
      'If you find a mistake in the Arabic, the translation or a recitation, please tell us. We check every report against the source and fix it in the next update.',
    kindLabel: 'What is it about?',
    kinds: {
      text: 'Arabic text',
      translation: 'Translation',
      audio: 'Recitation',
      app: 'Something not working',
      other: 'Something else',
    },
    ayah: 'Which ayah? (optional)',
    ayahHint: 'Surah and ayah, like 2:255.',
    badAyah: 'Write it as surah:ayah, like 2:255.',
    device: 'Your phone (optional)',
    devices: { iphone: 'iPhone', android: 'Android' },
    details: 'What happened?',
    detailsHint: 'What you saw, and what you expected instead.',
    subject: (kind: string) => `Scroll Ayah report: ${kind}`,
    /** Labels for the lines of the emailed report. */
    mail: { kind: 'About', ayah: 'Ayah', device: 'Phone' },
  },

  /**
   * The legal pages. Each paragraph may contain {email}, which the page turns into a link.
   * Keep these true to what the app does (app.json, src/audio, src/notifications).
   */
  privacy: {
    title: 'Privacy policy',
    seoTitle: 'Privacy policy: no account, no tracking · Scroll Ayah',
    description:
      'Scroll Ayah has no account, no analytics, no ads and no tracking. Here is exactly what the Quran app and this website do with your data, in plain words.',
    updated: 'Last updated 3 November 2026',
    sections: [
      {
        heading: 'In short',
        body: [
          'Scroll Ayah has no account, no analytics, no advertising and no tracking. What you do in the app stays on your phone. We, Voultrex, never receive it.',
        ],
      },
      {
        heading: 'What stays on your phone',
        body: [
          'Your saved and liked ayat, the ayat you are memorizing and when they are due, your daily goal, streak and progress, and your settings are kept in a database inside the app on your phone. Deleting the app deletes them.',
          'The home screen widgets show today’s ayah and your streak. They read this from the app on the same phone; nothing is sent anywhere.',
        ],
      },
      {
        heading: 'What the app downloads',
        body: [
          'The Quran text and Pickthall’s translation come with the app and work offline.',
          'To play a recitation, the app downloads the recording and its word timings from Quran.com (api.quran.com, api.qurancdn.com and the servers they use for audio) or from everyayah.com, depending on the reciter you choose. Tafsir is loaded from Quran.com and kept on the phone afterwards.',
          'As with visiting any website, these services can see your phone’s internet address and which recording or ayah was asked for. The app sends them nothing else: no account, no identifier and nothing about you. Their own privacy policies apply to their servers.',
        ],
      },
      {
        heading: 'Permissions',
        body: [
          'Photos: only used to save a card or video you chose to save. The app doesn’t look through your photos.',
          'Notifications: only if you turn on reminders. They are scheduled on the phone itself; there is no push server.',
          'When you share an ayah, it goes to the app you pick. What that app does with it is up to that app.',
        ],
      },
      {
        heading: 'This website',
        body: [
          'This site uses no cookies and no analytics, and its fonts are served from the site itself. If you choose light or dark with the switch at the top, your browser remembers that choice on your own device (in local storage, under “scrollayah-theme”).',
        ],
      },
      {
        heading: 'When you write to us',
        body: [
          'If you contact us or report a problem, by email or through the forms on this site, we receive what you write, your email address if you give it, and for a report the ayah and phone it is about. We use it only to reply and to fix the problem. We don’t share it or use it for anything else, and we keep it no longer than we need to. To have a message deleted, email {email}.',
        ],
      },
      {
        heading: 'Children',
        body: ['Scroll Ayah collects no personal data from anyone, children included.'],
      },
      {
        heading: 'Changes',
        body: ['If what the app does with data ever changes, we will update this page and the date above before the change reaches the app.'],
      },
      {
        heading: 'Contact',
        body: ['Scroll Ayah is made by Voultrex. Questions about privacy: {email}.'],
      },
    ],
  },
  terms: {
    title: 'Terms of use',
    seoTitle: 'Terms of use for the Scroll Ayah Quran verses app',
    description:
      'The terms for using the Scroll Ayah Quran app on iPhone and Android and this website: the Quran text, translations and recitations, sharing, and changes.',
    updated: 'Last updated 3 November 2026',
    sections: [
      {
        heading: 'Using Scroll Ayah',
        body: ['Scroll Ayah is made by Voultrex. By using the app or this website you agree to these terms. The app is free and needs no account.'],
      },
      {
        heading: 'The Quran text, translation and recitations',
        body: [
          'The Arabic is the Uthmani script (Hafs), via Quran.com. The English is the translation by Marmaduke Pickthall. Tafsir is Ibn Kathir (abridged), via Quran.com. Recitations belong to their reciters and publishers and are played from Quran.com and everyayah.com.',
          'We check the text against these sources. If you find a mistake, please report it at {email} or on the Report a problem page, and we will correct it.',
        ],
      },
      {
        heading: 'Feelings and reminders',
        body: [
          'The lists of ayat for each feeling are a selection to help you reflect. They are not a religious ruling. For questions of practice, please ask a qualified scholar.',
        ],
      },
      {
        heading: 'Sharing',
        body: [
          'You are welcome to share ayah cards and videos. Please share them with care, without changing the words or presenting them out of their meaning.',
        ],
      },
      {
        heading: 'No warranty',
        body: [
          'Scroll Ayah is provided as it is, without warranties of any kind. To the extent the law allows, Voultrex is not liable for any loss arising from using the app or this website.',
        ],
      },
      {
        heading: 'Changes',
        body: ['We may update these terms. The date above shows when they last changed.'],
      },
      {
        heading: 'Contact',
        body: ['Questions about these terms: {email}.'],
      },
    ],
  },
} as const;

/** The same shape with plain strings, numbers and booleans, so another language can fill it in. */
type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends (...args: infer A) => infer R
        ? (...args: A) => Widen<R>
        : { [K in keyof T]: Widen<T[K]> };

export type Copy = Widen<typeof copy>;
