#!/bin/sh
set -eu
cd "$(dirname "$0")"
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(!(a===22&&b>=13||a===24&&b>=3||a>=26)){console.error("Use Node 22.13+ da série 22 ou 24.3+ da série 24.");process.exit(1)}'
if [ ! -x node_modules/.bin/expo ] || [ package-lock.json -nt node_modules/.jarvis-install ]; then
  npm ci --no-audit --no-fund
  touch node_modules/.jarvis-install
fi
export EXPO_NO_TELEMETRY=1
echo 'No mesmo iPhone, abra exp://127.0.0.1:8081 com Expo Go.'
exec node_modules/.bin/expo start --go --localhost --port 8081 --max-workers 1 --no-dev --minify
