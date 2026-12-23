// Repozytorium i strona są publiczne, a gra jest dla dziecka: bez adresów, danych osobowych i połączeń z siecią.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const korzen = new URL('..', import.meta.url);
const pliki = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: korzen, encoding: 'utf8' }).split('\n')
  .filter((p) => /\.(m?js|cjs|json|html|css|md|py|sh|ya?ml)$|^\.argo\//.test(p));
const tekst = (p) => readFileSync(new URL(p, korzen), 'utf8');

test('w plikach nie ma adresów e-mail ani adresów domowej sieci', () => {
  const zle = [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, /\b192\.168\.\d+\.\d+\b/, /\b10\.\d+\.\d+\.\d+\b/, /\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+\b/, /\.ts\.net\b/];
  for (const p of pliki) for (const z of zle) assert.ok(!z.test(tekst(p)), `${p}: ${tekst(p).match(z)?.[0]}`);
});
test('gra nie łączy się z siecią, a mikrofon jest tylko w app.js, gdzie dziecko odsłuchuje siebie', () => {
  const zakazane = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|SpeechRecognition)\b/;
  const mikrofon = /\b(getUserMedia|MediaRecorder)\b/;
  for (const p of pliki.filter((p) => /^[\w-]+\.(js|html|css)$/.test(p))) {
    assert.ok(!zakazane.test(tekst(p)), `${p}: ${tekst(p).match(zakazane)?.[0]}`);
    assert.ok(p === 'app.js' || !mikrofon.test(tekst(p)), `${p}: mikrofon`);
    assert.ok(!/<(script|link|img|iframe|audio)[^>]+(src|href)="(https?:)?\/\//.test(tekst(p)), `${p}: plik z obcego adresu`);
  }
});
