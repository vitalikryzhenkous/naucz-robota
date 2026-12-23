import { Robot, Z, CECHY, TRENING, TEST, DO_REGULY, WARUNKI, regula } from './robot.js';
import { LINES } from './lines.js';
import { sfx, wlacz } from './sfx.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), okno = $('#okno'), robo = $('#robo');
const img = (n) => `<img src="img/${n}.svg" alt="">`;

robo.innerHTML = `<svg viewBox="0 0 200 210" role="img" aria-label="Robo">
  <g class="cialo"><rect x="58" y="146" width="84" height="54" rx="18" fill="#ff7b3a"/><circle cx="100" cy="172" r="13" fill="#0b2b36"/><path d="M93 172h14M100 165v14" stroke="#ffc92e" stroke-width="4" stroke-linecap="round"/></g>
  <rect class="reka" x="34" y="150" width="18" height="44" rx="9" fill="#ffc92e"/><rect class="reka" x="148" y="150" width="18" height="44" rx="9" fill="#ffc92e"/>
  <g class="glowa"><path d="M100 34V14" stroke="#fdfcf7" stroke-width="7"/><circle class="lampka" cx="100" cy="12" r="10" fill="#29d3ff"/>
  <rect x="12" y="70" width="18" height="36" rx="9" fill="#ff7b3a"/><rect x="170" y="70" width="18" height="36" rx="9" fill="#ff7b3a"/>
  <rect x="24" y="32" width="152" height="112" rx="34" fill="#fdfcf7"/><rect x="40" y="48" width="120" height="80" rx="24" fill="#0b2b36"/>
  <g class="on" fill="#29d3ff"><rect x="62" y="66" width="18" height="28" rx="9"/><rect x="120" y="66" width="18" height="28" rx="9"/></g>
  <g class="oh" fill="none" stroke="#5df2a0" stroke-width="8" stroke-linecap="round"><path d="M58 88q13-22 26 0M116 88q13-22 26 0"/></g>
  <g class="os" fill="none" stroke="#ff9d7a" stroke-width="8" stroke-linecap="round"><path d="M58 84l24-12M142 84l-24-12"/></g>
  <rect class="usta" x="84" y="106" width="32" height="8" rx="4" fill="#ffc92e"/></g></svg>`;
const mina = (m = '') => { robo.className = m; };

/* ---------- przebieg: wyjście z etapu porzuca stary bieg ---------- */
let run = 0, brama = Promise.resolve(), sprzatanie = () => {};
const jesli = (r, f) => (x) => { if (r === run) f(x); };
const sleep = (ms) => { const r = run; return new Promise((ok) => setTimeout(() => brama.then(jesli(r, ok)), ms)); };

/* ---------- głos ---------- */
const player = new Audio();
let stopTalk = () => {}, last = null;
function graj(id, koniec) {
  let over = false;
  const end = () => { if (over) return; over = true; player.onended = player.onerror = null; player.pause(); koniec(); };
  const fallback = () => { if (!over) setTimeout(end, 1000 + LINES[id][1].length * 55); };
  player.onended = end;
  player.onerror = fallback;
  player.src = `audio/${id}.mp3`;
  player.play().catch((e) => { if (e.name !== 'AbortError') fallback(); });
  stopTalk = end;
}
async function say(id) {
  const r = run;
  stopTalk();
  await brama;
  if (r !== run) return new Promise(() => {});
  stopTalk();
  last = id;
  const [kto, tekst] = LINES[id], b = $('#bubble');
  b.className = kto;
  b.querySelector('span').textContent = tekst;
  if (kto === 'r') robo.classList.add('mowi');
  return new Promise((ok) => graj(id, () => { robo.classList.remove('mowi'); if (r === run) ok(); }));
}
async function sayAll(...ids) { for (const id of ids) await say(id); }
// Mówi po kolei, dopóki dziecko nie wybierze.
async function sayDo(wybor, ...ids) {
  let juz = false;
  wybor.then(() => { juz = true; });
  for (const id of ids) { if (juz) return; await say(id); }
}

function choose() {
  const r = run;
  return new Promise((ok) => {
    stage.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b || b.disabled || r !== run) return;
      stage.onclick = null;
      sfx.klik();
      ok(b.dataset.v); // najpierw wybór, potem cisza: patrz sayDo
      stopTalk();
    };
  });
}
const ask = (id) => { const c = choose(); say(id); return c; };
// Czyta opcje po kolei z podświetleniem; wybrać można w każdej chwili.
async function askOpts(ids) {
  let v = null;
  const c = choose().then((x) => { v = x; return x; });
  for (const [id, sel] of ids) {
    if (v !== null) break;
    const b = sel && stage.querySelector(`[data-v="${sel}"]`);
    b?.classList.add('lit');
    await say(id);
    b?.classList.remove('lit');
  }
  return c;
}

/* ---------- efekty ---------- */
function iskry(el = robo, n = 22) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const b = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'iskra';
    s.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height / 2}px;background:${['#ffc92e', '#ff7b3a', '#5df2a0', '#29d3ff'][i % 4]}`;
    document.body.append(s);
    const a = (i / n) * Math.PI * 2, d = 70 + Math.random() * 110;
    s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(400deg)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => s.remove();
  }
}
const pasek = (x) => { $('#pasek i').style.width = `${Math.round(x * 100)}%`; };

/* ---------- dane zostają tylko na tym urządzeniu ---------- */
const KEY = 'naucz-robota-2', ETAP = 'naucz-robota-etap';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* prywatne okno */ } };
const save = (rec) => put(KEY, [...get(KEY, []), { kiedy: new Date().toISOString(), ...rec }]);

/* ---------- wspólne klocki ---------- */
const IKONY = { skrzydla: 'dove', piora: 'feather', ciezar: 'balance-scale', plywa: 'water-wave', silnik: 'gear' };
const MAX = { skrzydla: 1, piora: 1, ciezar: 3, plywa: 1, silnik: 1 };
const zw = (k, { tag = 'div', cls = '', v = '', em = '' } = {}) => `<${tag} class="z ${cls}" data-k="${k}" ${v ? `data-v="${v}"` : ''}>${img(Z[k].img)}<span>${Z[k].nazwa}</span>${em ? `<em>${em}</em>` : ''}</${tag}>`;
const liczby = (k, cechy = CECHY) => `<div class="liczby">${cechy.map((c, i) => `${img(IKONY[c])}<u><i style="width:${(Z[k][c] / MAX[c]) * 100}%;animation-delay:${i * 0.25}s"></i></u><b>${Z[k][c]}</b>`).join('')}</div>`;
const mowi = (l) => (l === null ? 'nie wiem' : l ? 'lata' : 'nie lata');
const proby = (p, max) => (p.length ? `<div class="proby" aria-label="Twoje próby">${p.slice(-6).map((n) => `<span class="${n === max ? 'max' : ''}">${n}<i style="height:${6 + (n / max) * 34}px"></i></span>`).join('')}</div>` : '');

// Zwierzęta idą po kolei przez skaner. Kto źle dostał "lata", ten spada.
async function skanuj(lista, ocen) {
  let ok = 0;
  mina('mysli');
  for (const k of lista) {
    const el = stage.querySelector(`.siatka [data-k="${k}"]`);
    el.classList.remove('czeka');
    el.classList.add('skan');
    sfx.skan();
    await sleep(430);
    const l = ocen(k), dobrze = l === Z[k].lata;
    ok += dobrze;
    el.classList.remove('skan');
    el.classList.add(dobrze ? 'dobrze' : 'zle');
    if (l) el.classList.add(Z[k].lata ? 'leci' : 'spada');
    el.insertAdjacentHTML('beforeend', `<em>${mowi(l)}</em>`);
    dobrze ? sfx.dobrze() : l === null ? sfx.niewiem() : sfx.zle();
    await sleep(520);
  }
  mina();
  return ok;
}
async function brawo(linia) { mina('happy'); sfx.wygrana(); iskry(); await say(linia); mina(); }

/* ---------- etap 1: reguła ---------- */
async function etap1(w) {
  stage.innerHTML = '';
  await say('k1_1');
  const wyb = new Set(), hist = [];
  const rysuj = () => {
    const z = [...wyb].map((c) => `<b>${WARUNKI[c].nazwa}</b>`).join(' i ') || '…';
    stage.innerHTML = `<div class="zdanie">Jeżeli zwierzę ${z}, to lata.</div>
      <div class="row">${Object.entries(WARUNKI).map(([c, x]) => `<button class="btn ${wyb.has(c) ? 'sel' : ''}" data-v="${c}" aria-pressed="${wyb.has(c)}">${img({ skrzydla: 'dove', piora: 'feather', lekkie: 'balance-scale', nieplywa: 'water-wave' }[c])}${x.nazwa}</button>`).join('')}</div>
      <div class="siatka">${DO_REGULY.map((k) => zw(k, { cls: 'czeka' })).join('')}</div>
      <div class="row">${proby(hist, 8)}<button class="btn go" data-v="start" ${wyb.size ? '' : 'disabled'}>Start</button>${hist.length > 3 ? '<button class="btn" data-v="dalej">Dalej</button>' : ''}</div>`;
  };
  rysuj();
  say('k1_2');
  for (;;) {
    const v = await choose();
    if (v === 'dalej') break;
    if (v !== 'start') {
      if (wyb.has(v)) wyb.delete(v);
      else { if (wyb.size === 2) wyb.delete([...wyb][0]); wyb.add(v); }
      rysuj();
      continue;
    }
    rysuj();
    stage.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    await say('k1_run');
    const n = await skanuj(DO_REGULY, (k) => regula([...wyb], k));
    hist.push(n);
    pasek(n / 8 * 0.7);
    if (n === 8) { await brawo('k1_good'); break; }
    stage.querySelectorAll('button').forEach((b) => { b.disabled = false; });
    stage.querySelector('.proby')?.remove();
    stage.querySelector('.row:last-child').insertAdjacentHTML('afterbegin', proby(hist, 8));
    if (hist.length === 4) stage.querySelector('.row:last-child').insertAdjacentHTML('beforeend', '<button class="btn" data-v="dalej">Dalej</button>');
    say(hist.length > 1 ? 'k1_hint' : 'k1_bad');
  }
  w.proby_reguly = hist;
  pasek(0.8);
  stage.innerHTML = `<div class="row">${zw('kot', { cls: 'duze' })}${zw('pies', { cls: 'duze' })}</div>`;
  await sayAll('k1_cd', 'k1_cd2');
}

/* ---------- etap 2: liczby ---------- */
async function etap2(w) {
  stage.innerHTML = zw('sowa', { cls: 'duze' });
  await say('k2_1');
  stage.innerHTML = `<div class="row">${zw('sowa', { cls: 'duze' })}${liczby('sowa')}</div>`;
  await sayAll('k2_2', 'k2_3');
  const pyt = [['pingwin', ['nietoperz', 'pingwin', 'kot']], ['nietoperz', ['papuga', 'mysz', 'nietoperz']], ['kaczka', ['sowa', 'ryba', 'pingwin', 'kaczka']]];
  let bledy = 0;
  for (const [i, [cel, opcje]] of pyt.entries()) {
    pasek(0.2 + i * 0.2);
    stage.innerHTML = `${liczby(cel)}<div class="row">${opcje.map((k) => zw(k, { tag: 'button', v: k })).join('')}</div>`;
    let v = await ask('k2_q');
    while (v !== cel) {
      bledy++;
      const b = stage.querySelector(`[data-v="${v}"]`);
      b.classList.add('zle');
      sfx.zle();
      stage.querySelector('.para')?.remove();
      stage.insertAdjacentHTML('beforeend', `<div class="para"><div>${zw(v)}${liczby(v)}</div></div>`);
      v = await ask('k2_no');
    }
    stage.querySelector(`[data-v="${cel}"]`).classList.add('dobrze', 'leci');
    await brawo('k2_ok');
  }
  w.bledy_liczby = bledy;
  pasek(0.85);
  stage.innerHTML = `<div class="para"><div>${zw('mysz')}${liczby('mysz')}</div><div>${zw('mrowka')}${liczby('mrowka')}</div></div>`;
  await say('k2_same');
}

/* ---------- etap 3: trening i test ---------- */
async function etap3(w) {
  let dane = [], cel = null;
  const hist = [];
  const rysuj = () => {
    const ma = new Set(dane.map((d) => d.k));
    stage.innerHTML = `<div class="sloty">${Array.from({ length: 5 }, (_, i) => (dane[i] ? zw(dane[i].k, { tag: 'button', v: `usun-${dane[i].k}`, em: mowi(dane[i].lata) }) : '<div class="z pusty"></div>')).join('')}</div>
      <div class="siatka k6">${TRENING.map((k) => zw(k, { tag: `button ${ma.has(k) || dane.length === 5 ? 'disabled' : ''}`, v: k, cls: cel === k ? 'sel' : '' }).replace(/<\/button [^>]*>/, '</button>')).join('')}</div>
      <div class="row">${cel ? `<button class="btn" data-v="tak">${img('dove')}lata</button><button class="btn" data-v="nie">${img('paw-prints')}nie lata</button>` : `${proby(hist, 8)}<button class="btn go" data-v="trenuj" ${dane.length === 5 ? '' : 'disabled'}>Trenuj</button>`}</div>`;
  };
  stage.innerHTML = '';
  rysuj();
  let pierwszy = true;
  for (;;) {
    const c = choose();
    if (pierwszy) { pierwszy = false; sayDo(c, 'k3_1', 'k3_2'); }
    const v = await c;
    if (v.startsWith('usun-')) { dane = dane.filter((d) => d.k !== v.slice(5)); cel = null; rysuj(); continue; }
    if (v === 'tak' || v === 'nie') {
      dane.push({ k: cel, lata: v === 'tak' });
      cel = null;
      sfx.mniam();
      rysuj();
      pasek(dane.length / 5 * 0.4);
      if (dane.length === 5) say('k3_full');
      continue;
    }
    if (v !== 'trenuj') { cel = v; rysuj(); continue; }

    const r = new Robot();
    stage.innerHTML = `<div class="sloty">${dane.map((d) => zw(d.k, { em: mowi(d.lata) })).join('')}</div>`;
    say('k3_train');
    const cel2 = robo.getBoundingClientRect();
    for (const [i, el] of [...stage.querySelectorAll('.z')].entries()) {
      const b = el.getBoundingClientRect();
      el.animate([{ transform: 'none' }, { transform: `translate(${cel2.left + cel2.width / 2 - b.left - b.width / 2}px,${cel2.top + cel2.height / 2 - b.top - b.height / 2}px) scale(.1) rotate(200deg)`, opacity: 0.3 }], { duration: 480, easing: 'ease-in', fill: 'forwards' });
      sfx.mniam();
      r.naucz(dane[i].k, dane[i].lata);
      await sleep(430);
    }
    stage.innerHTML = `<div class="siatka">${TEST.map((k) => zw(k, { cls: 'czeka' })).join('')}</div>`;
    await say('k3_test');
    const n = await skanuj(TEST, (k) => r.zgadnij(k).lata);
    hist.push(n);
    pasek(0.4 + n / 8 * 0.5);
    const ok = n >= 7;
    const zle = TEST.filter((k) => r.zgadnij(k).lata !== Z[k].lata);
    stage.insertAdjacentHTML('beforeend', `<div class="row">${zle.slice(0, 3).map((k) => `<div class="wzor">${zw(k)}<b>≈</b>${zw(r.zgadnij(k).wzor)}</div>`).join('')}</div>
      <div class="row">${proby(hist, 8)}${n < 8 ? '<button class="btn" data-v="popraw">Popraw przykłady</button>' : ''}${ok || hist.length > 4 ? '<button class="btn go" data-v="dalej">Dalej</button>' : ''}</div>`);
    const wybor = choose();
    if (ok) { mina('happy'); sfx.wygrana(); iskry(); sayDo(wybor, 'k3_happy', 'k3_ok'); } else {
      mina('sad');
      const zlaEtykieta = dane.some((d) => d.lata !== Z[d.k].lata);
      sayDo(wybor, 'k3_sad', zlaEtykieta ? 'k3_label' : hist.length > 2 ? 'k3_hint' : 'k3_low');
    }
    const co = await wybor;
    mina();
    if (co === 'dalej') break;
    rysuj();
  }
  w.proby_treningu = hist;
}

/* ---------- etap 4: pewny i w błędzie ---------- */
async function etap4(w) {
  const r = new Robot();
  TRENING.forEach((k) => r.naucz(k, Z[k].lata));
  stage.innerHTML = `<div class="siatka k6">${TRENING.map((k) => zw(k)).join('')}</div>`;
  await say('k4_1');
  const { lata, wzor } = r.zgadnij('samolot');
  mina('mysli');
  stage.innerHTML = `<div class="para"><div>${zw('samolot')}${liczby('samolot')}</div><div>${zw(wzor, { em: 'nie lata' })}${liczby(wzor)}</div></div>`;
  sfx.skan();
  await sleep(1300);
  mina();
  stage.querySelector('.z').insertAdjacentHTML('beforeend', `<em>${mowi(lata)}, 100%</em>`);
  await say('k4_plane');
  pasek(0.3);
  const opt = (v, i, id) => `<button class="opt" data-v="${v}">${img(i)}${LINES[id][1]}</button>`;
  stage.innerHTML = zw('samolot', { em: 'nie lata, 100%' }) + opt('a', 'handshake', 'k4_a') + opt('b', 'magnifying-glass-tilted-left', 'k4_b') + opt('c', 'wastebasket', 'k4_c');
  let v = await askOpts([['k4_q'], ['k4_a', 'a'], ['k4_b', 'b'], ['k4_c', 'c']]);
  w.gdy_pewny = v;
  while (v !== 'b') { sfx.zle(); const c = choose(); say(`k4_${v}_r`); if (v === 'a') stage.querySelector('.z').classList.add('leci'); v = await c; }
  sfx.dobrze();
  await say('k4_b_r');
  pasek(0.5);
  stage.innerHTML = `<div class="row">${zw('samolot')}${liczby('samolot')}</div><div class="row">
    <button class="btn" data-v="kolor">${img('artist-palette')}kolor</button><button class="btn" data-v="silnik">${img('gear')}silnik</button><button class="btn" data-v="wiek">${img('birthday-cake')}wiek</button></div>`;
  v = await ask('k4_num');
  w.nowa_liczba = v;
  while (v !== 'silnik') { sfx.zle(); v = await ask('k4_num_no'); }
  const C5 = [...CECHY, 'silnik'];
  const r2 = new Robot({ skrzydla: 1, piora: 1, ciezar: 1, plywa: 1, silnik: 2 });
  TRENING.forEach((k) => r2.naucz(k, Z[k].lata));
  r2.naucz('samolot', true);
  const pokaz = async (k) => {
    const g = r2.zgadnij(k);
    stage.innerHTML = `<div class="para"><div>${zw(k)}${liczby(k, C5)}</div><div>${zw(g.wzor, { em: mowi(g.lata) })}${liczby(g.wzor, C5)}</div></div>`;
    mina('mysli');
    sfx.skan();
    await sleep(1500);
    mina();
    const el = stage.querySelector('.z');
    el.insertAdjacentHTML('beforeend', `<em>${mowi(g.lata)}</em>`);
    el.classList.add(Z[k].lata ? 'leci' : 'spada');
  };
  pasek(0.65);
  await pokaz('smiglowiec');
  mina('happy');
  sfx.dobrze();
  await say('k4_heli');
  mina();
  pasek(0.8);
  await pokaz('auto');
  await say('k4_car');
  stage.insertAdjacentHTML('beforeend', `<div class="row"><button class="btn" data-v="tak">${img('thumbs-up')}Tak</button><button class="btn" data-v="nie">${img('thumbs-down')}Nie</button></div>`);
  v = await ask('k4_car_q');
  w.zlapal_auto = v === 'nie';
  while (v !== 'nie') { sfx.zle(); v = await ask('k4_car_no'); }
  stage.querySelector('.z').classList.add('zle');
  mina('sad');
  sfx.zle();
  await say('k4_car_r');
  mina();
  await say('k4_end');
}

/* ---------- etap 5: podział pracy ---------- */
// Liczby są wymyślone na potrzeby gry: minuty pracy człowieka i robota.
const ZOO = { t1: ['framed-picture', 450, 5], t2: ['magnifying-glass-tilted-left', 60, 5], t3: ['crying-face', 30, 5], t4: ['admission-tickets', 240, 5], t5: ['paw-prints', 30, 5] };
async function etap5(w) {
  const kto = {}, hist = [];
  const rysuj = () => {
    stage.innerHTML = Object.entries(ZOO).map(([t, [ik]]) => `<div class="zadanie">${img(ik)}<span>${LINES[`k5_${t}`][1]}</span>
      <button data-v="${t}-ja" class="${kto[t] === 'ja' ? 'sel' : ''}" aria-label="Ja" aria-pressed="${kto[t] === 'ja'}">${img('child')}</button><button data-v="${t}-robo" class="${kto[t] === 'robo' ? 'sel' : ''}" aria-label="Robo" aria-pressed="${kto[t] === 'robo'}">${img('robot')}</button></div>`).join('')
      + `<button class="btn go" data-v="start" ${Object.keys(kto).length === 5 ? '' : 'disabled'}>Start dnia</button>`;
  };
  rysuj();
  let start = true;
  for (;;) {
    const c = choose();
    if (start) { start = false; sayDo(c, 'k5_1', 'k5_t1', 'k5_t2', 'k5_t3', 'k5_t4', 'k5_t5'); }
    const v = await c;
    if (v !== 'start') { const [t, k] = v.split('-'); kto[t] = k; rysuj(); say(`k5_${t}`); continue; }
    const min = Object.entries(ZOO).reduce((s, [t, x]) => s + (kto[t] === 'ja' ? x[1] : 0), 0);
    const bledy = kto.t1 === 'robo' && kto.t2 === 'robo' ? 30 : 0;
    const smutni = (kto.t3 === 'robo') + (kto.t5 === 'robo');
    const m = (ik, proc, txt, zla) => `<div class="miara ${zla ? 'zla' : ''}">${img(ik)}<u><i style="width:0" data-w="${proc}"></i></u><span>${txt}</span></div>`;
    stage.querySelector('.go').outerHTML = `<div class="miary">${m('alarm-clock', Math.min(100, min / 4.8), `${String(Math.round(min / 6) / 10).replace('.', ',')} godz.`, min > 480)}${m('warning', bledy / 30 * 100, `błędy: ${bledy}`, bledy)}${m('crying-face', smutni * 50, `smutni: ${smutni}`, smutni)}</div>`;
    stage.querySelectorAll('.zadanie button').forEach((b) => { b.disabled = true; });
    mina('mysli');
    await say('k5_go');
    stage.querySelectorAll('[data-w]').forEach((i) => { i.style.width = `${i.dataset.w}%`; });
    sfx.skan();
    await sleep(1400);
    hist.push({ ...kto });
    if (min <= 480 && !bledy && !smutni) { await brawo('k5_ok'); break; }
    mina('sad');
    sfx.zle();
    await say(min > 480 ? 'k5_time' : bledy ? 'k5_err' : 'k5_heart');
    mina();
    rysuj();
  }
  w.proby_zoo = hist.length;
  w.pierwszy_podzial = hist[0];
  pasek(0.7);
  stage.innerHTML = `<div class="row">${img('robot').replace('<img', '<img width="110"')}${img('child').replace('<img', '<img width="110"')}</div>`;
  await say('k5_shift');
  pasek(0.85);
  await tell();
}

// Nagranie istnieje tylko w pamięci karty: odtwarzamy i kasujemy.
async function tell() {
  const dalej = '<button class="btn go" data-v="dalej">Dalej</button>';
  stage.innerHTML = `<div class="row">${zw('samolot')}${zw('slon')}</div><div class="row"><button class="btn" data-v="mic">${img('microphone')}Mów</button>${dalej}</div>`;
  if (await ask('tell') === 'dalej') return;
  let stream, url;
  const r = run;
  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); if (url) URL.revokeObjectURL(url); };
  sprzatanie = stop;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (r !== run) { stop(); return; }
    const rec = new MediaRecorder(stream), parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    const stopped = new Promise((ok) => { rec.onstop = ok; });
    rec.start();
    stage.innerHTML = `<button class="btn nagrywa" data-v="stop">${img('microphone')}Koniec</button>`;
    const limit = setTimeout(() => { if (r === run) stage.querySelector('[data-v=stop]')?.click(); }, 60000);
    await choose();
    clearTimeout(limit);
    rec.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    stage.innerHTML = '';
    await say('tell_play');
    url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }));
    const own = new Audio(url);
    sprzatanie = () => { own.pause(); stop(); };
    robo.classList.add('mysli');
    await new Promise((ok) => { own.onended = own.onerror = ok; own.play().catch(ok); });
    mina();
    stop();
    if (r === run) await say('tell_del');
  } catch {
    stop();
    if (r !== run) return;
    stage.innerHTML = dalej;
    await ask('tell_nomic');
  }
}

/* ---------- mapa ---------- */
const ETAPY = [
  ['Reguła', 'Napisz program', etap1, 'k1_word', 'scroll'], ['Dane', 'Zobacz jak Robo', etap2, 'k2_word', 'input-numbers'],
  ['Trening', 'Naucz i sprawdź', etap3, 'k3_word', 'graduation-cap'], ['Pułapka', 'Pewny i w błędzie', etap4, 'k4_word', 'warning'],
  ['Zoo', 'Podziel pracę', etap5, 'k5_word', 'compass']];

function nowy(f) {
  run++;
  stage.onclick = null;
  stopTalk();
  sprzatanie();
  sprzatanie = () => {};
  mina();
  stage.innerHTML = '';
  $('#bubble span').textContent = '';
  f();
}
let teraz = null;
function graj_etap(i) {
  teraz = i;
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = false;
    const [nazwa, , f, slowo, ik] = ETAPY[i];
    const w = { typ: `etap ${i + 1}: ${nazwa}` }, t0 = Date.now(), r = run;
    await f(w);
    if (r !== run) return;
    save({ ...w, minuty: Math.round((Date.now() - t0) / 6000) / 10 });
    put(ETAP, Math.max(get(ETAP, 0), i + 1));
    pasek(1);
    stage.innerHTML = `<div class="slowo">${img(ik)}${LINES[slowo][1]}</div>`;
    sfx.wygrana();
    iskry(stage.firstChild, 30);
    await say(slowo);
    if (i === 4) { stage.innerHTML = `<div class="slowo">${img('house')}${LINES.home[1]}</div>`; await say('home'); mina('happy'); await say('bye_r'); mina(); }
    mapa();
  });
}
function mapa(cicho) {
  teraz = null;
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = true;
    const e = get(ETAP, 0), wszystko = location.hash === '#wszystko';
    stage.innerHTML = `<div class="mapa">${ETAPY.map(([n, o, , , ik], i) => `<button class="etap ${i < e ? 'gotowy' : ''} ${i === e ? 'teraz' : ''}" data-v="${i}" ${i > e && !wszystko ? 'disabled' : ''}><b>${i + 1}</b><span>${n}<small>${o}</small></span>${img(i > e && !wszystko ? 'locked' : i < e ? 'check-mark-button' : ik)}</button>`).join('')}</div>
      <div class="row">${e ? '<button class="maly" data-v="reset">Zacznij wszystko od nowa</button>' : ''}<a class="maly" href="rodzic.html">Dla dorosłych</a></div>`;
    const c = choose();
    if (!cicho) sayDo(c, 'map_r', 'map');
    let v = await c;
    if (v === 'reset') { v = await ask('reset_q'); if (v === 'reset') { put(ETAP, 0); witaj(); return; } }
    graj_etap(+v);
  });
}
const witaj = () => nowy(async () => {
  $('#od-nowa').hidden = true;
  mina('happy');
  await say('intro_1');
  mina();
  await say('intro_2');
  stage.innerHTML = `<div class="row">${['robot', 'game-die', 'automobile'].map((i) => `<div class="z">${img(i)}</div>`).join('')}</div>`;
  await say('intro_3');
  stage.innerHTML = '';
  await say('intro_4');
  mapa();
});

/* ---------- pomiar przed lekcją (a) i dwa tygodnie po lekcjach (b) ---------- */
const kropki = (n, m) => `<span class="kropki" style="--n:${n}">${'<i></i>'.repeat(n * m)}</span>`;
const POMIAR = {
  a: [[`6 × 4 = 28${kropki(6, 4)}`, 'nie'], ['2, 5, 8, 11', 'tak'], ['Ola &gt; Kuba<br>Ola &gt; Lena<br>Kuba &gt; Lena?', 'nw'], [img('penguin').replace('<img', '<img width="130"'), 'nie'], ['środa → piątek', 'tak'], [img('coin').replace('<img', '<img width="130"'), 'nw']],
  b: [[`7 × 3 = 24${kropki(7, 3)}`, 'nie'], ['20, 16, 12, 8', 'tak'], ['pies &gt; kot<br>pies &gt; królik<br>kot &gt; królik?', 'nw'], [img('duck').replace('<img', '<img width="130"'), 'nie'], ['wtorek → piątek', 'tak'], [img('game-die').replace('<img', '<img width="130"'), 'nw']],
};
const pomiar = (set) => nowy(async () => {
  $('#od-nowa').hidden = true;
  const guziki = `<div class="row"><button class="btn" data-v="tak">${img('check-mark-button')}Prawda</button><button class="btn" data-v="nie">${img('cross-mark')}Fałsz</button><button class="btn" data-v="nw">${img('red-question-mark')}Nie da się wiedzieć</button></div>`;
  stage.innerHTML = guziki;
  await say('pm_intro');
  const odp = [];
  for (const [i, [scena, dobrze]] of POMIAR[set].entries()) {
    pasek((i + 1) / 6);
    stage.innerHTML = `<div class="wielkie">${scena}</div>${guziki}`;
    odp.push({ odp: await ask(`pm_${set}${i + 1}`), dobrze });
  }
  save({ typ: `pomiar ${set.toUpperCase()}`, wynik: odp.filter((o) => o.odp === o.dobrze).length, odpowiedzi: odp });
  stage.innerHTML = '<button class="btn go" data-v="ok">Gotowe</button>';
  await ask(`pm_end_${set}`);
  location.hash = '';
});

/* ---------- start ---------- */
function start() {
  const m = location.hash.match(/^#pomiar-([ab])$/);
  stage.innerHTML = `<h1 class="zdanie">Naucz robota</h1><button class="btn go" data-v="start">Start</button><a class="maly" href="rodzic.html">Dla dorosłych</a>`;
  $('#bubble').hidden = true;
  document.body.className = 'powitanie';
  choose().then(() => {
    wlacz();
    document.body.className = '';
    $('header').hidden = $('#bubble').hidden = false;
    if (m) pomiar(m[1]);
    else if (get(ETAP, 0) || location.hash === '#wszystko') mapa();
    else witaj();
  });
}
$('#bubble').onclick = () => { if (last) { const r = run, id = last; stopTalk(); if (r === run) setTimeout(() => { if (r === run && player.paused) say(id); }, 60); } };
$('#mapa').onclick = () => { sfx.klik(); mapa(true); };
$('#od-nowa').onclick = () => { sfx.klik(); if (teraz !== null) graj_etap(teraz); };

// Pomoc zatrzymuje etap: następna kwestia czeka na zamknięcie okna.
const POMOC = [['h_ai', 'Co to jest AI?', 'graduation-cap'], ['h_robo', 'Jak działa Robo?', 'gear'], ['h_po', 'Po co uczymy robota?', 'compass']];
$('#pomoc').onclick = () => {
  sfx.klik();
  let otworz;
  brama = new Promise((ok) => { otworz = ok; });
  stopTalk();
  okno.hidden = false;
  okno.innerHTML = `${POMOC.map(([id, t, ik]) => `<button class="opt" data-h="${id}">${img(ik)}${t}</button>`).join('')}<p></p><button class="btn go" data-h="x">Wracam</button>`;
  okno.onclick = (e) => {
    const h = e.target.closest('[data-h]')?.dataset.h;
    if (!h) return;
    sfx.klik();
    stopTalk();
    if (h === 'x') { okno.hidden = true; otworz(); return; }
    okno.querySelector('p').textContent = LINES[h][1];
    graj(h, () => {});
  };
};
addEventListener('hashchange', () => location.reload());
start();
