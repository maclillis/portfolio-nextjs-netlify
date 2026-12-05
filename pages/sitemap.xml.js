import { groq } from "next-sanity";
import { client } from '../sanity/lib/client';

// Last-modified dates come from git at build time (see next.config.js).
const lastModified = JSON.parse(process.env.STATIC_PAGES_LASTMOD || '{}');

const staticPages = [
    { url: '', file: 'pages/index.js', changefreq: 'monthly', priority: '1.0' },
    { url: 'om', file: 'pages/om.js', changefreq: 'yearly', priority: '0.8' },
    { url: 'kontakt', file: 'pages/kontakt.js', changefreq: 'yearly', priority: '0.8' },
    { url: 'projekt', file: 'pages/projekt.js', changefreq: 'yearly', priority: '0.7' },
    { url: 'blogg', file: 'pages/blogg.js', changefreq: 'monthly', priority: '0.7' },
    { url: 'integritetspolicy', file: 'pages/integritetspolicy.js', changefreq: 'yearly', priority: '0.7' },
    { url: 'cookie-policy', file: 'pages/cookie-policy.js', changefreq: 'yearly', priority: '0.7' },
    { url: 'cookie-installningar', file: 'pages/cookie-installningar.js', changefreq: 'yearly', priority: '0.7' },
  ].map((page) => ({ ...page, lastmod: lastModified[page.file] || null }));

const escapeXml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export async function getServerSideProps({ res }) {

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  // Fetch posts, pages, and media data from Sanity
  const query = groq`{
    "blogPosts": *[_type == "blog"]{
      "url": slug.current,
      "lastmod": _updatedAt,
      "image": featured.asset->url,
      _type
    },
    "workPosts": *[_type == "work"]{
      "url": slug.current,
      "lastmod": _updatedAt,
      "image": featured.asset->url,
      _type
    },
    "tagPages": *[_type == "tag"]{
        "url": slug.current,
        "lastmod": _updatedAt
    }
  }`;

  const { workPosts, blogPosts, tagPages } = await client.fetch(query);

  // Function to generate a URL entry in the sitemap
  const generateUrlEntry = (url, type, lastmod, changefreq, priority, image) => {

    let fullUrl;

    if (type === "blog") {
      fullUrl = `blogg/${url}`;
    } else if (type === "work") {
      fullUrl = `projekt/${url}`;
    } else if (type === "tag") {
        fullUrl = `blogg/taggar/${url}`;
      } else {
        fullUrl = `${url}`;
    }

    return `
            <url>
            <loc>${escapeXml(fullUrl ? `${baseUrl}/${fullUrl}` : baseUrl)}</loc>
            ${lastmod ? `<lastmod>${new Date(lastmod).toISOString()}</lastmod>` : ""}
            ${changefreq ? `<changefreq>${changefreq}</changefreq>` : ""}
            ${priority ? `<priority>${priority}</priority>` : ""}
            ${image ? `
                <image:image>
                <image:loc>${escapeXml(image)}</image:loc>
                </image:image>
            ` : ""}
            </url>
        `
  };

  // Generate the XML sitemap content
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
            xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
      ${staticPages.map(page => generateUrlEntry(page.url, 'static', page.lastmod, page.changefreq, page.priority)).join("")}
      ${workPosts.filter(workPost => workPost.url).map(workPost => generateUrlEntry(workPost.url, workPost._type, workPost.lastmod, "monthly", "0.7", workPost.image)).join("")}
      ${blogPosts.filter(blogPost => blogPost.url).map(blogPost => generateUrlEntry(blogPost.url, blogPost._type, blogPost.lastmod, "weekly", "0.8", blogPost.image)).join("")}
      ${tagPages.filter(tagPage => tagPage.url).map(tagPage => generateUrlEntry(tagPage.url, "tag", tagPage.lastmod, "weekly", "0.5")).join("")}
    </urlset>
  `.trim();

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
}

export default function Sitemap() {
    return null;
}