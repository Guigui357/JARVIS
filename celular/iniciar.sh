#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
if ! command -v node >/dev/null || ! command -v npm >/dev/null || ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit((a===22&&b>=13)||(a===24&&b>=3)||a===26||a>=27?0:1)' ; then
  echo "Instale o Node.js 24.3+ da série 24 com npm (nodejs.org) e execute este arquivo novamente."
  exit 1
fi
if [ ! -x node_modules/.bin/expo ] || [ package-lock.json -nt node_modules/.jarvis-install ]; then
  echo "Preparando o aplicativo. Esse passo usa a internet na primeira execução."
  npm ci --no-audit --no-fund
  touch node_modules/.jarvis-install
fi
export EXPO_NO_TELEMETRY=1
echo "Na mesma rede Wi-Fi privada, abra o QR com a câmera do iPhone ou com o Expo Go no Android."
exec node_modules/.bin/expo start --go --lan --no-dev --minify
