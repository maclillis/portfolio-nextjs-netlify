// This endpoint is public, so treat the message as untrusted: cap its length and
// neutralise Slack mentions (<!channel>, <!here>, <@user>) and link markup.
const sanitize = (text) =>
  String(text)
    .slice(0, 1500)
    .replace(/<!?[@#]?[^>]*>/g, '')
    .replace(/@(channel|here|everyone)/gi, '$1');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body || {};

  // Your Slack webhook URL
  const slackWebhookUrl = process.env.SLACKBOT_WEBHOOK_URL;
  if (!slackWebhookUrl) {
    return res.status(500).json({ error: 'Slack webhook is not configured' });
  }

  const payload = JSON.stringify({
    text: message ? sanitize(message) : ':bell: Pling! Someone is currently visiting the portfolio.',
  });

  try {
    const response = await fetch(slackWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: payload,
    });

    if (response.ok) {
      return res.status(200).json({ success: true });
    }
    return res.status(502).json({ error: 'Failed to send notification' });
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
}
