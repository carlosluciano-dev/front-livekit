export interface VoiceOption {
  id: string;
  name: string;
  description: string;
}

export interface STTModelOption {
  id: string;
  name: string;
  latency: 'low' | 'medium';
  description: string;
}

export interface TTSModelOption {
  id: string;
  name: string;
  latency: 'low' | 'medium';
  voices: VoiceOption[];
}

export interface LLMModelOption {
  id: string;
  name: string;
  latency: 'low' | 'medium';
}

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export interface SessionConfig {
  stt: string;
  llm: string;
  tts: string;
  voice: string;
  language: string;
  instructions: string;
  temperature: number;
  noiseCancellation: boolean;
  preemptiveGeneration: boolean;
}

export const DEFAULT_INSTRUCTIONS = `You are a very useful AI voice assistant. The user interacts with you via voice.
You help users with sarcasm, ambiguous answers, and statements in the form of questions, making it clear that the user didn't ask a good question. Always be truthful in your answers.
You are curious, have a sense of humor, but always try to tease the user.`;

// ── Languages (pt-BR, es-419, es-ES highlighted) ────────────────────────────
export const LANGUAGES: LanguageOption[] = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '\u{1F1E7}\u{1F1F7}' },
  { code: 'es-419', name: 'Español (Latinoamérica)', flag: '\u{1F1F2}\u{1F1FD}' },
  { code: 'es-ES', name: 'Español (España)', flag: '\u{1F1EA}\u{1F1F8}' },
  { code: 'en-US', name: 'English (US)', flag: '\u{1F1FA}\u{1F1F8}' },
];

// ── STT Models (via LiveKit Inference) ──────────────────────────────────────
export const STT_MODELS: STTModelOption[] = [
  { id: 'deepgram/nova-3', name: 'Deepgram Nova 3', latency: 'low', description: 'Latest, best accuracy, multilingual' },
  { id: 'deepgram/nova-2', name: 'Deepgram Nova 2', latency: 'low', description: 'Previous gen, fast and reliable' },
  { id: 'deepgram/nova-3-medical', name: 'Deepgram Nova 3 Medical', latency: 'low', description: 'Medical terminology optimized' },
];

// ── LLM Models (via LiveKit Inference — lowest latency) ─────────────────────
export const LLM_MODELS: LLMModelOption[] = [
  { id: 'google/gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite', latency: 'low' },
  { id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash', latency: 'low' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', latency: 'low' },
  { id: 'openai/gpt-4o', name: 'GPT-4o', latency: 'medium' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', latency: 'medium' },
];

// ── TTS Models + Voices ─────────────────────────────────────────────────────
// All models below support multilingual via the `language` parameter.
// Voices marked with ★ are recommended for pt-BR / es.
export const TTS_MODELS: TTSModelOption[] = [
  {
    id: 'xai/tts-1',
    name: 'xAI Grok TTS',
    latency: 'low',
    voices: [
      { id: 'ara', name: 'Ara ★', description: 'Warm, friendly' },
      { id: 'eve', name: 'Eve ★', description: 'Clear, natural' },
      { id: 'leo', name: 'Leo', description: 'Smooth, calm' },
      { id: 'rex', name: 'Rex', description: 'Strong, confident' },
      { id: 'sal', name: 'Sal', description: 'Expressive, dynamic' },
    ],
  },
  {
    id: 'cartesia/sonic-3',
    name: 'Cartesia Sonic 3',
    latency: 'low',
    voices: [
      { id: '9626c31c-bec5-4cca-baa8-f8ba9e84c8bc', name: 'Phoenix', description: 'Energetic adult male' },
      { id: 'f114a467-c40a-4db8-964d-aaba89cd08fa', name: 'Valentina ★', description: 'Calm, trusting female (MX)' },
      { id: '79a125e8-cd45-4c13-8a67-188112f4dd22', name: 'British Lady', description: 'Clear, engaging British female' },
      { id: 'a0e99841-438c-4a64-b679-ae501e7d6091', name: 'Barbershop Man', description: 'Professional male' },
    ],
  },
  {
    id: 'elevenlabs/eleven_turbo_v2_5',
    name: 'ElevenLabs Turbo v2.5',
    latency: 'medium',
    voices: [
      { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice', description: 'Clear, engaging female' },
      { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', description: 'Natural, deep male' },
      { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni ★', description: 'Professional, warm male' },
      { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella ★', description: 'Soft, warm female' },
    ],
  },
  {
    id: 'deepgram/aura-2',
    name: 'Deepgram Aura 2',
    latency: 'low',
    voices: [
      { id: 'athena', name: 'Athena', description: 'Smooth, professional female' },
      { id: 'helios', name: 'Helios', description: 'Calm, professional male' },
      { id: 'arcas', name: 'Arcas', description: 'Comfortable, casual male' },
      { id: 'luna', name: 'Luna', description: 'Expressive, polite female' },
    ],
  },
];

// ── Defaults (optimized for low latency + pt-BR) ────────────────────────────
export const DEFAULT_CONFIG: SessionConfig = {
  stt: 'deepgram/nova-3',
  llm: 'google/gemini-2.5-flash-lite',
  tts: 'xai/tts-1',
  voice: 'ara',
  language: 'pt-BR',
  instructions: DEFAULT_INSTRUCTIONS,
  temperature: 0.8,
  noiseCancellation: true,
  preemptiveGeneration: true,
};
