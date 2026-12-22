// Matma: czekolada, wieże z par, kartka do Księżyca. Rysunek, ruch i przebieg każdego doświadczenia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, papier, napis } from './rysunki.js';
const { K, clamp } = S;
const PI = Math.PI;
const pisz = (c, t, x, y, r, k = '#fff') => {
  c.font = `800 ${r}px Nunito,sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = '#0b2b36';
  c.lineWidth = r / 6;
  if (k !== K.ink) c.strokeText(t, x, y);
  c.fillStyle = k;
  c.fillText(t, x, y);
  c.textBaseline = 'alphabetic';
};
const kratka = (c, W, H) =>
  S.tlo('krat', () => {
    S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
    for (let x = (W / 2) % 34; x < W; x += 34) S.rr(x, 0, 1, H, 0, '#ffffff12');
    for (let y = 16; y < H; y += 34) S.rr(0, y, W, 1, 0, '#ffffff12');
  });
const liczby = (t) => t.map((n) => `<button class="btn liczba" data-v="${n}">${n}</button>`).join('');
// Pytanie o liczbę: po pomyłce podpowiedź i ta sama próba.
async function ile(L, id, opcje, dobra, blad) {
  L.zadanie(id);
  L.przyciski(liczby(opcje));
  let v = await L.ask(id);
  while (+v !== dobra) {
    L.sfx.niewiem();
    L.akc.querySelector(`[data-v="${v}"]`).disabled = true;
    const c = L.wybor();
    blad?.();
    v = await c;
  }
}

/* ===== Czekolada: łamię tam, gdzie łatwo liczyć ===== */
const T = {};
const tabliczka = (kol, wier) => Object.assign(T, { kol, wier, ci: 0, rozs: 0, zlam: 0, lw: 0, lp: 0, suma: 0, h: 0, zach: 0 });
const bok = () => Math.min(34, (S.szer() - 90) / T.kol, 286 / T.wier);
const kx = (k) => S.szer() / 2 + (k - T.kol / 2) * bok();
const zlam = () => {
  if (T.zlam || !T.ci) return;
  T.zlam = 1;
  D.buch();
  S.wstrzas(6);
  S.iskry(kx(T.ci), 180, 22, ['#8a4f2a', '#c08a50'], 220);
};
const czeko = (gest) => ({
  ta: gest ? 'none' : 'pan-y',
  r: (dt, c, W, H) => {
    kratka(c, W, H);
    const b = bok(),
      y0 = 196 - (T.wier * b) / 2;
    T.rozs += ((T.zlam === 1 ? Math.min(26, (W - T.kol * b) / 2 - 30) : 0) - T.rozs) * Math.min(1, dt * 9);
    for (let k = 0; k < T.kol; k++)
      for (let w = 0; w < T.wier; w++) {
        const lewa = k < T.ci,
          x = kx(k) + (T.ci ? (lewa ? -T.rozs : T.rozs) : 0),
          y = y0 + w * b;
        S.rr(x, y, b, b, 2, '#5b2f17');
        S.rr(x + 2, y + 2, b - 4, b - 4, 5, T.zlam && !lewa ? '#a4683c' : '#7b4422');
        S.rr(x + 6, y + 5, b - 14, 4, 2, '#ffffff3a');
      }
    if (T.ci && !T.zlam) {
      const x = kx(T.ci);
      c.strokeStyle = K.sun;
      c.lineWidth = 5;
      c.setLineDash([11, 8]);
      c.beginPath();
      c.moveTo(x, y0 - 14);
      c.lineTo(x, y0 + T.wier * b + 14);
      c.stroke();
      c.setLineDash([]);
      S.el(x, y0 + T.wier * b + 18, 12, 12, K.sun);
    }
    // miary przy brzegach
    const gora = y0 - 20,
      lx = (kx(0) + kx(T.ci)) / 2 - T.rozs,
      px = (kx(T.ci) + kx(T.kol)) / 2 + T.rozs;
    if (T.ci) {
      pisz(c, T.ci, lx, gora, 24, K.sun);
      pisz(c, T.kol - T.ci, px, gora, 24, K.sun);
    } else pisz(c, T.kol, W / 2, gora, 24, K.sun);
    pisz(c, T.wier, Math.max(15, kx(0) - T.rozs - 20), 196, 24, K.mi);
    if (T.lw) pisz(c, T.ci * T.wier, lx, 196, 44);
    if (T.lp) pisz(c, (T.kol - T.ci) * T.wier, px, 196, T.kol - T.ci > 1 ? 44 : 26);
    if (T.suma) pisz(c, T.kol * T.wier, W / 2, 196, 76, K.sun);
    if (gest && T.zach && !T.zlam && !S.spok) {
      T.zach += dt;
      const q = (T.zach % 2.4) / 2.4;
      S.dlon(kx(1 + q * 4), y0 + T.wier * b * 0.6, clamp(Math.sin(q * PI) * 1.5, 0, 1));
    }
  },
  oko: () => [T.ci ? kx(T.ci) : S.szer() / 2, 200],
  d(p) {
    if (gest && !T.zlam) {
      T.h = 1;
      T.zach = 0;
      this.m(p);
    }
  },
  m: (p) => {
    if (!T.h || T.zlam) return;
    const n = clamp(Math.round((p.x - kx(0)) / bok()), 1, T.kol - 1);
    if (n !== T.ci) D.klik();
    T.ci = n;
  },
  u: () => {
    T.h = 0;
  },
});
/* z życia: bułki w sklepie */
const bulki = () => {
  let t = 0;
  return {
    r: (dt, c, W) => {
      S.pracownia();
      t += dt;
      const o = Math.min(62, (W - 50) / 7.6),
        q = clamp((t - 1.2) * 1.4, 0, 1);
      for (let i = 0; i < 7; i++) {
        const x = W / 2 + (i - 3) * o + (i < 5 ? -1 : 1) * q * o * 0.3,
          y = 262 - Math.abs(Math.sin(Math.min(t * 3 - i * 0.3, PI) > 0 ? Math.min(t * 3 - i * 0.3, PI) : 0)) * 26;
        S.el(x, y + 8, o * 0.42, o * 0.3, '#c07a35');
        S.el(x, y, o * 0.42, o * 0.32, i < 5 ? '#e9a455' : '#f4c27e');
        S.el(x, y - 7, o * 0.2, 3, '#ffe2b0');
      }
      if (q > 0.9) {
        pisz(c, '5', W / 2 - o * 1.3, 190, 46, K.sun);
        pisz(c, '+', W / 2 + o * 1.35, 190, 36);
        pisz(c, '2', W / 2 + o * 2.8, 190, 46, K.sun);
      }
    },
    oko: () => [S.szer() / 2, 250],
  };
};
const CZEK = (n) => {
  let s = '';
  for (let k = 0; k < 6; k++)
    for (let w = 0; w < 4; w++) s += `<rect x="${12 + k * 15 + (k >= n ? 10 : 0)}" y="${16 + w * 15}" width="14" height="14" rx="3" fill="${k >= n ? '#a4683c' : '#7b4422'}"/>`;
  return s;
};
async function czekolada(L, w) {
  const { say, sleep, mina, pasek, cel, przyciski, wybor, koniec, sfx } = L;
  tabliczka(7, 8);
  S.scena(czeko());
  let t = say('d_1');
  await sleep(1700);
  for (let n = 1; n < 6; n++) {
    T.ci = n;
    sfx.klik();
    await sleep(150);
  }
  await sleep(400);
  zlam();
  await t;
  await sleep(500);
  t = say('d_2');
  await sleep(200);
  T.lw = 1;
  await sleep(900);
  T.lp = 1;
  await sleep(1100);
  T.lw = T.lp = 0;
  T.zlam = 2;
  T.suma = 1;
  sfx.mniam();
  await t;
  await sleep(900);
  const zad = [
    [6, 7, 'd_3', [36, 42, 48]],
    [9, 6, 0, [54, 45, 63]],
    [12, 8, 'd_4', [86, 108, 96]],
  ];
  for (let n = 0; n < 3; n++) {
    const [kol, wier, id, opcje] = zad[n];
    pasek(0.25 + n * 0.19);
    tabliczka(kol, wier);
    T.zach = n ? 0 : 1;
    T.ci = n ? 1 : 0;
    S.scena(czeko(true));
    if (id) cel(id);
    przyciski(
      `<button class="btn go" data-v="-1" aria-label="W lewo"><svg viewBox="0 0 34 30">${str('M28 15H6m9-9-9 9 9 9')}</svg></button><button class="btn go" data-v="1" aria-label="W prawo"><svg viewBox="0 0 34 30">${str('M6 15h22m-9-9 9 9-9 9')}</svg></button><button class="btn ow" data-v="z">Złam!</button>`,
    );
    for (;;) {
      const v = await wybor();
      if (v !== 'z') {
        T.zach = 0;
        T.ci = clamp(T.ci + +v, 1, kol - 1);
      } else if (T.ci) break;
    }
    zlam();
    przyciski('');
    await sleep(700);
    await ile(L, 'd_q', opcje, kol * wier, () => {
      T.lw = T.lp = 1;
      say('d_nie');
    });
    T.lw = T.lp = 1;
    sfx.dobrze();
    await sleep(700);
    T.lw = T.lp = 0;
    T.zlam = 2;
    T.suma = 1;
    S.iskry(S.szer() / 2, 196, 26, [K.sun, '#fff']);
    if (n !== 1) {
      S.konfetti();
      mina('happy jezyk');
      await say('d_tak');
      mina();
    } else await sleep(900);
  }
  await koniec('m_zas', 'd_zyc', [rys(CZEK(9)), rys(CZEK(4)), rys(CZEK(4) + str('M30 84h26m-8-6 8 6-8 6M94 84H78m7-6-7 6 7 6'))], 0, bulki);
}

/* ===== Wieże z par: suma w sekundę ===== */
const Y = { b: [] };
const slupki = (n) => {
  Object.assign(Y, { n, zazn: 0, zle: 0, suma: 0, wys: 0 });
  Y.b = Array.from({ length: n }, (_, i) => ({ v: i + 1, x: null, y: 0, na: 0, tx: i, wej: i * 0.05 }));
};
const jed = () => Math.min(20, 268 / (Y.n + 1));
const szk = () => Math.min(56, (S.szer() - 70) / Y.n);
const DOL = 346;
const parzysta = (v) => Y.n + 1 - v;
// mniejszy słupek wskakuje na większy
const polacz = (a) => {
  const m = Math.min(a, parzysta(a)),
    d = Math.max(a, parzysta(a));
  Y.b[m - 1].na = d;
  Y.b[m - 1].lot = 1;
  D.skan();
};
const wiezowa = (gest) => ({
  r: (dt, c, W, H) => {
    kratka(c, W, H);
    S.rr(0, DOL, W, H - DOL, 0, K.ink);
    const u = jed(),
      s = szk(),
      e = S.spok ? 1 : Math.min(1, dt * 8);
    // po połączeniu wszystkich wieże schodzą się do środka
    const gotowe = Y.b.every((b) => b.na || Y.b.some((q) => q.na === b.v));
    for (const b of Y.b) {
      b.wej -= dt;
      if (b.wej > 0) continue;
      const nosi = b.na ? Y.b[b.na - 1] : null,
        gdzie = nosi || b;
      const kol = gotowe ? gdzie.v - Y.n * 0.75 - 0.5 : gdzie.v - 1 - (Y.n - 1) / 2;
      const tx = W / 2 + kol * s * (gotowe && Y.n < 12 ? 1.25 : 1),
        ty = DOL - (nosi ? b.na * u : 0);
      if (b.x === null) {
        b.x = tx;
        b.y = H + 100;
      }
      b.x += (tx - b.x) * e;
      b.y += (ty - b.y) * e;
      if (b.lot && Math.abs(b.y - ty) < 3 && Math.abs(b.x - tx) < 4) {
        b.lot = 0;
        D.buch();
        S.iskry(b.x, b.y, 9, [K.sun, '#fff'], 150);
      }
      const h = b.v * u,
        x = b.x + (Y.zle > 0 && (b.v === Y.z1 || b.v === Y.z2) ? Math.sin(Y.zle * 40) * 5 : 0),
        kolor = [K.pi, K.mi, K.or, K.sk, K.sun][(Math.min(b.v, parzysta(b.v)) - 1) % 5];
      S.rr(x - s * 0.44, b.y - h, s * 0.88, h - 1.5, Math.min(6, h / 3), Y.kolor || b.na || Y.b.some((q) => q.na === b.v) ? kolor : '#bdeefb');
      if (u > 14) for (let i = 1; i < b.v; i++) S.rr(x - s * 0.4, b.y - i * u - 1, s * 0.8, 1.5, 0, '#0b2b3633');
      if (Y.zazn === b.v) {
        c.strokeStyle = K.sun;
        c.lineWidth = 5;
        c.beginPath();
        c.roundRect(x - s * 0.44 - 3, b.y - h - 3, s * 0.88 + 6, h + 5, 7);
        c.stroke();
      }
      pisz(c, b.v, x, b.y - h / 2, Math.min(22, s * 0.62, Math.max(12, h * 0.9)), K.ink);
    }
    Y.zle = Math.max(0, Y.zle - dt);
    if (Y.wys) {
      const g = DOL - (Y.n + 1) * u;
      c.strokeStyle = K.sun;
      c.lineWidth = 3;
      c.setLineDash([9, 7]);
      c.beginPath();
      c.moveTo(20, g);
      c.lineTo(W - 20, g);
      c.stroke();
      c.setLineDash([]);
      pisz(c, Y.n + 1, 32, g - 20, 30, K.sun);
    }
    if (Y.licz) pisz(c, `${Y.n / 2} × ${Y.n + 1}${Y.suma ? ` = ${Y.suma}` : ''}`, W / 2, 34, 44, Y.suma ? K.sun : '#fff');
  },
  oko: () => {
    const b = Y.b.find((q) => q.lot);
    return b ? [b.x, b.y] : [S.szer() / 2, 250];
  },
  d: (p) => {
    if (!gest) return;
    const b = Y.b.find((q) => Math.abs(q.x - p.x) < szk() / 2 && p.y > 40);
    if (b) gest(b.v);
  },
});
/* z życia: mały Gauss przy tablicy */
const gauss = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      S.tlo('klasa', () => {
        S.wiel('#ffe2b0', [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel('#a3552a', [0, 340], [W, 340], [W, H], [0, H]);
        S.rr(W / 2 - 176, 34, 352, 186, 10, '#8a4f2a');
        S.rr(W / 2 - 166, 44, 332, 166, 5, '#1f5c46');
      });
      t += dt;
      pisz(c, '1 + 2 + 3 … + 100', W / 2, 84, 30);
      if (t > 1.2) pisz(c, '50 × 101', W / 2, 128, 32, K.mi);
      if (t > 2.4) pisz(c, '5050', W / 2, 178, 48, K.sun);
      const x = W / 2,
        y = 300 - Math.abs(Math.sin(t * 4)) * (t > 2.4 ? 16 : 0);
      S.rr(x - 26, y - 8, 52, 70, 18, '#2563eb');
      S.el(x, y - 34, 28, 29, '#ffd9b8');
      S.el(x, y - 54, 30, 15, '#8a4f2a');
      S.el(x - 10, y - 32, 3.5, 4.5, K.ink);
      S.el(x + 10, y - 32, 3.5, 4.5, K.ink);
      c.strokeStyle = K.ink;
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(x, y - 26, 10, 0.3, PI - 0.3);
      c.stroke();
      c.strokeStyle = '#2563eb';
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(x + 22, y + 6);
      c.lineTo(x + 48, y - 26);
      c.stroke();
      S.el(x + 50, y - 30, 8, 8, '#ffd9b8');
    },
    oko: () => [S.szer() / 2, 150],
  };
};
const KART = (n, x, y, k = '#fff') => `<rect x="${x}" y="${y}" width="22" height="30" rx="4" fill="${k}" stroke="#0b2b36" stroke-width="2.5"/>${napis(n, x + 11, y + 21, 17)}`;
async function wieze(L, w) {
  const { say, ask, sleep, mina, pasek, cel, przyciski, wybor, koniec, sfx } = L;
  Object.assign(Y, { licz: 0, kolor: 0 });
  slupki(6);
  S.scena(wiezowa());
  await say('u_1');
  Y.wys = 1;
  let t = say('u_2');
  for (const a of [6, 5, 4]) {
    await sleep(400);
    polacz(a);
    await sleep(650);
  }
  await t;
  await sleep(400);
  t = say('u_3');
  Y.licz = 1;
  await sleep(1200);
  Y.suma = 21;
  await t;
  await sleep(700);
  // sam łączy pary od 1 do 10
  pasek(0.25);
  Y.licz = 0;
  slupki(10);
  Y.wys = 1;
  przyciski('');
  let zostalo = 5;
  S.scena(
    wiezowa((v) => {
      const zajety = (q) => Y.b[q - 1].na || Y.b.some((b) => b.na === q);
      if (zajety(v)) return;
      if (!Y.zazn || Y.zazn === v) {
        Y.zazn = Y.zazn === v ? 0 : v;
        sfx.klik();
      } else if (Y.zazn + v === 11) {
        Y.zazn = 0;
        polacz(v);
        zostalo--;
        pasek(0.25 + (5 - zostalo) * 0.05);
      } else {
        Object.assign(Y, { zle: 0.5, z1: v, z2: Y.zazn, zazn: 0 });
        sfx.niewiem();
        say('u_nie');
      }
    }),
  );
  cel('u_4');
  await S.kiedy(() => !zostalo && !Y.b.some((b) => b.lot));
  await sleep(600);
  Y.licz = 1;
  await ile(L, 'u_5', [50, 55, 65], 55, () => say('u_5'));
  Y.suma = 55;
  sfx.dobrze();
  S.konfetti();
  mina('happy');
  await say('u_tak');
  mina();
  // od 1 do 20: wieże składają się same
  pasek(0.65);
  Y.licz = 0;
  slupki(20);
  Y.wys = 1;
  przyciski('');
  await sleep(1300);
  for (let a = 20; a > 10; a--) {
    polacz(a);
    await sleep(170);
  }
  await S.kiedy(() => !Y.b.some((b) => b.lot));
  await ile(L, 'u_6', [120, 200, 210], 210, () => {
    Y.licz = 1;
    say('u_5');
  });
  Y.licz = 1;
  Y.suma = 210;
  sfx.dobrze();
  S.konfetti();
  mina('szok tanczy');
  await say('u_tak');
  mina();
  await koniec(
    'm_zas',
    'u_zyc',
    [
      rys([1, 2, 3].map((n, i) => KART(n, 22 + i * 27, 10)).join('') + [4, 5, 6].map((n, i) => KART(n, 22 + i * 27, 48)).join('')),
      rys(
        [
          [1, 6],
          [2, 5],
          [3, 4],
        ]
          .map(([a, b], i) => KART(a, 22 + i * 27, 10, '#ffe28a') + KART(b, 22 + i * 27, 48, '#ffe28a'))
          .join(''),
      ),
      rys(napis('3 × 7', 60, 42, 30) + napis('= 21', 60, 78, 30, '#c2410c')),
    ],
    0,
    gauss,
  );
}

/* ===== Kartka do Księżyca: podwajanie ===== */
const X = { n: 0 };
const grub = (n) => 0.0001 * 2 ** n; // metry, kartka 0,1 mm
// Co jest tak wysokie: wysokość w metrach i rysunek o wysokości h pikseli.
const ZNAKI = [
  [
    0.1,
    (c, x, y, h) => {
      S.rr(x - h * 0.3, y - h * 0.62, h * 0.6, h * 0.62, h * 0.14, '#ffd9b8');
      for (let i = 0; i < 4; i++) S.rr(x - h * 0.3 + i * h * 0.155, y - h, h * 0.13, h * 0.5, h * 0.06, '#ffd9b8');
      S.el(x + h * 0.36, y - h * 0.42, h * 0.08, h * 0.22, '#ffd9b8', 0.5);
    },
  ],
  [
    1.3,
    (c, x, y, h) => {
      S.rr(x - h * 0.13, y - h * 0.68, h * 0.26, h * 0.42, h * 0.08, '#7c3aed');
      S.rr(x - h * 0.11, y - h * 0.3, h * 0.09, h * 0.3, h * 0.03, '#1e3a8a');
      S.rr(x + h * 0.02, y - h * 0.3, h * 0.09, h * 0.3, h * 0.03, '#1e3a8a');
      S.el(x, y - h * 0.83, h * 0.15, h * 0.16, '#ffd9b8');
      S.el(x, y - h * 0.93, h * 0.16, h * 0.08, '#8a4f2a');
    },
  ],
  [
    9,
    (c, x, y, h) => {
      S.rr(x - h * 0.5, y - h * 0.6, h, h * 0.6, 2, '#fde68a');
      S.wiel('#ef4444', [x - h * 0.6, y - h * 0.58], [x + h * 0.6, y - h * 0.58], [x, y - h]);
      S.rr(x - h * 0.1, y - h * 0.3, h * 0.2, h * 0.3, 2, '#8a4f2a');
      S.rr(x - h * 0.4, y - h * 0.46, h * 0.18, h * 0.18, 2, '#29a6d8');
      S.rr(x + h * 0.22, y - h * 0.46, h * 0.18, h * 0.18, 2, '#29a6d8');
    },
  ],
  [
    828,
    (c, x, y, h) => {
      S.wiel('#8fa3ab', [x - h * 0.13, y], [x + h * 0.13, y], [x + h * 0.02, y - h * 0.75], [x, y - h], [x - h * 0.02, y - h * 0.75]);
      S.wiel('#c6d5da', [x - h * 0.07, y], [x + h * 0.01, y], [x, y - h * 0.8]);
    },
  ],
  [
    11000,
    (c, x, y, h) => {
      const r = Math.min(46, h * 0.5);
      S.el(x, y - h, r, r * 0.17, '#fdfcf7', -0.12);
      S.wiel('#c6d5da', [x - r * 0.2, y - h], [x + r * 0.25, y - h], [x - r * 0.4, y - h + r * 0.5]);
      S.wiel('#ef4444', [x - r * 0.95, y - h + r * 0.1], [x - r * 0.6, y - h], [x - r * 1.05, y - h - r * 0.36]);
    },
  ],
  [
    420000,
    (c, x, y, h) => {
      const r = Math.min(44, h * 0.5);
      S.rr(x - r * 0.18, y - h - r * 0.2, r * 0.36, r * 0.4, 4, '#e5e7eb');
      S.rr(x - r, y - h - r * 0.05, r * 2, r * 0.1, 1, '#8fa3ab');
      for (const q of [-1, -0.62, 0.34, 0.72]) S.rr(x + q * r, y - h - r * 0.42, r * 0.28, r * 0.84, 2, '#2563eb');
    },
  ],
  [
    384400000,
    (c, x, y, h) => {
      const r = Math.min(54, h * 0.4);
      S.el(x, y - h - r * 0.2, r, r, '#e5e7eb');
      S.el(x - r * 0.3, y - h - r * 0.4, r * 0.22, r * 0.2, '#b7bec8');
      S.el(x + r * 0.32, y - h + r * 0.1, r * 0.17, r * 0.15, '#b7bec8');
      S.el(x - r * 0.1, y - h + r * 0.4, r * 0.12, r * 0.1, '#b7bec8');
    },
  ],
];
const opis = (m) => {
  const f = (v) => v.toLocaleString('pl-PL', { maximumSignificantDigits: 2 });
  return m < 0.01 ? `${f(m * 1000)} mm` : m < 1 ? `${f(m * 100)} cm` : m < 1000 ? `${f(m)} m` : `${f(m / 1000)} km`;
};
const zerujX = (n = 0) => Object.assign(X, { n, w: n, tryb: 'kartka', sklad: 0, stop: 0 });
const niebo = (c, W, H, w) => {
  // im wyżej, tym ciemniej: od błękitu do kosmosu
  const q = clamp((w - 22) / 9, 0, 1),
    k = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join()})`;
  S.wiel(S.gr(0, 0, 0, H, k([75, 185, 224], [11, 16, 38]), k([229, 248, 251], [41, 60, 110])), [0, 0], [W, 0], [W, H], [0, H]);
  if (q > 0.1) for (let i = 0; i < 60; i++) S.el((i * 97.3) % W, (i * 53.7) % 330, 1.4 * q, 1.4 * q, '#ffffffcc');
};
const kartkowa = () => ({
  r: (dt, c, W, H) => {
    X.w += (X.n - X.w) * Math.min(1, dt * 5);
    if (X.tryb === 'kartka') {
      // zbliżenie: warstwy widać z boku
      S.pracownia();
      const w = 2 ** X.n,
        s = 250 * Math.SQRT1_2 ** X.w,
        g = Math.min(12, 90 / w);
      X.sklad = Math.max(0, X.sklad - dt * 2.4);
      for (let i = 0; i < w; i++) {
        const y = 306 - i * g,
          polowa = i >= w / 2 && X.sklad;
        if (polowa) {
          // górna połowa jeszcze leci nad dolną
          const a = X.sklad * PI;
          S.wiel(
            i % 2 ? '#fff' : '#dbe9ee',
            [W / 2 - s / 2, y - g + 1],
            [W / 2 - s / 2 + s * Math.cos(a), y - g + 1 - Math.sin(a) * s * 0.5],
            [W / 2 - s / 2 + s * Math.cos(a), y - 1 - Math.sin(a) * s * 0.5],
            [W / 2 - s / 2, y - 1],
          );
        } else S.rr(W / 2 - s / 2, y - g + 1, s, g - 0.8, Math.min(2, g / 3), i % 2 ? '#fff' : '#dbe9ee');
      }
      pisz(c, w.toLocaleString('pl-PL'), W / 2, 120, 72, K.sun);
      return;
    }
    // prawdziwa skala: słup kartek obok znanych rzeczy
    niebo(c, W, H, X.w);
    const g = grub(X.w),
      sk = 215 / g,
      y0 = 338;
    S.wiel(X.w > 30 ? '#29709c' : '#3fae7b', [0, y0], [W, y0], [W, H], [0, H]);
    ZNAKI.forEach(([m, f], i) => {
      const h = m * sk;
      if (h > 14 && h < 430) {
        c.save();
        c.globalAlpha = clamp(Math.min((h - 14) / 20, (430 - h) / 100), 0, 1);
        f(c, W / 2 + (i % 2 ? 105 : -105), y0, h);
        c.restore();
      }
    });
    S.rr(W / 2 - 24, y0 - 215, 48, 215, 3, '#fff');
    for (let i = 1; i < 27; i++) S.rr(W / 2 - 24, y0 - i * 8, 48, 1.2, 0, '#9fb8c0');
    pisz(c, opis(grub(X.n)), W / 2, 86, 40, K.sun);
    S.el(W / 2, 362, 22, 22, K.ink);
    pisz(c, X.n, W / 2, 363, 24, K.sun);
  },
  oko: () => [S.szer() / 2, 200],
});
const zloz = () => {
  X.n++;
  X.sklad = X.tryb === 'kartka' ? 1 : 0;
  if (X.n % 3) D.klik();
  else D.szur();
  if (ZNAKI.some(([m]) => grub(X.n) >= m && grub(X.n - 1) < m)) {
    D.dobrze();
    S.iskry(S.szer() / 2, 125, 24);
    S.wstrzas(4);
  }
};
/* z życia: plotka idzie do dwóch następnych osób */
const plotka = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      kratka(c, W, H);
      t = Math.min(5.6, t + dt * 0.9);
      const p = (r, i) => [W / 2 + ((i + 0.5) / 2 ** r - 0.5) * (W - 30), 46 + r * 66];
      for (let r = 0; r < 6; r++) {
        const q = clamp(t - r, 0, 1);
        if (!q) break;
        for (let i = 0; i < 2 ** r; i++) {
          const [x, y] = p(r, i),
            [a, b] = r ? p(r - 1, i >> 1) : [x, y],
            z = [15, 14, 13, 11, 8, 5][r];
          c.strokeStyle = '#ffffff55';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(a, b);
          c.lineTo(a + (x - a) * q, b + (y - b) * q);
          c.stroke();
          S.el(a + (x - a) * q, b + (y - b) * q, z, z, [K.sun, K.or, K.pi, K.mi, K.sk, '#fff'][r]);
          if (z > 9) for (const m of [-1, 1]) S.el(a + (x - a) * q + m * z * 0.35, b + (y - b) * q - 2, 1.8, 2.4, K.ink);
        }
      }
      S.rr(0, H - 1, W, 1, 0, K.ink);
    },
    oko: () => [S.szer() / 2, 60 + t * 50],
  };
};
const WYS = [
  rys(papier(40, 44)),
  rys(
    '<rect x="42" y="38" width="36" height="42" rx="9" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/>' +
      [0, 1, 2, 3].map((i) => `<rect x="${42 + i * 9.3}" y="${12 + (i % 3 ? 0 : 5)}" width="8" height="34" rx="4" fill="#ffd9b8" stroke="#0b2b36" stroke-width="2.5"/>`).join('') +
      '<path d="M44 44h32v12H44z" fill="#ffd9b8"/>',
  ),
  rys(
    '<path d="M28 80V42h64v38z" fill="#fde68a" stroke="#0b2b36" stroke-width="3"/><path d="M20 44 60 12l40 32z" fill="#ef4444" stroke="#0b2b36" stroke-width="3"/><path d="M52 80V58h16v22z" fill="#8a4f2a"/>',
  ),
];
async function ksiezyc(L, w) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik } = L;
  zerujX();
  S.scena(kartkowa());
  let t = say('l_1');
  await sleep(1500);
  for (let i = 0; i < 3; i++) {
    zloz();
    await sleep(850);
  }
  await t;
  pasek(0.15);
  const a = await zaklad('l_q', WYS, ['Jak kartka', 'Jak dłoń', 'Jak dom'], 1);
  przyciski('');
  while (X.n < 10) {
    zloz();
    await sleep(330);
  }
  await sleep(500);
  X.tryb = 'skala';
  await sleep(500);
  await werdykt(a);
  await say('l_2');
  pasek(0.4);
  await say('l_3');
  const b = await zaklad(
    'l_4',
    [42, '1000', '1 000 000'].map((n) => rys(napis(n, 60, 55, n === 42 ? 40 : n.length > 5 ? 22 : 32))),
    ['42', '1000', 'milion'],
    0,
  );
  // sam składa; kto trafił, dowie się dopiero na Księżycu
  przyciski(`<button class="btn ow" data-v="z">${rys(papier(16, 60, 88) + str('M96 48Q60 0 26 44m0-16v16h16'))}Złóż!</button>`);
  cel('l_5');
  klik(() => {
    if (X.n < 42) {
      zloz();
      pasek(0.45 + ((X.n - 10) / 32) * 0.35);
    }
  });
  await S.kiedy(() => X.n >= 42 && X.w > 41.8);
  klik(null);
  przyciski('');
  S.konfetti();
  mina('szok tanczy');
  await say('l_ok');
  mina();
  await werdykt(b);
  await koniec(
    'l_zas',
    'l_zyc',
    [
      rys('<rect x="30" y="14" width="60" height="64" fill="#fff" stroke="#0b2b36" stroke-width="3"/><path d="M60 14v64" stroke="#8fa3ab" stroke-width="3" stroke-dasharray="6 5"/>'),
      rys(
        '<rect x="30" y="14" width="30" height="64" fill="#fff" stroke="#0b2b36" stroke-width="3"/><path d="M30 46h30" stroke="#8fa3ab" stroke-width="3" stroke-dasharray="6 5"/>' +
          str('M94 30q-8-18-26-12m8-8-8 8 9 8'),
      ),
      rys(
        '<rect x="38" y="34" width="30" height="26" fill="#fff" stroke="#0b2b36" stroke-width="3"/><path d="M38 60h30v10H38zM38 65h30" fill="#dbe9ee" stroke="#0b2b36" stroke-width="2.5"/>' +
          napis('?', 92, 60, 36, '#c2410c'),
      ),
    ],
    0,
    plotka,
  );
}

export const MATMA = [
  { id: 'm2', nazwa: 'Czekolada', poziom: 1, obraz: rys(CZEK(4)), graj: czekolada },
  {
    id: 'm3',
    nazwa: 'Wieże',
    poziom: 2,
    obraz: rys(
      [
        [1, 5],
        [2, 4],
        [3, 3],
      ]
        .map(
          ([a, b], i) =>
            `<rect x="${24 + i * 26}" y="${82 - b * 11}" width="22" height="${b * 11}" rx="3" fill="${['#ff7b3a', '#29d3ff', '#5df2a0'][i]}"/><rect x="${24 + i * 26}" y="${81 - b * 11 - a * 11}" width="22" height="${a * 11}" rx="3" fill="#ffc92e"/>`,
        )
        .join(''),
    ),
    graj: wieze,
  },
  {
    id: 'm4',
    nazwa: 'Księżyc',
    poziom: 3,
    obraz: rys(
      '<circle cx="88" cy="24" r="17" fill="#ffe9a0" stroke="#a8730a" stroke-width="2"/><circle cx="82" cy="20" r="4" fill="#d9b95a"/><circle cx="94" cy="30" r="3" fill="#d9b95a"/>' +
        [0, 1, 2, 3, 4, 5].map((i) => papier(20, 78 - i * 6, 40)).join('') +
        str('M42 38q6-20 22-18m-8-7 8 7-6 9'),
    ),
    graj: ksiezyc,
  },
];
