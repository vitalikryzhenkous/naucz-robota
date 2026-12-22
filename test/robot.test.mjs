import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Robot, Z, TEST, DO_REGULY, WARUNKI, regula } from '../robot.js';
import { LINES } from '../lines.js';
const trenuj = (ks) => { const r = new Robot(); ks.forEach((k) => r.naucz(k, Z[k].lata)); return r; };
const wynik = (r) => TEST.filter((k) => r.zgadnij(k).lata === Z[k].lata).length;
const ileReguly = (ws) => DO_REGULY.filter((k) => regula(ws, k) === Z[k].lata).length;

test('żaden pojedynczy warunek nie wystarcza, skrzydła i lekkość dają 8 na 8', () => {
  for (const w of Object.keys(WARUNKI)) assert.ok(ileReguly([w]) < 8, w);
  assert.equal(ileReguly(['skrzydla', 'lekkie']), 8);
});
test('różne przykłady uczą lepiej niż same ptaki', () => {
  assert.equal(wynik(trenuj(['pszczola', 'pingwin', 'mrowka', 'kaczka', 'nietoperz'])), 8);
  assert.ok(wynik(trenuj(['sowa', 'papuga', 'orzel', 'kaczka', 'pingwin'])) < 7);
});
test('zła etykieta psuje wynik', () => {
  const r = trenuj(['pszczola', 'pingwin', 'kaczka', 'nietoperz']); r.naucz('mrowka', true);
  assert.ok(wynik(r) < 7);
});
test('mysz i mrówka to dla Robo te same liczby', () => assert.equal(new Robot().odleglosc('mysz', 'mrowka'), 0));
test('każda kwestia ma nagranie, a każde zwierzę obrazek', () => {
  for (const k in LINES) assert.ok(existsSync(new URL(`../audio/${k}.mp3`, import.meta.url)), k);
  for (const k in Z) assert.ok(existsSync(new URL(`../img/${Z[k].img}.svg`, import.meta.url)), k);
});
