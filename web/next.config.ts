import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';

// A static site: `npm run build` writes plain files to out/, ready for any static host.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  // web/ has its own lockfile inside the app's repo; build from here, not from the app.
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};

export default nextConfig;
