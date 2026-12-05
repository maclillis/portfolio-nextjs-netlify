// All redirects use an explicit 301 (Next.js' `permanent: true` sends 308).
// Every rule points straight at its final URL, so there are no redirect chains.
// Order matters: the first matching rule wins, so specific rules go before the catch-alls.

const moved = (source, destination) => ({ source, destination, statusCode: 301 });

// The blog was removed in December 2026. Two posts covered topics that now live as sections
// on the start page ("Min verktygslåda", "Hur lyckas man med sin webb?"), and the rest of the
// blog (/blogg, every post and every tag page under /blogg/taggar) goes there as well.
const BLOG_POSTS = [
    'hur-lyckas-man-med-sin-webb',
    'min-digitala-verktygslada',
    'varfoer-startsidan-pa-din-webb-rent-affaersmaessigt-inte-betyder-ett-skvatt',
    'nej-hemsidan-ar-inte-dod',
    'att-anvaenda-sidbyggare-eller-inte-anvaenda-sidbyggare',
    'ai-min-mindre-begavade-super-kompetenta-kompis-och-kollega',
];

const redirects = [
    // Old /jobb section
    moved('/jobb', '/projekt'),
    moved('/jobb/portfolio-webb-i-react-och-next-js', '/projekt/portfolio-webb-i-react-och-next-js'),
    moved('/jobb/raspberry-pi-system-monitor', '/projekt/raspberry-pi-system-monitor'),
    moved('/jobb/tunnelbana-tabell-app-i-react-axios', '/projekt/tunnelbana-tabell-app-i-react-axios'),
    moved('/projekt/sl-time-table-dashboard', '/projekt/tunnelbana-tabell-app-i-react-axios'),

    // Cookie pages that were linked under the wrong path
    moved('/projekt/cookie-installningar', '/cookie-installningar'),
    moved('/blogg/cookie-policy', '/cookie-installningar'),
    moved('/blogg/cookie-installningar', '/cookie-installningar'),
    moved('/blogg/taggar/cookie-installningar', '/cookie-installningar'),

    // Removed blog: each known post explicitly, then everything else under /blogg and the old /blog
    ...BLOG_POSTS.map((slug) => moved(`/blogg/${slug}`, '/')),
    ...BLOG_POSTS.map((slug) => moved(`/blog/${slug}`, '/')),
    moved('/blogg/:path*', '/'),
    moved('/blog/:path*', '/'),
];

module.exports = redirects;
