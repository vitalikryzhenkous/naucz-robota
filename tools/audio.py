"""Nagrywa audio/*.mp3 z lines.js. Użycie: python3 tools/audio.py KATALOG_GŁOSÓW [id ...]
Głosy: github.com/k2-fsa/sherpa-onnx, wydanie tts-models, vits-piper-pl_PL-{gosia,darkman}-medium.
Wymaga: pip install piper-tts oraz ffmpeg."""
import json, pathlib, re, subprocess, sys, tempfile, wave
from piper_tts import PiperVoice, SynthesisConfig
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'lines.js').read_text()
lines = json.loads(src[src.index('{'):src.rindex('}') + 1])
only = set(sys.argv[2:])
def load(name):
    return PiperVoice.load(pathlib.Path(sys.argv[1]) / f'{name}-medium' / f'pl_PL-{name}-medium.onnx')
voices = {'n': load('gosia'), 'r': load('darkman')}
# Lekki metaliczny pogłos odróżnia Robo od człowieka.
fx = {'n': 'loudnorm=I=-18', 'r': 'asetrate=22050*1.12,aresample=22050,atempo=0.93,aecho=0.8:0.7:12:0.2,loudnorm=I=-18'}
for k, (who, text) in lines.items():
    if only and k not in only:
        continue
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        with wave.open(f.name, 'wb') as w:
            voices[who].synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=1.12))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-af', fx[who], '-ar', '22050',
                        '-ac', '1', '-b:a', '48k', str(root / 'audio' / f'{k}.mp3')], check=True)
print('ok', len(only or lines))
