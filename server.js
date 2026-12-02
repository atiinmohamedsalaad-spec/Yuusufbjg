'use strict';
const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

let ai;
if (API_KEY) ai = new GoogleGenAI({ apiKey: API_KEY });

// Small in-memory per-IP limit to reduce accidental abuse on a public demo.
const buckets = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now - b.start > 60_000) b = { start: now, count: 0 };
  b.count += 1; buckets.set(ip, b);
  if (b.count > 20) return res.status(429).json({ error: 'Codsiyo badan ayaa yimid. Sug hal daqiiqo kadib isku day.' });
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'YUUSUF AI', configured: Boolean(API_KEY), model: MODEL });
});

app.post('/api/chat', rateLimit, async (req, res) => {
  try {
    if (!API_KEY || !ai) return res.status(503).json({ error: 'Gemini API key wali laguma darin server-ka. Ku dar GEMINI_API_KEY qaybta Environment Variables.' });
    const raw = req.body && req.body.messages;
    if (!Array.isArray(raw) || raw.length === 0 || raw.length > 24) {
      return res.status(400).json({ error: 'Fariimaha lama aqbalin. Dib u bilow sheekada oo isku day.' });
    }
    const contents = [];
    for (const item of raw) {
      if (!item || !['user', 'model'].includes(item.role) || typeof item.text !== 'string') continue;
      const text = item.text.trim().slice(0, 6000);
      if (!text) continue;
      // Gemini conversation history must alternate user/model; skip duplicate adjacent roles.
      if (contents.length && contents[contents.length - 1].role === item.role) {
        contents[contents.length - 1].parts[0].text += '\n' + text;
      } else {
        contents.push({ role: item.role, parts: [{ text }] });
      }
    }
    if (!contents.length || contents[contents.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'Fariinta ugu dambaysa waa inay adiga kaa timaaddaa.' });
    }
    const result = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction: 'You are YUUSUF AI, a helpful, honest, safe assistant. Reply in clear Somali when the user writes Somali, and otherwise use the user\'s language. Explain technical steps simply. Do not claim an action succeeded unless it did.',
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    });
    const reply = (result.text || '').trim();
    if (!reply) return res.status(502).json({ error: 'Gemini jawaab madhan ayuu soo celiyey. Mar kale isku day.' });
    res.json({ reply });
  } catch (err) {
    console.error('Gemini request failed:', err && (err.message || err));
    const msg = String(err && err.message || 'Unknown error');
    if (/API key|API_KEY_INVALID|invalid.*key|unauthorized/i.test(msg)) {
      return res.status(401).json({ error: 'Gemini API key-ga waa khaldan yahay ama ma shaqaynayo. Ka hubi Environment Variables.' });
    }
    if (/quota|rate.?limit|resource_exhausted/i.test(msg)) {
      return res.status(429).json({ error: 'Xadka isticmaalka Gemini ayaa la gaaray. Sug kadib isku day.' });
    }
    res.status(500).json({ error: 'Xiriirka Gemini wuu fashilmay. Hubi API key-ga, model-ka iyo logs-ka server-ka.' });
  }
});

app.get('/{*splat}', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, '0.0.0.0', () => console.log(`YUUSUF AI listening on ${PORT}; model=${MODEL}; key=${Boolean(API_KEY)}`));
