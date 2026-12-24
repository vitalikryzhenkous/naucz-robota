// Kosmos: dzień i noc, fazy Księżyca, armata Newtona, pory roku. Rysunek, ruch, przebieg i historia każdego doświadczenia.
// Rozmiary i odległości są umyślnie nieprawdziwe: prawdziwe nie zmieściłyby się na ekranie.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, chmurka, pokoj, trawa } from './historie.js';
import { pisz } from './matma.js';
const { K, clamp } = S;
const PI = Math.PI;
const SKALA = '#ffeeb0', // jasna strona Księżyca
  CIEN = '#33415c';
const mod = (a) => ((a % (2 * PI)) + 2 * PI) % (2 * PI);
const roznica = (a, b) => Math.abs(mod(a - b + PI) - PI);
const kolko = (c, x, y, r, k, w, kreski = []) => {
  c.strokeStyle = k;
  c.lineWidth = w;
  c.setLineDash(kreski);
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.stroke();
  c.setLineDash([]);
};

/* ===== Wspólne rysunki ===== */
const niebo = (W, H) =>
  S.tlo('gwiazdy', () => {
    S.wiel(S.gr(0, 0, W * 0.4, H, '#0a1c33', '#16305a'), [0, 0], [W, 0], [W, H], [0, H]);
    for (let i = 0; i < 90; i++) S.el((i * 97.3) % W, (i * i * 7.7 + i * 23) % H, 0.7 + (i % 4) * 0.4, 0.7 + (i % 4) * 0.4, `rgba(255,255,255,${0.3 + (i % 6) / 10})`);
  });
const slonce = (c, x, y, r) => {
  const p = performance.now() / 700;
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6 + p * 0.12,
      d = r * (1.3 + 0.07 * Math.sin(p * 2 + i));
    kreska(c, '#ffc92e99', r * 0.13, [x + Math.cos(a) * r * 1.14, y + Math.sin(a) * r * 1.14], [x + Math.cos(a) * d, y + Math.sin(a) * d]);
  }
  S.el(x, y, r, r, K.sun);
  S.el(x - r * 0.3, y - r * 0.32, r * 0.3, r * 0.2, '#ffffff66', -0.6);
};
const promyki = (c, x, d, ys) => {
  const p = (performance.now() / 900) % 1;
  for (const y of ys)
    for (let i = 0; i < 3; i++) {
      const q = (p + i) / 3;
      c.globalAlpha = Math.sin(q * PI) * 0.8;
      kreska(c, K.sun, 4, [x + q * d, y], [x + q * d + 18, y]);
    }
  c.globalAlpha = 1;
};
// Ciemna połowa kuli; a = kierunek od Słońca.
const cienKuli = (c, x, y, r, a = 0, k = '#061222b8') => {
  c.fillStyle = k;
  c.beginPath();
  c.arc(x, y, r, a - PI / 2, a + PI / 2);
  c.fill();
};
const LADY = [
  [0.45, 0.1, 0.4, 0.26, 0.4],
  [0.62, 0.95, 0.24, 0.3, 0.2],
  [0.5, 2.3, 0.34, 0.24, 1.2],
  [0.6, 3.5, 0.3, 0.2, 0.3],
  [0.45, 4.7, 0.3, 0.36, 0.7],
];
const ziemia = (c, x, y, r, o = 0) => {
  S.el(x, y, r * 1.07, r * 1.07, '#7fd0ff33');
  S.el(x, y, r, r, '#2f8fd8');
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.clip();
  for (const [d, a, w, h, s] of LADY) S.el(x + Math.cos(a + o) * d * r, y + Math.sin(a + o) * d * r, w * r, h * r, '#57c26a', a + o + s);
  S.el(x, y, r * 0.17, r * 0.17, '#eef8ff');
  c.restore();
};
// Domek stoi na brzegu Ziemi, dach patrzy w kosmos; w nocy świeci okno.
const domek = (c, x, y, a, s, { k = K.or, noc = 0, nr = '' } = {}) => {
  c.save();
  c.translate(x, y);
  c.rotate(a + PI / 2);
  c.scale(s, s);
  S.rr(-14, -21, 28, 24, 2, '#fdfcf7');
  S.wiel(k, [-19, -19], [19, -19], [0, -37]);
  S.rr(-6, -15, 12, 12, 2, noc ? K.sun : '#29a6d8');
  c.restore();
  if (nr) pisz(c, nr, x + Math.cos(a) * 58 * s, y + Math.sin(a) * 58 * s, 24, K.sun);
};
// Tarcza Księżyca widziana z Ziemi; e = kąt od Słońca, do 180 stopni przybywa.
const faza = (c, x, y, r, e) => {
  const k = Math.cos(e);
  S.el(x, y, r, r, CIEN);
  c.save();
  c.translate(x, y);
  c.scale(mod(e) < PI ? 1 : -1, 1);
  c.fillStyle = SKALA;
  c.beginPath();
  c.arc(0, 0, r, -PI / 2, PI / 2);
  c.ellipse(0, 0, Math.abs(k) * r, r, 0, PI / 2, k > 0 ? -PI / 2 : 1.5 * PI, k > 0);
  c.fill();
  c.restore();
};
const okno = (c, x, y, r, f) => {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.clip();
  f();
  c.restore();
  kolko(c, x, y, r, '#fdfcf7', 5);
};
// Niebo widziane z domku: a = miejsce domku na Ziemi, Słońce świeci z lewej strony kosmosu.
const widok = (c, x, y, r, a) => {
  const wys = -Math.cos(a),
    d = clamp(wys * 2.4 + 0.5, 0, 1),
    hor = y + r * 0.42;
  S.el(x, y, r, r, '#0a1c33');
  for (let i = 0; i < 16; i++) S.el(x - r + ((i * 37) % 100) * 0.02 * r, y - r + ((i * 53) % 70) * 0.02 * r, 1.6, 1.6, '#fff');
  c.globalAlpha = d;
  S.el(x, y, r, r, '#7fd8f5');
  c.globalAlpha = clamp(1 - Math.abs(wys) * 3, 0, 1) * 0.75;
  S.el(x, hor, r * 1.1, r * 0.5, K.or);
  c.globalAlpha = 1;
  if (wys > -0.35) S.el(x + Math.sin(a) * r * 0.72, hor - wys * r * 1.05, r * 0.19, r * 0.19, K.sun);
  S.rr(x - r, hor, 2 * r, r, 0, d > 0.5 ? '#3fae7b' : '#1d5a48');
  domek(c, x, hor + r * 0.2, -PI / 2, r / 58, { noc: d < 0.5 });
};
const STRZ_KOLO = `<svg viewBox="0 0 34 30">${str('M8 20a10 10 0 1 0 1-11M8 3v7h7')}</svg>`;
const obrotGuzik = (opis) => `<button class="btn go" data-v="o" aria-label="${opis}">${STRZ_KOLO}</button>`;
// Kąt palca wokół środka sceny; zwraca zmianę od ostatniego ruchu.
const obracanie = (srodek, f, gotow = () => 1) => {
  let a = null;
  const kat = (p) => Math.atan2(p.y - srodek()[1], p.x - srodek()[0]);
  return {
    ta: 'none',
    d: (p) => {
      a = gotow() ? kat(p) : null;
    },
    m: (p) => {
      if (a === null || !p.na) return;
      const b = kat(p);
      f(mod(b - a + PI) - PI, b);
      a = b;
    },
    u: () => {
      a = null;
    },
    trzyma: () => a !== null,
  };
};

/* ===== Dzień i noc ===== */
const Z = { o: 0, cel: null, sam: 0, dom: [], gest: 0, cisza: 0 };
const R = 104;
const ZX = () => S.szer() / 2 + 22;
const ZY = 222;
const katDomu = (i = 0) => Z.o + (Z.dom[i]?.a ?? 0);
const kula = () => {
  const ob = obracanie(
    () => [ZX(), ZY],
    (d) => {
      Z.o += d;
      Z.dot = 1;
    },
    () => Z.gest,
  );
  return {
    ...ob,
    r: (dt, c, W, H) => {
      niebo(W, H);
      if (Z.sam) Z.o -= dt * Z.sam;
      if (Z.cel !== null) {
        Z.o += (Z.cel - Z.o) * Math.min(1, dt * 2.6);
        if (Math.abs(Z.cel - Z.o) < 0.01) Z.cel = null;
      }
      const x = ZX();
      slonce(c, x - 222, ZY, 46);
      promyki(c, x - 172, 44, [ZY - 66, ZY, ZY + 66]);
      ziemia(c, x, ZY, R, Z.o);
      cienKuli(c, x, ZY, R);
      Z.dom.forEach((d, i) => {
        const a = katDomu(i);
        domek(c, x + Math.cos(a) * R, ZY + Math.sin(a) * R, a, d.s ?? 1.1, { k: d.k, nr: d.nr, noc: Math.cos(a) > 0 });
      });
      // strzałka: w tę stronę kręci się Ziemia
      const p = R + 58;
      c.strokeStyle = K.mi;
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(x, ZY, p, 1.1, 0.35, true);
      c.stroke();
      const ax = x + Math.cos(0.35) * p,
        ay = ZY + Math.sin(0.35) * p;
      kreska(c, K.mi, 6, [ax - 15, ay + 7], [ax, ay], [ax + 6, ay + 16]);
      if (Z.okno) okno(c, W - 66, 66, 56, () => widok(c, W - 66, 66, 58, katDomu()));
      if (Z.gest && !Z.dot && !S.spok) {
        const a = -0.2 - ((performance.now() / 1600) % 1) * 1.1;
        S.dlon(x + Math.cos(a) * 80, ZY + Math.sin(a) * 80, 0.95);
      }
      Z.cisza = ob.trzyma() || Z.cel !== null ? 0 : Z.cisza + dt;
    },
    oko: () => [ZX() + Math.cos(katDomu()) * R, ZY + Math.sin(katDomu()) * R],
  };
};
// Ten sam dzień z łąki: Słońce wędruje po niebie, domek stoi.
const zLaki = (okres = 4.6) => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const a = -PI / 2 - ((t / okres) % 1) * PI * 1.25 - 0.05,
        wy = -Math.cos(a),
        d = clamp(wy * 2.4 + 0.45, 0, 1);
      niebo(W, H);
      c.globalAlpha = d;
      S.wiel('#7fd8f5', [0, 0], [W, 0], [W, H], [0, H]);
      c.globalAlpha = clamp(1 - Math.abs(wy) * 3, 0, 1) * 0.7;
      S.el(W / 2, 320, W * 0.7, 130, K.or);
      c.globalAlpha = 1;
      if (wy > -0.3) slonce(c, W / 2 + Math.sin(a) * W * 0.4, 318 - wy * 230, 32);
      S.rr(0, 312, W, H, 0, d > 0.5 ? '#3fae7b' : '#1d5a48');
      domek(c, W / 2, 338, -PI / 2, 3, { noc: d < 0.5 });
      ludek(c, W / 2 + 96, 366, 92, { w: 'dziecko', oczy: [Math.sin(a), -1] });
    },
    oko: () => [S.szer() / 2, 160],
  };
};
const nieWSlonce = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel(S.gr(0, 0, 0, H, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
      S.rr(0, 330, W, 300, 0, '#3fae7b');
      const x = W / 2;
      slonce(c, x + 104, 100, 44);
      robocik(c, x - 70, 366, 176, { oczy: [t < 1.4 ? 1 : -1, t < 1.4 ? -1 : 0.4], p: t < 1.4 ? 0.5 : 2.2, l: 0.5 });
      if (t > 1.2) {
        kolko(c, x + 104, 100, 78, '#ef4444', 11);
        kreska(c, '#ef4444', 11, [x + 50, 46], [x + 158, 154]);
      }
    },
    oko: () => [S.szer() / 2 - 70, 220],
  };
};
const dwaDomy = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      S.tlo('dwa-domy', () => {
        S.wiel('#12294a', [0, 0], [x, 0], [x, H], [0, H]);
        S.wiel('#7fd8f5', [x, 0], [W, 0], [W, H], [x, H]);
        S.rr(0, 320, x, 300, 0, '#1d5a48');
        S.rr(x, 320, x, 300, 0, '#d9a64c');
        for (let i = 0; i < 24; i++) S.el((i * 53) % (x - 8), (i * 71) % 250, 1.8, 1.8, '#fff');
      });
      faza(c, x - 142, 70, 24, 0.8);
      slonce(c, x + 142, 74, 28);
      // śpiące dziecko
      S.rr(x - 172, 288, 150, 26, 8, '#8a4f2a');
      S.rr(x - 166, 268, 40, 22, 9, '#fdfcf7');
      S.el(x - 140, 262, 17, 17, '#ffd9b8');
      S.el(x - 144, 252, 17, 9, '#8a4f2a');
      kreska(c, K.ink, 2.5, [x - 143, 263], [x - 137, 265]);
      S.rr(x - 124, 266 - Math.sin(t * 2) * 2, 102, 30, 12, '#7c3aed');
      pisz(c, 'z z z', x - 96, 216 - ((t * 14) % 24), 24, '#bdeefb');
      // wstające dziecko i kangur
      ludek(c, x + 58, 350, 108, { w: 'dziecko', u: '#ef4444', m: 'ha', l: 2.4 + Math.sin(t * 5) * 0.2, p: 2.4 - Math.sin(t * 5) * 0.2 });
      const y = 350 - Math.abs(Math.sin(t * 3)) * 26,
        k = '#b5723a';
      c.save();
      c.translate(x + 144, y);
      kreska(c, k, 9, [10, -16], [34, -4], [48, -10]);
      S.el(0, -30, 19, 28, k, 0.2);
      S.el(-10, -68, 11, 13, k);
      for (const q of [-14, -5]) S.el(q, -86, 4, 11, k);
      S.rr(-16, -6, 26, 8, 4, k);
      S.el(-14, -70, 2.4, 3, K.ink);
      S.el(-6, -26, 10, 13, '#e0ab74');
      c.restore();
    },
    oko: () => [S.szer() / 2, 230],
  };
};
const LATARKA = '<rect x="4" y="34" width="28" height="18" rx="4" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/><path d="M32 30l12-6v38l-12-6z" fill="#94a3ab" stroke="#0b2b36" stroke-width="3"/>';
const PILKA = (x, y, r, k = '#fdfcf7') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" stroke="#0b2b36" stroke-width="3"/>`;
const POLCIEN = (x, y, r) => `<path d="M${x} ${y - r}a${r} ${r} 0 0 1 0 ${2 * r}z" fill="#0b2b36aa"/>`;
const DOMEK = (x, y) => `<path d="M${x - 8} ${y}v-9l8-7 8 7v9z" fill="#ff7b3a" stroke="#0b2b36" stroke-width="2.500"/>`;
const NOC = '<rect x="8" y="6" width="104" height="78" rx="14" fill="#12294a"/>';
async function dzienNoc(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec } = L;
  Object.assign(Z, { o: PI, cel: null, sam: 0, dom: [{ a: 0, k: K.or }], gest: 0, dot: 0, okno: 1, cisza: 0 });
  S.scena(zLaki());
  await Promise.all([say('a1_1'), sleep(4800)]);
  Z.o = -PI / 2;
  Z.sam = 1.1;
  S.scena(kula());
  await Promise.all([say('a1_2'), sleep(5600)]);
  Z.sam = 0.5;
  await Promise.all([say('a1_3'), sleep(3200)]);
  mina('oczko');
  await say('a1_4');
  mina();
  pasek(0.22);
  Z.sam = 0;
  Z.cel = Math.round((Z.o - PI) / (2 * PI)) * 2 * PI + PI;
  const traf = await zaklad(
    'a1_q',
    [
      rys(`<rect x="8" y="6" width="104" height="78" rx="14" fill="#7fd8f5"/>${PILKA(60, 42, 20, '#ffc92e')}`),
      rys('<rect x="8" y="6" width="104" height="78" rx="14" fill="#ffb27d"/><path d="M36 60a24 24 0 0 1 48 0z" fill="#ffc92e" stroke="#0b2b36" stroke-width="3"/><path d="M8 60h104v10q0 14-14 14H22Q8 84 8 70z" fill="#3fae7b"/>'),
      rys(`${NOC}<path d="M66 22a24 24 0 1 0 14 38a20 20 0 0 1-14-38z" fill="#ffeeb0"/><circle cx="88" cy="24" r="3" fill="#fff"/><circle cx="96" cy="48" r="2.500" fill="#fff"/><circle cx="24" cy="24" r="2.500" fill="#fff"/>`),
    ],
    ['Słońce wysoko', 'Słońce przy ziemi', 'Księżyc i gwiazdy'],
    2,
  );
  przyciski('');
  Z.cel = Z.o - PI;
  await sleep(2200);
  await werdykt(traf);
  await say('a1_5');
  // palcem: dzień, potem wschód
  for (const [n, id, dobrze] of [
    [0, 'a1_6', (a) => Math.cos(a) < -0.55],
    [1, 'a1_7', (a) => Math.sin(a) < -0.93],
  ]) {
    pasek(0.42 + n * 0.15);
    Object.assign(Z, { gest: 1, dot: n, cisza: 0 });
    przyciski(obrotGuzik('Obróć Ziemię'));
    if (!n) palec('o');
    let zachod = 0;
    klik(() => {
      if (Z.cel === null) D.klik();
      Z.dot = 1;
      Z.cel = (Z.cel ?? Z.o) - PI / 6;
      Z.cisza = 0;
    });
    cel(id);
    await S.kiedy(() => {
      const a = katDomu();
      if (n && Z.cisza > 0.8 && Math.sin(a) > 0.93 && !zachod) {
        zachod = 1;
        D.niewiem();
        say('a1_nie');
      }
      if (Math.sin(a) < 0.5) zachod = 0;
      return Z.cisza > 0.5 && dobrze(a);
    });
    klik(null);
    przyciski('');
    Z.gest = 0;
    D.dobrze();
    S.konfetti();
    await sleep(900);
  }
  // trzy domki: gdzie jest noc
  pasek(0.72);
  Object.assign(Z, {
    okno: 0,
    o: 0,
    cel: null,
    dom: [
      { a: -2.5, nr: '1', k: K.or },
      { a: -0.45, nr: '3', k: '#c084fc' },
      { a: 2.2, nr: '2', k: K.pi },
    ],
  });
  przyciski([1, 2, 3].map((i) => `<button class="btn go nr" data-v="${i}" aria-label="Domek ${i}">${i}</button>`).join(''));
  let ok = 0;
  klik((v) => {
    if (v === '3') ok = 1;
    else {
      D.niewiem();
      say('a1_nie2');
    }
  });
  cel('a1_8');
  await S.kiedy(() => ok);
  klik(null);
  przyciski('');
  S.konfetti();
  Z.sam = 1.6;
  mina('happy tanczy');
  await say('a1_tak');
  mina();
  Z.sam = 0;
  S.scena(nieWSlonce());
  await Promise.all([say('a1_oczy'), sleep(3400)]);
  await koniec(
    'a_zas',
    'a1_zyc',
    [
      rys(PILKA(60, 46, 30, '#2f8fd8') + DOMEK(60, 20) + str('M94 26l-18-4m8-8-9 8 9 8', '#ff7b3a')),
      rys(LATARKA + '<path d="M46 26l22-8v50l-22-8z" fill="#ffe28a"/>' + PILKA(88, 43, 24, '#2f8fd8') + POLCIEN(88, 43, 24)),
      rys(LATARKA + PILKA(80, 40, 24, '#2f8fd8') + POLCIEN(80, 40, 24) + str('M56 72q24 16 48 0m-10-3 10 3-3 9', '#ff7b3a')),
    ],
    0,
    dwaDomy,
  );
}

/* ===== Księżyc: jaką część jasnej strony widać ===== */
const F = { e: 1, cel: null, sam: 0, gest: 0, dot: 0, pyt: 0, cisza: 0 };
const FR = 112;
const FX = () => S.szer() / 2 + 14;
const FY = 218;
const uklad = () => {
  const ob = obracanie(
    () => [FX(), FY],
    (d, b) => {
      F.e = PI - b;
      F.dot = 1;
    },
    () => F.gest,
  );
  return {
    ...ob,
    d: (p) => {
      ob.d(p);
      if (F.gest) {
        F.e = PI - Math.atan2(p.y - FY, p.x - FX());
        F.cel = null;
        F.dot = 1;
      }
    },
    r: (dt, c, W, H) => {
      niebo(W, H);
      F.e += dt * F.sam;
      if (F.cel !== null) {
        F.e += (F.cel - F.e) * Math.min(1, dt * 3);
        if (Math.abs(F.cel - F.e) < 0.01) F.cel = null;
      }
      const x = FX(),
        a = PI - F.e,
        mx = x + Math.cos(a) * FR,
        my = FY + Math.sin(a) * FR;
      slonce(c, x - 214, FY, 42);
      promyki(c, x - 166, 40, [FY - 96, FY - 40, FY + 40, FY + 96]);
      kolko(c, x, FY, FR, '#8fb6e8', 3, [4, 9]);
      // wzrok z domku na Księżyc
      c.setLineDash([3, 9]);
      kreska(c, '#ffffffaa', 3, [x + Math.cos(a) * 44, FY + Math.sin(a) * 44], [x + Math.cos(a) * (FR - 30), FY + Math.sin(a) * (FR - 30)]);
      c.setLineDash([]);
      ziemia(c, x, FY, 32, a);
      cienKuli(c, x, FY, 32);
      domek(c, x + Math.cos(a) * 31, FY + Math.sin(a) * 31, a, 0.5, { noc: 1 });
      if (F.gest) kolko(c, mx, my, 30 + Math.sin(performance.now() / 250) * 2, K.mi, 4);
      S.el(mx, my, 22, 22, SKALA);
      cienKuli(c, mx, my, 22, 0, CIEN);
      okno(c, W - 70, 70, 60, () => {
        S.el(W - 70, 70, 62, 62, '#0b1526');
        if (F.pyt) pisz(c, '?', W - 70, 74, 64, K.sun);
        else faza(c, W - 70, 70, 42, F.e);
      });
      if (F.gest && !F.dot && !S.spok) S.dlon(mx + 4, my + 6, 0.95);
      F.cisza = ob.trzyma() || F.cel !== null ? 0 : F.cisza + dt;
    },
    oko: () => [FX() + Math.cos(PI - F.e) * FR, FY + Math.sin(PI - F.e) * FR],
  };
};
const swiatlo = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      niebo(W, H);
      const x = W / 2,
        q = gladko(lin(t, 1.4, 2.4));
      S.el(x + 96, 206, 78, 78, CIEN);
      for (const [a, b, r] of [
        [70, 170, 15],
        [60, 226, 20],
        [126, 176, 11],
        [118, 246, 13],
      ])
        S.el(x + a, b, r, r, '#28344c');
      if (t > 0.5) {
        slonce(c, x - 136, 206, 56);
        if (t > 0.9) promyki(c, x - 66, 80, [150, 206, 262]);
      } else S.el(x - 136, 206, 56, 56, '#3a4a66');
      c.globalAlpha = q;
      c.save();
      c.beginPath();
      c.arc(x + 96, 206, 78, PI / 2, 1.5 * PI);
      c.clip();
      S.el(x + 96, 206, 78, 78, SKALA);
      S.el(x + 70, 170, 15, 15, '#e2cd86');
      S.el(x + 60, 226, 20, 20, '#e2cd86');
      c.restore();
      c.globalAlpha = 1;
    },
    oko: () => [S.szer() / 2 + 96, 206],
  };
};
const kalendarz = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      niebo(W, H);
      const x = W / 2,
        n = Math.min(7, Math.floor(t / 0.45));
      S.rr(0, 336, W, 300, 0, '#1d5a48');
      for (let i = 0; i <= n; i++) {
        const a = PI + ((i + 0.5) / 8) * PI;
        faza(c, x + Math.cos(a) * 168, 236 + Math.sin(a) * 170, 21, ((i + 4) / 8) * 2 * PI + 0.001);
      }
      ludek(c, x - 34, 366, 118, { w: 'dziecko', p: 2.4, oczy: [0.4, -1], m: 'o' });
      robocik(c, x + 46, 366, 100, { m: 'ha', l: 2.4, oczy: [0, -1] });
    },
    oko: () => [S.szer() / 2, 120],
  };
};
const TARCZA = (d) => rys(`${NOC}<circle cx="60" cy="45" r="28" fill="${CIEN}"/><path d="${d}" fill="${SKALA}"/>`);
const ROGALIK = 'M60 17a28 28 0 0 1 0 56a20 28 0 0 0 0-56z';
async function ksiezyc(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec } = L;
  S.scena(swiatlo());
  await Promise.all([say('a2_1'), sleep(3800)]);
  Object.assign(F, { e: 0.5, cel: null, sam: 1.05, gest: 0, dot: 0, pyt: 0, cisza: 0 });
  S.scena(uklad());
  await Promise.all([say('a2_2'), sleep(6000)]);
  pasek(0.22);
  Object.assign(F, { sam: 0, e: mod(F.e), cel: PI, pyt: 1 });
  const traf = await zaklad('a2_q', [TARCZA(ROGALIK), TARCZA('M60 17a28 28 0 0 1 0 56z'), TARCZA('M60 17a28 28 0 0 1 0 56a28 28 0 0 1 0-56z')], ['Rogalik', 'Pół Księżyca', 'Cały Księżyc'], 2);
  przyciski('');
  F.pyt = 0;
  D.dobrze();
  await sleep(900);
  await werdykt(traf);
  await say('a2_3');
  const st = PI / 180;
  for (const [n, id, dobrze] of [
    [0, 'a2_4', (e) => Math.cos(e) > 0.42 && Math.cos(e) < 0.94],
    [1, 'a2_5', (e) => Math.abs(Math.cos(e)) < 0.2],
    [2, 'a2_6', (e) => roznica(e, 0) < 12 * st],
  ]) {
    pasek(0.4 + n * 0.14);
    Object.assign(F, { gest: 1, dot: n, cisza: 0 });
    przyciski(obrotGuzik('Przesuń Księżyc'));
    if (!n) palec('o');
    klik(() => {
      D.klik();
      F.dot = 1;
      F.cel = Math.round(((F.cel ?? F.e) + 22.5 * st) / (22.5 * st)) * 22.5 * st;
      F.cisza = 0;
    });
    cel(id);
    await S.kiedy(() => F.cisza > 0.5 && dobrze(F.e));
    klik(null);
    przyciski('');
    F.gest = 0;
    D.dobrze();
    S.konfetti();
    if (!n) {
      mina('jezyk');
      await say('a2_tak');
      mina();
    } else await sleep(900);
  }
  await say('a2_7');
  await koniec(
    'a_zas',
    'a2_zyc',
    [
      rys(LATARKA + '<path d="M46 26l58-20v74L46 60z" fill="#ffe28a"/>'),
      rys(LATARKA + '<path d="M46 28l24-7v44l-24-7z" fill="#ffe28a"/>' + PILKA(88, 43, 21) + POLCIEN(88, 43, 21)),
      rys(PILKA(92, 30, 16) + POLCIEN(92, 30, 16) + '<circle cx="44" cy="38" r="14" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/><path d="M24 78q0-24 20-24t20 24z" fill="#7c3aed" stroke="#0b2b36" stroke-width="3"/>' + str('M58 60l24-20') + str('M12 60q-8-24 10-40m-10 1 10-1 2 10', '#ff7b3a')),
    ],
    0,
    kalendarz,
  );
}

/* ===== Armata Newtona ===== */
const AR = 92,
  AH = 136, // odległość lufy od środka Ziemi
  AY = 218,
  V1 = 150, // prędkość, przy której tor jest kołem
  GM = V1 * V1 * AH;
// Siła od 1 do 9: 1–5 spada, 6–8 krąży, 9 ucieka.
export const SILY = [0.4, 0.5, 0.6, 0.7, 0.8, 0.93, 1, 1.05, 1.5];
const nowaKula = (sila) => ({ x: 0, y: -AH, vx: SILY[sila - 1] * V1, vy: 0, obr: 0, slad: [], wynik: '' });
const lec = (k, dt) => {
  for (let i = 0; i < 6; i++) {
    const h = dt / 6,
      r = Math.hypot(k.x, k.y),
      a0 = Math.atan2(k.y, k.x);
    k.vx -= (GM * k.x * h) / r ** 3;
    k.vy -= (GM * k.y * h) / r ** 3;
    k.x += k.vx * h;
    k.y += k.vy * h;
    k.obr += mod(Math.atan2(k.y, k.x) - a0 + PI) - PI;
    const q = Math.hypot(k.x, k.y);
    if (!k.wynik && k.obr >= 2 * PI) k.wynik = 'orbita';
    if (q < AR) return (k.wynik = 'spadla');
    if (q > 520) return (k.wynik = 'uciekla');
  }
  return k.wynik;
};
// Gdzie skończy strzał: wynik i kąt przebyty nad Ziemią. Test sprawdza na tym wszystkie siły.
export const strzal = (sila) => {
  const k = nowaKula(sila);
  for (let i = 0; i < 3000 && !k.wynik; i++) lec(k, 1 / 60);
  return { wynik: k.wynik, obr: k.obr };
};
const A = { k: null, slady: [], flaga: null, dym: 0, sila: 1 };
const punkt = (obr, r) => [S.szer() / 2 + Math.cos(-PI / 2 + obr) * r, AY + Math.sin(-PI / 2 + obr) * r];
const armata = () => ({
  r: (dt, c, W, H) => {
    niebo(W, H);
    const x = W / 2;
    ziemia(c, x, AY, AR, 0.4);
    S.wiel('#7d8894', [x - 30, AY - AR + 6], [x + 30, AY - AR + 6], [x + 9, AY - AH + 10], [x - 9, AY - AH + 10]);
    S.wiel('#fdfcf7', [x - 15, AY - AH + 20], [x + 15, AY - AH + 20], [x + 9, AY - AH + 10], [x - 9, AY - AH + 10]);
    for (const s of A.slady) {
      c.setLineDash([2, 9]);
      kreska(c, s.k, 4, ...s.p);
      c.setLineDash([]);
    }
    if (A.flaga !== null) {
      const a = -PI / 2 + A.flaga;
      c.save();
      c.translate(...punkt(A.flaga, AR));
      c.rotate(a + PI / 2);
      kreska(c, '#fdfcf7', 4, [0, 2], [0, -34]);
      S.wiel('#ef4444', [1, -34], [24, -26], [1, -17]);
      c.restore();
    }
    const k = A.k;
    if (k) {
      if (!k.stop) {
        const w = lec(k, dt);
        k.slad.push([x + k.x, AY + k.y]);
        if (w === 'spadla') {
          k.stop = 1;
          D.buch();
          S.wstrzas(5);
          S.iskry(x + k.x, AY + k.y, 18, [K.or, '#fff'], 180);
        } else if (w === 'uciekla') k.stop = 1;
        if (k.slad.length > 420) k.slad.shift();
      }
      if (k.slad.length > 1) {
        c.setLineDash([2, 9]);
        kreska(c, k.wynik === 'orbita' ? K.mi : K.or, 5, ...k.slad);
        c.setLineDash([]);
      }
      if (k.wynik !== 'uciekla') {
        S.el(x + k.x, AY + k.y, 10, 10, K.ink);
        S.el(x + k.x, AY + k.y, 8, 8, '#fdfcf7');
      }
      // zawsze ciągnie do środka Ziemi
      if (!k.stop && k.wynik !== 'uciekla') {
        const r = Math.hypot(k.x, k.y);
        S.strz(x + k.x - (k.x / r) * 14, AY + k.y - (k.y / r) * 14, (-k.x / r) * 26, (-k.y / r) * 26, '#ef4444');
      }
    }
    S.el(x - 6, AY - AH + 8, 11, 9, '#8a4f2a');
    S.rr(x - 16, AY - AH - 7, 38, 15, 6, '#3b4a52');
    S.rr(x + 17, AY - AH - 9, 7, 19, 3, '#5d7480');
    if (A.dym > 0) {
      A.dym -= dt;
      for (let i = 0; i < 5; i++) S.el(x + 34 + i * 7 * (1 - A.dym), AY - AH - 2 + ((i * 7) % 13) - 6, 12 * A.dym + 3, 12 * A.dym + 3, `rgba(255,255,255,${clamp(A.dym, 0, 0.9)})`);
    }
  },
  oko: () => [S.szer() / 2 + (A.k?.x ?? 40), AY + (A.k?.y ?? -AH)],
});
const pal = (sila) => {
  if (A.k?.slad.length > 1) A.slady = [...A.slady.slice(-2), { k: '#8fb6e8aa', p: A.k.slad }];
  A.k = nowaKula(sila);
  A.dym = 1;
  D.buch();
  S.wstrzas(4);
};
const stacja = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      niebo(W, H);
      const x = W / 2;
      ziemia(c, x, 520, 330, -t * 0.12);
      const a = -PI / 2 + Math.sin(t * 0.5) * 0.24,
        px = x + Math.cos(a) * 400,
        py = 520 + Math.sin(a) * 400;
      c.save();
      c.translate(px, py);
      c.rotate(a + PI / 2);
      for (const s of [-1, 1])
        for (const q of [50, 84]) {
          S.rr(s * q - 14, -36, 28, 72, 3, '#2a5bb8');
          for (let i = 1; i < 4; i++) S.rr(s * q - 14, -36 + i * 18, 28, 2, 0, '#8fb6e8');
        }
      S.rr(-98, -4, 196, 8, 3, '#c5d0d4');
      S.rr(-28, -15, 56, 30, 12, '#fdfcf7');
      S.el(0, 0, 9, 9, K.sk);
      c.restore();
      S.strz(px, py + 24, 0, 40, '#ef4444');
      S.strz(px + 104, py, 48, 8, K.sk);
      robocik(c, x - 140, 150 + Math.sin(t * 1.4) * 10, 92, { m: 'ha', o: Math.sin(t) * 0.4, l: 2.2, p: 2.2 });
    },
    oko: () => [S.szer() / 2, 130],
  };
};
const LUK = (d, k) => rys(`${NOC}<circle cx="60" cy="50" r="20" fill="#2f8fd8"/><path d="M56 31l4-9 4 9z" fill="#c5d0d4"/>${str(d, k)}`);
async function armataN(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, stage, zamroz } = L;
  Object.assign(A, { k: null, slady: [], flaga: null, dym: 0 });
  S.scena(armata());
  await sleep(500);
  for (const [s, id] of [
    [2, 'a3_1'],
    [5, 'a3_2'],
  ]) {
    pal(s);
    await Promise.all([say(id), S.kiedy(() => A.k.stop)]);
    await sleep(500);
  }
  pasek(0.2);
  const traf = await zaklad('a3_q', [LUK('M64 20q34 2 26 34m-9-6 9 6 7-8', '#ff7b3a'), LUK('M66 19a32 32 0 1 1-14 0m-10-3 10 3-5 9', '#5df2a0'), LUK('M64 20 102 14m-10-5 10 5-8 8', '#ff7b3a')], ['Spadnie', 'Okrąży Ziemię', 'Ucieknie w kosmos'], 1);
  przyciski('');
  pal(7);
  await S.kiedy(() => A.k.wynik);
  await werdykt(traf);
  await Promise.all([say('a3_3'), sleep(3400)]);
  for (const [n, id] of ['a3_4', 'a3_5'].entries()) {
    pasek(0.42 + n * 0.2);
    Object.assign(A, { k: null, slady: [], sila: n ? 7 : 3, flaga: n ? strzal(4).obr : null });
    cel(id);
    for (let ok = 0; !ok; ) {
      przyciski(
        `<label class="suwak" aria-label="Siła"><svg viewBox="0 0 34 30"><path d="M4 26l26-20v20z" fill="${K.or}" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/></svg><input type="range" min="1" max="9" step="1" value="${A.sila}" aria-label="Siła od 1 do 9"><b class="sila">${A.sila}</b></label><button class="btn go" data-v="p">Pal!</button>`,
      );
      stage.querySelector('.suwak input').oninput = (e) => {
        A.sila = +e.target.value;
        stage.querySelector('.sila').textContent = A.sila;
      };
      let klikniety = 0;
      klik((v) => {
        if (v === 'p') klikniety = 1;
      });
      await S.kiedy(() => klikniety);
      klik(null);
      zamroz();
      stage.querySelector('.suwak input').disabled = true;
      pal(A.sila);
      await S.kiedy(() => A.k.wynik);
      const w = A.k.wynik,
        d = A.k.obr - (A.flaga ?? 0);
      ok = n ? w === 'spadla' && Math.abs(d) < 0.1 : w === 'orbita';
      if (ok) break;
      D.niewiem();
      if (!n) say(w === 'spadla' ? 'a3_malo' : 'a3_duzo');
      else say(w === 'spadla' && d < 0 ? 'a3_blisko' : 'a3_daleko');
      await sleep(400);
    }
    przyciski('');
    S.konfetti();
    mina('happy tanczy');
    await say(n ? 'a3_tak' : 'a3_orb');
    mina();
    await sleep(400);
  }
  await koniec(
    'a_zas',
    'a3_zyc',
    [
      rys('<circle cx="22" cy="26" r="11" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/><path d="M10 78q0-36 12-36t12 36z" fill="#7c3aed"/>' + PILKA(50, 38, 8, '#ef4444') + str('M60 42q12 6 12 34', '#ff7b3a')),
      rys('<circle cx="22" cy="26" r="11" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/><path d="M10 78q0-36 12-36t12 36z" fill="#7c3aed"/>' + PILKA(50, 34, 8, '#ef4444') + str('M60 34q42 4 46 42', '#ff7b3a')),
      rys(PILKA(60, 56, 26, '#2f8fd8') + str('M60 18a38 38 0 1 1-20 6m-4-10 4 10 10-2', '#5df2a0')),
    ],
    0,
    stacja,
  );
}

/* ===== Pory roku: światło prosto i z boku ===== */
const Q = { o: 0, cel: 0, snieg: 1, lampy: 1, cieplo: 0, gest: 0, dot: 0, grzej: 0 };
const PY = 318; // stół
const MAXO = 1.12;
const latarka = (c, x, o, d = 186) => {
  const s = 32,
    lx = x + Math.sin(o) * d,
    ly = PY - Math.cos(o) * d,
    pol = s / Math.cos(o),
    b = Math.cos(o);
  // snop i plama: im bardziej z boku, tym większa i bledsza
  c.globalAlpha = 0.5;
  S.wiel('#ffe28a', [lx - Math.cos(o) * 20, ly - Math.sin(o) * 20], [lx + Math.cos(o) * 20, ly + Math.sin(o) * 20], [x + pol, PY], [x - pol, PY]);
  c.globalAlpha = 0.2 + 0.8 * b * b;
  S.el(x, PY + 4, pol, 13, '#fff3b8');
  c.globalAlpha = 1;
  c.save();
  c.translate(lx, ly);
  c.rotate(o);
  S.wiel('#94a3ab', [-24, 4], [24, 4], [15, -16], [-15, -16]);
  S.rr(-13, -62, 26, 48, 6, K.or);
  S.rr(-5, -50, 10, 14, 4, K.ink);
  S.rr(-24, 2, 48, 6, 3, '#fff3b8');
  c.restore();
  return pol;
};
const termometr = (c, x, y, q) => {
  S.rr(x - 9, y - 92, 18, 96, 9, '#fdfcf7');
  S.el(x, y + 8, 16, 16, '#fdfcf7');
  S.el(x, y + 8, 11, 11, '#ef4444');
  const h = 8 + 74 * clamp(q, 0, 1);
  S.rr(x - 4, y + 4 - h, 8, h, 4, '#ef4444');
};
const balwan = (c, x, y, q) => {
  // q: 1 cały, 0 kałuża
  S.el(x, y + 4, 26 + (1 - q) * 36, 7 + (1 - q) * 5, '#8fd6ea');
  if (q < 0.06) return S.wiel(K.or, [x - 6, y + 2], [x - 6, y - 4], [x + 14, y]);
  const s = 0.35 + 0.65 * q;
  S.el(x, y - 20 * s, 26, 22 * s, '#fdfcf7');
  S.el(x, y - 52 * s, 18, 16 * s, '#fdfcf7');
  for (const e of [-6, 6]) S.el(x + e, y - 56 * s, 2.4, 3, K.ink);
  S.wiel(K.or, [x, y - 54 * s], [x, y - 47 * s], [x + 17, y - 49 * s]);
  S.rr(x - 15, y - 70 * s, 30, 5, 2, K.ink);
  S.rr(x - 10, y - 84 * s, 20, 15, 2, K.ink);
};
const kratki = (c, x, ile, pol) => {
  for (let i = -ile; i < ile; i++) {
    const a = x + i * 20;
    S.rr(a + 1, PY + 20, 18, 14, 3, a + 10 > x - pol && a + 10 < x + pol ? K.sun : '#ffffff33');
  }
};
const lampy = () => ({
  ta: 'none',
  r: (dt, c, W, H) => {
    S.pracownia();
    S.wiel('#0b2b3666', [0, 0], [W, 0], [W, H], [0, H]);
    const x = W / 2;
    Q.o += (Q.cel - Q.o) * Math.min(1, dt * 4);
    if (Q.lampy === 2) {
      Q.cieplo += (Q.grzej - Q.cieplo) * Math.min(1, dt * 1.2);
      for (const [a, o] of [
        [x - 105, 0],
        [x + 20, 0.9],
      ]) {
        const pol = latarka(c, a, o, 150);
        kratki(c, a, o ? 3 : 2, pol);
        termometr(c, o ? x + 164 : x - 172, 340, 0.1 + Q.cieplo * (o ? 0.3 : 0.85));
      }
      pisz(c, '1', x - 105, 376, 26, K.sun);
      pisz(c, '2', x + 20, 376, 26, K.sun);
      return;
    }
    const a = x - 40;
    if (Q.balwan) {
      if (Math.cos(Q.o) > 0.95) Q.snieg = Math.max(0, Q.snieg - dt * 0.42);
      if (Q.snieg > 0 && Q.snieg < 1 && Math.random() < dt * 5) D.plum();
    }
    const pol = latarka(c, a, Q.o);
    if (Q.balwan) balwan(c, a, PY + 2, Q.snieg);
    kratki(c, a, 5, pol);
    if (Q.gest && !Q.dot && !S.spok) S.dlon(a + Math.sin(Q.o) * 210 - ((performance.now() / 16) % 80), PY - Math.cos(Q.o) * 210, 0.95);
  },
  d: (p) => celuj(p),
  m: (p) => p.na && celuj(p),
  oko: () => [S.szer() / 2 - 40, 240],
});
const celuj = (p) => {
  if (!Q.gest) return;
  Q.dot = 1;
  Q.cel = clamp(Math.atan2(p.x - (S.szer() / 2 - 40), PY - p.y), -MAXO, MAXO);
  Q.ruch?.();
};
/* Ziemia na orbicie: oś zawsze pochylona w prawo, więc po lewej od Słońca domek jest pochylony do światła */
const O = { a: 0, sam: 0, cel: null, gest: 0, dot: 0, cisza: 0 };
const OX = () => S.szer() / 2 - 8;
const OY = 244;
const orx = () => 138,
  ory = 74,
  OS = 0.41; // 23,4 stopnia
const poraRoku = (c, x, y, r, a) => {
  const s = -Math.cos(a), // 1 lato, -1 zima
    lato = s > 0.5,
    zima = s < -0.5,
    jesien = !lato && !zima && Math.sin(a) > 0,
    hor = y + r * 0.4;
  S.el(x, y, r, r, lato ? '#6fd6f2' : zima ? '#b9cfdf' : '#9fdcf5');
  S.el(x + r * 0.5, hor - r * (0.52 + 0.45 * s) - 6, r * 0.17, r * 0.17, K.sun);
  S.rr(x - r, hor, 2 * r, r, 0, zima ? '#fdfcf7' : jesien ? '#c9a24a' : '#3fae7b');
  domek(c, x - r * 0.12, hor + r * 0.18, -PI / 2, r / 58, { k: zima ? '#fdfcf7' : K.or, noc: zima });
  for (let i = 0; i < 7; i++) {
    const px = x - r * 0.8 + i * r * 0.27;
    if (zima) S.el(px, y - r + ((i * 41 + performance.now() / 25) % (r * 1.5)), 2.6, 2.6, '#fff');
    else if (lato) S.el(px, hor + r * 0.36 + (i % 2) * 6, 3.6, 3.6, i % 2 ? K.pi : K.sun);
    else if (jesien) S.el(px, y - r * 0.5 + ((i * 37 + performance.now() / 40) % (r * 1.1)), 4, 2.4, K.or, i);
    else S.el(px, hor + r * 0.36 + (i % 2) * 6, 2.8, 2.8, '#d6f5c0');
  }
};
const orbita = () => {
  const zKata = (p) => Math.atan2((p.y - OY) / ory, (p.x - OX()) / orx());
  let trz = 0;
  const ustaw = (p) => {
    O.a = zKata(p);
    O.cel = null;
    O.dot = 1;
  };
  return {
    ta: 'none',
    d: (p) => {
      if (O.gest) {
        trz = 1;
        ustaw(p);
      }
    },
    m: (p) => {
      if (trz && O.gest && p.na) ustaw(p);
    },
    u: () => {
      trz = 0;
    },
    r: (dt, c, W, H) => {
      niebo(W, H);
      O.a -= dt * O.sam;
      if (O.cel !== null) {
        O.a += (O.cel - O.a) * Math.min(1, dt * 3);
        if (Math.abs(O.cel - O.a) < 0.01) O.cel = null;
      }
      const x = OX(),
        zx = x + Math.cos(O.a) * orx(),
        zy = OY + Math.sin(O.a) * ory;
      c.strokeStyle = '#8fb6e8';
      c.lineWidth = 3;
      c.setLineDash([4, 9]);
      c.beginPath();
      c.ellipse(x, OY, orx(), ory, 0, 0, 2 * PI);
      c.stroke();
      c.setLineDash([]);
      const zz = () => {
        const r = 36,
          kier = Math.atan2(zy - OY, zx - x);
        if (O.gest) kolko(c, zx, zy, r + 12 + Math.sin(performance.now() / 250) * 2, K.mi, 4);
        c.save();
        c.translate(zx, zy);
        c.rotate(OS);
        kreska(c, '#fdfcf7', 4, [0, -r - 16], [0, r + 16]);
        S.el(0, 0, r, r, '#2f8fd8');
        S.el(-8, -14, 17, 10, '#57c26a', 0.3);
        S.el(12, 12, 11, 14, '#57c26a', 0.2);
        S.el(0, -r + 4, 13, 4, '#eef8ff');
        c.restore();
        cienKuli(c, zx, zy, r, kier);
        const h = -PI / 2 + OS;
        domek(c, zx + Math.cos(h) * r * 0.62, zy + Math.sin(h) * r * 0.62, h, 0.62);
      };
      if (Math.sin(O.a) < 0) zz();
      slonce(c, x, OY, 34);
      if (Math.sin(O.a) >= 0) zz();
      okno(c, W - 66, 66, 56, () => poraRoku(c, W - 66, 66, 58, O.a));
      if (O.gest && !O.dot && !S.spok) S.dlon(zx + 4, zy + 8, 0.95);
      O.cisza = trz || O.cel !== null ? 0 : O.cisza + dt;
    },
    oko: () => [OX() + Math.cos(O.a) * orx(), OY + Math.sin(O.a) * ory],
  };
};
const cienie = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      S.tlo('cienie', () => {
        S.wiel('#6fd6f2', [0, 0], [x, 0], [x, H], [0, H]);
        S.wiel('#b9cfdf', [x, 0], [W, 0], [W, H], [x, H]);
        S.rr(0, 322, x, 300, 0, '#3fae7b');
        S.rr(x, 322, x, 300, 0, '#fdfcf7');
      });
      slonce(c, x - 118, 62, 28);
      slonce(c, x + 40, 232, 24);
      const q = gladko(lin(t, 0.6, 1.8));
      S.el(x - 74, 352, 8 + 20 * q, 7, '#0b2b3666');
      S.el(x + 92 + 46 * q, 352, 8 + 58 * q, 7, '#0b2b3655');
      ludek(c, x - 86, 352, 118, { w: 'dziecko', u: '#ef4444', m: 'ha', oczy: [0, 1] });
      ludek(c, x + 88, 352, 118, { w: 'dziecko', u: '#1e6eeb', oczy: [0.6, 1] });
      S.rr(x + 66, 246, 44, 10, 5, '#ef4444');
      S.el(x + 88, 234, 7, 7, '#fff');
      for (let i = 0; i < 16; i++) S.el(x + ((i * 47) % x), (i * 61 + t * 36) % 330, 3, 3, '#fff');
    },
    oko: () => [S.szer() / 2, 330],
  };
};
const LAMPKA = (o, w) =>
  rys(`<g transform="rotate(${o} 60 74)"><rect x="52" y="4" width="16" height="22" rx="4" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/><path d="M50 26h20l4 9H46z" fill="#94a3ab" stroke="#0b2b36" stroke-width="3"/><path d="M48 36h24v36H48z" fill="#ffe28a"/></g><ellipse cx="60" cy="76" rx="${w}" ry="7" fill="#ffc92e" stroke="#0b2b36" stroke-width="3"/>`);
async function poryRoku(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, stage } = L;
  Object.assign(Q, { o: 0, cel: 0, snieg: 1, lampy: 1, cieplo: 0, gest: 0, dot: 0, grzej: 0, balwan: 0, ruch: null });
  S.scena(lampy());
  await Promise.all([say('a4_1'), sleep(2600)]);
  Q.cel = 1.05;
  D.szur();
  await Promise.all([say('a4_2'), sleep(3000)]);
  pasek(0.2);
  Q.lampy = 2;
  const traf = await zaklad(
    'a4_q',
    [LAMPKA(0, 14), LAMPKA(40, 36), rys(str('M34 34h52M34 56h52') )],
    ['Pod prostą', 'Pod pochyloną', 'Tak samo'],
    0,
  );
  przyciski('');
  Q.grzej = 1;
  await sleep(2400);
  await werdykt(traf);
  await say('a4_3');
  pasek(0.4);
  Object.assign(Q, { lampy: 1, balwan: 1, snieg: 1, o: 1.05, cel: 1.05, gest: 1, dot: 0 });
  przyciski(`<label class="suwak">${LAMPKA(0, 14)}<input type="range" min="0" max="1" step="0.02" value="0.94" aria-label="Pochylenie latarki">${LAMPKA(40, 36)}</label>`);
  const suw = stage.querySelector('.suwak input');
  suw.oninput = (e) => {
    Q.dot = 1;
    Q.cel = +e.target.value * MAXO;
  };
  Q.ruch = () => {
    suw.value = Math.abs(Q.cel) / MAXO;
  };
  cel('a4_4');
  await S.kiedy(() => Q.snieg <= 0);
  Object.assign(Q, { gest: 0, ruch: null });
  przyciski('');
  D.wygrana();
  S.konfetti();
  await sleep(1000);
  pasek(0.58);
  Object.assign(O, { a: PI / 2, sam: 1, cel: null, gest: 0, dot: 0, cisza: 0 });
  S.scena(orbita());
  await Promise.all([say('a4_5'), sleep(6400)]);
  O.sam = 0;
  for (const [n, id, kat] of [
    [0, 'a4_6', PI],
    [1, 'a4_7', 0],
  ]) {
    pasek(0.68 + n * 0.08);
    if (roznica(O.a, kat) < 0.9) O.cel = O.a - 1.5;
    Object.assign(O, { gest: 1, dot: n, cisza: 0 });
    przyciski(obrotGuzik('Przesuń Ziemię'));
    if (!n) palec('o');
    klik(() => {
      D.klik();
      O.dot = 1;
      O.cel = Math.round(((O.cel ?? O.a) - PI / 6) / (PI / 6)) * (PI / 6);
      O.cisza = 0;
    });
    cel(id);
    await S.kiedy(() => O.cisza > 0.5 && roznica(O.a, kat) < 0.45);
    klik(null);
    przyciski('');
    O.gest = 0;
    D.dobrze();
    S.konfetti();
    await sleep(1100);
  }
  mina('happy tanczy');
  await say('a4_tak');
  mina();
  await koniec(
    'a_zas',
    'a4_zyc',
    [
      rys(`<path d="M10 70h100M10 58h100M10 82h100M22 52v36M46 52v36M70 52v36M94 52v36" stroke="#8fa3ab" stroke-width="2.500"/><ellipse cx="58" cy="70" rx="14" ry="10" fill="#ffc92e"/><rect x="50" y="6" width="16" height="22" rx="4" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/><path d="M46 28h24v30H46z" fill="#ffe28a88"/>`),
      rys(`<path d="M10 70h100M10 58h100M10 82h100M22 52v36M46 52v36M70 52v36M94 52v36" stroke="#8fa3ab" stroke-width="2.500"/><ellipse cx="50" cy="70" rx="38" ry="10" fill="#ffe28a"/><g transform="rotate(50 90 24)"><rect x="82" y="8" width="16" height="22" rx="4" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/></g><path d="M74 26l14 12L88 66 14 66z" fill="#ffe28a66"/>`),
      rys([0, 1, 2].map((i) => `<rect x="${12 + i * 20}" y="16" width="17" height="17" rx="3" fill="#ffc92e"/>`).join('') + [0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 20}" y="54" width="17" height="17" rx="3" fill="#ffe28a"/>`).join('') + str('M84 24h20', '#0b2b36')),
    ],
    0,
    cienie,
  );
}

/* ===== Historie ===== */
const HIST1 = {
  linie: ['x_a1a', 'x_a1b', 'x_a1c', 'x_a1d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 2) {
      niebo(W, H);
      raz('mysl', D.skan);
      ziemia(c, x + 40, 210, 116, -t * 0.7);
      const a = -t * 0.7 - 1.2;
      c.save();
      c.translate(x + 40 + Math.cos(a) * 116, 210 + Math.sin(a) * 116);
      c.rotate(a + PI / 2);
      ludek(c, 0, 4, 86, { w: 'krotkie', u: '#7a1f3d', m: 'o', l: 2.3, p: 2.3 });
      c.restore();
      slonce(c, x - 168, 80, 34);
      pisz(c, '?', x + 166, 74, 84, K.sun);
      return;
    }
    if (k === 3) {
      pokoj('hist-a1', W, H, '#5b4a7a', () => {
        S.rr(x + 60, 40, 120, 130, 60, '#8a4f2a');
        S.rr(x + 68, 48, 104, 122, 52, '#12294a');
        for (let i = 0; i < 9; i++) S.el(x + 80 + ((i * 31) % 80), 66 + ((i * 47) % 92), 2, 2, '#fff');
      });
      ludek(c, x - 96, 366, 150, { w: 'krotkie', u: '#7a1f3d', p: 1.3, m: t > 1.6 ? 'ha' : '', oczy: [1, 0.5] });
      const q = gladko(lin(t, 0.4, 1.4));
      S.rr(x - 26, 250, 200, 14, 4, '#a86c42');
      S.rr(x - 10, 264, 12, 90, 2, '#8a4f2a');
      S.rr(x + 150, 264, 12, 90, 2, '#8a4f2a');
      S.wiel('#8a4f2a', [x - 4, 246], [x + 152, 246], [x + 146, 250 - 74 * q], [x + 2, 250 - 74 * q]);
      S.wiel('#f5e6c8', [x + 4, 242], [x + 144, 242], [x + 138, 246 - 66 * q], [x + 10, 246 - 66 * q]);
      if (q > 0.9) {
        raz('ksiazka', D.szur);
        for (let i = 1; i < 4; i++) {
          c.strokeStyle = '#8a4f2a';
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(x + 74, 210, i * 19, i * 8.6, 0, 0, 2 * PI);
          c.stroke();
        }
        S.el(x + 74, 210, 7, 6, K.or);
      }
      return;
    }
    const a = -PI / 2 - lin(t, 0, k ? 3.4 : 4) * PI,
      wy = -Math.cos(a);
    S.wiel(S.gr(0, 0, 0, 310, '#6fd6f2', wy > 0.25 ? '#e5f8fb' : '#ffc79a'), [0, 0], [W, 0], [W, H], [0, H]);
    slonce(c, x + Math.sin(a) * W * 0.42, 310 - wy * 240, 30);
    S.rr(0, 306, W, 300, 0, '#3fae7b');
    // wieża we Fromborku, uproszczona
    S.rr(x - 186, 170, 86, 150, 4, '#b5573a');
    for (let i = 0; i < 4; i++) S.rr(x - 190 + i * 25, 156, 17, 20, 2, '#b5573a');
    S.rr(x - 154, 210, 22, 34, 11, '#5a2c1d');
    const pat = [Math.sin(a), -1];
    ludek(c, x - 42, 366, 142, { w: 'krotkie', u: '#7a1f3d', p: k ? 0.5 : 2.2, oczy: pat, m: k ? '' : 'o' });
    if (k)
      for (const [i, q] of [44, 100, 156].entries())
        ludek(c, x + q, 366, 104 + (i % 2) * 14, { w: i % 2 ? '' : 'dziecko', u: ['#1e6eeb', '#2f8a4e', '#d97706'][i], m: 'ha', l: 0.5, p: 2.4 + Math.sin(t * 6 + i) * 0.2, oczy: pat });
  },
};
const grek = (c, x, y, h, opcje) => {
  ludek(c, x, y, h, { w: 'peruka', u: '#fdfcf7', ...opcje });
  const j = h / 100;
  S.wiel('#e5e7eb', [x - 13 * j, y - 71 * j], [x + 13 * j, y - 71 * j], [x, y - 44 * j]);
  kreska(c, '#7c3aed', 6 * j, [x - 14 * j, y - 58 * j], [x + 14 * j, y - 24 * j]);
};
const swiatynia = (x, y) => {
  S.wiel('#efe6d0', [x - 92, y - 118], [x + 92, y - 118], [x, y - 164]);
  S.rr(x - 86, y - 118, 172, 12, 1, '#d8ccb0');
  for (let i = 0; i < 5; i++) S.rr(x - 78 + i * 36, y - 106, 14, 100, 2, '#efe6d0');
  S.rr(x - 92, y - 8, 184, 12, 1, '#d8ccb0');
};
const HIST2 = {
  linie: ['x_a2a', 'x_a2b', 'x_a2c', 'x_a2d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    niebo(W, H);
    if (k === 3) {
      S.wiel('#aeb6c2', [0, 300], [W, 290], [W, H], [0, H]);
      for (const [a, b, r] of [
        [-140, 340, 30],
        [20, 366, 40],
        [150, 326, 24],
      ])
        S.el(x + a, b, r, r * 0.3, '#8d95a3');
      ziemia(c, x + 130, 80, 34, t * 0.2);
      const y = 350 - Math.abs(Math.sin(t * 1.8)) * 26;
      ludek(c, x - 60, y, 138, { u: '#fdfcf7', p: 2.2, m: 'ha' });
      kolko(c, x - 60, y - 107, 34, '#d8f0f5', 6);
      S.el(x - 60, y - 107, 32, 32, '#bfeaf544');
      S.wiel('#8d95a3', [x - 34, y - 122], [x - 14, y - 140], [x + 8, y - 128], [x + 6, y - 106], [x - 22, y - 104]);
      robocik(c, x + 70, 356, 104, { m: 'ha', l: 2.3, p: 2.3 });
      return;
    }
    S.rr(0, 312, W, 300, 0, '#6b7f4a');
    swiatynia(x + 104, 318);
    faza(c, x - 120, 74, 34, 2.4);
    if (k === 0) {
      for (const e of [-11, 11]) S.el(x - 116 + e, 68, 3.4, 4.6, K.ink);
      kreska(c, K.ink, 3, [x - 124, 84], [x - 116, 89], [x - 108, 84]);
      for (let i = 0; i < 3; i++) ludek(c, x - 130 + i * 66, 368, 96, { w: i % 2 ? '' : 'krotkie', u: ['#fdfcf7', '#f5d08a', '#cfe3ee'][i], l: 2.4, p: 2.4, oczy: [-0.4, -1] });
      return;
    }
    if (k === 1) {
      grek(c, x - 30, 368, 150, { l: 2.3, m: 'o', oczy: [-1, -1] });
      if (t > 1.2) {
        chmurka(c, x + 70, 92, 40);
        S.wiel('#8d95a3', [x + 38, 108], [x + 46, 78], [x + 72, 66], [x + 98, 80], [x + 104, 108]);
        S.el(x + 64, 92, 7, 5, '#6d7583');
        S.el(x + 86, 98, 5, 4, '#6d7583');
        raz('skala', D.klik);
      }
      return;
    }
    const q = lin(t, 0.6, 4);
    for (let i = 0; i < 3; i++) ludek(c, x + 40 + i * 54, 368, 100, { u: ['#fdfcf7', '#f5d08a', '#cfe3ee'][i], m: 'zle', l: 0.5, p: 2 + Math.sin(t * 9 + i) * 0.4, oczy: [-1, 0] });
    grek(c, x - 20 - q * 130, 368 - Math.abs(Math.sin(t * 7)) * 8, 128, { m: 'zle', oczy: [-1, 0], l: 1, p: 1 });
    S.rr(x - 6 - q * 130, 316, 34, 26, 5, '#a86c42');
  },
};
const HIST3 = {
  linie: ['x_a3a', 'x_a3b', 'x_a3c', 'x_a3d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    niebo(W, H);
    if (k === 0) {
      S.rr(0, 316, W, 300, 0, '#1d5a48');
      S.drzewo(x + 120, 330, 3);
      for (const [a, b] of [
        [96, 160],
        [142, 184],
        [118, 214],
      ])
        S.el(x + a, b, 9, 9, '#ef4444');
      faza(c, x - 70, 76, 38, 2.6);
      ludek(c, x - 20, 366, 146, { w: 'peruka', u: '#1e3a8a', oczy: [-0.7, -1], p: 1.9, m: 'o' });
      const y = Math.min(350, 200 + lin(t, 1.6, 2.2) ** 2 * 150);
      S.el(x + 74, y, 10, 10, '#ef4444');
      if (t > 2.2) raz('pac', D.buch);
      return;
    }
    if (k === 3) {
      raz('huk', () => {
        D.buch();
        S.wstrzas(8);
      });
      robocik(c, x, 356, 210, { m: t < 1.6 ? 'ha' : 'zawrot', l: 2.2, p: 2.2, o: Math.sin(t * 7) * 0.05 });
      for (let i = 0; i < 7; i++) {
        const q = clamp(t * 0.8 - i * 0.05, 0, 1);
        S.el(x + Math.cos(i * 0.9 + 3.2) * q * 170, 110 + Math.sin(i * 0.9 + 3.2) * q * 80, 26 * (1 - q) + 3, 26 * (1 - q) + 3, `rgba(255,255,255,${1 - q})`);
      }
      return;
    }
    // góra wyższa niż chmury
    ziemia(c, x, 560, 260, 0.3);
    S.wiel('#7d8894', [x - 96, 330], [x + 96, 330], [x + 14, 100], [x - 14, 100]);
    S.wiel('#fdfcf7', [x - 32, 150], [x + 32, 150], [x + 14, 100], [x - 14, 100]);
    c.save();
    if (k === 2) c.setLineDash([7, 8]);
    S.el(x - 8, 100, 15, 12, '#8a4f2a');
    S.rr(x - 26, 76, 62, 23, 9, '#3b4a52');
    c.restore();
    for (const [a, b] of [
      [-90, 236],
      [84, 214],
    ])
      chmurka(c, x + a + Math.sin(t + a) * 8, b, 21);
    ludek(c, x - 130, 372, 118, { w: 'peruka', u: '#1e3a8a', p: 2, oczy: [1, -1], m: 'ha' });
    if (k === 2) {
      // to tylko myśl: chmurka wokół całej góry
      kolko(c, x, 170, 176, '#ffffffcc', 5, [12, 12]);
      for (const [a, b, r] of [
        [-108, 268, 9],
        [-120, 288, 6],
      ])
        S.el(x + a, b, r, r, '#fff');
    }
    const q = (t * 0.7) % 1.6;
    if (q < 1) S.el(x + 40 + q * 150, 86 + q * q * 90, 8, 8, '#fdfcf7');
  },
};
const HIST4 = {
  linie: ['x_a4a', 'x_a4b', 'x_a4c', 'x_a4d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 1) {
      niebo(W, H);
      slonce(c, x - 20, 200, 50);
      const q = gladko(lin(t, 0.8, 2.6)),
        dx = 150 - q * 34;
      c.setLineDash([4, 9]);
      kreska(c, '#8fb6e8', 3, [x + 36, 200], [x + dx - 34, 200]);
      c.setLineDash([]);
      ziemia(c, x + dx, 200, 32, t);
      cienKuli(c, x + dx, 200, 32);
      if (t > 2.4) raz('blisko', D.dobrze);
      robocik(c, x - 130, 372, 100, { m: 'o', oczy: [1, -1] });
      return;
    }
    if (k === 3) {
      pokoj('hist-a4', W, H, '#3f4a7a', () => {});
      const o = 0.5 + Math.sin(t * 1.4) * 0.5;
      latarka(c, x + 20, o);
      S.rr(x - 150, PY + 8, 320, 14, 4, '#a86c42');
      robocik(c, x - 130, 372, 118, { oczy: [1, 0], m: 'o' });
      return;
    }
    trawa('hist-a4z', W, H, () => {
      S.wiel(S.gr(0, 0, 0, 300, '#9fb9d0', '#e3edf3'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#fdfcf7', [0, 300], [W, 292], [W, H], [0, H]);
      for (let i = 0; i < 4; i++) S.wiel('#2f6b4a', [x - 190 + i * 118, 304], [x - 150 + i * 118, 304], [x - 170 + i * 118, 214]);
    });
    const dr = Math.sin(t * 34) * 2;
    robocik(c, x + dr, 356, 206, { m: k ? 'o' : '', p: k ? 2.5 : 1.9, l: k ? 2.5 : 0.5, oczy: [0, k ? -1 : 0] });
    S.rr(x - 44 + dr, 254, 88, 17, 8, '#ef4444');
    S.rr(x + 20 + dr, 262, 17, 52, 7, '#ef4444');
    S.el(x + dr, 146, 26, 14, '#fff');
    S.el(x + dr, 134, 17, 12, '#fff');
    if (k) raz('co', D.niewiem);
    for (let i = 0; i < 40; i++) S.el((i * 83 + Math.sin(t + i) * 12 + W) % W, (i * 57 + t * 60) % H, 3.4, 3.4, '#fff');
  },
};

export const KOSMOS = [
  { id: 'a1', nazwa: 'Dzień i noc', poziom: 1, obraz: rys(PILKA(60, 48, 32, '#2f8fd8') + POLCIEN(60, 48, 32) + DOMEK(60, 18) + '<circle cx="14" cy="48" r="11" fill="#ffc92e"/><circle cx="106" cy="34" r="3" fill="#8fa3ab"/><circle cx="104" cy="62" r="2.500" fill="#8fa3ab"/>'), graj: dzienNoc, historia: HIST1 },
  { id: 'a2', nazwa: 'Rogalik', poziom: 2, obraz: TARCZA(ROGALIK), graj: ksiezyc, historia: HIST2 },
  { id: 'a3', nazwa: 'Armata', poziom: 2, obraz: LUK('M66 19a32 32 0 1 1-14 0m-10-3 10 3-5 9', '#5df2a0'), graj: armataN, historia: HIST3 },
  {
    id: 'a4',
    nazwa: 'Lato i zima',
    poziom: 3,
    obraz: rys(PILKA(40, 34, 16, '#ffc92e') + str('M40 8V4M40 64v-4M14 34h-4M70 34h-4M22 16l-3-3M58 16l3-3') + `<g transform="translate(26 14)">${str('M60 26v44M41 37l38 22M79 37 41 59', '#29a6d8')}</g>`),
    graj: poryRoku,
    historia: HIST4,
  },
];
