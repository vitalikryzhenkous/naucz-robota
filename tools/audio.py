"""Nagrywa audio/*.mp3 z lines.js. Użycie: python3 tools/audio.py KATALOG_GŁOSÓW [id ...]
Głosy: github.com/k2-fsa/sherpa-onnx, wydanie tts-models, vits-piper-pl_PL-{gosia,darkman}-medium.
Wymaga: pip install piper-tts pyworld numpy oraz ffmpeg."""
import json, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, pyworld as pw
from piper_tts import PiperVoice, SynthesisConfig
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'lines.js').read_text()
lines = json.loads(src[src.index('{'):src.rindex('}') + 1])
SR = 22050
# ton: ile razy wyższy głos; melodia: ile razy szersza intonacja; formant: mniejsza "głowa"; tempo piper
STYL = {'n': dict(glos='gosia', ton=1.04, melodia=1.35, formant=1.0, tempo=1.02),
        'r': dict(glos='darkman', ton=2.0, melodia=1.7, formant=1.2, tempo=0.98)}
voices = {}
def load(name):
    if name not in voices:
        voices[name] = PiperVoice.load(pathlib.Path(sys.argv[1]) / f'{name}-medium' / f'pl_PL-{name}-medium.onnx')
    return voices[name]
def speak(who, text, **zmiany):
    s = {**STYL[who], **zmiany}
    cfg = SynthesisConfig(length_scale=s['tempo'], noise_scale=0.8, noise_w_scale=0.9)
    x = np.concatenate([np.concatenate([c.audio_float_array, np.zeros(int(SR * .16))]) for c in load(s['glos']).synthesize(text, cfg)]).astype(np.float64)
    f0, t = pw.harvest(x, SR); sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
    v = f0 > 0; m = np.exp(np.log(f0[v]).mean())
    f0[v] = np.clip(m * s['ton'] * (f0[v] / m) ** s['melodia'], 70, 620)
    if s['formant'] != 1:
        k = np.arange(sp.shape[1]); src_k = k / s['formant']
        sp = np.ascontiguousarray(np.array([np.interp(src_k, k, r) for r in sp]))
        ap = np.ascontiguousarray(np.array([np.interp(src_k, k, r) for r in ap]))
    y = pw.synthesize(f0, sp, ap, SR)
    if who == 'r':  # krótki metaliczny dublet, żeby było słychać robota
        d = int(SR * .011); y[d:] += .28 * y[:-d]
    return y / (np.abs(y).max() + 1e-9) * .9
def save(k, y):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-17',
                    '-ar', str(SR), '-b:a', '48k', str(root / 'audio' / f'{k}.mp3')], input=y.astype(np.float32).tobytes(), check=True)
if __name__ == '__main__':
    todo = [k for k in lines if len(sys.argv) < 3 or k in sys.argv[2:]]
    for w in STYL.values(): load(w['glos'])
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda k: save(k, speak(lines[k][0], lines[k][-1])), todo))
    if len(sys.argv) < 3:
        for f in (root / 'audio').glob('*.mp3'):
            if f.stem not in lines: f.unlink()
    print('ok', len(todo))
