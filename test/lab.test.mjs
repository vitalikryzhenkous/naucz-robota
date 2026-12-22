import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LINES } from '../lines.js';
const src = ['app.js', 'lab.js', 'alebob.js'].map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n');

test('każda użyta kwestia istnieje, a robot ma jedno imię', () => {
  for (const [, id] of src.matchAll(/'((?:[efcmgzk]\d?_|tell|map|intro)[a-z0-9_]*)'/g)) assert.ok(LINES[id], id);
  for (const id in LINES) assert.ok(!/\bRobo\b/.test(LINES[id].join(' ')), id);
});
test('sztuczka z kartami: suma wybranych kart daje każdą liczbę od 1 do 15', () => {
  for (let n = 1; n <= 15; n++) {
    assert.equal([1, 2, 4, 8].filter((k) => n & k).reduce((a, b) => a + b, 0), n);
    assert.ok(LINES[`m_n${n}`], n);
  }
});
