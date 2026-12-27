/** Who runs the site and the app, and where to reach them. Used by the legal pages, forms and footer. */
export const SITE = {
  name: 'Scroll Ayah',
  url: 'https://scrollayah.com',
  email: 'dev@voultrex.com',
  publisher: 'Voultrex',
  /** Other ways people write the name, given to search engines as the site's alternate names. */
  alternateNames: ['ScrollAyah', 'Scroll Ayah app', 'scrollayah.com', 'Scroll Ayah: آيات قرآنية'],
  /**
   * Store pages for the download buttons. Google Play's follows from the package name; Apple's has
   * the app's number from App Store Connect. A store left as null has no button.
   */
  stores: {
    appStore: 'https://apps.apple.com/app/scroll-ayah-quran-verses/id6831028068' as string | null,
    googlePlay: 'https://play.google.com/store/apps/details?id=com.scrollayah.app' as string | null,
  },
} as const;

/** The share picture (app/opengraph-image.tsx). A page that sets its own openGraph must name it again. */
export const SHARE_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, type: 'image/png' };

/**
 * Search and share details for one page: its title, description, address, and the card shown when
 * someone shares the link. Without this a page would show the home page's card.
 */
export function pageMeta({ path, title, description, alt }: { path: string; title: string; description: string; alt: string }) {
  const images = [{ ...SHARE_IMAGE, alt }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, type: 'website' as const, locale: 'en_US', images },
    twitter: { card: 'summary_large_image' as const, title, description, images },
  };
}
