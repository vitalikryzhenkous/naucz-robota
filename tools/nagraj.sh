#!/usr/bin/env bash
# Nagrywa kwestie z lines.js do audio/. Użycie: bash tools/nagraj.sh [id ...]   bez id nagrywa wszystkie i usuwa zbędne pliki.
# Przy pierwszym uruchomieniu pobiera głosy (około 130 MB) i pakiety Pythona do ~/.cache/naucz-robota. Wymaga: python3 z venv, curl, tar, ffmpeg.
set -euo pipefail
for x in python3 curl tar ffmpeg; do command -v "$x" >/dev/null || { echo "nagraj: brak $x" >&2; exit 3; }; done
kat=${GLOSY_DIR:-$HOME/.cache/naucz-robota}; tu=$(cd "$(dirname "$0")" && pwd); mkdir -p "$kat"
for g in gosia darkman; do
  [ -f "$kat/$g-medium/pl_PL-$g-medium.onnx" ] && continue
  rm -rf "$kat/pobieranie-$g"; mkdir -p "$kat/pobieranie-$g"
  curl -fsSL "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pl_PL-$g-medium.tar.bz2" -o "$kat/pobieranie-$g.tar.bz2"
  tar -xjf "$kat/pobieranie-$g.tar.bz2" -C "$kat/pobieranie-$g" --strip-components=1
  mv "$kat/pobieranie-$g" "$kat/$g-medium"; rm "$kat/pobieranie-$g.tar.bz2"
done
if ! "$kat/venv/bin/python" -c 'import piper, pyworld, numpy' 2>/dev/null; then
  python3 -m venv "$kat/venv"
  "$kat/venv/bin/pip" install -q piper-tts pyworld numpy 'setuptools<81'   # pyworld woła pkg_resources
fi
"$kat/venv/bin/python" "$tu/audio.py" "$kat" "$@"
