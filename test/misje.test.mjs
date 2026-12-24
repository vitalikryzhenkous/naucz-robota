import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LINES } from '../lines.js';
import { POZY } from '../alebob.js';
import { KOSTKI, start, zmien, slodycz } from '../lemoniada.js';
const src = readFileSync(new URL('../misje.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('każda kwestia misji istnieje, jest użyta, krótka i ma nagranie', () => {
  for (const [, id] of src.matchAll(/'(mi\d_\w+)'/g)) assert.ok(LINES[id], id);
  const ids = Object.keys(LINES).filter((id) => /^mi\d_/.test(id));
  assert.ok(ids.length > 20);
  for (const id of ids) {
    assert.ok(src.includes(`'${id}'`), id);
    assert.ok(existsSync(new URL(`../audio/${id}.mp3`, import.meta.url)), id);
    for (const zdanie of LINES[id][1].split(/[.!?]/)) assert.ok(zdanie.split(' ').length <= 15, id);
  }
});
test('każda mina w misji ma pozę Aleboba', () => {
  for (const [, m] of src.matchAll(/\bmina\('([a-z ]+)'\)/g)) for (const x of m.split(' ')) assert.ok(POZY[x], x);
});
test('czekanie niczego nie zmienia, a cukru nigdy nie ubywa', () => {
  const l = start();
  assert.deepEqual(zmien(l, 'czekam'), l);
  assert.equal(zmien(l, 'woda').cukier, KOSTKI);
  assert.ok(slodycz(zmien(l, 'woda')) < slodycz(l));
  assert.ok(slodycz(zmien(l, 'cukier')) > slodycz(l));
});
test('z każdego miejsca woda prowadzi do zielonego pola', () => {
  for (let cukier = 0; cukier <= 9; cukier++) {
    let l = start();
    assert.ok(!l.gotowa);
    for (let i = 0; i < cukier; i++) { l = zmien(l, 'cukier'); assert.ok(!l.gotowa); }
    let ile = 0;
    while (!l.gotowa) { l = zmien(l, 'woda'); assert.ok(++ile <= 4, `${cukier}`); }
  }
});
test('przed próbą z dzieckiem na mapie nie ma wejścia do misji', () => {
  assert.ok(!/MISJE\.(map|forEach)/.test(app));
  assert.ok(!readFileSync(new URL('../index.html', import.meta.url), 'utf8').includes('misja'));
});
