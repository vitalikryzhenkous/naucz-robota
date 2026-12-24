import { Robot, Z, CECHY, TRENING, TEST, DO_REGULY, WARUNKI, regula } from './robot.js';
import { LINES } from './lines.js';
import { sfx, wlacz } from './sfx.js';
import { ozyw } from './alebob.js';
import { GRUPY, NAUKI, laboratorium } from './lab.js';
import { MISJE } from './misje.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), okno = $('#okno'), robo = $('#robo');
const img = (n) => `<img src="img/${n}.svg" alt="">`;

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

// Żart nie przerywa kwestii: po nim wraca poprzedni napis.
let mierzy = false;
const wolny = () => player.paused && okno.hidden && !$('#bubble').hidden;
function gadka(id, m) {
  const b = $('#bubble'), sp = b.querySelector('span'), stary = [b.className, sp.textContent];
  b.className = 'r';
  sp.textContent = LINES[id][1];
  robo.className = `${m} mowi`;
  graj(id, () => { robo.className = ''; [b.className, sp.textContent] = stary; });
}
// Przerwa: mapa, półka albo krok, na który dziecko ma czas. Historia, pokaz, otwarte pytanie (także po podpowiedzi: .wybor) i szukanie na obrazie (.licznik) to nie przerwa.
const pauza = () => wolny() && !mierzy && (teraz === null || (!!stage.onclick && !LINES[last]?.[1].includes('?') && !stage.querySelector('.odp:not(:disabled),.nr:not(:disabled),.wybor,[data-v=tak],.pomin,.tu,.licznik')));
let naCel = null; // cel łapki w pokazie
const { patrzNa } = ozyw(robo, { gadka, wolny, pauza, cisza: () => mierzy, cel: () => naCel ?? stage.querySelector('.tu:not(.odp)'), dzwiek: (n) => sfx[n](), iskry: () => iskry(robo, 14) });

// Łapka pokazuje, gdzie dotknąć.
async function lapka(cel) {
  const l = document.createElement('i'), a = robo.getBoundingClientRect(), b = cel.getBoundingClientRect();
  l.className = 'lapka';
  l.innerHTML = '<svg viewBox="0 0 40 56"><path d="M14 26V8q0-6 6-6t6 6v18q12 0 12 12v4q0 12-12 12h-8Q4 54 3 40l-1-8q0-6 6-5z" fill="#ffd9b8" stroke="#0b2b36" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  document.body.append(l);
  naCel = cel;
  sprzatanie = () => { naCel = null; l.remove(); };
  const x = b.left + b.width / 2 - 18, y = b.top + b.height * 0.6;
  l.animate([{ transform: `translate(${a.left + a.width / 2}px,${a.bottom}px)`, opacity: 0 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: 0.7 }, { transform: `translate(${x}px,${y}px) scale(.8)`, offset: 0.85 }, { transform: `translate(${x}px,${y}px)` }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
  patrzNa(x, y);
  await sleep(850);
  sfx.klik();
  naCel = null;
  l.remove();
}
// Karta zadania: cel, trzy kroki i znak „gotowe”. Głos czyta, obrazki pokazują.
let zadanie = 'teraz';
async function karta(id, kroki, cel) {
  zadanie = id;
  stage.innerHTML = `<div class="karta">${kroki.map(([ik, t], i) => `<div><b>${i + 1}</b>${img(ik)}<span>${t}</span></div>`).join('')}<p>${img('check-mark-button')}${cel}</p></div><button class="btn go" data-v="ok">Start</button>`;
  await ask(id);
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
const KEY = 'naucz-robota-2', ETAP = 'naucz-robota-etap', LAB = 'naucz-robota-lab';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* prywatne okno */ } };
const save = (rec) => put(KEY, [...get(KEY, []), { kiedy: new Date().toISOString(), ...rec }]);

/* ---------- wspólne klocki ---------- */
const IKONY = { skrzydla: 'dove', piora: 'feather', ciezar: 'balance-scale', plywa: 'water-wave' };
const MAX = { skrzydla: 1, piora: 1, ciezar: 3, plywa: 1 };
const zw = (k, { tag = 'div', cls = '', v = '', em = '' } = {}) => `<${tag} class="z ${cls}" data-k="${k}" ${v ? `data-v="${v}"` : ''}>${img(Z[k].img)}<span>${Z[k].nazwa}</span>${em ? `<em>${em}</em>` : ''}</${tag}>`;
const PODPIS = { skrzydla: 'skrzydła', piora: 'pióra', ciezar: 'ciężar', plywa: 'pływa' };
// wzor: zaznacza cechy, którymi zwierzę się różni
const liczby = (k, wzor) => `<div class="liczby">${CECHY.map((c, i) => `<span class="${wzor && Z[k][c] !== Z[wzor][c] ? 'inne' : ''}">${img(IKONY[c])}${PODPIS[c]}</span><u><i style="width:${(Z[k][c] / MAX[c]) * 100}%;animation-delay:${i * 0.25}s"></i></u><b>${Z[k][c]}</b>`).join('')}</div>`;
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
async function brawo(linia) { mina('happy'); sfx.wygrana(); await say(linia); mina(); }

/* ---------- etap 1: reguła ---------- */
async function etap1(w) {
  await karta('e1', [['scroll', 'warunki'], ['compass', 'start'], ['cross-mark', 'popraw']], '8 z 8');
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
  stage.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  const ja = say('e1_ja');
  await sleep(500);
  await lapka(stage.querySelector('[data-v=piora]'));
  wyb.add('piora');
  rysuj();
  stage.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  await ja;
  await skanuj(DO_REGULY.slice(0, 4), (k) => regula(['piora'], k));
  mina('zez');
  await say('e1_ty');
  mina();
  wyb.clear();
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
    say(['k1_bad', 'k1_hint'][hist.length - 1] ?? 'k1_hint3');
  }
  w.proby_reguly = hist;
  pasek(0.8);
  stage.innerHTML = `<div class="row">${zw('kot', { cls: 'duze' })}${zw('pies', { cls: 'duze' })}</div>`;
  await sayAll('k1_cd', 'k1_cd2');
}

/* ---------- etap 2: liczby ---------- */
async function etap2(w) {
  await karta('e2', [['input-numbers', 'czytaj'], ['red-question-mark', 'pomyśl'], ['paw-prints', 'dotknij']], '3 zwierzęta');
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
      stage.insertAdjacentHTML('beforeend', `<div class="para"><div>${zw(v)}${liczby(v, cel)}</div></div>`);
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
  const hist = [], stawki = [];
  let para = ['mysz', 'mrowka'];
  const rysuj = () => {
    const ma = new Set(dane.map((d) => d.k));
    stage.innerHTML = `<div class="sloty">${Array.from({ length: 5 }, (_, i) => (dane[i] ? zw(dane[i].k, { tag: 'button', v: `usun-${dane[i].k}`, em: mowi(dane[i].lata) }) : '<div class="z pusty"></div>')).join('')}</div>
      <div class="siatka k6">${TRENING.map((k) => zw(k, { tag: `button ${ma.has(k) || dane.length === 5 ? 'disabled' : ''}`, v: k, cls: cel === k ? 'sel' : '' }).replace(/<\/button [^>]*>/, '</button>')).join('')}</div>
      <div class="row">${cel ? `<button class="btn" data-v="tak">${img('dove')}lata</button><button class="btn" data-v="nie">${img('paw-prints')}nie lata</button>` : `${proby(hist, 8)}<button class="btn go" data-v="trenuj" ${dane.length === 5 ? '' : 'disabled'}>Trenuj</button>`}</div>`;
  };
  await karta('e3', [['owl', 'wybierz 5'], ['dove', 'lata?'], ['graduation-cap', 'trenuj']], '7 z 8');
  rysuj();
  const ja = say('e3_ja');
  await sleep(500);
  await lapka(stage.querySelector('.siatka [data-v=sowa]'));
  cel = 'sowa';
  rysuj();
  await lapka(stage.querySelector('[data-v=tak]'));
  dane = [{ k: 'sowa', lata: true }];
  cel = null;
  sfx.mniam();
  mina('jezyk');
  rysuj();
  await ja;
  await say('e3_ty');
  mina();
  dane = [];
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
    stage.insertAdjacentHTML('beforeend', `<div class="stawka">${Array.from({ length: 9 }, (_, i) => `<button class="btn" data-v="${i}">${i}</button>`).join('')}</div>`);
    const stawka = +await ask('k3_bet');
    stawki.push(stawka);
    stage.querySelector('.stawka').outerHTML = `<div class="zdanie">Twoja stawka: <b>${stawka}</b></div>`;
    const n = await skanuj(TEST, (k) => r.zgadnij(k).lata);
    hist.push(n);
    pasek(0.4 + n / 8 * 0.5);
    const ok = n >= 7;
    const zle = TEST.filter((k) => r.zgadnij(k).lata !== Z[k].lata);
    if (zle.length) para = [zle[0], r.zgadnij(zle[0]).wzor];
    stage.querySelector('.zdanie').innerHTML = `Twoja stawka: <b>${stawka}</b>. Alebob: <b>${n}</b> z 8.`;
    if (stawka === n) { iskry(stage.querySelector('.zdanie')); await say('k3_bet_ok'); }
    stage.insertAdjacentHTML('beforeend', `<div class="row">${zle.slice(0, 3).map((k) => `<div class="wzor">${zw(k)}<b>≈</b>${zw(r.zgadnij(k).wzor)}</div>`).join('')}</div>
      <div class="row">${proby(hist, 8)}${n < 8 ? '<button class="btn" data-v="popraw">Popraw przykłady</button>' : ''}${ok || hist.length > 4 ? '<button class="btn go" data-v="dalej">Dalej</button>' : ''}</div>`);
    const wybor = choose();
    if (ok) { mina('happy'); sfx.wygrana(); sayDo(wybor, 'k3_happy', 'k3_ok'); } else {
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
  w.stawki = stawki;
  pasek(0.95);
  await tell(para);
}

// Nagranie istnieje tylko w pamięci karty: odtwarzamy i kasujemy.
async function tell(para) {
  const dalej = '<button class="btn go" data-v="dalej">Dalej</button>';
  stage.innerHTML = `<div class="wzor">${zw(para[0])}<b>≈</b>${zw(para[1])}</div><div class="row"><button class="btn" data-v="mic">${img('microphone')}Mów</button>${dalej}</div>`;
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
  ['Reguła', etap1, 'k1_word', 'scroll'], ['Dane', etap2, 'k2_word', 'input-numbers'],
  ['Trening', etap3, 'k3_word', 'graduation-cap']];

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
// Ukończone etapy, w dowolnej kolejności: [0, 2]. Dawny zapis to jedna liczba: ile etapów z rzędu.
const etapy = () => { const e = get(ETAP, []); return Array.isArray(e) ? e : ETAPY.map((_, i) => i).slice(0, e); };
function graj_etap(i) {
  teraz = i;
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = false;
    const [nazwa, f, slowo, ik] = ETAPY[i];
    const w = { typ: `etap ${i + 1}: ${nazwa}` }, t0 = Date.now(), r = run;
    await f(w);
    if (r !== run) return;
    save({ ...w, minuty: Math.round((Date.now() - t0) / 6000) / 10 });
    put(ETAP, [...new Set([...etapy(), i])]);
    pasek(1);
    stage.innerHTML = `<div class="slowo">${img(ik)}${LINES[slowo][1]}</div>`;
    sfx.wygrana();
    iskry(stage.firstChild, 30);
    await say(slowo);
    if (i === ETAPY.length - 1) { stage.innerHTML = `<div class="slowo">${img('house')}${LINES.home[1]}</div>`; await say('home'); mina('happy macha'); await say('bye_r'); mina(); }
    mapa();
  });
}
// Zapis sprzed półki trzymał numery nauk: 0, 1, 2.
const zrobione = () => get(LAB, []).map((x) => ['f1', 'c1', 'm1'][x] ?? x);
const gwiazdki = (n) => `<i class="gw" aria-label="poziom ${n} z 3">${[1, 2, 3].map((x) => `<svg viewBox="0 0 24 24" class="${x <= n ? 'jest' : ''}"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.800 9.400 9 8.6z"/></svg>`).join('')}</i>`;
function graj_opyt(i, k) {
  teraz = `n${i}-${k}`;
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = false;
    document.body.classList.add('lab');
    const o = NAUKI[i].opyty[k], w = { typ: `lab: ${NAUKI[i].nazwa}, ${o.nazwa}` }, t0 = Date.now(), r = run;
    const wyjscie = (f) => { sprzatanie = () => { f(); document.body.classList.remove('lab'); }; };
    await laboratorium({ stage, say, ask, sleep, mina, sfx, pasek, patrzNa, wyjscie, choose, stoi: () => !okno.hidden, zadanie: (id) => { zadanie = id; } }, o, w);
    if (r !== run) return;
    save({ ...w, minuty: Math.round((Date.now() - t0) / 6000) / 10 });
    const cala = () => NAUKI[i].opyty.every((x) => zrobione().includes(x.id)), byla = cala();
    put(LAB, [...new Set([...zrobione(), o.id])]);
    polka(i, true, !byla && cala());
  });
}
// Misja: pomoc człowiekowi. Na razie tylko pod adresem #misja-1, przed próbą z dzieckiem nie ma jej na mapie.
function graj_misje(k) {
  teraz = `m${k}`;
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = false;
    document.body.classList.add('lab');
    const o = MISJE[k], w = { typ: `misja: ${o.nazwa}` }, t0 = Date.now(), r = run;
    const wyjscie = (f) => { sprzatanie = () => { f(); document.body.classList.remove('lab'); }; };
    await laboratorium({ stage, say, ask, sleep, mina, sfx, pasek, patrzNa, wyjscie, choose, stoi: () => !okno.hidden, zadanie: (id) => { zadanie = id; } }, o, w);
    if (r !== run) return;
    save({ ...w, minuty: Math.round((Date.now() - t0) / 6000) / 10 });
    mapa();
  });
}
// Półka jednej nauki: od dwóch do ośmiu doświadczeń, gwiazdki mówią, które są trudniejsze. Wszystkie otwarte.
// Karty stoją od łatwych do trudnych, ale data-v to miejsce w NAUKI: od niego zależy adres #lab-1-3.
// taniec: właśnie skończona cała półka
function polka(i, cicho, taniec) {
  teraz = null;
  zadanie = 'polka';
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = true;
    const z = zrobione();
    const karty = NAUKI[i].opyty.map((o, k) => [o, k]).sort(([a], [b]) => a.poziom - b.poziom);
    stage.innerHTML = `<h2 class="tytul" style="--a:${NAUKI[i].kolor}">${NAUKI[i].obraz}${NAUKI[i].nazwa}</h2><div class="polka" style="--a:${NAUKI[i].kolor}">${karty.map(([o, k]) => `<button data-v="${k}" class="${z.includes(o.id) ? 'gotowy' : ''}">${o.obraz}<span>${o.nazwa}</span>${gwiazdki(o.poziom)}</button>`).join('')}</div>`;
    const c = choose();
    if (!cicho) say('polka');
    if (taniec) { mina('happy tanczy'); sfx.wygrana(); iskry(robo, 30); sleep(3500).then(() => mina()); }
    graj_opyt(i, +await c);
  });
}
// Mapa: etapy robota i dwie grupy półek. Grupę półki podaje pole `grupa` w NAUKI.
function mapa(cicho) {
  teraz = null;
  zadanie = 'teraz';
  nowy(async () => {
    pasek(0);
    $('#od-nowa').hidden = true;
    const gotowe = zrobione(), umie = etapy(), e = ETAPY.findIndex((_, i) => !umie.includes(i)); // e: pierwszy nieukończony, -1 gdy wszystkie gotowe
    const etap = ([n, , , ik], i) => `<button class="etap ${umie.includes(i) ? 'gotowy' : ''} ${i === e ? 'teraz' : ''}" data-v="${i}"><b>${i + 1}</b>${img(ik)}<span>${n}</span></button>`;
    const nauka = (n) => {
      const ile = n.opyty.filter((o) => gotowe.includes(o.id)).length;
      return `<button data-v="n${NAUKI.indexOf(n)}" style="--a:${n.kolor}" class="${ile === n.opyty.length ? 'gotowy' : ''}">${n.obraz}<span>${n.nazwa}</span><small>${ile} / ${n.opyty.length}</small></button>`;
    };
    stage.innerHTML = `<div class="mapa"><section class="uczy"><h2>${img('robot')}Alebob się uczy</h2><div>${ETAPY.map(etap).join('')}</div></section>
      ${GRUPY.map(([id, nazwa, ik]) => `<section class="${id}"><h2>${img(ik)}${nazwa}</h2><div class="nauki">${NAUKI.filter((n) => n.grupa === id).map(nauka).join('')}</div></section>`).join('')}</div>
      <div class="row">${umie.length ? '<button class="maly" data-v="reset">Zacznij wszystko od nowa</button>' : ''}<a class="maly" href="rodzic.html">Dla dorosłych</a></div>`;
    const c = choose();
    if (!cicho) sayDo(c, ...(e >= 0 ? ['map_r', 'map'] : ['map']));
    let v = await c;
    if (v === 'reset') { v = await ask('reset_q'); if (v === 'reset') { put(ETAP, []); put(LAB, []); witaj(); return; } }
    if (v[0] === 'n') { polka(+v[1]); return; }
    graj_etap(+v);
  });
}
const witaj = () => nowy(async () => {
  $('#od-nowa').hidden = true;
  mina('happy macha');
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
  mierzy = true; // bez min i żartów, żeby nie podpowiadać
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
  const adres = location.hash.match(/^#lab-([1-9])(?:-([1-9]))?$/), polki = NAUKI[adres?.[1] - 1];
  const nauka = polki && (!adres[2] || polki.opyty[adres[2] - 1]) && adres;
  const misja = location.hash.match(/^#misja-([1-9])$/)?.[1] - 1;
  stage.innerHTML = `<h1 class="zdanie">Naucz robota</h1><button class="btn go" data-v="start">Start</button><a class="maly" href="rodzic.html">Dla dorosłych</a>`;
  $('#bubble').hidden = true;
  document.body.className = 'powitanie';
  choose().then(() => {
    wlacz();
    document.body.className = '';
    $('header').hidden = $('#bubble').hidden = false;
    robo.className = '';
    if (m) pomiar(m[1]);
    else if (MISJE[misja]) graj_misje(misja);
    else if (nauka) nauka[2] ? graj_opyt(nauka[1] - 1, nauka[2] - 1) : polka(nauka[1] - 1);
    else if (etapy().length) mapa();
    else witaj();
  });
}
$('#bubble').onclick = () => { if (last) { const r = run, id = last; stopTalk(); if (r === run) setTimeout(() => { if (r === run && player.paused) say(id); }, 60); } };
$('#mapa').onclick = () => { sfx.klik(); mapa(true); };
$('#od-nowa').onclick = () => { sfx.klik(); if (teraz?.[0] === 'm') graj_misje(+teraz[1]); else if (typeof teraz === 'string') graj_opyt(+teraz[1], +teraz[3]); else if (teraz !== null) graj_etap(teraz); };

// Pomoc zatrzymuje etap: następna kwestia czeka na zamknięcie okna.
const POMOC = [['?', 'Co mam teraz zrobić?', 'compass'], ['h_ai', 'Co to jest AI?', 'graduation-cap'], ['h_robo', 'Jak działa Alebob?', 'gear'], ['h_po', 'Po co uczymy robota?', 'robot']];
$('#pomoc').onclick = () => {
  sfx.klik();
  let otworz;
  brama = new Promise((ok) => { otworz = ok; });
  stopTalk();
  okno.hidden = false;
  okno.innerHTML = `${POMOC.map(([id, t, ik]) => `<button class="opt" data-h="${id}">${img(ik)}${t}</button>`).join('')}<p></p><button class="btn go" data-h="x">Wracam</button>`;
  okno.onclick = (e) => {
    let h = e.target.closest('[data-h]')?.dataset.h;
    if (!h) return;
    if (h === '?') h = zadanie;
    sfx.klik();
    stopTalk();
    if (h === 'x') { okno.hidden = true; otworz(); return; }
    okno.querySelector('p').textContent = LINES[h][1];
    graj(h, () => {});
  };
};
addEventListener('hashchange', () => location.reload());
start();
