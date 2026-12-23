#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
base="$(pwd -P)"
dir="${XDG_CONFIG_HOME:-$HOME/.config}/autostart"
entry="$dir/jarvis-voz.desktop"
marker="X-Jarvis-Managed=true"
case "${1:-status}" in
  ativar)
    if [[ -e "$entry" ]] && ! grep -Fxq "$marker" "$entry"; then
      echo "Já existe outra entrada em $entry. Nenhuma alteração feita." >&2
      exit 1
    fi
    bash iniciar.sh --preparar
    mkdir -p -- "$dir"
    tmp="$(mktemp "$dir/.jarvis-XXXXXX")"
    trap 'rm -f -- "$tmp"' EXIT
    python3 - "$base" > "$tmp" <<'PY'
import sys
p=sys.argv[1].replace('\\','\\\\').replace('\n','\\n').replace('\r','\\r').replace('\t','\\t')
print(f"""[Desktop Entry]
Type=Application
Name=JARVIS Voz
Comment=Iniciar o assistente ao entrar na sessão gráfica
Path={p}
Exec=/bin/bash ./autorun.sh iniciar
Terminal=false
X-GNOME-Autostart-enabled=true
X-Jarvis-Managed=true""")
PY
    chmod 644 "$tmp"
    mv -fT -- "$tmp" "$entry"
    echo "Ativado para o próximo login gráfico: $entry"
    ;;
  desativar)
    if [[ -f "$entry" ]] && grep -Fxq "$marker" "$entry"; then
      rm -- "$entry"
    fi
    echo "Inicialização do JARVIS pelo instalador desativada."
    ;;
  status)
    if [[ -f "$entry" ]] && grep -Fxq "$marker" "$entry"; then
      echo "Ativado: $entry"
    else
      echo "Desativado"
    fi
    ;;
  iniciar)
    logs="${XDG_STATE_HOME:-$HOME/.local/state}/jarvis"
    umask 077
    mkdir -p -- "$logs"
    exec > "$logs/autorun.log" 2>&1
    exec 9>"$logs/autorun.lock"
    flock -n 9 || exit 0
    exec "$base/.venv/bin/python" "$base/jarvis.py"
    ;;
  *) echo "Uso: bash autorun.sh ativar|desativar|status|iniciar" >&2; exit 2 ;;
esac
