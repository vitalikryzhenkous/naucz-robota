import { Robot, KARTY } from './robot.js';
import { LINES } from './lines.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const img = (n, c = '') => `<img src="img/${n}.svg" alt="" class="${c}">`;
const robo = () => `<img src="img/robot.svg" alt="Robo" class="robo">`;
const card = (k, c = '') => {
  const x = KARTY[k];
  return `<div class="card ${x.woda ? 'woda' : ''} ${k === 'kaczka' ? 'nur' : ''} ${c}" data-k="${k}" role="img" aria-label="${x.nazwa}">${img(x.img)}</div>`;
};

/* ---------- głos ---------- */
const player = new Audio();
let stopTalk = () => {}, last = null;
// Odtwarza jedną kwestię. Dotknięcie odpowiedzi przerywa mówienie.
function say(id) {
  stopTalk();
  last = id;
  $('#caption').textContent = LINES[id][1];
  const who = LINES[id][0] === 'r' && stage.querySelector('.robo');
  if (who) who.classList.add('talk');
  return new Promise((done) => {
    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      player.onended = player.onerror = null;
      player.pause();
      if (who) who.classList.remove('talk');
      done();
    };
    stopTalk = end;
    // Bez dźwięku pokazujemy napis tak długo, jak trwałoby czytanie.
    const fallback = () => { if (!over) { $('#caption').hidden = false; setTimeout(end, 1200 + LINES[id][1].length * 60); } };
    player.onended = end;
    player.onerror = fallback;
    player.src = `audio/${id}.mp3`;
    player.play().catch((e) => { if (e.name !== 'AbortError') fallback(); });
  });
}
async function sayAll(...ids) { for (const id of ids) await say(id); }

/* ---------- wybór ---------- */
let hints = 0;
// Czeka na dotknięcie jednego z przycisków [data-v]. Po 25 s ciszy powtarza ostatnią kwestię, najwyżej raz.
function choose() {
  return new Promise((done) => {
    const idle = setTimeout(() => { hints++; say(last); }, 25000);
    stage.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      clearTimeout(idle);
      stage.onclick = null;
      stopTalk();
      done(b.dataset.v);
    };
  });
}
const ask = (id) => { say(id); return choose(); };
const thumbs = (extra = '') => `<div class="row">
  <button class="round" data-v="tak" aria-label="Dobrze">${img('thumbs-up')}</button>
  <button class="round" data-v="nie" aria-label="Źle">${img('thumbs-down')}</button>${extra}</div>`;

/* ---------- dane zostają tylko na tym urządzeniu ---------- */
export const KEY = 'naucz-robota';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
function save(rec) {
  try { localStorage.setItem(KEY, JSON.stringify([...load(), { kiedy: new Date().toISOString(), ...rec }])); } catch { /* prywatne okno */ }
}

function dots(n, all) { $('#dots').innerHTML = Array.from({ length: all }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); }

/* ---------- lekcja ---------- */
const PUDELKA = {
  ptak: { nazwa: 'Ptak', ikona: img('blackbird') },
  ryba: { nazwa: 'Ryba', ikona: img('fish') },
  inne: { nazwa: 'Ani ptak, ani ryba', ikona: `<span class="none">${img('blackbird')}${img('fish')}</span>` },
};
const boxes = (robot, names) => `<div class="row">${names.map((p) => `<button class="box" data-v="${p}" aria-label="${PUDELKA[p].nazwa}">
  ${PUDELKA[p].ikona}<span class="in">${robot.pamiec.filter((m) => m.pudelko === p).map((m) => card(m.karta)).join('')}</span></button>`).join('')}</div>`;
const bubble = (odp) => `<div class="bubble">${odp === 'niewiem' ? img('red-question-mark') : `${PUDELKA[odp].ikona}<b>!</b>`}</div>`;

async function teachCard(robot, k, names, line) {
  stage.innerHTML = card(k, 'pop') + boxes(robot, names);
  if (line) say(line);
  let first = null;
  for (;;) {
    const v = await choose();
    first ??= v;
    if (v === KARTY[k].prawda) { robot.naucz(k, v); await say(`box_${v}`); return first; }
    hints++;
    say('retry');
  }
}

// Robo odpowiada i pokazuje, do której karty porównał nową.
async function answer(robot, k) {
  stage.innerHTML = robo() + card(k);
  await say('think_r');
  const { odp, wzor } = robot.zgadnij(k);
  const both = odp !== 'niewiem' && wzor;
  stage.innerHTML = `<div class="row">${robo()}${bubble(odp)}</div>
    <div class="row">${card(k, 'm')}${both ? card(wzor, 'm hit') : ''}</div>`;
  await say(`r_${odp}`);
  return odp;
}

// Dziecko ocenia odpowiedź. Zwraca pierwszą ocenę, a po pomyłce daje wskazówkę.
async function judge(k, odp) {
  const good = odp === KARTY[k].prawda ? 'tak' : 'nie';
  stage.insertAdjacentHTML('beforeend', thumbs());
  let v = await ask('check');
  const first = v;
  while (v !== good) { hints++; v = await ask(`hint_${k}`); }
  return first === good;
}

const guess = async (robot, k, line) => {
  stage.innerHTML = card(k, 'pop') + boxes({ pamiec: [] }, ['ptak', 'ryba']);
  return ask(line);
};

async function lesson() {
  const robot = new Robot();
  const w = { typ: 'lekcja 1' };
  const t0 = Date.now();
  const ALL = 8;
  hints = 0;

  dots(1, ALL);
  stage.innerHTML = robo();
  await sayAll('hello_n', 'hello_r', 'boss');

  dots(2, ALL);
  const start = ['kos', 'ryba', 'sowa', 'tropik', 'papuga', 'rozdymka'];
  for (const [i, k] of start.entries()) await teachCard(robot, k, ['ptak', 'ryba'], i ? null : 'teach_how');
  stage.innerHTML = robo() + boxes(robot, ['ptak', 'ryba']);
  await sayAll('saved_r', 'taught');

  dots(3, ALL);
  w.stawka = await guess(robot, 'pingwin', 'predict_pingwin');
  w.zlapany_pingwin = await judge('pingwin', await answer(robot, 'pingwin'));
  await say('wrong_pingwin');

  dots(4, ALL);
  stage.innerHTML = `<div class="row">${card('pingwin', 'm')}${card('ryba', 'm hit')}</div><div class="row">
    <button class="pick" data-v="a" aria-label="${LINES.why_a[1]}">${img('angry-face')}</button>
    <button class="pick" data-v="b" aria-label="${LINES.why_b[1]}"><span class="row">${card('ryba', 's')}${card('tropik', 's')}</span></button>
    <button class="pick" data-v="c" aria-label="${LINES.why_c[1]}">${img('low-battery')}</button></div>`;
  let why = choose(), picked = false;
  why.then(() => { picked = true; });
  for (const id of ['why_q', 'why_a', 'why_b', 'why_c']) {
    if (picked) break;
    const b = stage.querySelector(`[data-v="${id.slice(4)}"]`);
    b?.classList.add('lit');
    await say(id);
    b?.classList.remove('lit');
  }
  let v = await why;
  w.powod = { a: 'zły humor', b: 'przykłady', c: 'bateria' }[v];
  while (v !== 'b') { hints++; v = await ask('why_no'); }
  await say('why_ok');
  await teachCard(robot, 'pingwin', ['ptak', 'ryba'], 'fix_pingwin');
  stage.innerHTML = robo() + boxes(robot, ['ptak', 'ryba']);
  await say('fix_r');

  dots(5, ALL);
  w.stawka_kaczka = await guess(robot, 'kaczka', 'predict_kaczka');
  w.ocena_kaczki = await judge('kaczka', await answer(robot, 'kaczka'));
  await say('kaczka_ok');

  dots(6, ALL);
  await guess(robot, 'delfin', 'predict_delfin');
  w.zlapany_delfin = await judge('delfin', await answer(robot, 'delfin'));
  await say('wrong_delfin');
  await teachCard(robot, 'delfin', ['ptak', 'ryba', 'inne'], 'fix_delfin');
  stage.innerHTML = card('rekin', 'pop');
  await say('rekin');
  await answer(robot, 'rekin');
  await teachCard(robot, 'rekin', ['ptak', 'ryba', 'inne'], 'rekin_n');

  dots(7, ALL);
  const who = `<div class="row"><button class="pick" data-v="robo" aria-label="Robo">${img('robot')}</button>
    <button class="pick" data-v="ja" aria-label="Ja">${img('child')}</button></div>`;
  const tasks = { d1: ['framed-picture', 'framed-picture', 'framed-picture'], d2: ['framed-picture', 'magnifying-glass-tilted-left'], d3: ['light-bulb'] };
  stage.innerHTML = robo();
  await say('decide');
  w.podzial = {};
  for (const [id, icons] of Object.entries(tasks)) {
    stage.innerHTML = `<div class="task">${icons.map((i) => img(i)).join('')}</div>${who}`;
    w.podzial[id] = await ask(id);
    stage.querySelector(`[data-v="${w.podzial[id]}"]`).classList.add('lit');
    await say(`${id}_${w.podzial[id]}`);
  }

  dots(8, ALL);
  await tell();
  save({ ...w, podpowiedzi: hints, minuty: Math.round((Date.now() - t0) / 6000) / 10 });
  stage.innerHTML = `<div class="row">${img('house', 'robo')}${robo()}</div>`;
  await sayAll('home', 'bye_r');
  home();
}

// Nagranie istnieje tylko w pamięci karty: odtwarzamy i kasujemy.
async function tell() {
  const next = `<button class="round go" data-v="dalej" aria-label="Dalej">➜</button>`;
  stage.innerHTML = `${robo()}<div class="row"><button class="round" data-v="mic" aria-label="Mikrofon">${img('microphone')}</button>${next}</div>`;
  if (await ask('tell') === 'dalej') return;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream), parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    const stopped = new Promise((r) => { rec.onstop = r; });
    rec.start();
    stage.innerHTML = `${robo()}<button class="round rec" data-v="stop" aria-label="Koniec nagrania">${img('microphone')}</button>`;
    const limit = setTimeout(() => stage.querySelector('[data-v]')?.click(), 60000);
    await new Promise((r) => { stage.onclick = (e) => { if (e.target.closest('[data-v]')) { stage.onclick = null; r(); } }; });
    clearTimeout(limit);
    rec.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    await say('tell_play');
    const url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }));
    const own = new Audio(url);
    await new Promise((r) => { own.onended = own.onerror = r; own.play().catch(r); });
    URL.revokeObjectURL(url);
    await say('tell_del');
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    stage.innerHTML = `${robo()}${next}`;
    await ask('tell_nomic');
  }
}

/* ---------- pomiar przed lekcją (a) i dwa tygodnie po lekcjach (b) ---------- */
const many = (n, k) => img(k).repeat(n);
const POMIAR = {
  a: [[many(7, 'red-apple'), 'nie'], [many(6, 'fish'), 'tak'], [img('wrapped-gift', 'big'), 'nw'],
    [img('red-apple') + img('banana') + img('red-apple') + img('banana') + '<span class="gap"></span>', 'tak'],
    [img('mouse', 'big') + img('elephant', 'small'), 'nie'], [img('cloud-with-rain', 'big'), 'nw']],
  b: [[many(9, 'strawberry'), 'nie'], [img('star') + img('crescent-moon') + img('star') + img('crescent-moon') + '<span class="gap"></span>', 'tak'],
    [img('wrapped-gift', 'big'), 'nw'], [many(3, 'cat') + many(4, 'dog'), 'tak'],
    [img('automobile', 'big') + img('house', 'small'), 'nie'], [img('convenience-store', 'big') + img('soft-ice-cream'), 'nw']],
};
async function pomiar(set) {
  const q = `<button class="round" data-v="nw" aria-label="Nie da się sprawdzić">${img('red-question-mark')}</button>`;
  stage.innerHTML = robo() + thumbs(q);
  await say('pm_intro');
  const odp = [];
  for (const [i, [scene, good]] of POMIAR[set].entries()) {
    dots(i + 1, 6);
    stage.innerHTML = `<div class="row">${robo()}<div class="scene">${scene}</div></div>${thumbs(q)}`;
    odp.push({ odp: await ask(`pm_${set}${i + 1}`), dobrze: good });
  }
  save({ typ: `pomiar ${set.toUpperCase()}`, wynik: odp.filter((o) => o.odp === o.dobrze).length, odpowiedzi: odp });
  stage.innerHTML = robo();
  await say(`pm_end_${set}`);
  home();
}

/* ---------- start ---------- */
function home() {
  dots(0, 0);
  const m = location.hash.match(/^#pomiar-([ab])$/);
  stage.innerHTML = `${robo()}<button class="round go" data-v="start" aria-label="Start">➜</button>
    <a class="adult" href="rodzic.html">Dla dorosłych</a>`;
  choose0().then(() => (m ? pomiar(m[1]) : lesson()));
}
const choose0 = () => new Promise((r) => { stage.onclick = (e) => { if (e.target.closest('[data-v]')) { stage.onclick = null; r(); } }; });

$('#again').onclick = () => { if (last && !stage.querySelector('[data-v=start],[data-v=stop]')) say(last); };
$('#cc').onclick = (e) => {
  const on = $('#caption').hidden;
  $('#caption').hidden = !on;
  e.currentTarget.setAttribute('aria-pressed', on);
};
addEventListener('hashchange', () => location.reload());
home();
