import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LINES } from '../lines.js';
import { sfx } from '../sfx.js';
import { rowno, zwaz, skresl } from '../podejrzane.js';
import { POZY, RUCHY } from '../alebob.js';
const src = ['app.js', 'lab.js', 'fizyka.js', 'chemia.js', 'matma.js', 'historie.js', 'mineraly.js', 'promienie.js', 'skamienialosci.js', 'detektyw.js', 'kosmos.js', 'zycie.js', 'alebob.js'].map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n');

test('każda użyta kwestia istnieje, a robot ma jedno imię', () => {
  for (const [, id] of src.matchAll(/'((?:[a-z]\d?_|dom_|tell|map|intro)[a-z0-9_]*)'/g)) assert.ok(LINES[id], id);
  for (const id in LINES) assert.ok(!/\bRobo\b/.test(LINES[id].join(' ')), id);
});
test('każda mina, którą ustawia gra, ma pozę Aleboba', () => {
  const miny = [...src.matchAll(/\bmina\(([^)]*)\)/g)].flatMap(([, a]) => [...a.matchAll(/'([a-z ]+)'/g)].flatMap(([, m]) => m.split(' ')));
  assert.ok(miny.length > 20);
  for (const m of miny) assert.ok(POZY[m], m);
});
test('sztuczka z kartami: suma wybranych kart daje każdą liczbę od 1 do 15', () => {
  for (let n = 1; n <= 15; n++) {
    assert.equal([1, 2, 4, 8].filter((k) => n & k).reduce((a, b) => a + b, 0), n);
    assert.ok(LINES[`m_n${n}`], n);
  }
});
test('każda kwestia nowych doświadczeń jest użyta i ma nagranie', () => {
  for (const id in LINES) {
    assert.ok(existsSync(new URL(`../audio/${id}.mp3`, import.meta.url)), id);
    if (/^([pjrkhsdulx]_|[abdg]\d_|x_[a-z]\d|[ab]_|dom_)/.test(id)) assert.ok(src.includes(`'${id}'`), id);
  }
});
test('42 złożenia kartki 0,1 mm sięgają Księżyca, 41 jeszcze nie', () => {
  assert.ok(0.0001 * 2 ** 42 > 384400000);
  assert.ok(0.0001 * 2 ** 41 < 384400000);
});
test('każda poza i zabawa daje liczby i istniejącą twarz, także w długiej ciszy i przy małym ekranie', () => {
  const alebob = readFileSync(new URL('../alebob.js', import.meta.url), 'utf8');
  const twarze = new Set([...alebob.matchAll(/data-[ou]="?(\w+)/g)].map((m) => m[1])), zero = () => new Proxy({}, { get: (o, k) => o[k] ?? 0 });
  for (const [nazwa, f, dl] of [...Object.entries(POZY).map(([n, f]) => [n, f, 30]), ...Object.entries(RUCHY).map(([n, [d, f]]) => [n, f, d])]) {
    for (let t = 0; t < dl; t += 0.05) {
      const P = { twarz: ['zwykle', 'kreska'] };
      f(t, P, { S: zero(), V: zero(), raz: (k, g) => g(), dzwiek: (d) => assert.ok(sfx[d], d), iskry: () => {}, doBrzegu: () => 100 });
      for (const x of P.twarz) assert.ok(!x || twarze.has(x), `${nazwa}: ${x}`);
      for (const [k, v] of Object.entries(P)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${nazwa}: ${k}`);
    }
  }
});
// Najgorszy przypadek: ile podejrzanych zostaje, gdy w każdym ważeniu na szalkach leży po tyle podejrzanych, ile podano.
const zostaje = (n, ...plan) => {
  const m = Array.from({ length: n }, () => ({ g: 0, out: 0 }));
  for (const ile of plan) {
    m.forEach((x) => { x.g = 0; });
    const p = m.filter((x) => !x.out);
    p.slice(0, ile).forEach((x) => { x.g = 1; });
    p.slice(ile, 2 * ile).forEach((x) => { x.g = 2; });
    assert.ok(rowno(m));
    skresl(m, zwaz(m));
  }
  return m.filter((x) => !x.out).length;
};
test('dziewięć monet i dwa ważenia: wygrywa tylko podział po trzy', () => {
  assert.equal(zostaje(3, 1), 1);
  assert.equal(zostaje(9, 3, 1), 1);
  for (const a of [1, 2, 4]) for (const b of [1, 2]) assert.ok(zostaje(9, a, b) > 1, `${a} i ${b}`);
});
test('armata Newtona: słabe strzały spadają coraz dalej, średnie krążą, najmocniejszy ucieka', async () => {
  globalThis.matchMedia = () => ({ matches: false });
  const { SILY, strzal } = await import('../kosmos.js');
  const w = SILY.map((_, i) => strzal(i + 1));
  assert.deepEqual(w.map((x) => x.wynik), ['spadla', 'spadla', 'spadla', 'spadla', 'spadla', 'orbita', 'orbita', 'orbita', 'uciekla']);
  for (let i = 1; i < 5; i++) assert.ok(w[i].obr - w[i - 1].obr > 0.1, `siła ${i + 1} ma spaść wyraźnie dalej niż ${i}`);
});
test('plaster miodu: trzy kształty kryją podłogę, dwa zostawiają dziury, sześciokąt zużywa najmniej wosku', async () => {
  globalThis.matchMedia = () => ({ matches: false });
  const { PLYTKI, OBWOD } = await import('../zycie.js');
  const w = (x, y, [px, py, r, n, o]) => {
    const d = Math.hypot(x - px, y - py);
    if (n > 20) return d <= r;
    const k = (2 * Math.PI) / n, a = (((Math.atan2(y - py, x - px) - o) % k) + k) % k;
    return d * Math.cos(a - k / 2) <= r * Math.cos(k / 2) + 1e-6;
  };
  const dziury = (k) => {
    const p = PLYTKI[k](400, 400);
    let puste = 0, podwojne = 0;
    for (let i = 0; i < 2500; i++) {
      const x = 100 + ((i * 61.803) % 200), y = 100 + ((i * 37.139) % 200), ile = p.filter((q) => w(x, y, q)).length;
      if (!ile) puste++;
      if (ile > 1) podwojne++;
    }
    assert.ok(podwojne < 25, `${k}: płytki zachodzą na siebie`);
    return puste / 2500;
  };
  for (const k of ['troj', 'kwad', 'szesc']) assert.equal(dziury(k), 0, k);
  for (const k of ['kolo', 'piec']) assert.ok(dziury(k) > 0.05, k);
  assert.ok(OBWOD.szesc < OBWOD.kwad && OBWOD.kwad < OBWOD.troj);
});
