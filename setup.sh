#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

ENV_FILE=".env.local"
CONTAINER_NAME="livekit-frontend"
IMAGE_NAME="livekit-frontend"

# ── Create .env.local if it doesn't exist ────────────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
  echo "Creating $ENV_FILE — fill in your LiveKit Cloud credentials..."
  cat > "$ENV_FILE" <<'EOF'
LIVEKIT_URL=wss://teste-scderq1v.livekit.cloud
LIVEKIT_API_KEY=APIsyUL2ApBa3ER
LIVEKIT_API_SECRET=mYr9Teq4CiLPPcG8Wnkspnz4mfNmgEFtovfkpqzXoN2A
EOF
  echo "  ✔ $ENV_FILE created."
else
  echo "  ✔ $ENV_FILE already exists, skipping."
fi

# ── Stop existing container if running ───────────────────────────────────────
if podman container exists "$CONTAINER_NAME" 2>/dev/null; then
  echo "Stopping existing container..."
  podman rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true
fi

# ── Build image ──────────────────────────────────────────────────────────────
echo ""
echo "Building image..."
podman build -t "$IMAGE_NAME" .

# ── Run container ────────────────────────────────────────────────────────────
echo ""
echo "Starting container..."
podman run -d \
  --name "$CONTAINER_NAME" \
  --env-file "$ENV_FILE" \
  -e PORT=3000 \
  -p 3000:3000 \
  --restart unless-stopped \
  "$IMAGE_NAME"

echo ""
echo "──────────────────────────────────────────────────"
echo "  Frontend : http://localhost:3000"
echo "──────────────────────────────────────────────────"
echo ""
echo "Useful commands:"
echo "  podman logs -f $CONTAINER_NAME         # view logs"
echo "  podman restart $CONTAINER_NAME         # restart"
echo "  podman stop $CONTAINER_NAME            # stop"
echo "  podman rm -f $CONTAINER_NAME           # remove"
echo ""
