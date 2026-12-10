#!/bin/zsh
set -eu
cd -- "${0:A:h}"
if ! command -v python3 >/dev/null; then
  print "Per avviare Atlante sul Wi-Fi serve Python 3 sul Mac."
  read -r
  exit 1
fi
exec python3 avvia-rete.py
