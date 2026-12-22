import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Robot, KARTY } from '../robot.js';
const start = () => { const r = new Robot(); for (const k of ['kos', 'ryba', 'sowa', 'tropik', 'papuga', 'rozdymka']) r.naucz(k, KARTY[k].prawda); return r; };
test('przed poprawką myli pingwina i nurkującą kaczkę z rybą', () => {
  const r = start();
  assert.equal(r.zgadnij('pingwin').odp, 'ryba');
  assert.equal(r.zgadnij('kaczka').odp, 'ryba');
});
test('jeden pingwin wystarcza, żeby poznać kaczkę', () => {
  const r = start(); r.naucz('pingwin', 'ptak');
  assert.deepEqual(r.zgadnij('kaczka'), { odp: 'ptak', wzor: 'pingwin' });
});
test('delfin to dla niego ryba, a po trzecim pudełku rekin daje "nie wiem"', () => {
  const r = start(); r.naucz('pingwin', 'ptak');
  assert.equal(r.zgadnij('delfin').odp, 'ryba');
  r.naucz('delfin', 'inne');
  assert.equal(r.zgadnij('rekin').odp, 'niewiem');
});
test('uczy się tego, co mu pokazano, także błędu', () => {
  const r = new Robot(); r.naucz('kos', 'ryba');
  assert.equal(r.zgadnij('sowa').odp, 'ryba');
});
