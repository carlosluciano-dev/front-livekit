// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG.TS — Voice Agent Configuration
// ═══════════════════════════════════════════════════════════════════════════════
//
// HOW TO ADD A NEW VOICE:
//   1. Find the voice ID in the provider's library:
//      - Cartesia:   https://play.cartesia.ai/voices (copy UUID)
//      - ElevenLabs: https://elevenlabs.io/voice-library
//      - xAI:        use short name (ara, eve, leo, etc.)
//      - Deepgram:   use short name (athena, helios, etc.)
//   2. Add ONE line to the appropriate voices array below:
//      { id: 'voice-id', name: 'Name', gender: 'F'|'M', locale: 'pt-BR', description: '...' },
//
// NOTES:
//   - Cartesia Sonic 3 is FULLY MULTILINGUAL: any voice speaks any language.
//     The "locale" tag indicates the voice's native accent for best results.
//   - ElevenLabs multilingual voices also work across languages.
//   - xAI voices are multilingual by default.
//
// ═══════════════════════════════════════════════════════════════════════════════

// ── Interfaces ──────────────────────────────────────────────────────────────

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'F' | 'M';
  locale: string;   // native accent: 'pt-BR', 'es-AR', 'es-MX', 'en-US', etc.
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

// ── Languages ───────────────────────────────────────────────────────────────

export const LANGUAGES: LanguageOption[] = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '\u{1F1E7}\u{1F1F7}' },
  { code: 'es-AR', name: 'Español (Argentina)', flag: '\u{1F1E6}\u{1F1F7}' },
  { code: 'es-419', name: 'Español (Latinoamérica)', flag: '\u{1F1F2}\u{1F1FD}' },
  { code: 'es-ES', name: 'Español (España)', flag: '\u{1F1EA}\u{1F1F8}' },
  { code: 'en-US', name: 'English (US)', flag: '\u{1F1FA}\u{1F1F8}' },
];

// ── STT Models ──────────────────────────────────────────────────────────────

export const STT_MODELS: STTModelOption[] = [
  { id: 'deepgram/nova-3', name: 'Deepgram Nova 3', latency: 'low', description: 'Best accuracy, multilingual' },
  { id: 'deepgram/nova-2', name: 'Deepgram Nova 2', latency: 'low', description: 'Fast and reliable' },
  { id: 'deepgram/nova-3-medical', name: 'Deepgram Nova 3 Medical', latency: 'low', description: 'Medical terminology' },
];

// ── LLM Models ──────────────────────────────────────────────────────────────

export const LLM_MODELS: LLMModelOption[] = [
  { id: 'google/gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite', latency: 'low' },
  { id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash', latency: 'low' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', latency: 'low' },
  { id: 'openai/gpt-4o', name: 'GPT-4o', latency: 'medium' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', latency: 'medium' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// TTS MODELS + VOICE CATALOG
// ═══════════════════════════════════════════════════════════════════════════════
//
// Voices are sorted: locale-matching voices first, then alphabetical.
// All Cartesia/ElevenLabs voices are multilingual — locale is just the native accent.
//
// To add a new voice, just append a line. Example:
//   { id: 'uuid-here', name: 'NovoNome', gender: 'M', locale: 'pt-BR', description: 'Desc' },
//
// ═══════════════════════════════════════════════════════════════════════════════

export const TTS_MODELS: TTSModelOption[] = [
  // ─────────────────────────────────────────────────────────────────────────
  // CARTESIA SONIC 3 — Best for pt-BR and es-AR (lowest latency, multilingual)
  // Voice IDs from: https://play.cartesia.ai/voices
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'cartesia/sonic-3',
    name: 'Cartesia Sonic 3',
    latency: 'low',
    voices: [
      // ── Portuguese (Brazil) ──────────────────────────────────────────────
      { id: '820a3788-2b37-4d21-847a-b65d8a68c99a', name: 'Tiago',      gender: 'M', locale: 'pt-BR', description: 'Warm, narrative Brazilian male' },
      { id: '2deb3edf-b9d8-4d06-8db9-5742fb8a3cb2', name: 'Rafaela',    gender: 'F', locale: 'pt-BR', description: 'Soft, soothing Brazilian female' },
      { id: 'fb26447f-308b-471e-8b00-8e9f04284eb5', name: 'Eduardo',    gender: 'M', locale: 'pt-BR', description: 'Clear, articulate Brazilian male' },
      { id: '5c42302c-194b-4d0c-ba1a-8cb485c84ab9', name: 'Carolina',   gender: 'F', locale: 'pt-BR', description: 'Bright, energetic Brazilian female' },
      { id: 'bd9120b6-7761-47a6-a446-77ca49132781', name: 'Marcelo',    gender: 'M', locale: 'pt-BR', description: 'Professional, calm Brazilian male' },
      { id: '846d6cb0-2301-48b6-9683-48f5618ea2f6', name: 'Isabela',    gender: 'F', locale: 'pt-BR', description: 'Friendly, young Brazilian female' },
      { id: '34dbb662-8e98-413c-a1ef-1a3407675fe7', name: 'Gustavo',    gender: 'M', locale: 'pt-BR', description: 'Confident, mature Brazilian male' },
      { id: 'a8a1eb38-5f15-4c1d-8722-7ac0f329727d', name: 'Camila',    gender: 'F', locale: 'pt-BR', description: 'Natural, warm Brazilian female' },
      // ── Spanish (Argentina) ──────────────────────────────────────────────
      { id: '2695b6b5-5543-4be1-96d9-3967fb5e7fec', name: 'Matías',     gender: 'M', locale: 'es-AR', description: 'Natural, porteño Argentine male' },
      { id: 'db832ebd-3cb6-42e7-9d47-912b425adbaa', name: 'Luciana',    gender: 'F', locale: 'es-AR', description: 'Warm, expressive Argentine female' },
      { id: '50d6beb4-80ea-4802-8387-6c948fe84208', name: 'Santiago',    gender: 'M', locale: 'es-AR', description: 'Calm, professional Argentine male' },
      { id: '0418348a-0ca2-4e90-9986-800fb8b3bbc0', name: 'Valentina',  gender: 'F', locale: 'es-AR', description: 'Friendly, clear Argentine female' },
      // ── Spanish (Mexico / Latin America) ─────────────────────────────────
      { id: 'f114a467-c40a-4db8-964d-aaba89cd08fa', name: 'Sofía',      gender: 'F', locale: 'es-MX', description: 'Calm, trusting Mexican female' },
      { id: 'e13cae5c-ec59-4f71-b0a6-266df3c9bb8e', name: 'Diego',      gender: 'M', locale: 'es-MX', description: 'Warm, narrative Mexican male' },
      { id: 'db229dfe-f5de-4be4-91fd-7b077c158578', name: 'Fernanda',   gender: 'F', locale: 'es-MX', description: 'Professional, clear Mexican female' },
      { id: '384b625b-da5d-49e8-a76d-a2855d4f31eb', name: 'Andrés',     gender: 'M', locale: 'es-419', description: 'Articulate, LatAm male' },
      { id: '6a16c1f4-462b-44de-998d-ccdaa4125a0a', name: 'Gabriela',   gender: 'F', locale: 'es-419', description: 'Friendly, warm LatAm female' },
      // ── Spanish (Spain) ──────────────────────────────────────────────────
      { id: 'b9de4a89-2257-424b-94c2-db18ba68c81a', name: 'Pablo',      gender: 'M', locale: 'es-ES', description: 'Natural, Castilian male' },
      { id: 'f9836c6e-a0bd-460e-9d3c-f7299fa60f94', name: 'María',      gender: 'F', locale: 'es-ES', description: 'Warm, professional Spanish female' },
      // ── English (US) — also work great with pt-BR/es ─────────────────────
      { id: '9626c31c-bec5-4cca-baa8-f8ba9e84c8bc', name: 'Phoenix',    gender: 'M', locale: 'en-US', description: 'Energetic, versatile male' },
      { id: 'f786b574-daa5-4673-aa0c-cbe3e8534c02', name: 'Katie',      gender: 'F', locale: 'en-US', description: 'Stable, natural female' },
      { id: '228fca29-3a0a-435c-8728-5cb483251068', name: 'Kiefer',     gender: 'M', locale: 'en-US', description: 'Stable, realistic male' },
      { id: '6ccbfb76-1fc6-48f7-b71d-91ac6298247b', name: 'Tessa',      gender: 'F', locale: 'en-US', description: 'Expressive, emotive female' },
      { id: 'a0e99841-438c-4a64-b679-ae501e7d6091', name: 'Marcus',     gender: 'M', locale: 'en-US', description: 'Professional, deep male' },
      { id: '79a125e8-cd45-4c13-8a67-188112f4dd22', name: 'Sophie',     gender: 'F', locale: 'en-GB', description: 'Clear, engaging British female' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // xAI GROK TTS — Fast, multilingual, all voices work with any language
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'xai/tts-1',
    name: 'xAI Grok TTS',
    latency: 'low',
    voices: [
      { id: 'ara',     name: 'Ara',     gender: 'F', locale: 'multi', description: 'Warm, friendly' },
      { id: 'eve',     name: 'Eve',     gender: 'F', locale: 'multi', description: 'Clear, natural' },
      { id: 'leo',     name: 'Leo',     gender: 'M', locale: 'multi', description: 'Smooth, calm' },
      { id: 'rex',     name: 'Rex',     gender: 'M', locale: 'multi', description: 'Strong, confident' },
      { id: 'sal',     name: 'Sal',     gender: 'M', locale: 'multi', description: 'Expressive, dynamic' },
      { id: 'ash',     name: 'Ash',     gender: 'M', locale: 'multi', description: 'Warm, conversational' },
      { id: 'ballad',  name: 'Ballad',  gender: 'M', locale: 'multi', description: 'Melodic, smooth' },
      { id: 'coral',   name: 'Coral',   gender: 'F', locale: 'multi', description: 'Bright, energetic' },
      { id: 'sage',    name: 'Sage',    gender: 'F', locale: 'multi', description: 'Calm, wise' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // ELEVENLABS — High quality, slightly higher latency, great multilingual
  // Voice IDs from: https://elevenlabs.io/voice-library
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'elevenlabs/eleven_turbo_v2_5',
    name: 'ElevenLabs Turbo v2.5',
    latency: 'medium',
    voices: [
      // All ElevenLabs multilingual voices work with pt-BR and es
      { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni',   gender: 'M', locale: 'multi', description: 'Professional, warm male' },
      { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella',    gender: 'F', locale: 'multi', description: 'Soft, warm female' },
      { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel',   gender: 'F', locale: 'multi', description: 'Calm, clear female' },
      { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam',     gender: 'M', locale: 'multi', description: 'Deep, smooth male' },
      { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh',     gender: 'M', locale: 'multi', description: 'Deep, articulate male' },
      { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice',    gender: 'F', locale: 'en-GB', description: 'Confident, British female' },
      { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli',     gender: 'F', locale: 'multi', description: 'Clear, young female' },
      { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold',   gender: 'M', locale: 'multi', description: 'Crisp, mature male' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // DEEPGRAM AURA 2 — Fast, good for English, decent multilingual
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'deepgram/aura-2',
    name: 'Deepgram Aura 2',
    latency: 'low',
    voices: [
      { id: 'athena',  name: 'Athena',  gender: 'F', locale: 'en-US', description: 'Smooth, professional female' },
      { id: 'helios',  name: 'Helios',  gender: 'M', locale: 'en-US', description: 'Calm, professional male' },
      { id: 'arcas',   name: 'Arcas',   gender: 'M', locale: 'en-US', description: 'Comfortable, casual male' },
      { id: 'luna',    name: 'Luna',    gender: 'F', locale: 'en-US', description: 'Expressive, polite female' },
      { id: 'stella',  name: 'Stella',  gender: 'F', locale: 'en-US', description: 'Clear, engaging female' },
      { id: 'zeus',    name: 'Zeus',    gender: 'M', locale: 'en-US', description: 'Deep, authoritative male' },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER: Get voices sorted for a given language
// Voices matching the language locale appear first, then "multi", then others.
// ═══════════════════════════════════════════════════════════════════════════════

export function getVoicesSorted(voices: VoiceOption[], language: string): VoiceOption[] {
  const langPrefix = language.split('-')[0]; // 'pt', 'es', 'en'
  return [...voices].sort((a, b) => {
    const aMatch = a.locale === language || a.locale.startsWith(langPrefix) || a.locale === 'multi';
    const bMatch = b.locale === language || b.locale.startsWith(langPrefix) || b.locale === 'multi';
    if (aMatch && !bMatch) return -1;
    if (!aMatch && bMatch) return 1;
    // Within matches, exact locale first, then prefix, then multi
    const aExact = a.locale === language ? 0 : a.locale.startsWith(langPrefix) ? 1 : 2;
    const bExact = b.locale === language ? 0 : b.locale.startsWith(langPrefix) ? 1 : 2;
    if (aExact !== bExact) return aExact - bExact;
    return a.name.localeCompare(b.name);
  });
}

// ── Defaults (optimized for low latency + pt-BR) ────────────────────────────

export const DEFAULT_CONFIG: SessionConfig = {
  stt: 'deepgram/nova-3',
  llm: 'google/gemini-2.5-flash-lite',
  tts: 'cartesia/sonic-3',
  voice: '820a3788-2b37-4d21-847a-b65d8a68c99a', // Tiago (pt-BR)
  language: 'pt-BR',
  instructions: DEFAULT_INSTRUCTIONS,
  temperature: 0.8,
  noiseCancellation: true,
  preemptiveGeneration: true,
};
