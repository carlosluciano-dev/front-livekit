import { AccessToken, AgentDispatchClient } from 'livekit-server-sdk';
import express from 'express';
import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

config({ path: '.env.local' });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const {
  LIVEKIT_URL,
  LIVEKIT_API_KEY,
  LIVEKIT_API_SECRET,
  PORT = '3001',
} = process.env;

const AGENT_NAME = process.env.AGENT_NAME || 'my-agent';

if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_URL) {
  console.error('Missing required env vars: LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET');
  process.exit(1);
}

const dispatchClient = new AgentDispatchClient(
  LIVEKIT_URL,
  LIVEKIT_API_KEY,
  LIVEKIT_API_SECRET,
);

// Serve built React app in production
app.use(express.static(path.join(__dirname, '../dist')));

// Token endpoint — creates a new room + participant token
// Accepts POST with session config: { llm, tts, voice, language, record }
app.post('/api/connection', async (req, res) => {
  try {
    const {
      stt, llm, tts, voice, language, instructions,
      temperature, noiseCancellation, preemptiveGeneration,
    } = req.body || {};
    const roomName = `room-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const identity = `user-${Math.random().toString(36).slice(2, 7)}`;

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity,
      ttl: '15m',
    });

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canPublishData: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();

    // Pass pipeline config as job metadata so the agent can configure dynamically
    const metadata = JSON.stringify({
      stt: stt || 'deepgram/nova-3',
      llm: llm || 'google/gemini-2.5-flash-lite',
      tts: tts || 'xai/tts-1',
      voice: voice || 'ara',
      language: language || 'pt-BR',
      instructions: instructions || '',
      temperature: typeof temperature === 'number' ? temperature : 0.8,
      noiseCancellation: noiseCancellation !== false,
      preemptiveGeneration: preemptiveGeneration !== false,
    });

    const dispatch = await dispatchClient.createDispatch(roomName, AGENT_NAME, { metadata });
    console.log(`Dispatched agent "${AGENT_NAME}" to room "${roomName}" with config:`, metadata);

    res.json({
      token,
      url: LIVEKIT_URL,
    });
  } catch (err) {
    console.error('Token generation failed:', err);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Token server running on http://0.0.0.0:${PORT}`);
  console.log(`LiveKit URL: ${LIVEKIT_URL}`);
});
