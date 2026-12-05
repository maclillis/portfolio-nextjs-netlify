import nodemailer from 'nodemailer';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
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
        response: recaptchaToken || '',
      }),
    });
    recaptchaResult = await recaptchaResponse.json();
  } catch (error) {
    console.error('reCAPTCHA verification failed:', error);
  }

  if (!recaptchaResult.success || recaptchaResult.score < 0.5) {
    await notifySlack(`:x: *reCAPTCHa-validation failed* :rotating_light:\n\n\n*Namn:* ${name}\n*Email:* ${email}\n*Meddelande:*\n\n${message}`);
    return res.status(400).json({ error: 'Valideringen misslyckades. Försök igen.' });
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SERVER,
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO_MAIL,
      replyTo: email,
      subject: `Nytt meddelande från ${name}${subject ? ` - ${subject}` : ''}`,
      text: `${message}\n\nEmail: ${email}\n`,
      html: `<p>${escapeHtml(message).replace(/\n/g, '<br>')}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p>`,
    });
  } catch (error) {
    console.error('Sending contact mail failed:', error);
    await notifySlack(`:x: *Message was not sent!* :warning:\n\n*Error:* ${error.message}\n\n*Namn:* ${name}\n*Email:* ${email}\n*Meddelande:*\n\n${message}`);
    return res.status(500).json({ error: 'Det gick inte att skicka meddelandet. Försök igen senare.' });
  }

  //Let's send a notification to Slack
  await notifySlack(':bell: *Ping! New message is incoming* :memo:');
  return res.status(200).json({ success: true });
}
