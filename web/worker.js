/**
 * Sends every other form of an address to the one page address, with a permanent (301) redirect,
 * then serves the site's static files:
 *   www or plain http          -> https://scrollayah.com
 *   /ar/  /privacy/            -> /ar  /privacy   (the files' own handling would use a temporary 307)
 *   /index.html  /ar.html      -> /    /ar
 */
const worker = {
  fetch(request, env) {
    const url = new URL(request.url);
    let moved = false;
    if (url.hostname === 'www.scrollayah.com' || url.protocol === 'http:') {
      url.hostname = 'scrollayah.com';
      url.protocol = 'https:';
      moved = true;
    }
    const path = cleanPath(url.pathname);
    if (path !== url.pathname) {
      url.pathname = path;
      moved = true;
    }
    if (moved) return Response.redirect(url.toString(), 301);
    return env.ASSETS.fetch(request);
  },
};

/** A page's one address: no trailing slash, no index.html, no .html. */
export function cleanPath(path) {
  let p = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/+$/, '') || '/';
  return p;
}

export default worker;
