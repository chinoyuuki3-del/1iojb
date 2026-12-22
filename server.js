import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 3000);
const root = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(root, 'public')));

function keyOrError(res) {
  const key = process.env.ONEMIN_API_KEY;
  if (!key || key.includes('ここに')) {
    res.status(503).json({ error: 'まだAPIキーが入っていません。.env を作って ONEMIN_API_KEY を入れてね。' });
    return null;
  }
  return key;
}

async function oneMin(pathname, options = {}) {
  const response = await fetch(`https://api.1min.ai/openai/v1${pathname}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = data?.error?.message || `APIエラー (${response.status})`;
    throw new Error(error);
  }
  return data;
}

app.get('/api/models', async (_req, res) => {
  const key = keyOrError(res);
  if (!key) return;
  try {
    const data = await oneMin('/models', { headers: { Authorization: `Bearer ${key}` } });
    res.json({ models: (data.data || []).map(x => ({ id: x.id, provider: x.owned_by || '' })) });
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const key = keyOrError(res);
  if (!key) return;
  const { model, messages } = req.body || {};
  if (typeof model !== 'string' || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: '送る内容が足りないよ。' });
  }
  const cleanMessages = messages
    .filter(m => ['system', 'user', 'assistant'].includes(m?.role) && typeof m?.content === 'string')
    .slice(-30)
    .map(m => ({ role: m.role, content: m.content.slice(0, 16000) }));
  try {
    const data = await oneMin('/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: cleanMessages, max_completion_tokens: 3000 })
    });
    res.json({ text: data?.choices?.[0]?.message?.content || '返事が空だったよ。もう一度ためしてみて。', usage: data.usage || null });
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

app.listen(port, () => console.log(`One Minute Code Chat: http://localhost:${port}`));
