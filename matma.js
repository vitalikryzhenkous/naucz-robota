// Matma: czekolada, wieże z par, kartka do Księżyca. Rysunek, ruch i przebieg każdego doświadczenia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, papier, napis } from './rysunki.js';
const { K, clamp } = S;
const PI = Math.PI;
export const pisz = (c, t, x, y, r, k = '#fff') => {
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
export async function ile(L, id, opcje, dobra, blad) {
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
const tabliczka = (kol, wier) => Object.assign(T, { kol, wier, ci: 0, rozs: 0, zlam: 0, sl: 0, sp: 0, rown: '', h: 0, zach: 0 });
const bok = () => Math.min(54, (S.szer() - 90) / T.kol, 220 / T.wier);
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
        // policzone kostki świecą rzędami
        const nr = lewa ? w * T.ci + k + 1 : w * (T.kol - T.ci) + k - T.ci + 1;
        if (nr <= (lewa ? T.sl : T.sp)) {
          S.rr(x + 2, y + 2, b - 4, b - 4, 5, '#ffc92e55');
          S.el(x + b / 2, y + b / 2, b * 0.13, b * 0.13, K.sun);
        }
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
    const dol = y0 + T.wier * b + 40;
    if (T.sl) pisz(c, T.sl, lx, dol, 46);
    if (T.sp) pisz(c, T.sp, px, dol, 46);
    if (T.rown) pisz(c, T.rown, W / 2, 46, 46, K.sun);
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
// Liczenie na oczach dziecka: najpierw jeden kawałek rzędami, potem drugi.
const policz = async (L) => {
  const nr = (T.nr = (T.nr || 0) + 1); // nowe zadanie przerywa stare liczenie
  T.sl = T.sp = 0;
  for (const [pole, ile] of [
    ['sl', T.ci],
    ['sp', T.kol - T.ci],
  ]) {
    for (let w = 0; w < T.wier; w++) {
      if (nr !== T.nr) return;
      T[pole] += ile;
      L.sfx.klik();
      await L.sleep(430);
    }
    await L.sleep(250);
  }
};
const dodawanie = (wynik) => {
  T.rown = `${T.ci * T.wier} + ${(T.kol - T.ci) * T.wier} = ${wynik}`;
};
async function czekolada(L, w) {
  const { say, sleep, mina, pasek, cel, przyciski, wybor, koniec, kroki, krok, sfx } = L;
  tabliczka(6, 2);
  S.scena(czeko());
  let t = say('d_1');
  await sleep(2300);
  for (let n = 1; n < 6; n++) {
    T.ci = n;
    sfx.klik();
    await sleep(260);
  }
  await sleep(500);
  zlam();
  await t;
  t = say('d_2');
  await policz(L);
  dodawanie(12);
  sfx.mniam();
  await t;
  await sleep(1200);
  const zad = [
    [7, 2, 'd_3', [12, 14, 16]],
    [6, 3, 'd_4', [18, 16, 20]],
    [7, 3, 0, [20, 24, 21]],
  ];
  const STRZ = (v, d) => `<button class="btn go" data-v="${v}" aria-label="${v < 0 ? 'W lewo' : 'W prawo'}"><svg viewBox="0 0 34 30">${str(d)}</svg></button>`;
  for (let n = 0; n < 3; n++) {
    const [kol, wier, id, opcje] = zad[n];
    pasek(0.25 + n * 0.19);
    tabliczka(kol, wier);
    T.zach = n ? 0 : 1;
    T.ci = n ? 1 : 0;
    S.scena(czeko(true));
    if (id) cel(id);
    przyciski(STRZ(-1, 'M28 15H6m9-9-9 9 9 9') + STRZ(1, 'M6 15h22m-9-9 9 9-9 9') + '<button class="btn ow" data-v="z">Złam!</button>');
    kroki([rys(CZEK(5)), rys(napis('1 2 3', 60, 60, 38)), rys(napis('+', 60, 66, 70))]);
    for (;;) {
      const v = await wybor();
      if (v !== 'z') {
        T.zach = 0;
        T.ci = clamp(T.ci + +v, 1, kol - 1);
      } else if (T.ci) break;
    }
    zlam();
    przyciski('');
    krok(1);
    await sleep(700);
    await policz(L);
    dodawanie('?');
    krok(2);
    await ile(L, 'd_q', opcje, kol * wier, () => {
      say('d_nie');
      policz(L);
    });
    kroki(null);
    T.nr++;
    T.sl = T.ci * wier;
    T.sp = (kol - T.ci) * wier;
    dodawanie(kol * wier);
    T.zlam = 2; // kawałki wracają do siebie
    sfx.dobrze();
    S.iskry(S.szer() / 2, 196, 26, [K.sun, '#fff']);
    if (!n) {
      await sleep(500);
      await say('d_czemu');
    } else {
      S.konfetti();
      mina('happy jezyk');
      await say('d_tak');
      mina();
    }
  }
  await koniec('m_zas', 'd_zyc', [rys(CZEK(9)), rys(CZEK(4)), rys(CZEK(4) + str('M30 84h26m-8-6 8 6-8 6M94 84H78m7-6-7 6 7 6'))], 0, bulki);
}

/* ===== Wieże z par: suma w sekundę ===== */
const Y = { b: [] };
const slupki = (n) => {
  Object.assign(Y, { n, zazn: 0, zle: 0, wys: 0, kum: [] });
  Y.b = Array.from({ length: n }, (_, i) => ({ v: i + 1, x: null, y: 0, na: 0, tx: i, wej: i * 0.05 }));
};
const jed = () => Math.min(30, 250 / (Y.n + 1));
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
      const tx = W / 2 + kol * s * (gotowe ? 1.25 : 1),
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
    // liczenie po kolei: 7, 14, 21 nad równymi wieżami
    Y.kum.forEach((v, i) => pisz(c, v, W / 2 + (i + 0.5 - Y.n / 4) * s * 1.25, DOL - (Y.n + 1) * u - 28, Math.min(38, s * 0.8), v === '?' || i === Y.n / 2 - 1 ? K.sun : '#fff'));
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
// Obrazek do kolejności: wieża z k klocków, na niej jeszcze m.
const WIEZA = (k, m) =>
  `<rect x="${k * 24 - 10}" y="${82 - k * 14}" width="20" height="${k * 14}" rx="3" fill="#29d3ff"/>` +
  (m ? `<rect x="${k * 24 - 10}" y="${81 - (k + m) * 14}" width="20" height="${m * 14}" rx="3" fill="#ffc92e"/>` : '');
/* z życia: małe pudełka na duże, wszystkie stosy równe */
const pudla = () => {
  let t = 0;
  return {
    r: (dt, c, W) => {
      S.pracownia();
      t += dt;
      const o = Math.min(120, (W - 40) / 3),
        s = o * 0.82;
      for (let i = 0; i < 3; i++) {
        const x = W / 2 + (i - 1) * o,
          duze = 150 - i * 24,
          male = 190 - duze,
          q = clamp((t - 1 - i * 0.7) * 2.2, 0, 1),
          y = 312 - duze - (1 - q * q) * 230;
        const pud = (g, h, k, tasma) => {
          S.rr(x - s / 2, g, s, h - 2, 4, k);
          S.rr(x - s * 0.09, g, s * 0.18, h - 2, 0, tasma);
        };
        pud(312 - duze, duze, '#c98f4e', '#e8c28d');
        if (q) pud(y, male, '#e9a455', '#ffe2b0');
      }
      if (t > 3.2) {
        c.strokeStyle = K.sun;
        c.lineWidth = 4;
        c.setLineDash([10, 8]);
        c.beginPath();
        c.moveTo(W / 2 - o * 1.5, 118);
        c.lineTo(W / 2 + o * 1.5, 118);
        c.stroke();
        c.setLineDash([]);
      }
    },
    oko: () => [S.szer() / 2, 200],
  };
};
async function wieze(L, w) {
  const { say, sleep, mina, pasek, cel, przyciski, koniec, sfx } = L;
  const skacz = async (ile, krokiem) => {
    for (let i = 1; i <= ile; i++) {
      Y.kum.push(i * krokiem);
      sfx.klik();
      await sleep(520);
    }
  };
  slupki(4);
  S.scena(wiezowa());
  await say('u_1');
  Y.wys = 1;
  let t = say('u_2');
  for (const a of [4, 3]) {
    await sleep(700);
    polacz(a);
    await sleep(900);
  }
  await t;
  t = say('u_3');
  await sleep(300);
  await skacz(2, 5);
  await t;
  await sleep(900);
  // dziecko łączy pary samo: najpierw sześć wież, potem dziesięć
  for (const [n, id, pyt, opcje] of [
    [6, 'u_4', 'u_5', [20, 21, 24]],
    [10, 'u_6', 'u_7', [50, 55, 60]],
  ]) {
    pasek(n < 10 ? 0.25 : 0.55);
    slupki(n);
    Y.wys = 1;
    przyciski('');
    let zostalo = n / 2;
    S.scena(
      wiezowa((v) => {
        const zajety = (q) => Y.b[q - 1].na || Y.b.some((b) => b.na === q);
        if (zajety(v)) return;
        if (!Y.zazn || Y.zazn === v) {
          Y.zazn = Y.zazn === v ? 0 : v;
          sfx.klik();
        } else if (Y.zazn + v === n + 1) {
          Y.zazn = 0;
          polacz(v);
          zostalo--;
        } else {
          Object.assign(Y, { zle: 0.5, z1: v, z2: Y.zazn, zazn: 0 });
          sfx.niewiem();
          say('u_nie');
        }
      }),
    );
    cel(id);
    await S.kiedy(() => !zostalo && !Y.b.some((b) => b.lot));
    await sleep(600);
    await skacz(n / 2 - 1, n + 1);
    Y.kum.push('?');
    const suma = (n / 2) * (n + 1);
    await ile(L, pyt, opcje, suma, () => say(pyt));
    Y.kum[n / 2 - 1] = suma;
    sfx.dobrze();
    S.konfetti();
    mina(n < 10 ? 'happy' : 'szok tanczy');
    await say('u_tak');
    mina();
  }
  await koniec(
    'm_zas',
    'u_zyc',
    [rys([1, 2, 3, 4].map((n) => WIEZA(n, 0)).join('')), rys([1, 2].map((n) => WIEZA(5 - n, n)).join('')), rys([1, 2].map((n) => WIEZA(5 - n, n)).join('') + napis('5+5', 32, 52, 28, '#c2410c'))],
    0,
    pudla,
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
const NAZWY = ['dłoń', 'dziecko', 'dom', 'wieżowiec', 'samolot', 'stacja', 'Księżyc'];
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
      if (X.n < 4) pisz(c, w, W / 2, 120, 72, K.sun); // dalej liczy się już tylko obraz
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
    const cel = ZNAKI.findLastIndex(([m]) => grub(X.n) >= m);
    if (cel >= 0) pisz(c, NAZWY[cel], W / 2, 74, 42, K.sun);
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
    [
      WYS[2],
      rys(
        '<path d="M16 50q38-14 84-8 8 3 0 7-46 8-84 1z" fill="#fff" stroke="#0b2b36" stroke-width="3"/><path d="M50 48 34 74h12l26-25zM20 48 12 28h9l13 17z" fill="#ef4444" stroke="#0b2b36" stroke-width="2.5"/>',
      ),
      rys(
        '<rect width="120" height="90" rx="10" fill="#101626"/><circle cx="60" cy="45" r="30" fill="#e5e7eb"/><circle cx="50" cy="36" r="7" fill="#b7bec8"/><circle cx="72" cy="50" r="5" fill="#b7bec8"/><circle cx="55" cy="60" r="4" fill="#b7bec8"/>',
      ),
    ],
    ['Do dachu', 'Do samolotu', 'Do Księżyca'],
    2,
  );
  // sam składa; kto trafił, dowie się dopiero na Księżycu
  przyciski(`<button class="btn ow" data-v="z">${rys(papier(16, 60, 88) + str('M96 48Q60 0 26 44m0-16v16h16'))}Złóż!</button>`);
  L.palec('z');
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
  await say('l_jak');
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
