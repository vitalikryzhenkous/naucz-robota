// Półki, na każdej jeden pomysł: pokaz, zakład, próba palcem, nowy przypadek i pomyłka Aleboba.
import * as S from './sceny.js';
import { rys, szkl, mon, kar, str, bus, ekr, kost, wodaz, wag } from './rysunki.js';
import { FIZYKA } from './fizyka.js';
import { CHEMIA } from './chemia.js';
import { MATMA } from './matma.js';
import { HISTORIE, opowiesc } from './historie.js';
import { MINERALY } from './mineraly.js';
import { PROMIENIE } from './promienie.js';
import { SKAMIENIALOSCI } from './skamienialosci.js';
import { DETEKTYW } from './detektyw.js';
import { KOSMOS } from './kosmos.js';
import { ZYCIE } from './zycie.js';
import { FIZYKA2 } from './fizyka2.js';
import { CHEMIA2 } from './chemia2.js';
import { MATMA2 } from './matma2.js';
import { ZIEMIA2 } from './ziemia2.js';


const MONETA = [rys(szkl(20, 40) + kar(58, 22) + mon(84, 17) + str('M92 44h18m-7-7 7 7-7 7')), rys(szkl(40, 38) + mon(60, 70) + str('M60 12v36m-8-8 8 8 8-8')), rys(szkl(40, 40) + mon(60, 24) + str('M40 24h-7M80 24h7'))];
const AUTOBUS = [rys(bus(34, str('M52 49H46', '#fff') + str('M62 8H40m7-6-7 6 7 6'))), rys(bus(58, str('M58 4v8'))), rys(bus(82, str('M52 8h22m-7-6 7 6-7 6')))];
const WAGA = [rys(ekr('– g', str('M60 4v14m-7-6 7 7 7-7'))), rys(ekr('= g', '')), rys(ekr('+ g', str('M60 20V5m-7 6 7-7 7 7')))];
const STOL_F = [rys(szkl(40, 40) + kar(32, 31)), rys(szkl(40, 40) + kar(32, 31) + mon(60, 26)), rys(szkl(20, 40) + kar(12, 31) + mon(40, 26) + str('M78 34h26m-8-8 8 8-8 8', '#ff7b3a'))];
const STOL_C = [rys(wodaz(18, 22) + kost(80, 58) + wag()), rys(wodaz(36, 26) + str('M72 8 58 60', '#a86c42') + str('M30 16q28-14 56 0', '#ff7b3a')), rys(wodaz(36, 22) + wag())];
const ZASADA_F = [rys(kar(56, 40) + mon(40, 58) + str('M66 24h40m-9-9 9 9-9 9', '#ff7b3a')), rys(kar(28, 40) + mon(56, 35) + str('M66 24h22m-7-7 7 7-7 7', '#ff7b3a') + str('M56 66h40m-9-9 9 9-9 9', '#1fa2cc')), rys(mon(28, 56) + str('M54 18v54', '#0b2b3655') + '<rect x="62" y="44" width="16" height="22" rx="6" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/>' + mon(94, 56) + str('M70 22h38m-9-9 9 9-9 9', '#1f7a93'))];

const KARTY = rys([['1', 14, 8, '#f472b6'], ['2', 64, 8, '#5df2a0'], ['4', 14, 50, '#ff7b3a'], ['8', 64, 50, '#29d3ff']].map(([n, x, y, k]) => `<rect x="${x}" y="${y}" width="42" height="34" rx="8" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/><text x="${x + 21}" y="${y + 25}" text-anchor="middle" font-size="24" font-weight="800" fill="#0b2b36" font-family="Nunito,sans-serif">${n}</text>`).join(''));

// Grupy półek na mapie: id, nazwa, obrazek.
export const GRUPY = [['swiat', 'Jak działa świat', 'compass'], ['lamiglowki', 'Łamigłówki', 'game-die']];
// Kolejność w NAUKI to adres (#lab-4), więc nowa półka idzie na koniec, a jej miejsce na mapie wybiera grupa.
// Każde doświadczenie: id do zapisu wyniku, poziom od 1 do 3 gwiazdek.
export const NAUKI = [
  { nazwa: 'Fizyka', grupa: 'swiat', kolor: '#ff9a63', obraz: MONETA[1], opyty: [{ id: 'f1', nazwa: 'Moneta', poziom: 1, obraz: MONETA[1], graj: fizyka }, ...FIZYKA, ...FIZYKA2] },
  { nazwa: 'Chemia', grupa: 'swiat', kolor: '#7be8ae', obraz: STOL_C[0], opyty: [{ id: 'c1', nazwa: 'Cukier', poziom: 1, obraz: STOL_C[0], graj: chemia }, ...CHEMIA, ...CHEMIA2] },
  { nazwa: 'Matma', grupa: 'lamiglowki', kolor: '#7bdcf5', obraz: KARTY, opyty: [{ id: 'm1', nazwa: 'Sztuczka', poziom: 1, obraz: KARTY, graj: matma }, ...MATMA, ...MATMA2] },
  { nazwa: 'Ziemia', grupa: 'swiat', kolor: '#c9a7ff', obraz: MINERALY[0].obraz, opyty: [...MINERALY, ...PROMIENIE, ...SKAMIENIALOSCI, ...ZIEMIA2] },
  { nazwa: 'Detektyw', grupa: 'lamiglowki', kolor: '#ffd24a', obraz: DETEKTYW[0].obraz, opyty: DETEKTYW },
  { nazwa: 'Kosmos', grupa: 'swiat', kolor: '#9db8ff', obraz: KOSMOS[1].obraz, opyty: KOSMOS },
  { nazwa: 'Życie', grupa: 'swiat', kolor: '#ffb3c7', obraz: ZYCIE[2].obraz, opyty: ZYCIE },
];

export async function laboratorium(api, opyt, w) {
  const { stage, say, ask, sleep, mina, sfx, pasek, wyjscie, zadanie } = api;
  stage.innerHTML = '<div class="pole"><canvas aria-hidden="true"></canvas></div><div class="akc"></div>';
  const pole = stage.querySelector('.pole'), akc = stage.querySelector('.akc');
  wyjscie(S.plotno(pole.querySelector('canvas'), api));
  // Pasek kroków: co zrobić i czego się spodziewać. Zostaje nad przyciskami do końca zadania.
  let kroczki = '';
  const przyciski = (h) => { akc.innerHTML = kroczki + h; };
  const krok = (n) => {
    const bylo = kroczki;
    kroczki = kroczki.replace(/ class="k[bnt]"/g, '').replace(/<li>/g, () => { const k = n-- > 0 ? 'kb' : n === -1 ? 'kt' : 'kn'; return `<li class="${k}">`; });
    const pasek = akc.querySelector('.kroki');
    if (bylo === kroczki && pasek) return;
    pasek?.remove(); akc.insertAdjacentHTML('afterbegin', kroczki);
  };
  const kroki = (obrazy) => { kroczki = obrazy ? `<ol class="kroki" aria-hidden="true">${obrazy.map((o) => `<li>${o}</li>`).join('')}</ol>` : ''; if (obrazy) krok(0); else akc.querySelector('.kroki')?.remove(); };
  // Palec pokazuje, co teraz nacisnąć; znika po kliknięciu.
  const palec = (v) => {
    akc.querySelectorAll('.tu').forEach((b) => b.classList.remove('tu'));
    if (v !== null) akc.querySelector(`[data-v="${v}"]`)?.classList.add('tu');
  };
  const cel = (id) => { zadanie(id); return say(id); };
  const DALEJ = '<button class="btn go" data-v="dalej" aria-label="Dalej"><svg viewBox="0 0 40 28" width="52" aria-hidden="true"><path d="M4 14h30M22 3l12 11-12 11" fill="none" stroke="#0b2b36" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  // Zakład: odpowiedzi są obrazkami. Zwraca true, gdy trafiony.
  async function zaklad(id, obrazy, opisy, dobra) {
    zadanie(id);
    przyciski(obrazy.map((o, n) => `<button class="odp" data-v="${n}" aria-label="${opisy[n]}">${o}</button>`).join(''));
    const v = +await ask(id);
    akc.querySelectorAll('.odp').forEach((b, n) => { b.disabled = true; b.classList.toggle('sel', n === v); });
    w.zaklad ??= v === dobra;
    return v === dobra;
  }
  async function werdykt(ok) {
    if (ok) S.konfetti();
    mina(ok ? 'happy' : 'szok naprawa');
    await Promise.all([say(ok ? 'z_tak' : 'z_nie'), sleep(ok ? 0 : 2600)]);
    mina();
  }
  // Prawdziwy opyt na stole: trzy obrazki i trzy monety do odklikania.
  async function naStole(id, obrazy, ile) {
    zadanie(id);
    pole.insertAdjacentHTML('beforeend', `<div class="stol">${obrazy.map((o, n) => `<div><b>${n + 1}</b>${o}</div>`).join('')}</div>`);
    for (let n = 0; n < ile; n++) {
      przyciski(`${Array.from({ length: ile }, (_, k) => `<button class="moneta ${k < n ? 'jest' : ''}" data-v="t" aria-label="Zrobione"><img src="img/check-mark-button.svg" alt=""></button>`).join('')}<button class="maly" data-v="nie">Później</button>`);
      if (await (n ? wybor() : ask(id)) === 'nie') { pole.querySelector('.stol').remove(); return false; }
      sfx.dobrze();
    }
    pole.querySelector('.stol').remove();
    S.konfetti();
    return true;
  }
  const wybor = () => api.choose();
  // f dostaje data-v klikniętego przycisku; null wyłącza
  const klik = (f) => { stage.onclick = f && ((e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v !== undefined) f(v); }); };
  // Przycisk do przytrzymania palcem albo klawiszem.
  const trzymaj = (b, start, stop) => {
    let on = false;
    const a = (e) => { if (e.type === 'keydown' && (e.repeat || !' Enter'.includes(e.key))) return; e.preventDefault(); if (!on) { on = true; start(); } };
    const z = () => { if (on) { on = false; stop(); } };
    b.onpointerdown = b.onkeydown = a;
    b.onpointerup = b.onpointercancel = b.onpointerleave = b.onkeyup = z;
  };
  // Wesoła historia na początek; strzałka ją pomija.
  async function historia(h) {
    const sc = opowiesc(h);
    let dalej = 0;
    zadanie(h.linie[0]);
    przyciski(DALEJ.replace('aria-label="Dalej"', 'aria-label="Pomiń historię"').replace('btn go', 'btn pomin'));
    S.scena(sc);
    klik(() => { dalej = 1; });
    // Alebob przylatuje, zanim zacznie się opowieść
    mina('przylot'); await Promise.race([sleep(1700), S.kiedy(() => dalej)]); mina();
    for (const [k, id] of h.linie.entries()) {
      if (dalej) break;
      Object.assign(sc.stan, { k, t: 0 });
      zadanie(id);
      let gotowe = 0;
      Promise.all([say(id), S.kiedy(() => sc.stan.t > 2.6)]).then(() => { gotowe = 1; });
      await S.kiedy(() => gotowe || dalej);
      if (dalej) break;
      await sleep(250);
    }
    klik(null); przyciski('');
  }
  // Zakończenie: zasada, ta sama próba naprawdę, scena z życia.
  async function koniec(zas, zyc, dom, dorosly, scena) {
    pasek(0.85); klik(null); kroki(null); przyciski('');
    S.konfetti(); mina('oczko'); await say(zas); mina();
    await naStole(dorosly ? 'dom_dor' : 'dom_sam', dom, 1);
    przyciski('');
    S.scena(scena());
    zadanie(zyc);
    await say(zyc);
    przyciski(DALEJ); await wybor();
  }
  const zamroz = () => akc.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  const L = { ...api, pole, akc, przyciski, cel, zaklad, werdykt, naStole, wybor, klik, trzymaj, koniec, zamroz, kroki, krok, palec, DALEJ };
  const wstep = opyt.historia ?? HISTORIE[opyt.id];
  if (wstep) await historia(wstep);
  await opyt.graj(L, w);
  pasek(1);
}

/* ---------- fizyka: nic nie zmienia ruchu bez pchnięcia ---------- */
async function fizyka(L) {
  const { stage, say, ask, sleep, mina, sfx, pasek, zadanie, pole, przyciski, cel, zaklad, werdykt, naStole, wybor, DALEJ } = L;
  const { M, B, P } = S;
  // pokaz: powoli moneta jedzie z kartą
  S.nowa(0, 0);
  S.scena(S.szklanka());
  let t = say('f_1');
  await sleep(600); M.k.on = 1; await sleep(700); M.m.on = 1; await t;
  t = say('f_2');
  await sleep(300);
  M.sch = 1; M.dl = 1; S.pchnij(85);
  await S.kiedy(() => M.k.on !== 1); M.dl = 0;
  await S.kiedy(() => M.wyn); await t; await sleep(500);
  M.sch = 0; S.nowa(); M.dl = 1; pasek(0.12);
  const traf = await zaklad('f_3', MONETA, ['Poleci z kartą', 'Wpadnie do szklanki', 'Zostanie w powietrzu'], 1);
  M.dl = 0; S.iskry(S.szer() / 2, 150, 14); pasek(0.25);
  if (await naStole('f_stol', STOL_F, 3)) { mina('happy tanczy'); await say('f_stolok'); mina(); }
  // próba palcem: szybko i powoli dają różny wynik
  pasek(0.35);
  const byl = [0, 0];
  S.scena(S.szklanka(true)); S.nowa(); M.sch = 1; M.zacheta = 1;
  const warstwy = () => `<div class="war">${ZASADA_F.map((o, n) => { const j = n < 2 ? byl[n] : byl[0] && byl[1]; return `<div class="${j ? 'jest' : ''} ${n === 2 ? 'dno' : ''}">${j ? o : '?'}</div>`; }).join('')}</div>`;
  const guz = '<button class="btn ow" data-v="s">Pstryk!</button><button class="btn" data-v="p">Powoli</button>';
  przyciski(guz + warstwy());
  stage.onclick = (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) S.pchnij(v === 's' ? 1700 : 95); };
  cel('f_4');
  while (!byl[0] || !byl[1]) {
    await S.kiedy(() => M.wyn);
    const n = M.wyn - 1, nowy = !byl[n];
    byl[n] = 1;
    if (nowy) { przyciski(guz + warstwy()); pasek(0.4 + 0.08 * (byl[0] + byl[1])); await say(n ? 'f_wolno' : 'f_szybko'); if (!n) await werdykt(traf); } else await sleep(700);
    S.nowa(); M.sch = 1;
    if (nowy && !(byl[0] && byl[1])) say('f_drugi');
  }
  stage.onclick = null;
  S.konfetti(); mina('oczko'); await say('f_zas'); mina();
  // nowy przypadek: autobus
  pasek(0.6); przyciski('');
  S.busNowy(); S.scena(S.autobus());
  t = say('f_bus');
  await sleep(700); B.a = 300; sfx.silnik(); await t; await S.kiedy(() => !B.a); await sleep(400);
  const traf2 = await zaklad('f_busq', AUTOBUS, ['Do tyłu', 'Zostanie', 'Do przodu'], 2);
  B.a = -620; sfx.pisk(); await sleep(900);
  await say('f_bust'); await werdykt(traf2);
  przyciski(`<button class="btn st" data-v="stop">Stop</button><button class="btn" data-v="jazda">Jazda!</button>${DALEJ}`);
  for (let v; (v = await wybor()) !== 'dalej';) { if (v === 'stop' && B.v > 0) { B.a = -620; sfx.pisk(); } if (v === 'jazda' && B.v < 420) { B.a = 420; sfx.silnik(); } }
  // pomyłka Aleboba: kosmos
  pasek(0.8); przyciski('');
  S.lakaNowa(); S.scena(S.laka());
  await Promise.all([say('f_traw'), S.kiedy(() => S.Tr.v === 0)]); await sleep(400);
  S.kosNowy(); S.scena(S.kosmos());
  mina('oczko'); await say('f_kos'); mina();
  zadanie('f_kosq');
  przyciski('<button class="btn ow" data-v="rzut">Rzuć!</button><button class="btn" data-v="tak"><img src="img/check-mark-button.svg" alt="">Ma rację</button><button class="btn" data-v="nie"><img src="img/cross-mark.svg" alt="">Myli się</button>');
  let v = await ask('f_kosq');
  while (v !== 'nie') { if (v === 'tak') { if (Math.hypot(P.vx, P.vy) < 10) P.vx = 190; v = await ask('f_kosnie'); } else { P.vx = 210; P.vy = -70; sfx.szur(); v = await wybor(); } }
  if (Math.hypot(P.vx, P.vy) < 10) P.vx = 190;
  S.konfetti(); mina('zez'); await say('f_kosok'); mina();
  await say('f_word');
  przyciski(DALEJ); await wybor();
}

/* ---------- chemia: klocki nie znikają ---------- */
async function chemia(L) {
  const { stage, say, ask, sleep, mina, sfx, pasek, zadanie, pole, przyciski, cel, zaklad, werdykt, naStole, wybor, DALEJ } = L;
  const { C } = S, W = () => S.szer() / 2;
  S.chNowa(); C.zach = 0; S.scena(S.waga());
  // pokaz: waga czuje jedną kostkę
  let t = say('c_1');
  const k = C.ko[2];
  await S.reko(k.x + 4, k.y + 10, 700); k.s = 'rek'; sfx.klik();
  S.reko(k.x + 34, 130, 600);
  for (let q = 0; q < 12; q++) { await sleep(50); k.y -= 7.5; k.x += 2.5; }
  await sleep(1000); await t;
  k.s = 'tal'; sfx.klik(); S.rekaPrecz(); await sleep(700);
  // pokaz: cukier znika z oczu, wynik zakryty
  t = say('c_2'); C.zak = 1;
  for (const q of [...C.ko].reverse()) { q.s = 'rek'; const z = S.zlewka(), x = z.x + (q === k ? 0 : q === C.ko[0] ? -34 : 34), x0 = q.x, y0 = q.y; for (let n = 1; n <= 10; n++) { await sleep(25); q.x = x0 + (x - x0) * n / 10; q.y = y0 + (140 - y0) * n / 10 - Math.sin(n / 10 * Math.PI) * 46; } S.wrzuc(q); await sleep(200); }
  await t; await S.kiedy(() => C.ko.every((q) => q.s === 'nic')); await sleep(1500);
  pasek(0.25);
  const traf = await zaklad('c_q', WAGA, ['Mniej', 'Tyle samo', 'Więcej'], 1);
  C.zak = 0; S.iskry(W(), 316, 20, ['#5df2a0', '#fff']); sfx.brzek(); await sleep(500);
  await werdykt(traf);
  // sam: wrzuć i zamieszaj
  pasek(0.4); S.chNowa(); C.zach = 1; S.scena(S.waga(true));
  L.kroki([STOL_C[0], STOL_C[1], WAGA[1]]);
  przyciski('<button class="btn ow" data-v="k">Plum!</button>');
  stage.onclick = (e) => { if (e.target.closest('[data-v]')) { const q = C.ko.find((x) => x.s === 'tal'); if (q) { q.x = S.zlewka().x + Math.random() * 80 - 40; q.y = 150; S.wrzuc(q); } } };
  L.palec('k');
  cel('c_3');
  S.kiedy(() => C.ko.every((q) => q.s !== 'tal')).then(() => L.krok(1));
  await S.kiedy(() => C.ko.every((q) => q.s === 'nic')); L.krok(2); await sleep(2200);
  stage.onclick = null; L.kroki(null); przyciski(''); pasek(0.6);
  // pomyłka Aleboba i lupa
  mina('szok'); await say('c_rob'); mina();
  C.lu = 1; C.h = null; C.jedz = 0; C.lx = W() + 118; C.ly = 130;
  przyciski('<button class="btn ow" data-v="lupa">Lupa!</button>');
  stage.onclick = async (e) => { if (e.target.closest('[data-v]')) { const x = C.lx, y = C.ly; for (let n = 1; n <= 20; n++) { await sleep(30); C.lx = x + (S.zlewka().x - x) * n / 20; C.ly = y + (205 - y) * n / 20; } } };
  cel('c_lupa');
  let czas = 0, po = performance.now();
  await S.kiedy(() => { const n = performance.now(); if (Math.abs(C.lx - S.zlewka().x) < 60 && C.ly > 150 && C.wid > 1) czas += Math.min(50, n - po); po = n; return czas > 1300; });
  stage.onclick = null; pasek(0.8);
  S.konfetti(); mina('zez'); await say('c_ok'); mina('oczko'); await say('c_zas'); mina();
  if (await naStole('c_dom', STOL_C, 1)) mina('happy tanczy');
  await sleep(900); mina();
}

/* ---------- matma: liczbę można rozłożyć i złożyć ---------- */
async function matma(L) {
  const { stage, say, ask, sleep, mina, sfx, pasek, zadanie, pole, przyciski, cel, zaklad, werdykt, naStole, wybor, DALEJ } = L;
  const { N } = S;
  const karty = () => { const d = document.createElement('div'); d.className = 'kk'; d.innerHTML = [1, 2, 4, 8].map((n) => `<button aria-pressed="false" data-n="${n}">${Array.from({ length: 15 }, (_, q) => q + 1).filter((q) => q & n).map((q) => `<span data-l="${q}">${q}</span>`).join('')}</button>`).join(''); pole.append(d); return d; };
  const zbuduj = async (s) => { for (const n of s) { N.k[n].na = 1; sfx.plum(); await sleep(520); } await sleep(400); };
  S.klNowe(); S.scena(S.klocki());
  let d = karty(); d.inert = true;
  // pokaz: myślę 5
  mina('oczko'); await say('m_1'); mina();
  przyciski('<div class="chmura">5</div>');
  let t = say('m_2');
  await sleep(700);
  for (const n of [4, 1]) { d.querySelector(`[data-n="${n}"] [data-l="5"]`).classList.add('cel'); sfx.skan(); await sleep(700); d.querySelector(`[data-n="${n}"]`).setAttribute('aria-pressed', true); sfx.klik(); await sleep(400); }
  await t; await sleep(300); d.remove();
  await zbuduj([4, 1]); S.konfetti(); mina('happy'); await say('m_3'); mina(); pasek(0.25);
  // teraz dziecko; można powtarzać
  for (let raz = 0; ; raz++) {
    S.klNowe(); d = karty();
    d.onclick = (e) => { const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'false'); sfx.klik(); } };
    zadanie('m_q');
    przyciski('<button class="btn go" data-v="czytaj">Czytaj!</button>');
    let s = [];
    await ask('m_q');
    while (!(s = [...d.querySelectorAll('[aria-pressed=true]')].map((b) => +b.dataset.n).reverse()).length) await ask('m_0');
    d.remove(); przyciski('');
    mina('mysli'); await say('m_czyt'); await zbuduj(s);
    const l = s.reduce((a, b) => a + b);
    N.cel = l; S.konfetti(); mina('happy'); await say(`m_n${l}`); mina(); pasek(0.5);
    przyciski(`<button class="btn" data-v="raz"><img src="img/counterclockwise-arrows-button.svg" alt="Jeszcze raz"></button>${DALEJ}`);
    if (await wybor() === 'dalej') break;
  }
  // sekret: klocki
  S.klNowe();
  const kladz = (n) => { const k = N.k[n]; k.na = 1 - k.na; k.ld = 0; sfx.klik(); };
  S.scena(S.klocki(kladz));
  await say('m_sek');
  przyciski([1, 2, 4, 8].map((n) => `<button class="btn" data-v="${n}">${n}</button>`).join(''));
  stage.onclick = (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) kladz(+v); };
  for (const [q, n] of [6, 13, 10].entries()) {
    for (const x in N.k) { N.k[x].na = 0; N.k[x].ld = 0; }
    N.cel = n; cel(`m_u${n}`);
    await S.kiedy(() => N.h === n && Object.values(N.k).every((x) => !x.na || x.ld));
    pasek(0.6 + 0.1 * (q + 1)); S.konfetti(); mina('happy'); await say('m_ok'); mina();
  }
  stage.onclick = null;
  mina('oczko'); await say('m_zas'); mina();
  przyciski(DALEJ); d = karty(); d.inert = true;
  await ask('m_dom');
}
