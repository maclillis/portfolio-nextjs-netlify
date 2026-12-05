export const config = {
  api: {
    bodyParser: { sizeLimit: '20kb' },
  },
};

const SITE_HOST = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_BASE_URL).hostname;
  } catch {
    return null;
  }
})();

// reCAPTCHA reports the hostname the token was issued on; only accept our own.
const ALLOWED_HOSTNAMES = new Set([SITE_HOST, 'localhost'].filter(Boolean));

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Visitor text going to Slack: neutralise mentions (<!channel>, <@user>), link markup and
// @here/@channel, and cap the length.
const slackSafe = (value = '', max = 3000) =>
  String(value)
    .slice(0, max)
    .replace(/[<>]/g, '')
    .replace(/@(channel|here|everyone)/gi, '$1');

// Best-effort, per-instance rate limit. Serverless instances are short-lived, so this only
// slows down bursts; a Netlify rate limiting rule on /api/* is the real limit.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_REQUESTS;
}

const clientIp = (req) =>
  req.headers['x-nf-client-connection-ip'] ||
  String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  'unknown';

// Slack notifications are best effort: a failing webhook must never stop the mail or crash the handler.
async function notifySlack(text) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
  } catch (error) {
    console.error('Slack notification failed:', error);
  }
}

// Mail goes out through Resend's HTTP API. The API key only has sending access, so it
// cannot read any inbox if it leaks.
async function sendMail(payload) {
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    throw new Error('Mail is not configured (RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL)');
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 300)}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Browsers always send Origin on a cross-origin or same-origin POST from fetch().
  const origin = req.headers.origin;
  if (origin) {
    let originHost = null;
    try {
      originHost = new URL(origin).hostname;
    } catch {
      // fall through
    }
    if (!ALLOWED_HOSTNAMES.has(originHost)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
  }

  if (isRateLimited(clientIp(req))) {
    res.setHeader('Retry-After', String(WINDOW_MS / 1000));
    return res.status(429).json({ error: 'För många försök. Vänta en stund och försök igen.' });
  }

  const { name, email, message, subject, honeypot, recaptchaToken } = req.body || {};

  //If honeypot-field is filled, stop the submit.
  if (honeypot) {
    return res.status(400).json({ error: 'Spam upptäckt, meddelandet har inte skickats.' });
  }

  const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
  if (!isText(name, 200) || !isText(email, 320) || !isText(message, 10000) || (subject && !isText(subject, 200))) {
    return res.status(400).json({ error: 'Fyll i namn, e-post och meddelande.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'E-postadressen ser inte ut att stämma.' });
  }

  // Verify reCAPTCHA
  let recaptchaResult = {};
  try {
    const recaptchaResponse = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: process.env.RECAPTCHA_SECRET_KEY || '',
        response: typeof recaptchaToken === 'string' ? recaptchaToken : '',
      }),
    });
    recaptchaResult = await recaptchaResponse.json();
  } catch (error) {
    console.error('reCAPTCHA verification failed:', error);
  }

  const recaptchaOk =
    recaptchaResult.success === true &&
    recaptchaResult.score >= 0.5 &&
    recaptchaResult.action === 'submit' &&
    ALLOWED_HOSTNAMES.has(recaptchaResult.hostname);

  if (!recaptchaOk) {
    // Deliberately no visitor text here: this branch is reachable without passing the captcha.
    await notifySlack(`:x: *reCAPTCHA-validation failed* (score: ${Number(recaptchaResult.score) || 0}, action: ${slackSafe(recaptchaResult.action || '-', 40)}, host: ${slackSafe(recaptchaResult.hostname || '-', 100)})`);
    return res.status(400).json({ error: 'Valideringen misslyckades. Försök igen.' });
  }

  try {
    await sendMail({
      // Sent from our own domain (verified in Resend) to a private inbox that never appears on the site.
      from: process.env.CONTACT_FROM_EMAIL,
      to: process.env.CONTACT_TO_EMAIL,
      reply_to: email,
      subject: `Nytt meddelande från ${name}${subject ? ` - ${subject}` : ''}`.replace(/[\r\n]+/g, ' '),
      text: `Namn: ${name}\nE-post: ${email}\nÄrende: ${subject || '-'}\n\nMeddelande:\n\n${message}\n`,
      html: `<p><strong>Namn:</strong> ${escapeHtml(name)}<br><strong>E-post:</strong> ${escapeHtml(email)}<br><strong>Ärende:</strong> ${escapeHtml(subject || '-')}</p><p><strong>Meddelande:</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });
  } catch (error) {
    console.error('Sending contact mail failed:', error);
    await notifySlack(`:x: *Message was not sent!* :warning:\n\n*Error:* ${slackSafe(error.message, 500)}\n\n*Namn:* ${slackSafe(name, 200)}\n*Email:* ${slackSafe(email, 320)}\n*Meddelande:*\n\n${slackSafe(message)}`);
    return res.status(500).json({ error: 'Det gick inte att skicka meddelandet. Försök igen senare.' });
  }

  //Let's send a notification to Slack
  await notifySlack(':bell: *Ping! New message is incoming* :memo:');
  return res.status(200).json({ success: true });
}
