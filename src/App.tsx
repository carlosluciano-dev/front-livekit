import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  ControlBar,
  useVoiceAssistant,
  BarVisualizer,
  useTrackTranscription,
  useLocalParticipant,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Track } from 'livekit-client';
import {
  LANGUAGES,
  STT_MODELS,
  LLM_MODELS,
  TTS_MODELS,
  DEFAULT_CONFIG,
  DEFAULT_INSTRUCTIONS,
  getVoicesSorted,
  type SessionConfig,
  type TTSModelOption,
} from './config';

interface ConnectionDetails {
  token: string;
  url: string;
}

export default function App() {
  const [connection, setConnection] = useState<ConnectionDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<SessionConfig>({ ...DEFAULT_CONFIG });

  const handleConnect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to get connection token');
      }
      const data = await resp.json();
      setConnection(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setLoading(false);
    }
  }, [config]);

  const handleDisconnect = useCallback(() => {
    setConnection(null);
  }, []);

  if (!connection) {
    return (
      <ConfigPanel
        config={config}
        onChange={setConfig}
        onConnect={handleConnect}
        loading={loading}
        error={error}
      />
    );
  }

  return (
    <LiveKitRoom
      token={connection.token}
      serverUrl={connection.url}
      connect={true}
      audio={true}
      onDisconnected={handleDisconnect}
      data-lk-theme="default"
      style={{ height: '100vh' }}
    >
      <div className="room-container">
        <SessionInfo config={config} />
        <AgentView />
        <ChatTranscript />
        <ControlBar
          controls={{
            microphone: true,
            camera: false,
            screenShare: false,
          }}
        />
        <RoomAudioRenderer />
      </div>
    </LiveKitRoom>
  );
}

/* ── Configuration Panel ─────────────────────────────────────────────────── */

function ConfigPanel({
  config,
  onChange,
  onConnect,
  loading,
  error,
}: {
  config: SessionConfig;
  onChange: (c: SessionConfig) => void;
  onConnect: () => void;
  loading: boolean;
  error: string | null;
}) {
  const selectedTTS = useMemo(
    () => TTS_MODELS.find((m) => m.id === config.tts) || TTS_MODELS[0],
    [config.tts],
  );

  const update = (partial: Partial<SessionConfig>) =>
    onChange({ ...config, ...partial });

  const handleTTSChange = (ttsId: string) => {
    const model = TTS_MODELS.find((m) => m.id === ttsId) as TTSModelOption;
    const sorted = getVoicesSorted(model.voices, config.language);
    update({ tts: ttsId, voice: sorted[0].id });
  };

  const selectedLLM = LLM_MODELS.find((m) => m.id === config.llm);
  const selectedSTT = STT_MODELS.find((m) => m.id === config.stt);
  const allLow =
    selectedLLM?.latency === 'low' &&
    selectedTTS.latency === 'low' &&
    selectedSTT?.latency === 'low';
  const overallLatency = allLow ? 'low' : 'medium';

  return (
    <div className="welcome">
      <div className="config-panel">
        {/* Header */}
        <div className="config-header">
          <div className="logo-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </div>
          <h1>LiveKit Voice Agent</h1>
          <p className="subtitle">Configure the voice pipeline before starting</p>
        </div>

        {/* Language Selector */}
        <div className="config-section">
          <label className="section-label">Language</label>
          <div className="lang-selector">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                className={`lang-btn ${config.language === lang.code ? 'active' : ''}`}
                onClick={() => update({ language: lang.code })}
              >
                <span className="lang-flag">{lang.flag}</span>
                <span className="lang-name">{lang.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Pipeline Config */}
        <div className="config-section">
          <label className="section-label">
            Pipeline
            <span className={`latency-badge latency-${overallLatency}`}>
              {overallLatency === 'low' ? '\u26A1 Low Latency' : '\u23F1 Medium Latency'}
            </span>
          </label>

          <div className="config-grid">
            {/* STT */}
            <div className="config-field">
              <label className="field-label">
                STT (Speech-to-Text)
                {selectedSTT && (
                  <span className={`latency-dot latency-${selectedSTT.latency}`} />
                )}
              </label>
              <select
                className="config-select"
                value={config.stt}
                onChange={(e) => update({ stt: e.target.value })}
              >
                {STT_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.description}
                  </option>
                ))}
              </select>
            </div>

            {/* LLM */}
            <div className="config-field">
              <label className="field-label">
                LLM Model
                {selectedLLM && (
                  <span className={`latency-dot latency-${selectedLLM.latency}`} />
                )}
              </label>
              <select
                className="config-select"
                value={config.llm}
                onChange={(e) => update({ llm: e.target.value })}
              >
                {LLM_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* TTS */}
            <div className="config-field">
              <label className="field-label">
                TTS Engine
                <span className={`latency-dot latency-${selectedTTS.latency}`} />
              </label>
              <select
                className="config-select"
                value={config.tts}
                onChange={(e) => handleTTSChange(e.target.value)}
              >
                {TTS_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Voice — sorted by language match */}
            <div className="config-field config-field-full">
              <label className="field-label">
                Voice
                <span className="field-count">{selectedTTS.voices.length} voices</span>
              </label>
              <select
                className="config-select"
                value={config.voice}
                onChange={(e) => update({ voice: e.target.value })}
              >
                {getVoicesSorted(selectedTTS.voices, config.language).map((v) => (
                  <option key={v.id} value={v.id}>
                    [{v.locale}] {v.name} ({v.gender}) — {v.description}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Advanced Options */}
        <div className="config-section">
          <label className="section-label">Advanced</label>

          {/* Temperature slider */}
          <div className="config-field">
            <label className="field-label">
              LLM Temperature
              <span className="field-value">{config.temperature.toFixed(1)}</span>
            </label>
            <input
              type="range"
              className="config-range"
              min="0"
              max="1.5"
              step="0.1"
              value={config.temperature}
              onChange={(e) => update({ temperature: parseFloat(e.target.value) })}
            />
            <div className="range-labels">
              <span>Precise (0)</span>
              <span>Creative (1.5)</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="toggle-group">
            <label className="toggle-row">
              <span className="toggle-label">Noise Cancellation (ai_coustics)</span>
              <button
                className={`toggle ${config.noiseCancellation ? 'toggle-on' : ''}`}
                onClick={() => update({ noiseCancellation: !config.noiseCancellation })}
                role="switch"
                aria-checked={config.noiseCancellation}
              >
                <span className="toggle-knob" />
              </button>
            </label>

            <label className="toggle-row">
              <span className="toggle-label">Preemptive Generation</span>
              <button
                className={`toggle ${config.preemptiveGeneration ? 'toggle-on' : ''}`}
                onClick={() => update({ preemptiveGeneration: !config.preemptiveGeneration })}
                role="switch"
                aria-checked={config.preemptiveGeneration}
              >
                <span className="toggle-knob" />
              </button>
            </label>
          </div>
        </div>

        {/* Instructions */}
        <div className="config-section">
          <label className="section-label">Agent Instructions</label>
          <textarea
            className="config-textarea"
            rows={4}
            value={config.instructions}
            onChange={(e) => update({ instructions: e.target.value })}
            placeholder="Describe how the agent should behave..."
          />
          <button
            type="button"
            className="reset-btn"
            onClick={() => update({ instructions: DEFAULT_INSTRUCTIONS })}
          >
            Reset to default
          </button>
        </div>

        {/* Latency Tip */}
        <div className="latency-tip">
          <strong>{'\u26A1'} Latency tip:</strong> All models run via LiveKit Inference (green dot = low
          latency). Preemptive generation starts the response before you finish speaking.
          Noise cancellation adds ~10ms but improves accuracy.
        </div>

        {/* Error */}
        {error && <p className="error">{error}</p>}

        {/* Start */}
        <button onClick={onConnect} disabled={loading} className="connect-btn">
          {loading ? 'Connecting...' : 'Start Session'}
        </button>
      </div>
    </div>
  );
}

/* ── Session Info (shown during call) ────────────────────────────────────── */

function SessionInfo({ config }: { config: SessionConfig }) {
  const lang = LANGUAGES.find((l) => l.code === config.language);
  const stt = STT_MODELS.find((m) => m.id === config.stt);
  const tts = TTS_MODELS.find((m) => m.id === config.tts);
  const voice = tts?.voices.find((v) => v.id === config.voice);
  const llm = LLM_MODELS.find((m) => m.id === config.llm);

  return (
    <div className="session-info">
      <span>{lang?.flag} {lang?.code}</span>
      <span className="info-sep">|</span>
      <span>STT: {stt?.name}</span>
      <span className="info-sep">|</span>
      <span>{llm?.name}</span>
      <span className="info-sep">|</span>
      <span>{tts?.name}: {voice?.name}</span>
    </div>
  );
}

/* ── Real-time Chat Transcript ───────────────────────────────────────────── */

function ChatTranscript() {
  const { audioTrack } = useVoiceAssistant();
  const { localParticipant, microphoneTrack } = useLocalParticipant();
  const scrollRef = useRef<HTMLDivElement>(null);

  const agentTranscription = useTrackTranscription(audioTrack);

  const userTrackRef = useMemo(() => {
    if (!microphoneTrack) {
      return { participant: localParticipant, source: Track.Source.Microphone };
    }
    return {
      participant: localParticipant,
      publication: microphoneTrack,
      source: Track.Source.Microphone,
    };
  }, [localParticipant, microphoneTrack]);

  const userTranscription = useTrackTranscription(userTrackRef);

  const messages = useMemo(() => {
    const merged: Array<{
      id: string;
      role: 'user' | 'agent';
      text: string;
      isFinal: boolean;
      ts: number;
    }> = [];

    for (const seg of agentTranscription.segments) {
      if (seg.text.trim()) {
        merged.push({
          id: `a-${seg.id}`,
          role: 'agent',
          text: seg.text,
          isFinal: seg.final,
          ts: seg.firstReceivedTime,
        });
      }
    }
    for (const seg of userTranscription.segments) {
      if (seg.text.trim()) {
        merged.push({
          id: `u-${seg.id}`,
          role: 'user',
          text: seg.text,
          isFinal: seg.final,
          ts: seg.firstReceivedTime,
        });
      }
    }

    return merged.sort((a, b) => a.ts - b.ts);
  }, [agentTranscription.segments, userTranscription.segments]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="transcript" ref={scrollRef}>
      {messages.length === 0 ? (
        <p className="transcript-placeholder">
          Conversation transcript will appear here...
        </p>
      ) : (
        messages.map((msg) => (
          <div key={msg.id} className={`transcript-msg transcript-${msg.role}`}>
            <span className="transcript-role">
              {msg.role === 'user' ? 'You' : 'Agent'}
            </span>
            <p className={`transcript-text ${!msg.isFinal ? 'transcript-interim' : ''}`}>
              {msg.text}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

/* ── Agent Visualizer ────────────────────────────────────────────────────── */

function AgentView() {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div className="agent-view">
      <div className="visualizer-container">
        <BarVisualizer
          track={audioTrack}
          state={state}
          barCount={7}
          style={{ width: '100%', height: '200px' }}
        />
      </div>
      <p className="agent-state">
        Agent: <span className={`state-${state}`}>{state}</span>
      </p>
    </div>
  );
}
