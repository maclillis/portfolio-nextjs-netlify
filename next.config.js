/** @type {import('next').NextConfig} */

const path = require('path');

const redirects = require('./redirects');
const getLastModifiedDate = require('./utils/getLastModifiedDate');

// Resolved once at build time; the sitemap runs in a serverless function without git.
const STATIC_PAGES = ['index', 'om', 'kontakt', 'projekt', 'blogg', 'integritetspolicy', 'cookie-policy', 'cookie-installningar'];
const staticPagesLastmod = Object.fromEntries(
  STATIC_PAGES.map((page) => [`pages/${page}.js`, getLastModifiedDate(`pages/${page}.js`)])
);

const nextConfig = {
  reactStrictMode: true,
  env: {
    STATIC_PAGES_LASTMOD: JSON.stringify(staticPagesLastmod),
  },
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
    additionalData: `@import "./styles/themes/_variables.scss";`,
    // The styles still use @import (removed in Dart Sass 3); silenced until they move to @use.
    silenceDeprecations: ['import'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io'
      }
    ],
    // Next 16 only allows qualities listed here; the pages use quality={50}.
    qualities: [50, 75],
  },
  headers: async () => {
    return [
      {
        source: '/(.*)', 
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'index, follow', 
          },
        ],
      },
    ];
  },
  async redirects() {
    return redirects;
  },
};

module.exports = nextConfig;