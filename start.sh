#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8765}"
URL="http://127.0.0.1:${PORT}"

cd "$DIR"
echo "Menjalankan Yu-Gi-Oh! Over-Frame Card Generator di ${URL}"
echo "Tekan Ctrl+C untuk berhenti."

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "$URL" >/dev/null 2>&1 || true) &
fi

exec python3 -m http.server "$PORT" --bind 127.0.0.1
