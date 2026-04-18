# LiveKit Voice Agent — React Frontend

React frontend for the LiveKit Voice AI Agent, connecting via WebRTC.

## Requirements

- [Podman](https://podman.io/)
- A running LiveKit Agent (see `../livekit/`)

## Quick Start

```bash
./setup.sh
```

Open **http://localhost:3000** in the browser, click **Start Session**, and allow microphone access.

## Architecture

```
Browser (React + WebRTC)
    ↕ LiveKit WebRTC
LiveKit Cloud (wss://...)
    ↕
LiveKit Agent (Python)
```

The frontend:
1. Requests a connection token from its own server (`/api/connection`)
2. Connects to LiveKit Cloud via WebRTC using `livekit-client`
3. The agent is auto-dispatched to the room
4. Voice flows bidirectionally via WebRTC

## Useful Commands

```bash
# View logs
podman logs -f livekit-frontend

# Rebuild after code changes
podman rm -f livekit-frontend && ./setup.sh

# Stop
podman stop livekit-frontend

# Remove
podman rm -f livekit-frontend
```

## Project Structure

```
front_livekit/
├── src/
│   ├── App.tsx              # Main React app (LiveKitRoom + agent UI)
│   ├── main.tsx             # React entry point
│   ├── index.css            # Styles (dark theme)
│   └── vite-env.d.ts        # Vite types
├── server/
│   └── server.js            # Express: token generation + static serving
├── index.html               # Vite HTML entry
├── package.json             # Dependencies
├── vite.config.ts           # Vite config (dev proxy)
├── tsconfig.json            # TypeScript config
├── Dockerfile               # Multi-stage build (build React + serve)
├── setup.sh                 # One-command setup with Podman
├── .env.example             # Env template
└── .env.local               # Credentials (git-ignored)
```

## Configuration

| Variable | Description |
|---|---|
| `LIVEKIT_URL` | LiveKit Cloud WebSocket URL (e.g. `wss://your-project.livekit.cloud`) |
| `LIVEKIT_API_KEY` | API key for token generation |
| `LIVEKIT_API_SECRET` | API secret for token generation |

These must match the credentials used by your LiveKit Agent.
