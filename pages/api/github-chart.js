// Serves the GitHub contribution chart from our own origin, so visitors' browsers never
// contact the third-party chart service (no IP address or referrer leaves the site).
const CHART_URL = 'https://ghchart.rshah.org/CBA6DD/maclillis';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', ['GET', 'HEAD']);
    return res.status(405).end();
  }

  try {
    const upstream = await fetch(CHART_URL, { signal: AbortSignal.timeout(5000) });
    const type = upstream.headers.get('content-type') || '';
    if (!upstream.ok || !type.includes('image/svg+xml')) {
      return res.status(502).end();
    }
    const svg = await upstream.text();
    if (svg.length > 500_000) {
      return res.status(502).end();
    }

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    // Third-party SVG served from our origin: never let it run script or load anything,
    // even if someone opens the URL directly.
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // The chart changes at most a few times a day; let the CDN keep it.
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400');
    return res.status(200).send(req.method === 'HEAD' ? '' : svg);
  } catch (error) {
    console.error('GitHub chart fetch failed:', error);
    return res.status(502).end();
  }
}
