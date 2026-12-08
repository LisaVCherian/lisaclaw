// Vercel serverless function: forwards a chat message to LisaClaw on Lyzr.
// The API key lives only in Vercel environment variables (LYZR_API_KEY).
// Only the answer text is sent back to the browser - never the knowledge-base chunks.

const LYZR_URL = 'https://agent-prod.studio.lyzr.ai/v3/inference/chat/';
const MAX_MESSAGE_CHARS = 500;
const MAX_PER_IP_PER_HOUR = 30; // best-effort: resets when Vercel recycles the instance

const hits = new Map(); // ip -> array of timestamps (ms)

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_IP_PER_HOUR;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { LYZR_API_KEY, LYZR_AGENT_ID, LYZR_USER_ID } = process.env;
  if (!LYZR_API_KEY || !LYZR_AGENT_ID || !LYZR_USER_ID) {
    return res.status(500).json({ error: 'Server is not configured yet.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    return res.status(429).json({ error: 'LisaClaw needs a breather. Please try again in a bit, or email Lisa directly.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const sessionKey = typeof body?.session === 'string' ? body.session : '';

  if (!message) return res.status(400).json({ error: 'Please type a question.' });
  if (message.length > MAX_MESSAGE_CHARS) {
    return res.status(400).json({ error: `Please keep questions under ${MAX_MESSAGE_CHARS} characters.` });
  }
  // Session ids from the browser are untrusted: allow only short alphanumeric keys.
  const safeSession = /^[a-zA-Z0-9]{8,40}$/.test(sessionKey) ? sessionKey : 'anon';

  try {
    const lyzr = await fetch(LYZR_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': LYZR_API_KEY },
      body: JSON.stringify({
        user_id: LYZR_USER_ID,
        agent_id: LYZR_AGENT_ID,
        session_id: `${LYZR_AGENT_ID}-web-${safeSession}`,
        message,
      }),
    });

    if (!lyzr.ok) {
      console.error('Lyzr error', lyzr.status, await lyzr.text().catch(() => ''));
      return res.status(502).json({ error: 'LisaClaw is having trouble right now. Please try again, or email Lisa directly.' });
    }

    const data = await lyzr.json();
    const answer = typeof data?.response === 'string' ? data.response : '';
    if (!answer) {
      return res.status(502).json({ error: 'LisaClaw went quiet. Please try again.' });
    }
    // Only the answer leaves the server.
    return res.status(200).json({ answer });
  } catch (err) {
    console.error('Request failed', err);
    return res.status(502).json({ error: 'LisaClaw is having trouble right now. Please try again, or email Lisa directly.' });
  }
};
