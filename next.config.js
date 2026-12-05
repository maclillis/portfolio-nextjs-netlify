/** @type {import('next').NextConfig} */

const path = require('path');

const redirects = require('./redirects');
const getLastModifiedDate = require('./utils/getLastModifiedDate');

// Resolved once at build time; the sitemap runs in a serverless function without git.
const STATIC_PAGES = ['index', 'om', 'kontakt', 'projekt', 'integritetspolicy', 'cookie-policy', 'cookie-installningar'];
const staticPagesLastmod = Object.fromEntries(
  STATIC_PAGES.map((page) => [`pages/${page}.js`, getLastModifiedDate(`pages/${page}.js`)])
);

// Enforced. Checked live in report-only mode on every page, with and without cookie consent
// (GTM, GA4, Hotjar, reCAPTCHA): no violations. A new GTM tag that loads from another
// domain must be added here, or the browser will block it.
const contentSecurityPolicy = [
  "default-src 'self'",
  // GTM custom HTML tags and Next.js need inline scripts until we move to nonces.
  // 'unsafe-eval' only in `next dev`, which needs it for hot reloading and error overlays.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://*.hotjar.com`,
  "style-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "img-src 'self' data: blob: https://cdn.sanity.io https://www.googletagmanager.com https://*.google-analytics.com https://*.hotjar.com",
  "font-src 'self' data: https://*.hotjar.com",
  "connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io https://www.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.hotjar.com https://*.hotjar.io wss://*.hotjar.com",
  "frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com https://www.googletagmanager.com https://vars.hotjar.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
];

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
  poweredByHeader: false,
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          ...securityHeaders,
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  async redirects() {
    return redirects;
  },
};

module.exports = nextConfig;