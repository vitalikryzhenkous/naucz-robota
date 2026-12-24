// Fizyka, dwa kolejne doświadczenia: tarcie (dwa zeszyty) i wypieranie wody (łódka). Rysunek, przebieg i historia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, mon } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, pokoj, trawa } from './historie.js';
import { linia, zaokr } from './zycie.js';
import { pisz } from './matma.js';
const { K, clamp } = S;
const PI = Math.PI;
const tlo2 = (W, H) =>
  S.tlo('fiz2', () => {
    S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
  });

/* ===== Dwa zeszyty ===== */
// Ile robotów utrzymają zeszyty z n kartek. Rośnie szybciej niż liczba kartek; same liczby są umowne.
export const udzwig = (n) => (n / 20) ** 2;
export const ROBOT = 1.4,
  CIEZAREK = 0.6;
const ZE = { n: 5, wsun: 1, co: '', dy: 0, v: 0, stan: '', t: 0, pod: 1, zdjete: 0, ciag: 0 };
const ciezar = () => ({ ciezarek: CIEZAREK, robot: ROBOT, dwa: 2 * ROBOT })[ZE.co] ?? 0;
const pusc = () => Object.assign(ZE, { stan: 'proba', t: 0 });
const zeszyty = () => ({
  r: (dt, c, W, H) => {
    tlo2(W, H);
    ZE.t += dt;
    const x = W / 2,
      n = ZE.n,
      sp = Math.min(5, 150 / (2 * n)),
      szer = sp * 2 * n;
    // pod huśtawką stołek; po puszczeniu odjeżdża
    ZE.pod += ((ZE.stan === 'proba' || ZE.stan === 'spadl' || ZE.stan === 'trzyma' ? 0 : 1) - ZE.pod) * Math.min(1, dt * 9);
    if (ZE.stan === 'proba' && ZE.t > 0.55) {
      ZE.stan = udzwig(n) >= ciezar() ? 'trzyma' : 'spadl';
      ZE.t = 0;
      ZE.v = 0;
      if (ZE.stan === 'spadl') D.szur();
      else D.brzek();
    }
    if (ZE.stan === 'spadl' && ZE.dy < 84) {
      ZE.v += 620 * dt;
      ZE.dy = Math.min(84, ZE.dy + ZE.v * dt);
      if (ZE.dy === 84) {
        D.buch();
        S.wstrzas(5);
        S.iskry(x, 372, 18, ['#fff', '#d8f0f5'], 200);
      }
    }
    const kiw = ZE.stan === 'trzyma' ? Math.sin(ZE.t * 4) * 2 * Math.exp(-ZE.t * 0.6) : 0,
      dy = ZE.dy + (ZE.ciag ? Math.abs(Math.sin(ZE.t * 16)) * 2 : 0);
    S.rr(0, 0, W, 14, 0, K.ink);
    S.rr(x - 62, 356, 124, 30, 15, '#c9b6ff');
    S.rr(x - 54, 360, 108, 12, 6, '#e6dcff');
    if (ZE.co && ZE.pod > 0.03) S.rr(x - 40 + (1 - ZE.pod) * (W / 2 + 60), 292, 80, 66, 8, '#a3552a');
    // kartki: górny zeszyt biały, dolny żółty; w środku leżą na zmianę
    for (let i = 0; i < 2 * n; i++) {
      const gora = i % 2 === 0,
        a = x - szer / 2 + (i + 0.5) * sp,
        g = x + (a - x) * 0.52;
      if (gora) kreska(c, '#fdfcf7', Math.max(1.2, sp * 0.62), [g, 32], [a, 64], [a, 128]);
      else {
        // kartka jeszcze nie wsunięta leży odgięta w prawo
        const j = i >> 1,
          q = j >= n - ZE.zdjete ? 0 : gladko(lin(ZE.wsun * n - j, 0, 1)),
          z = (p1, p2) => [p2[0] + (p1[0] - p2[0]) * q, p2[1] + (p1[1] - p2[1]) * q + dy],
          lez = 172 - (n - j) * sp * 0.8;
        kreska(c, K.sun, Math.max(1.2, sp * 0.62), z([a, 62], [x + szer / 2 + 104, lez + 10]), z([a, 128], [x + szer / 2 + 34, lez]), [g, 162 + dy]);
      }
    }
    const gr = szer * 0.52 + 12;
    S.rr(x - gr / 2, 12, gr, 24, 5, K.or);
    S.rr(x - gr / 2, 156 + dy, gr, 24, 5, '#8b5cf6');
    if (ZE.co) {
      const w = ZE.co === 'dwa' ? 92 : 52,
        y = 292 + dy;
      for (const e of [-1, 1]) kreska(c, '#e8d3a8', 4, [x + e * (gr / 2 - 5), 178 + dy], [x + e * w + kiw, y]);
      S.rr(x - w - 8 + kiw, y - 2, 2 * w + 16, 10, 4, '#d9824a');
      const f = ZE.stan === 'spadl' ? 'zawrot' : ZE.stan === 'trzyma' ? 'ha' : 'o',
        l = ZE.stan === 'spadl' && ZE.dy < 84 ? 2.6 : ZE.stan === 'trzyma' ? 2.2 : 0.5;
      if (ZE.co === 'ciezarek') {
        S.el(x + kiw, y - 32, 32, 30, K.ink);
        linia(c, K.ink, 8, () => c.arc(x + kiw, y - 64, 13, PI, 2 * PI));
        S.el(x - 10 + kiw, y - 42, 8, 6, '#ffffff44');
      } else for (const e of ZE.co === 'dwa' ? [-46, 46] : [0]) robocik(c, x + e + kiw, y - 2, 88, { m: f, l, p: l });
    } else if (ZE.ciag) {
      ludek(c, x, 388, 150, { w: 'krotkie', u: '#d62839', l: 2.75, p: 2.75, m: 'zle', oczy: [0, -1] });
      for (const e of [-1, 1]) kreska(c, '#e8d3a8', 4, [x + e * 10, 178 + dy], [x + e * 41, 268]);
    }
    if (ZE.wsun >= 1 && !ZE.zdjete) {
      pisz(c, String(n), x - Math.max(szer / 2, 60) - 44, 92, 44, K.sun);
    }
  },
  oko: () => [S.szer() / 2, ZE.co ? 230 + ZE.dy : 110],
});
// Zbliżenie: chropowate kartki trą o siebie, a przy ciągnięciu ściskają się.
const TA = { sila: 0, cel: 0 };
const zblizenie = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      tlo2(W, H);
      t += dt;
      TA.sila += (TA.cel - TA.sila) * Math.min(1, dt * 3);
      const x = W / 2,
        s = 62 - TA.sila * 7;
      for (let i = -2; i <= 2; i++) {
        const bialy = i % 2 === 0,
          k = bialy ? '#fdfcf7' : K.sun,
          a = x + i * s,
          d = (bialy ? -1 : 1) * (3 + Math.sin(t * 9) * 2) * (0.5 + TA.sila);
        c.fillStyle = k;
        c.beginPath();
        c.moveTo(a - 22, -20);
        for (let y = -20; y <= H + 20; y += 11) c.lineTo(a + 22 + ((y / 11) & 1 ? 6 : 0), y + d);
        for (let y = H + 20; y >= -20; y -= 11) c.lineTo(a - 22 - ((y / 11) & 1 ? 0 : 6), y + d);
        c.fill();
        S.strz(a, bialy ? 250 : 130, 0, (bialy ? -1 : 1) * (56 + TA.sila * 34), bialy ? K.sk : K.or);
      }
      for (let i = -2; i < 2; i++)
        for (let j = 0; j < 5; j++) {
          const q = (t * 1.6 + j * 0.37 + i * 0.21) % 1;
          S.el(x + (i + 0.5) * s, 36 + j * 80, 3 + q * 6, 3 + q * 6, `rgba(255,90,60,${(1 - q) * (0.35 + 0.6 * TA.sila)})`);
        }
      if (TA.sila > 0.15) for (const e of [-1, 1]) S.strz(x + e * 188, 200, -e * 46 * TA.sila, 0, K.mi);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const statekNaLinie = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        y = Math.sin(t * 1.3) * 5;
      S.tlo('port', () => {
        S.wiel(S.gr(0, 0, 0, 280, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
        S.el(W * 0.16, 62, 26, 26, K.sun);
      });
      S.wiel('#d62839', [x - 30, 176 + y], [W + 40, 150 + y], [W + 40, 310 + y], [x + 24, 310 + y]);
      S.wiel('#fdfcf7', [x + 46, 170 + y], [W + 40, 146 + y], [W + 40, 60 + y], [x + 84, 78 + y]);
      for (let i = 0; i < 6; i++) S.el(x + 114 + i * 40, 116 + y - i * 2, 10, 10, K.sk);
      S.wiel('#1f9ccb', [0, 278], [W, 278], [W, H], [0, H]);
      for (let i = -1; i < W / 60; i++) S.el(i * 62 + ((t * 20) % 62), 280, 34, 8, '#1f9ccb');
      S.rr(-10, 318, x - 10, 100, 6, '#94a3ab');
      kreska(c, '#e8d3a8', 9, [x - 18, 190 + y], [x - 92, 292]);
      S.rr(x - 124, 262, 40, 60, 8, K.ink);
      for (let i = 0; i < 3; i++) S.rr(x - 128, 280 + i * 11, 48, 8, 4, '#e8d3a8');
      kreska(c, '#e8d3a8', 6, [x - 126, 294], [x - 150, 286]);
      robocik(c, x - 168, 322, 112, { m: 'ha', p: 1.3, oczy: [1, 0] });
    },
    oko: () => [S.szer() / 2 - 100, 280],
  };
};
const STOS = (n, x, k = 1) => Array.from({ length: n }, (_, i) => `<rect x="${x + (i % 2 ? 9 : 0)}" y="${45 - n * 2.6 * k + i * 5.2 * k}" width="40" height="${3.6 * k}" fill="${i % 2 ? '#ffc92e' : '#fdfcf7'}" stroke="#0b2b36" stroke-width="1.2"/>`).join('');
const KARTKA = rys(`<path d="M34 12h52v66H34z" fill="#ffc92e" stroke="#0b2b36" stroke-width="4"/><path d="M60 12q34 6 40 40l-14 26V12z" fill="#fdfcf7" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/>`);
async function dwaZeszyty(L) {
  const { stage, say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  Object.assign(ZE, { n: 8, wsun: 0, co: '', dy: 0, v: 0, stan: '', t: 0, pod: 1, zdjete: 0, ciag: 0 });
  S.scena(zeszyty());
  let m = say('f5_1');
  await sleep(500);
  for (let i = 0; i <= 40; i++) {
    ZE.wsun = i / 40;
    if (i % 5 === 1) D.szur();
    await sleep(75);
  }
  await m;
  ZE.ciag = 1;
  await Promise.all([say('f5_2'), sleep(3000)]);
  ZE.ciag = 0;
  pasek(0.12);
  Object.assign(TA, { sila: 0, cel: 0 });
  S.scena(zblizenie());
  await Promise.all([say('f5_3'), sleep(2600)]);
  TA.cel = 1;
  await Promise.all([say('f5_4'), sleep(3000)]);
  pasek(0.22);
  const traf = await zaklad('f5_q', [rys(STOS(5, 36)), rys(STOS(16, 36, 0.95)), rys(STOS(5, 6) + STOS(16, 66, 0.95) + str('M52 38h10M52 52h10'))], ['Pięć kartek', 'Dwadzieścia kartek', 'Tak samo'], 1);
  przyciski('');
  for (const n of [5, 20]) {
    Object.assign(ZE, { n, wsun: 1, co: 'ciezarek', dy: 0, stan: '', pod: 1 });
    S.scena(zeszyty());
    await sleep(900);
    pusc();
    await S.kiedy(() => (ZE.stan === 'spadl' && ZE.dy === 84) || (ZE.stan === 'trzyma' && ZE.t > 1.2));
    await sleep(700);
  }
  await werdykt(traf);
  await say('f5_5');
  // Alebob na huśtawce, potem dwa roboty i najmniejsza liczba kartek
  for (const [nr, id, co, start] of [
    [0, 'f5_6', 'robot', 10],
    [1, 'f5_7', 'dwa', 25],
  ]) {
    pasek(0.4 + nr * 0.18);
    Object.assign(ZE, { n: start, co, dy: 0, stan: '', pod: 1 });
    const najmniej = () => udzwig(ZE.n - 5) < ciezar();
    const guziki = () => {
      przyciski(`<button class="btn liczba wybor" data-v="-" aria-label="Pięć kartek mniej">−5</button><button class="btn liczba wybor" data-v="+" aria-label="Pięć kartek więcej">+5</button><button class="btn ow wybor" data-v="p">Puść!</button>`);
      stage.querySelector('[data-v="-"]').disabled = ZE.n <= 5;
      stage.querySelector('[data-v="+"]').disabled = ZE.n >= 50;
    };
    guziki();
    klik((v) => {
      if (ZE.stan) return;
      if (v === 'p') {
        pusc();
        zamroz();
        return;
      }
      ZE.n = clamp(ZE.n + (v === '+' ? 5 : -5), 5, 50);
      D.szur();
      guziki();
    });
    cel(id);
    for (;;) {
      await S.kiedy(() => (ZE.stan === 'spadl' && ZE.dy === 84) || (ZE.stan === 'trzyma' && ZE.t > 1.3));
      const spadl = ZE.stan === 'spadl';
      if (!spadl && (!nr || najmniej())) break;
      if (spadl) mina('szok');
      await say(spadl ? 'f5_spad' : 'f5_mniej');
      mina();
      Object.assign(ZE, { dy: 0, stan: '', v: 0 });
      guziki();
      palec(spadl ? '+' : '-');
    }
    klik(null);
    zamroz();
    S.konfetti();
    mina('happy');
    await sleep(1300);
    mina();
  }
  // rozłączanie: nie siłą, tylko po jednej kartce
  pasek(0.76);
  Object.assign(ZE, { n: 5, co: '', dy: 0, stan: '', zdjete: 0, wsun: 1 });
  przyciski(`<button class="btn wybor" data-v="s">Ciągnij!</button><button class="btn wybor" data-v="k" aria-label="Wyjmij jedną kartkę">${KARTKA}</button>`);
  klik((v) => {
    if (v === 's' && !ZE.ciag) {
      ZE.ciag = 1;
      D.zle();
      say('f5_sila');
      sleep(1500).then(() => (ZE.ciag = 0));
    }
    if (v === 'k' && ZE.zdjete < 5) {
      ZE.zdjete++;
      D.szur();
    }
  });
  cel('f5_8');
  await S.kiedy(() => ZE.zdjete === 5);
  klik(null);
  zamroz();
  S.konfetti();
  mina('happy tanczy');
  await say('f5_tak');
  mina();
  const BLOK = (x, y, k) => `<rect x="${x}" y="${y}" width="46" height="14" rx="2" fill="${k}" stroke="#0b2b36" stroke-width="3"/>`;
  await koniec(
    'f_zas',
    'f5_zyc',
    [rys(BLOK(8, 38, '#ffc92e') + BLOK(66, 38, '#f472b6')), rys(STOS(12, 34)), rys(BLOK(26, 38, '#ffc92e') + BLOK(48, 38, '#f472b6') + str('M22 45H6m7-6-7 6 7 6M98 45h16m-7-6 7 6-7 6', '#ff7b3a'))],
    0,
    statekNaLinie,
  );
}

/* ===== Łódka ===== */
const GLINA = 3400,
  MONETA = 1000,
  POW = 188;
// Kształt z tej samej ilości plasteliny: p = 0 kulka, p = 1 placek. Szerokość i wysokość burt w pikselach.
export const ksztalt = (p) => (p < 0.12 ? { kula: 1, w: 68, h: 44 } : { w: 50 + 170 * p, h: 66 * Math.sin(PI * p) ** 0.8 });
export const ileMonet = (p) => {
  const k = ksztalt(p);
  return k.kula ? -1 : Math.floor((k.w * k.h - GLINA) / MONETA);
};
const LO = { p: 0.6, y: 0, vy: 0, mon: 0, stan: 'reka', t: 0, strz: 0, prz: 0, lewo: 3, prawo: 0, a: 0, bal: 0, kap: 0 };
const zanurz = () => {
  const k = ksztalt(LO.p);
  return (GLINA + LO.mon * MONETA) / k.w;
};
const DNO = 366;
const kadlub = (c, w, h, t) => {
  const f = () => {
    c.moveTo(-w / 2 + t / 2, -h);
    c.quadraticCurveTo(-w / 2 + t / 2, -t / 2, -w / 2 + t / 2 + 16, -t / 2);
    c.lineTo(w / 2 - t / 2 - 16, -t / 2);
    c.quadraticCurveTo(w / 2 - t / 2, -t / 2, w / 2 - t / 2, -h);
  };
  linia(c, K.ink, t + 5, f);
  linia(c, K.or, t, f);
};
const monety = (c, n, sz = 5) => {
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / sz),
      k = i % sz,
      w = Math.min(sz, n - r * sz);
    S.el((k - (w - 1) / 2) * 21, -5 - r * 9, 11, 5.5, '#8a5f05');
    S.el((k - (w - 1) / 2) * 21, -7 - r * 9, 11, 5.5, K.sun);
  }
};
const woda = (c, W, H, t) => {
  S.wiel('#29a6d83d', [0, POW], [W, POW], [W, H], [0, H]);
  for (let i = -1; i < W / 50 + 1; i++) S.el(i * 52 + Math.sin(t) * 10, POW + 1, 28, 4, '#bdeefbcc');
};
const akwen = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      LO.t += dt;
      S.tlo('akwen', () => {
        S.wiel(S.gr(0, 0, 0, POW, '#8adff5', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel(S.gr(0, POW, 0, H, '#5cc7e8', '#17739c'), [0, POW], [W, POW], [W, H], [0, H]);
        S.wiel('#e9cf8f', [0, DNO], [W, DNO], [W, H], [0, H]);
        for (let i = 0; i < W / 40; i++) S.el(i * 43 + 12, DNO + 12 + ((i * 7) % 14), 6, 4, '#cfae68');
      });
      const x = W / 2;
      if (LO.bal) return balans(c, x, W, H, dt, t);
      const k = ksztalt(LO.p),
        cel = LO.stan === 'reka' ? 96 : LO.stan === 'tonie' ? DNO : POW + (k.kula ? 0 : Math.min(zanurz(), k.h));
      if (LO.stan === 'reka') {
        LO.y += (cel - LO.y) * Math.min(1, dt * 8);
        LO.vy = 0;
      } else if (LO.stan === 'tonie') {
        LO.vy = Math.min(150, LO.vy + 260 * dt);
        LO.y = Math.min(DNO, LO.y + LO.vy * dt);
        if (LO.y < DNO && Math.random() < 0.3) S.iskry(x + S.rnd(-30, 30), LO.y - 30, 1, ['#ffffffbb'], 40);
      } else {
        LO.vy += ((cel - LO.y) * 60 - LO.vy * 6) * dt;
        LO.y += LO.vy * dt;
      }
      const plynie = LO.stan === 'plynie';
      // monety wpadają po jednej, aż do pięciu albo do zalania
      if (plynie && LO.t > 0.8 && LO.mon < LO.kap) {
        LO.t = 0.25;
        LO.mon++;
        D.brzek();
        LO.vy += 40;
      }
      if (plynie && (k.kula || zanurz() > k.h)) {
        LO.stan = 'tonie';
        LO.t = 0;
        D.plum();
        S.iskry(x, POW, 22, ['#bdeefb', '#fff'], 220);
      }
      c.save();
      c.translate(x, LO.y + (plynie ? Math.sin(t * 2) * 1.5 : 0));
      if (k.kula) {
        S.el(0, -34, 37, 37, K.ink);
        S.el(0, -34, 34, 34, K.or);
        S.el(-11, -46, 9, 6, '#ffffff66', -0.6);
      } else {
        const gr = clamp((PI * 34 * 34) / (k.w + 2 * k.h), 9, 22);
        if (LO.stan !== 'tonie') S.wiel('#dff5fb', [-k.w / 2 + gr, -k.h], [k.w / 2 - gr, -k.h], [k.w / 2 - gr - 6, -gr], [-k.w / 2 + gr + 6, -gr]);
        kadlub(c, k.w, k.h, gr);
        c.translate(0, -gr);
        monety(c, LO.mon, Math.max(3, Math.floor((k.w - 2 * gr - 16) / 21)));
      }
      c.restore();
      if (LO.stan !== 'reka') woda(c, W, H, t);
      else {
        S.wiel('#29a6d833', [0, POW], [W, POW], [W, H], [0, H]);
        S.dlon(x + k.w / 2 - 6, LO.y - 8, 0.95);
      }
      if (LO.strz && LO.stan !== 'reka') {
        const n = k.kula ? 1 : 4,
          sil = k.kula ? 24 : 46;
        for (let i = 0; i < n; i++) S.strz(x + (n > 1 ? (i - 1.5) * k.w * 0.27 : 0), LO.y + sil + 18 + Math.sin(t * 5 + i) * 4, 0, -sil, K.mi);
        if (LO.strz > 1 && !k.kula) for (const e of [-1, 1]) S.strz(x + e * (k.w / 2 + 10), POW + 26, e * 46, 0, '#fff');
      }
      if (LO.kap > 0) for (let i = 0; i < 5; i++) {
        S.el(x - 84 + i * 42, 30, 15, 15, i < LO.mon ? K.sun : '#0b2b3633');
        if (i < LO.mon) S.el(x - 84 + i * 42, 30, 10, 10, '#ffe28a');
      }
    },
    d: (p) => LO.bal && LO.dodaj?.(p.x < S.szer() / 2 ? 'l' : 'p'),
    oko: () => [S.szer() / 2, LO.bal ? POW : LO.y],
  };
};
// Łódka z przechyłem: skrzynia z lewej waży trzy monety.
const balans = (c, x, W, H, dt, t) => {
  LO.a += (clamp((LO.prawo - LO.lewo) * 0.075, -0.32, 0.32) - LO.a) * Math.min(1, dt * 4);
  const w = 290,
    h = 60;
  c.save();
  c.translate(x, POW + 32 + Math.sin(t * 2) * 1.5);
  c.rotate(LO.a);
  S.wiel('#dff5fb', [-w / 2 + 12, -h], [w / 2 - 12, -h], [w / 2 - 20, -10], [-w / 2 + 20, -10]);
  kadlub(c, w, h, 14);
  kreska(c, '#a3552a', 7, [0, -14], [0, -128]);
  S.wiel('#fdfcf7', [6, -124], [64, -84], [6, -76]);
  c.save();
  c.translate(-92, -14);
  S.rr(-30, -46, 60, 46, 6, '#8a4f2a');
  S.rr(-30, -46, 60, 16, 6, '#a86c42');
  S.rr(-6, -36, 12, 14, 3, K.sun);
  pisz(c, '3', 0, -62, 30, K.sun);
  c.restore();
  for (const [e, n] of [
    [-44, LO.lewo - 3],
    [88, LO.prawo],
  ]) {
    c.save();
    c.translate(e, -14);
    monety(c, n, e < 0 ? 1 : 3);
    c.restore();
  }
  c.restore();
  woda(c, W, H, t);
  const zost = 5 - (LO.lewo - 3) - LO.prawo;
  for (let i = 0; i < 5; i++) S.el(x - 84 + i * 42, 28, 15, 15, i < zost ? K.sun : '#0b2b3633');
};
const statek = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        y = Math.sin(t * 1.2) * 4;
      S.tlo('statek', () => {
        S.wiel(S.gr(0, 0, 0, 260, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
        S.el(W * 0.85, 58, 26, 26, K.sun);
        S.wiel(S.gr(0, 236, 0, H, '#1f9ccb', '#0e5d85'), [0, 236], [W, 236], [W, H], [0, H]);
      });
      c.save();
      c.translate(x, y);
      S.wiel('#8f2435', [-184, 176], [184, 176], [146, 330], [-146, 330]);
      // przekrój: w środku pusto
      S.wiel('#ffe9c4', [-166, 188], [166, 188], [134, 318], [-134, 318]);
      for (const q of [230, 274]) S.rr(-158 + (q - 200) * 0.18, q, 316 - (q - 200) * 0.36, 5, 0, '#b98d5a');
      for (const [a, b] of [
        [-96, 230],
        [40, 230],
        [100, 274],
      ])
        ludek(c, a, b, 36, { w: 'dziecko', u: '#1e6eeb', m: 'ha' });
      S.rr(-104, 120, 190, 56, 6, '#fdfcf7');
      for (let i = 0; i < 6; i++) S.el(-84 + i * 30, 148, 8, 8, K.sk);
      S.rr(-40, 70, 34, 52, 4, K.or);
      robocik(c, 128, 176, 84, { m: 'ha', p: 2.4 });
      c.restore();
      S.wiel('#29a6d855', [0, 236], [W, 236], [W, H], [0, H]);
      for (let i = 0; i < 4; i++) S.strz(x - 105 + i * 70, 386 + Math.sin(t * 4 + i) * 4, 0, -42, K.mi);
    },
    oko: () => [S.szer() / 2, 220],
  };
};
const WODA = (s, y = 40) => rys(`${s}<path d="M4 ${y}q14-7 28 0t28 0 28 0 28 0v44H4z" fill="#29a6d899"/>`);
const KULKA = (y) => `<circle cx="60" cy="${y}" r="15" fill="#ff7b3a" stroke="#0b2b36" stroke-width="4"/>`;
const LODKA = (y, x = 60) => `<path d="M${x - 34} ${y - 22}q2 24 14 24h40q12 0 14-24l-9 0q-2 13-9 13h-32q-7 0-9-13z" fill="#ff7b3a" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/>`;
async function lodka(L) {
  const { stage, say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  Object.assign(LO, { p: 0.6, y: 96, vy: 0, mon: 0, stan: 'reka', t: 0, strz: 0, bal: 0, kap: 0, dodaj: null });
  S.scena(akwen());
  const m = say('f6_1');
  await sleep(1300);
  Object.assign(LO, { stan: 'plynie', t: 0, kap: 0 });
  D.plum();
  await Promise.all([m, sleep(1800)]);
  LO.strz = 1;
  sleep(1100).then(() => (LO.strz = 2));
  await Promise.all([say('f6_2'), sleep(3200)]);
  pasek(0.2);
  const traf = await zaklad('f6_q', [WODA(KULKA(68)), WODA(KULKA(36))], ['Utonie', 'Popłynie'], 0);
  przyciski('');
  Object.assign(LO, { p: 0, stan: 'reka', strz: 0 });
  await sleep(1200);
  Object.assign(LO, { stan: 'plynie', t: 0 });
  await S.kiedy(() => LO.y >= DNO);
  await sleep(500);
  await werdykt(traf);
  LO.strz = 1;
  await Promise.all([say('f6_3'), sleep(2400)]);
  // suwak: od kulki do placka
  pasek(0.42);
  Object.assign(LO, { p: 0.15, stan: 'reka', strz: 0, mon: 0, kap: 0 });
  const guziki = () => {
    przyciski(
      `<label class="suwak"><svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="12" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/></svg><input type="range" min="0" max="1" step="0.05" value="${LO.p}" aria-label="Kształt: od kulki do placka"><svg viewBox="0 0 34 34"><rect x="1" y="14" width="32" height="8" rx="4" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/></svg></label><button class="btn ow wybor" data-v="w">Na wodę!</button>`,
    );
    stage.querySelector('.suwak input').oninput = (e) => {
      if (LO.stan === 'reka') LO.p = +e.target.value;
    };
  };
  guziki();
  klik((v) => {
    if (v !== 'w' || LO.stan !== 'reka') return;
    Object.assign(LO, { stan: 'plynie', t: 0, mon: 0, kap: 5, vy: 0 });
    zamroz();
    stage.querySelector('.suwak input').disabled = true;
  });
  cel('f6_4');
  for (;;) {
    await S.kiedy(() => (LO.stan === 'tonie' && LO.y >= DNO) || (LO.stan === 'plynie' && LO.mon === 5 && LO.t > 1.4));
    if (LO.stan === 'plynie') break;
    D.niewiem();
    await say(LO.p < 0.6 ? 'f6_waska' : 'f6_niska');
    Object.assign(LO, { stan: 'reka', mon: 0, kap: 0 });
    guziki();
  }
  klik(null);
  S.konfetti();
  mina('happy');
  await sleep(1500);
  mina();
  // przechył
  pasek(0.64);
  Object.assign(LO, { bal: 1, lewo: 3, prawo: 0, a: 0 });
  LO.dodaj = (v) => {
    if (LO.lewo - 3 + LO.prawo >= 5) return;
    LO[v === 'l' ? 'lewo' : 'prawo']++;
    D.brzek();
  };
  const strony = () =>
    przyciski(
      `<button class="btn wybor" data-v="l" aria-label="Moneta z lewej">${rys(str('M50 45H22m12-13-13 13 13 13') + mon(84, 45, 18))}</button><button class="btn wybor" data-v="p" aria-label="Moneta z prawej">${rys(mon(36, 45, 18) + str('M70 45h28m-12-13 13 13-13 13'))}</button>`,
    );
  strony();
  klik((v) => LO.dodaj(v));
  cel('f6_5');
  for (let raz = 0; ; raz++) {
    await S.kiedy(() => LO.lewo - 3 + LO.prawo === 5);
    zamroz();
    await sleep(1400);
    if (LO.lewo === LO.prawo) break;
    D.niewiem();
    await say(raz ? 'f6_krzy2' : 'f6_krzy');
    Object.assign(LO, { lewo: 3, prawo: 0 });
    strony();
    if (raz) palec('l');
  }
  LO.dodaj = null;
  klik(null);
  S.konfetti();
  mina('happy tanczy');
  await say('f6_tak');
  mina();
  pasek(0.8);
  await say('f6_dom');
  await koniec(
    'f_zas',
    'f6_zyc',
    [rys(KULKA(45) + str('M84 45h22m-8-7 8 7-8 7')), WODA(LODKA(46)), WODA(LODKA(52) + mon(48, 36, 8) + mon(66, 36, 8) + mon(57, 29, 8), 38)],
    1,
    statek,
  );
}

/* ===== Historie ===== */
const HIST5 = {
  linie: ['x_f5a', 'x_f5b', 'x_f5c', 'x_f5d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    const ksiazki = (a, y, s, roz) => {
      for (let i = 0; i < 12; i++) S.rr(a - s * (i % 2 ? 0.45 : 1) + (i % 2 ? roz : -roz), y - 30 + i * 5, s * 1.45, 3.6, 1, i % 2 ? K.sun : '#fdfcf7');
      S.rr(a - s - 8 - roz, y - 34, 12, 68, 3, K.or);
      S.rr(a + s - 4 + roz, y - 34, 12, 68, 3, '#8b5cf6');
    };
    if (!k) {
      pokoj('hist-f5', W, H, '#5b7f8c', () => {
        S.rr(x - 180, 262, 360, 12, 4, '#d9824a');
        for (const q of [-150, 140]) S.rr(x + q, 274, 12, 110, 2, '#b86835');
      });
      ludek(c, x - 128, 372, 160, { w: 'dziecko', u: '#1e6eeb', p: 1.5, m: 'ha', oczy: [1, 0] });
      ksiazki(x + 30, 226, 74, 80 * (1 - gladko(lin(t, 0.6, 2.8))));
      if (t > 0.6 && t < 2.8) raz(`s${Math.floor(t * 3)}`, D.szur);
      return;
    }
    trawa(`hist-f5${k}`, W, H, () => {});
    const d = Math.sin(t * 9) * 2;
    if (k === 1 && t < 2) {
      for (const e of [-1, 1]) {
        kreska(c, '#e8d3a8', 6, [x + e * 50, 262], [x + e * 120, 262]);
        ludek(c, x + e * 140 + d, 352, 140, { w: e < 0 ? 'krotkie' : 'dziecko', u: e < 0 ? '#d62839' : '#7c3aed', l: 1.4, p: 1.4, m: 'zle', o: e * 0.2 });
      }
    } else if (k < 3) {
      for (const e of [-1, 1]) {
        const a = x + e * 142 + d;
        kreska(c, '#e8d3a8', 6, [x + e * 50, 262], [x + e * 100, 262]);
        if (k === 1) {
          S.rr(a - 46, 206, 92, 74, 8, e < 0 ? '#d62839' : '#1e6eeb');
          S.rr(a + e * 12 - 16, 216, 34, 28, 5, '#bfeaf5');
          for (const q of [-28, 28]) {
            S.el(a + q, 286, 18, 18, K.ink);
            S.el(a + q, 286, 7, 7, '#94a3ab');
          }
        } else {
          S.rr(a - 54, 246, 108, 44, 20, '#3f5a3a');
          for (const q of [-34, 0, 34]) S.el(a + q, 270, 13, 13, '#26371f');
          S.rr(a - 46, 218, 92, 32, 8, '#5a7a4e');
          S.rr(a - 24, 196, 48, 26, 10, '#6b8f5c');
          kreska(c, '#4a6640', 9, [a + e * 20, 206], [a + e * 74, 200]);
        }
        for (let i = 0; i < 3; i++) {
          const q = (t * 1.5 + i / 3) % 1;
          S.el(x + e * 92 - e * q * 34, 300 - q * 22, 6 + q * 12, 5 + q * 9, `rgba(160,130,90,${0.6 * (1 - q)})`);
        }
      }
      raz(`v${Math.floor(t)}`, D.silnik);
    } else robocik(c, x - 126, 366, 170, { czapka: 'detektyw', p: 1.7, m: 'o', oczy: [1, 0] });
    ksiazki(x + (k === 3 ? 60 : 0), 262, k === 3 ? 74 : 44, 0);
    if (k === 3) pisz(c, '?', x + 60, 160 + Math.sin(t * 3) * 6, 72, K.sun);
  },
};
const HIST6 = {
  linie: ['x_f6a', 'x_f6b', 'x_f6c', 'x_f6d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    const wanna = (a, y, poz) => {
      S.wiel('#29b6dd', [a - 112, y + poz], [a + 112, y + poz], [a + 100, y + 96], [a - 100, y + 96]);
      zaokr(c, '#fdfcf7', 4, () => {
        c.moveTo(a - 126, y + 18);
        c.lineTo(a + 126, y + 18);
        c.quadraticCurveTo(a + 116, y + 112, a + 80, y + 112);
        c.lineTo(a - 80, y + 112);
        c.quadraticCurveTo(a - 116, y + 112, a - 126, y + 18);
      });
      for (const e of [-1, 1]) S.el(a + e * 76, y + 118, 12, 10, K.sun);
    };
    if (k < 1) {
      pokoj('hist-f6', W, H, '#c9824a', () => {
        for (const e of [-1, 1]) {
          S.rr(x + e * 170 - 16, 40, 32, 262, 4, '#fdf0d8');
          S.rr(x + e * 170 - 26, 30, 52, 16, 4, '#fdf0d8');
        }
      });
      const q = gladko(lin(t, 1, 2));
      ludek(c, x, 250 + q * 88 - 40, 150, { w: 'turban', u: '#ffd9b8', l: 2, p: 2, m: q === 1 ? 'ha' : 'o' });
      wanna(x, 250, 16 - q * 18);
      if (q === 1) {
        raz('chlup', () => {
          D.plum();
          S.iskry(x - 110, 262, 26, ['#29b6dd', '#fff'], 300);
          S.iskry(x + 110, 262, 26, ['#29b6dd', '#fff'], 300);
        });
        for (const e of [-1, 1]) S.el(x + e * 130, 374, 50 * lin(t, 2, 3), 10, '#29b6dd');
      }
      return;
    }
    if (k === 1) {
      trawa('hist-f6b', W, H, () => {
        for (let i = 0; i < W / 110; i++) {
          S.rr(i * 116 + 8, 180, 92, 128, 4, i % 2 ? '#fdf0d8' : '#f3d9ae');
          S.wiel('#c2562f', [i * 116, 182], [i * 116 + 108, 182], [i * 116 + 54, 142]);
        }
      });
      const a = x - 150 + ((t * 90) % 330);
      ludek(c, a, 366 - Math.abs(Math.sin(t * 9)) * 14, 150, { w: 'turban', u: '#ffd9b8', l: 2.5, p: 2.5, m: 'ha' });
      // beczka zamiast ubrania
      S.rr(a - 38, 270 - Math.abs(Math.sin(t * 9)) * 14, 76, 66, 12, '#a3552a');
      for (const q of [282, 318]) S.rr(a - 39, q - Math.abs(Math.sin(t * 9)) * 14, 78, 6, 2, '#5d3a1c');
      pisz(c, 'Eureka!', clamp(a, x - 90, x + 90), 108, 46, K.sun);
      raz('eur', D.dobrze);
      return;
    }
    S.tlo('hist-f6c', () => {
      S.wiel(S.gr(0, 0, 0, 200, '#8adff5', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel(S.gr(0, 200, 0, H, '#5cc7e8', '#17739c'), [0, 200], [W, 200], [W, H], [0, H]);
    });
    if (k === 2) {
      S.pilka(x - 90, 196 + Math.sin(t * 2) * 5, 38, 0.3);
      S.rr(x + 40, 172 + Math.sin(t * 2 + 1) * 5, 110, 40, 8, '#a86c42');
      for (const a of [-90, 70, 120]) S.strz(x + a, 306 + Math.sin(t * 4) * 5, 0, -58, K.mi);
    } else {
      const y = 190 + gladko(lin(t, 0.6, 2.8)) * 190;
      robocik(c, x, y, 130, { m: 'o', l: 2.4, p: 2.4, oczy: [0, -1] });
      for (let i = 0; i < 7; i++) {
        const q = (t * 0.6 + i / 7) % 1;
        S.el(x - 40 + ((i * 31) % 90), y - 120 - q * 120, 5 + (i % 3) * 2, 5 + (i % 3) * 2, `rgba(255,255,255,${(1 - q) * 0.8})`);
      }
      raz('bul', D.plum);
    }
    S.wiel('#29a6d866', [0, 200], [W, 200], [W, H], [0, H]);
  },
};

export const FIZYKA2 = [
  { id: 'f5', nazwa: 'Dwa zeszyty', poziom: 2, obraz: rys(STOS(12, 34) + str('M24 45H6m7-6-7 6 7 6M94 45h18m-7-6 7 6-7 6', '#ff7b3a')), graj: dwaZeszyty, historia: HIST5 },
  { id: 'f6', nazwa: 'Łódka', poziom: 2, obraz: WODA(LODKA(48) + mon(48, 32, 8) + mon(66, 32, 8)), graj: lodka, historia: HIST6 },
];
