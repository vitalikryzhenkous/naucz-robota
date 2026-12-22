// Promieniowanie: niewidzialne promienie i zegar z niespokojnych klocków. Rysunek, ruch, przebieg i historia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, napis, mon } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, chmurka, pokoj } from './historie.js';
import { pisz, ile } from './matma.js';
const { K, rnd, clamp } = S;
const PI = Math.PI;

const oczka = (x, y, r, spi, c) => {
  for (const s of [-1, 1]) {
    if (spi) kreska(c, K.ink, 2.5, [x + s * r * 0.4 - 4, y], [x + s * r * 0.4, y + 2], [x + s * r * 0.4 + 4, y]);
    else {
      S.el(x + s * r * 0.4, y - 1, r * 0.24, r * 0.3, '#fff');
      S.el(x + s * r * 0.4, y, r * 0.12, r * 0.16, K.ink);
    }
  }
};
// Znak promieniowania: trzy czarne skrzydła na żółtym.
const znak = (c, x, y, r) => {
  S.wiel(K.ink, [x, y - r * 1.5], [x + r * 1.45, y + r * 1.02], [x - r * 1.45, y + r * 1.02]);
  S.wiel(K.sun, [x, y - r * 1.28], [x + r * 1.24, y + r * 0.9], [x - r * 1.24, y + r * 0.9]);
  c.fillStyle = K.ink;
  for (let i = 0; i < 3; i++) {
    const a = PI / 2 + (i * 2 * PI) / 3;
    c.beginPath();
    c.arc(x, y + r * 0.2, r * 0.56, a - PI / 6, a + PI / 6);
    c.arc(x, y + r * 0.2, r * 0.18, a + PI / 6, a - PI / 6, true);
    c.closePath();
    c.fill();
  }
  S.el(x, y + r * 0.2, r * 0.11, r * 0.11, K.ink);
};
const licznik = (c, x, y, s, moc) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  S.rr(-14, -58, 28, 46, 8, '#94a3ab');
  S.rr(-9, -64, 18, 12, 5, moc > 0.1 ? '#ff5a4a' : '#5b6b75');
  S.rr(-36, -18, 72, 62, 12, K.sun);
  S.rr(-28, -10, 56, 30, 8, '#fdfcf7');
  c.strokeStyle = '#94a3ab';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 18, 21, PI + 0.3, -0.3);
  c.stroke();
  const a = PI + 0.4 + clamp(moc, 0, 1) * (PI - 0.8);
  kreska(c, '#ef4444', 4, [0, 17], [Math.cos(a) * 21, 18 + Math.sin(a) * 21]);
  S.el(-14, 32, 6, 6, K.ink);
  S.el(14, 32, 6, 6, moc > 0.1 ? '#ff5a4a' : '#8a5f05');
  c.restore();
};
/* ===== Niespokojny klocek wyrzuca promień ===== */
const niespokojne = () => {
  let t = 0,
    blysk = 0,
    ost = 0;
  const kl = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) kl.push({ x: -150 + i * 50 + (j % 2) * 24, y: 110 + j * 56, zly: (i + j * 3) % 2 === 0, kiedy: 0 });
  const kolej = kl.filter((k) => k.zly).sort(() => Math.random() - 0.5);
  kolej.forEach((k, i) => {
    k.kiedy = 2 + i * 1.15;
  });
  const prom = [];
  return {
    r: (dt, c, W, H) => {
      t += dt;
      blysk = Math.max(0, blysk - dt * 3);
      S.wiel(S.gr(0, 0, 0, H, '#2b2350', '#15102e'), [0, 0], [W, 0], [W, H], [0, H]);
      const lx = W / 2 + 142;
      for (const k of kl) {
        const blisko = k.zly ? clamp(1 - (k.kiedy - t) / 1.6, 0, 1) : 0,
          x = W / 2 + k.x + (k.zly ? rnd(-1, 1) * (1 + blisko * 5) : 0),
          y = k.y + (k.zly ? rnd(-1, 1) * (1 + blisko * 5) : 0);
        if (k.zly && t > k.kiedy) {
          k.zly = false;
          k.byl = 1;
          prom.push({ x: x, y: y, ox: x, oy: y, q: 0 });
          D.plum();
          S.iskry(x, y, 8, [K.sun, '#fff'], 160);
        }
        S.el(x, y, 23, 23, '#0b2b3688');
        S.el(x, y, 21, 21, k.zly ? K.or : k.byl ? K.mi : '#8fb6d8');
        S.el(x - 7, y - 9, 6, 4, '#ffffff99');
        oczka(x, y, 21, !k.zly, c);
        if (k.zly) kreska(c, K.ink, 2.5, [x - 7, y + 10], [x - 3, y + 7], [x + 1, y + 10], [x + 5, y + 7], [x + 8, y + 10]);
      }
      for (const p of prom) {
        p.q += dt * 1.7;
        const q = Math.min(1, p.q);
        p.x = p.ox + (lx - p.ox) * q;
        p.y = p.oy + (150 - p.oy) * q;
        if (p.q < 1) {
          kreska(c, '#ffc92e66', 6, [p.x, p.y], [p.x + (p.ox - lx) * 0.12, p.y + (p.oy - 150) * 0.12]);
          S.el(p.x, p.y, 7, 7, K.sun);
        } else if (!p.ok) {
          p.ok = 1;
          blysk = 1;
          ost = t;
          D.pik();
        }
      }
      licznik(c, lx, 210, 1.15, blysk);
      if (ost && t - ost < 0.7) pisz(c, 'pik!', lx, 118 - (t - ost) * 20, 30, K.sun);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
/* ===== Trzy mury ===== */
const MUR = { leci: 0, t: 0 };
const mury = () => ({
  r: (dt, c, W, H) => {
    MUR.t += dt;
    S.wiel(S.gr(0, 0, 0, H, '#2b2350', '#15102e'), [0, 0], [W, 0], [W, H], [0, H]);
    const x = W / 2,
      M = [x - 56, x + 34, x + 128],
      T = [88, 196, 304],
      kol = [K.sun, K.sk, K.pi];
    S.rr(M[0] - 3, 34, 6, 324, 1, '#fdfcf7');
    S.rr(M[1] - 7, 34, 14, 324, 2, '#b8c4c9');
    S.rr(M[1] - 4, 34, 3, 324, 0, '#e5eef2');
    S.rr(M[2] - 24, 34, 48, 324, 5, '#56616b');
    for (let i = 0; i < 6; i++) S.rr(M[2] - 20, 40 + i * 54, 40, 46, 4, '#6b7883');
    ['kartka', 'blacha', 'ołów'].forEach((n, i) => pisz(c, n, M[i], 380, 19));
    T.forEach((y, i) => {
      const s = 24 + i * 3;
      S.el(x - 158, y, s, s, kol[i]);
      oczka(x - 158, y - 3, s, false, c);
      kreska(c, K.ink, 3, [x - 165, y + 10], [x - 151, y + 10]);
      if (i === 2) for (const e of [-1, 1]) kreska(c, kol[2], 9, [x - 158 + e * 22, y], [x - 158 + e * 40, y - 4], [x - 158 + e * 36, y - 24]);
      const kon = M[i] - [3, 7, 24][i] + (i === 2 ? 26 : 0);
      if (!MUR.leci) return;
      for (let n = 0; n < 5; n++) {
        const q = (MUR.t * 0.5 + n / 5) % 1,
          px = x - 120 + q * 330;
        if (MUR.t < n * 0.4 || px > kon) continue;
        if (i === 2) kreska(c, kol[2], 4, ...Array.from({ length: 9 }, (_, k) => [Math.min(px - k * 4, kon), y + Math.sin((px - k * 4) / 5) * 7]));
        else S.el(px, y, i ? 5 : 9, i ? 5 : 9, kol[i]);
        if (kon - px < 6) S.iskry(kon, y, 2, [kol[i]], 90);
      }
      if (MUR.t > 2.6) {
        c.strokeStyle = K.mi;
        c.lineWidth = 6;
        c.beginPath();
        c.arc(M[i], y, 26 + Math.sin(MUR.t * 5) * 2, 0, 7);
        c.stroke();
      }
    });
  },
  oko: () => [S.szer() / 2, 200],
});
/* ===== Szukanie licznikiem ===== */
const P = { x: 0, ile: 4, gdzie: 0, moc: 0, odkryte: 0, dot: 0 };
const pudX = (i) => S.szer() / 2 + (i - (P.ile - 1) / 2) * Math.min(130, (S.szer() - 20) / P.ile);
const szukanie = () => ({
  ta: 'none',
  r: (dt, c, W, H) => {
    S.pracownia();
    const s = Math.min(1, (W - 20) / P.ile / 104);
    if (!P.dot && !S.spok) P.x = W / 2 + Math.sin(performance.now() / 900) * W * 0.3; // sam pokazuje, jak jeździć
    P.moc = Math.max(0, P.moc - dt * 4);
    const d = (P.x - pudX(P.gdzie)) / (pudX(1) - pudX(0));
    if (Math.random() < dt * (0.7 + 22 * Math.exp(-d * d * 2.2))) {
      P.moc = Math.min(1, P.moc + 0.4);
      D.pik();
      P.b = { x: P.x + rnd(-16, 16), t: 0.4 };
    }
    for (let i = 0; i < P.ile; i++) {
      const x = pudX(i),
        o = P.odkryte && i === P.gdzie;
      S.el(x, 344, 50 * s, 9, '#7a3d1c55');
      if (o) {
        for (let k = 0; k < 10; k++) {
          const q = (performance.now() / 700 + k / 10) % 1,
            a = PI + (k / 9) * PI;
          S.el(x + Math.cos(a) * (30 + q * 90), 280 + Math.sin(a) * (20 + q * 80), 5, 5, `rgba(255,201,46,${1 - q})`);
        }
        S.el(x, 268, 26 * s, 22 * s, K.or);
        oczka(x, 266, 22 * s, false, c);
      }
      S.rr(x - 44 * s, 282, 88 * s, 60, 5, '#c98f4e');
      S.rr(x - 44 * s, 282, 88 * s, 9, 3, '#a86c42');
      S.rr(x - 7 * s, 291, 14 * s, 51, 0, '#e8c28d');
      if (!o) S.rr(x - 48 * s, 272, 96 * s, 16, 4, '#dba566');
      pisz(c, i + 1, x, 320, 26);
    }
    licznik(c, P.x, 190, 1.1, P.moc);
    if (P.b && (P.b.t -= dt) > 0) pisz(c, 'pik!', P.b.x, 104 + P.b.t * 20, 26, K.sun);
    if (!P.dot && !S.spok) S.dlon(P.x + 4, 226);
  },
  oko: () => [P.x, 190],
  d: (p) => {
    P.dot = 1;
    P.x = clamp(p.x, 30, S.szer() - 30);
  },
  m: (p) => {
    if (p.na || P.dot) {
      P.dot = 1;
      P.x = clamp(p.x, 30, S.szer() - 30);
    }
  },
});
const banan = () => {
  let t = 0,
    moc = 0,
    n = 1.2;
  return {
    r: (dt, c, W) => {
      t += dt;
      moc = Math.max(0, moc - dt * 3);
      S.pracownia();
      if (t > n) {
        n = t + 2.6;
        moc = 0.5;
        D.pik();
      }
      const x = W / 2 - 60;
      c.save();
      c.translate(x, 262);
      c.rotate(Math.sin(t * 2) * 0.05);
      c.fillStyle = K.sun;
      c.strokeStyle = K.ink;
      c.lineWidth = 3.5;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-84, -44);
      c.quadraticCurveTo(-50, 58, 62, 36);
      c.quadraticCurveTo(84, 26, 78, 12);
      c.quadraticCurveTo(-8, 20, -64, -50);
      c.closePath();
      c.fill();
      c.stroke();
      S.rr(-88, -62, 22, 18, 4, '#8a5f05');
      oczka(-6, 14, 22, false, c);
      c.beginPath();
      c.arc(-6, 24, 8, 0.3, PI - 0.3);
      c.stroke();
      c.restore();
      licznik(c, W / 2 + 110, 240, 1.25, moc);
      if (moc > 0.05) pisz(c, 'pik', W / 2 + 110, 140, 28, K.sun);
    },
    oko: () => [S.szer() / 2, 240],
  };
};
/* ===== Uciekaj: im dalej, tym ciszej ===== */
const O = { x: 0, cel: 0, spokoj: 0, moc: 0 };
const zrodlo = () => 58;
const cicho = () => S.szer() - 92;
const odsun = (gest) => ({
  ta: 'none',
  r: (dt, c, W, H) => {
    S.pracownia();
    const x0 = zrodlo(),
      d = (O.x - x0) / (cicho() - x0);
    O.moc = Math.max(0, O.moc - dt * 4);
    if (Math.random() < dt * 22 * clamp(1.15 - d, 0.02, 1) ** 2) {
      O.moc = Math.min(1, O.moc + 0.4);
      D.pik();
    }
    // promienie rozlatują się na boki, więc daleko jest ich mało
    for (let i = 0; i < 46; i++) {
      const q = (performance.now() / 1700 + i * 0.137) % 1,
        a = -PI / 2 + ((i * 0.618) % 1) * PI,
        r = 30 + q * W;
      const y = 262 + Math.sin(a) * r;
      if (y < 336) S.el(x0 + Math.cos(a) * r, y, 5, 5, `rgba(255,201,46,${clamp(1.1 - q * 1.3, 0, 1)})`);
    }
    S.el(x0, 338, 46, 9, '#7a3d1c66');
    S.rr(x0 - 36, 236, 72, 102, 10, K.sun);
    for (const y of [244, 322]) S.rr(x0 - 40, y, 80, 9, 4, '#d9a400');
    znak(c, x0, 292, 21);
    robocik(c, O.x, 340, 128, { m: d > 0.97 ? 'ha' : d > 0.5 ? '' : 'o', l: 0.5, p: 1.2, oczy: [-1, 0] });
    licznik(c, O.x + 46, 262, 0.7, O.moc);
    // słupek: czerwono blisko, zielono daleko
    const m = clamp(1 - d, 0, 1);
    S.rr(O.x - 34, 178, 68, 15, 7, K.ink);
    S.rr(O.x - 31, 181, 6 + 56 * m, 9, 4, m > 0.55 ? '#ef4444' : m > 0.12 ? K.sun : K.mi);
    O.spokoj = d > 0.97 ? O.spokoj + dt : 0;
    if (gest && d < 0.4 && !O.dot && !S.spok) S.dlon(O.x + 10 + ((performance.now() / 14) % 90), 268, 0.9);
  },
  oko: () => [O.x, 220],
  d: (p) => {
    O.na = Math.abs(p.x - O.x) < 70;
  },
  m: (p) => {
    if (!O.na || !p.na) return;
    O.dot = 1;
    O.x = clamp(p.x, zrodlo() + 84, cicho() + 20);
  },
  u: () => {
    O.na = 0;
  },
});
const ostroznie = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
      znak(c, W / 2, 120 + Math.sin(t * 2) * 3, 66);
      const kr = [
        (x) => {
          S.dlon(x - 2, 282);
          c.strokeStyle = '#ef4444';
          c.lineWidth = 9;
          c.beginPath();
          c.arc(x, 308, 46, 0, 7);
          c.moveTo(x - 32, 276);
          c.lineTo(x + 32, 340);
          c.stroke();
        },
        (x) => {
          robocik(c, x + ((t * 26) % 24) - 10, 354, 84, { l: Math.sin(t * 8), p: -Math.sin(t * 8), oczy: [1, 0] });
          S.strz(x + 26, 250, 30, 0, K.mi);
        },
        (x) => {
          ludek(c, x + 18, 354, 104, { w: 'krotkie', u: '#0e7490', p: 1.8 });
          robocik(c, x - 32, 354, 66, { m: 'ha', p: 1.9 });
        },
      ];
      kr.forEach((f, i) => t > 0.8 + i * 0.9 && f(W / 2 + (i - 1) * 124));
    },
    oko: () => [S.szer() / 2, 140],
  };
};
/* z życia: zdjęcie rentgenowskie */
const rentgen = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel('#0a1220', [0, 0], [W, 0], [W, H], [0, H]);
      const x = W / 2,
        q = clamp(t / 3, 0, 1),
        yq = 30 + q * 340;
      S.rr(x - 128, 24, 256, 352, 16, '#122a44');
      const palce = [
        [-66, 178, -0.42, 70],
        [-34, 140, -0.14, 92],
        [0, 130, 0, 100],
        [34, 140, 0.14, 90],
        [78, 226, 0.85, 66],
      ];
      const reka = (k, g) => {
        S.rr(x - 58 - g, 196 - g, 116 + 2 * g, 124 + 2 * g, 34, k);
        S.rr(x - 34 - g, 290, 68 + 2 * g, 86, 14, k);
        for (const [a, b, o, l] of palce) {
          c.save();
          c.translate(x + a * 0.72, b + 86);
          c.rotate(o);
          S.rr(-14 - g, -l - 12, 28 + 2 * g, l + 40, 15, k);
          c.restore();
        }
      };
      c.save();
      c.beginPath();
      c.rect(0, 0, W, yq);
      c.clip();
      reka('#3f6d95', 0);
      for (const [a, b, o, l] of palce) {
        c.save();
        c.translate(x + a * 0.72, b + 86);
        c.rotate(o);
        for (let i = 0; i < 3; i++) {
          const h = l / 3;
          S.rr(-5, -l + i * h, 10, h - 5, 5, '#eaf6ff');
        }
        S.rr(-5, 4, 10, 46, 5, '#d5eafa');
        c.restore();
      }
      for (let i = 0; i < 6; i++) S.el(x - 24 + (i % 3) * 24, 308 + Math.floor(i / 3) * 17, 11, 8, '#d5eafa');
      S.rr(x - 20, 340, 14, 40, 5, '#eaf6ff');
      S.rr(x + 6, 340, 14, 40, 5, '#eaf6ff');
      c.restore();
      c.save();
      c.beginPath();
      c.rect(0, yq, W, H);
      c.clip();
      reka('#ffd9b8', 0);
      c.restore();
      if (q < 1) S.rr(x - 128, yq - 3, 256, 6, 3, K.mi);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const LAT = '<rect x="4" y="34" width="28" height="18" rx="4" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/><path d="M32 30l12-6v38l-12-6z" fill="#94a3ab" stroke="#0b2b36" stroke-width="3"/>';
async function promienie(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec } = L;
  S.scena(niespokojne());
  await Promise.all([say('g3_1'), sleep(4200)]);
  await Promise.all([say('g3_2'), sleep(4200)]);
  pasek(0.2);
  Object.assign(MUR, { leci: 0, t: 0 });
  S.scena(mury());
  const traf = await zaklad(
    'g3_q',
    [
      rys('<rect x="56" y="10" width="7" height="70" fill="#fff" stroke="#0b2b36" stroke-width="3"/>'),
      rys('<rect x="50" y="10" width="18" height="70" rx="2" fill="#b8c4c9" stroke="#0b2b36" stroke-width="3"/>'),
      rys('<rect x="34" y="10" width="52" height="70" rx="5" fill="#56616b" stroke="#0b2b36" stroke-width="3"/><path d="M34 34h52M34 57h52" stroke="#8b98a3" stroke-width="4"/>'),
    ],
    ['Kartka', 'Blacha', 'Gruby ołów'],
    2,
  );
  przyciski('');
  Object.assign(MUR, { leci: 1, t: 0 });
  await sleep(3000);
  await werdykt(traf);
  await say('g3_3');
  // gdzie się schowały?
  for (const [n, ileP] of [4, 5].entries()) {
    pasek(0.4 + n * 0.13);
    Object.assign(P, { ile: ileP, gdzie: Math.floor(Math.random() * ileP), odkryte: 0, dot: n, x: S.szer() / 2, moc: 0, b: null });
    S.scena(szukanie());
    przyciski(Array.from({ length: ileP }, (_, i) => `<button class="btn go nr" data-v="${i}" aria-label="Pudełko ${i + 1}">${i + 1}</button>`).join(''));
    let dobrze = 0;
    klik((v) => {
      if (+v === P.gdzie) dobrze = 1;
      else {
        D.niewiem();
        say('g3_nie');
      }
    });
    cel('g3_4');
    await S.kiedy(() => dobrze);
    klik(null);
    przyciski('');
    P.odkryte = 1;
    S.konfetti();
    D.wygrana();
    mina('happy tanczy');
    await say('g3_tak');
    mina();
    if (!n) {
      S.scena(banan());
      await Promise.all([say('g3_ban'), sleep(3400)]);
    }
  }
  pasek(0.7);
  Object.assign(O, { x: zrodlo() + 92, spokoj: 0, moc: 0, dot: 0, na: 0 });
  S.scena(odsun(true));
  przyciski(`<button class="btn go" data-v="r" aria-label="Odsuń dalej"><svg viewBox="0 0 34 30">${str('M6 15h22m-9-9 9 9-9 9')}</svg></button>`);
  palec('r');
  klik(() => {
    O.dot = 1;
    O.x = Math.min(O.x + (cicho() - zrodlo()) / 6, cicho() + 8);
  });
  cel('g3_5');
  await S.kiedy(() => O.spokoj > 0.7);
  klik(null);
  przyciski('');
  D.dobrze();
  S.konfetti();
  await sleep(700);
  S.scena(ostroznie());
  await Promise.all([say('g3_znak'), sleep(4600)]);
  await koniec(
    'g_zas',
    'g3_zyc',
    [
      rys(LAT + '<path d="M46 26l58-20v74L46 60z" fill="#ffe28a"/><rect x="106" y="4" width="8" height="80" fill="#8fa3ab"/>'),
      rys(
        LAT +
          '<path d="M46 26l22-6v46l-22-6z" fill="#ffe28a"/><rect x="68" y="12" width="6" height="62" fill="#fff" stroke="#0b2b36" stroke-width="3"/><path d="M76 24l28-6v50l-28-6z" fill="#ffe28a77"/><rect x="106" y="4" width="8" height="80" fill="#8fa3ab"/>',
      ),
      rys(
        LAT +
          '<path d="M46 26l22-6v46l-22-6z" fill="#ffe28a"/><rect x="68" y="12" width="20" height="62" rx="3" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/><rect x="106" y="4" width="8" height="80" fill="#8fa3ab"/>' +
          napis('?', 98, 54, 24, '#c2410c'),
      ),
    ],
    0,
    rentgen,
  );
}

/* ===== Zegar z monet: za każdym razem znika połowa ===== */
const Z = { m: [], tik: 0, w: 0, faza: 0, t: 0 };
const ILEZ = 4;
const ukladM = () => {
  const zyje = Z.m.filter((m) => !m.nie),
    kol = Math.ceil(Math.sqrt(zyje.length));
  zyje.forEach((m, i) => {
    m.tx = -72 + ((i % kol) - (Math.min(kol, zyje.length) - 1) / 2) * 50;
    m.ty = 186 + (Math.floor(i / kol) - (Math.ceil(zyje.length / kol) - 1) / 2) * 50;
  });
};
const wysyp = (n) => {
  Object.assign(Z, { tik: 0, w: 0, faza: 0, t: 0 });
  Z.m = Array.from({ length: n }, () => ({ x: rnd(-150, 10), y: -30, o: 0, nie: 0, r: 1 }));
  ukladM();
};
const zyjeM = () => Z.m.filter((m) => !m.nie).length;
const potrzasnij = () => {
  const z = Z.m
    .filter((m) => !m.nie)
    .map((m) => [Math.random(), m])
    .sort((a, b) => a[0] - b[0]);
  z.slice(Math.ceil(z.length / 2)).forEach(([, m]) => {
    m.znika = 1;
  });
  Object.assign(Z, { faza: 1, t: 0 });
  D.brzek();
  return S.kiedy(() => !Z.faza);
};
const moneta = (c, x, y, r, sciska, reszka) => {
  S.el(x, y + 4, r * sciska, r, '#7a4a00');
  S.el(x, y, r * sciska, r, reszka ? '#9db4c0' : K.sun);
  S.el(x, y, r * 0.78 * sciska, r * 0.78, reszka ? '#c6d5da' : '#ffe28a');
  if (sciska < 0.6) return;
  if (reszka) kreska(c, '#5b6b75', 4, [x - 7, y - 7], [x + 7, y + 7], [x, y], [x + 7, y - 7], [x - 7, y + 7]);
  else S.wiel('#8a5f05', [x - 12, y - 4], [x - 3, y - 2], [x, y - 10], [x + 3, y - 2], [x + 12, y - 4], [x + 4, y + 9], [x - 4, y + 9]);
};
const zegar = (c, x, y, r, w, n = ILEZ) => {
  S.el(x, y, r * 1.14, r * 1.14, K.or);
  S.el(x, y, r, r, '#fdfcf7');
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (i * 2 * PI) / n;
    if (w > i) {
      c.fillStyle = '#5df2a0aa';
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, r * 0.92, a, a + ((2 * PI) / n) * clamp(w - i, 0, 1));
      c.fill();
    }
    kreska(c, K.ink, 5, [x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76], [x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94]);
  }
  const a = -PI / 2 + (w * 2 * PI) / n;
  kreska(c, '#ef4444', 6, [x, y], [x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66]);
  S.el(x, y, 6, 6, K.ink);
};
const monety = () => ({
  r: (dt, c, W) => {
    S.pracownia();
    const x = W / 2;
    Z.w += (Z.tik - Z.w) * Math.min(1, dt * 5);
    S.rr(x - 186, 70, 228, 232, 22, '#8a4f2a');
    S.rr(x - 176, 80, 208, 212, 16, '#0e6b57');
    if (Z.faza) {
      Z.t += dt;
      if (Z.faza === 1 && Z.t > 1) {
        Object.assign(Z, { faza: 2, t: 0 });
        D.buch();
      }
      if (Z.faza === 2 && Z.t > 1) {
        for (const m of Z.m)
          if (m.znika && !m.nie) {
            m.nie = 1;
            S.iskry(x + m.x, m.y, 6, ['#c6d5da', '#fff'], 130);
          }
        D.plum();
        Z.tik++;
        D.klik();
        ukladM();
        Z.faza = 0;
      }
    }
    for (const m of Z.m) {
      if (m.nie) {
        m.r = Math.max(0, m.r - dt * 4);
        if (!m.r) continue;
      }
      const trz = Z.faza === 1,
        e = Math.min(1, dt * 8);
      m.x += ((m.tx || 0) - m.x) * e + (trz ? rnd(-6, 6) : 0);
      m.y += ((m.ty || 0) - m.y) * e + (trz ? rnd(-6, 6) : 0);
      moneta(c, x + m.x, m.y, 21 * m.r, trz ? Math.abs(Math.cos(performance.now() / 60 + m.tx)) * 0.9 + 0.1 : 1, Z.faza === 2 && m.znika);
    }
    pisz(c, zyjeM(), x - 72, 332, 44, K.sun);
    zegar(c, x + 122, 170, 54, Z.w);
    if (Z.tik) pisz(c, Z.tik, x + 122, 266, 40, K.mi);
  },
  oko: () => [S.szer() / 2 - 70, 200],
});
/* Kość mamuta: 16 miejsc, ile klocków jeszcze zostało */
const B = { zost: 4, pok: 0, w: 0, tik: 0 };
const kosc = () => ({
  r: (dt, c, W) => {
    S.pracownia();
    const x = W / 2;
    B.w += (B.tik - B.w) * Math.min(1, dt * 5);
    const k = '#f5e6c8';
    for (const s of [-1, 1]) for (const q of [-1, 1]) S.el(x + s * 158, 262 + q * 26, 32, 32, k);
    S.rr(x - 164, 226, 328, 72, 26, k);
    S.rr(x - 140, 232, 280, 10, 5, '#fff8e6');
    for (let i = 0; i < 16; i++) {
      const a = x - 126 + (i % 8) * 36,
        b = 246 + Math.floor(i / 8) * 32,
        jest = i < B.pok;
      if (jest) {
        const j = i < B.zost ? 1.2 : 0;
        S.el(a + rnd(-j, j), b + rnd(-j, j), 12, 12, i < B.zost ? K.or : '#fbb58c');
        oczka(a, b, 11, false, c);
      } else {
        c.strokeStyle = '#b79f73';
        c.lineWidth = 2.5;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.arc(a, b, 11, 0, 7);
        c.stroke();
        c.setLineDash([]);
      }
    }
    pisz(c, B.pok, x - 90, 130, 66, K.or);
    zegar(c, x + 84, 122, 56, B.w);
    if (B.tik) pisz(c, B.tik, x + 84, 122, 40, K.mi);
  },
  oko: () => [S.szer() / 2, 250],
});
const cofnij = async (L) => {
  const nr = (B.nr = (B.nr || 0) + 1);
  B.pok = 16;
  B.tik = 0;
  await L.sleep(800);
  while (B.pok > B.zost && nr === B.nr) {
    B.pok /= 2;
    B.tik++;
    D.plum();
    await L.sleep(1000);
  }
};
const mamut = (c, x, y, s, t = 0) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  for (const q of [-52, -24, 22, 46]) S.rr(q, -44, 22, 46, 6, '#6d3d1f');
  S.el(0, -78, 76, 50, '#8a4f2a');
  S.el(-30, -112, 34, 26, '#8a4f2a');
  S.el(-74, -100, 36, 38, '#9a5b32');
  S.el(-70, -134, 20, 14, '#6d3d1f');
  S.el(-50, -96, 15, 22, '#7a4526', 0.2);
  for (let i = 0; i < 8; i++) S.wiel('#6d3d1f', [-60 + i * 18, -44], [-44 + i * 18, -44], [-52 + i * 18, -26]);
  c.strokeStyle = '#9a5b32';
  c.lineWidth = 17;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-100, -88);
  c.quadraticCurveTo(-122, -50, -112, -18 + Math.sin(t * 2) * 4);
  c.stroke();
  c.strokeStyle = '#fff8e6';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(-84, -72);
  c.quadraticCurveTo(-96, -26, -140, -48);
  c.stroke();
  S.el(-86, -106, 5, 6, '#fff');
  S.el(-87, -105, 3, 4, K.ink);
  c.restore();
};
const piramidy = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel(S.gr(0, 0, 0, 300, '#6fd6f2', '#ffeec2'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#e9b95a', [0, 300], [W, 300], [W, H], [0, H]);
      for (const [a, s] of [
        [-120, 1],
        [30, 0.7],
      ]) {
        const x = W / 2 + a,
          h = 170 * s;
        S.wiel('#d9a040', [x - h * 0.8, 310], [x + h * 0.8, 310], [x, 310 - h]);
        S.wiel('#b87f2a', [x + h * 0.15, 310], [x + h * 0.8, 310], [x, 310 - h]);
      }
      const q = clamp(t / 4, 0, 1);
      zegar(c, W / 2 + 116, 150, 62, q, 1);
      robocik(c, W / 2 + 116, 372, 104, { m: q === 1 ? 'ha' : 'o', oczy: [0, -1] });
    },
    oko: () => [S.szer() / 2 + 100, 150],
  };
};
const mamucik = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.tlo('snieg', () => {
        S.wiel(S.gr(0, 0, 0, 300, '#9fdcf5', '#effbfd'), [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel('#cfe3ee', [0, 290], [W * 0.2, 190], [W * 0.4, 290], [W * 0.62, 170], [W * 0.86, 290], [W, 240], [W, H], [0, H]);
        S.wiel('#fdfcf7', [0, 300], [W, 300], [W, H], [0, H]);
      });
      mamut(c, W / 2 + 20 + Math.sin(t) * 6, 344, 1.25, t);
      zegar(c, W / 2 + 142, 88, 46, (t * 0.5) % 4);
      for (let i = 0; i < 26; i++) S.el((i * 83 + t * 12) % W, (i * 57 + t * 40) % H, 3, 3, '#fff');
    },
    oko: () => [S.szer() / 2 - 60, 220],
  };
};
async function zegarek(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, wybor, koniec, palec } = L;
  wysyp(16);
  S.scena(monety());
  await say('g4_1');
  await sleep(200);
  await potrzasnij();
  await sleep(500);
  await say('g4_2');
  await sleep(300);
  pasek(0.2);
  const traf = await zaklad('g4_q', [rys(napis('8', 60, 64, 54)), rys(napis('4', 60, 64, 54)), rys(napis('0', 60, 64, 54))], ['Wszystkie osiem', 'Cztery', 'Żadna'], 1);
  przyciski('');
  await potrzasnij();
  await sleep(500);
  await werdykt(traf);
  await say('g4_3');
  pasek(0.38);
  wysyp(16);
  cel('g4_4');
  while (zyjeM() > 1) {
    przyciski(
      `<button class="btn ow" data-v="p">${rys('<rect x="26" y="30" width="68" height="46" rx="12" fill="#8a4f2a" stroke="#0b2b36" stroke-width="4"/>' + mon(48, 48, 12) + mon(72, 54, 12) + str('M14 34q-6 14 0 28M106 34q6 14 0 28'))}Potrząśnij!</button>`,
    );
    if (!Z.tik) palec('p');
    await wybor();
    L.zamroz();
    await potrzasnij();
  }
  przyciski('');
  S.konfetti();
  D.wygrana();
  mina('happy');
  await sleep(900);
  mina();
  for (const [n, zost, id, opcje, ok] of [
    [0, 4, 'g4_5', [1, 2, 3], 2],
    [1, 2, 'g4_7', [2, 3, 4], 3],
  ]) {
    pasek(0.52 + n * 0.14);
    Object.assign(B, { zost, pok: zost, w: 0, tik: 0, nr: (B.nr || 0) + 1 });
    S.scena(kosc());
    await ile(L, id, opcje, ok, () => {
      say('g4_nie');
      cofnij(L);
    });
    L.zamroz();
    D.dobrze();
    if (!n) await Promise.all([cofnij(L), say('g4_6')]);
    else await cofnij(L);
    przyciski('');
    S.konfetti();
    if (n) {
      mina('szok tanczy');
      await say('g4_tak');
      mina();
    } else await sleep(500);
  }
  S.scena(piramidy());
  await Promise.all([say('g4_8'), sleep(4400)]);
  await koniec(
    'g_zas',
    'g4_zyc',
    [
      rys([0, 1, 2, 3, 4, 5, 6, 7].map((i) => mon(24 + (i % 4) * 24, 34 + Math.floor(i / 4) * 24, 10)).join('')),
      rys('<path d="M28 34h64l-8 46H36z" fill="#29d3ff" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/>' + mon(50, 22, 10) + mon(72, 16, 10) + str('M14 40q-6 14 0 28M106 40q6 14 0 28')),
      rys(mon(26, 34) + mon(50, 34) + mon(26, 58) + mon(50, 58) + str('M72 46h34m-9-9 9 9-9 9', '#ef4444')),
    ],
    0,
    mamucik,
  );
}

/* ===== Historie ===== */
const kamyk = (x, y, r, k = '#7d8b6a') => {
  S.wiel(k, [x - r, y + r * 0.5], [x - r * 0.7, y - r * 0.4], [x, y - r * 0.8], [x + r * 0.8, y - r * 0.3], [x + r, y + r * 0.5]);
  S.wiel('#a8b88e', [x - r * 0.7, y - r * 0.4], [x, y - r * 0.8], [x - r * 0.1, y - r * 0.1]);
};
const HIST3 = {
  linie: ['x_g3a', 'x_g3b', 'x_g3c', 'x_g3d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    const noc = k === 3;
    pokoj(noc ? 'hist-g3n' : 'hist-g3', W, H, noc ? '#231c44' : '#c9b79a', () => {
      if (noc) return;
      S.rr(x - 180, 40, 150, 140, 6, '#8a4f2a');
      S.rr(x - 170, 50, 130, 120, 3, '#9fb4bf');
    });
    if (!noc) {
      c.save();
      c.beginPath();
      c.rect(x - 170, 50, 130, 120);
      c.clip();
      S.el(x - 100, 100, 24, 24, K.sun);
      for (let i = 0; i < 3; i++) {
        const d = clamp(k ? 1 : t * 0.7 - i * 0.3, 0, 1);
        S.el(x - 230 + d * 120 + i * 24 + Math.sin(t + i) * 4, 92 + i * 14, 48, 24, i % 2 ? '#7f929d' : '#94a7b2');
      }
      if (k > 0) for (let i = 0; i < 14; i++) S.rr(x - 168 + ((i * 37) % 128), 60 + ((i * 41 + t * 160) % 116), 3, 12, 1, '#5b7f94');
      c.restore();
      S.rr(x - 105, 50, 6, 120, 0, '#8a4f2a');
    }
    // biurko z szufladą
    const wys = k === 1 ? 1 - lin(t, 2.4, 3) : k === 2 ? lin(t, 1, 1.6) : 0;
    S.rr(x - 20, 252, 210, 16, 4, noc ? '#6d3d1f' : '#a86c42');
    S.rr(x - 8, 268, 186, 78, 3, noc ? '#4f2c17' : '#8a4f2a');
    if (wys || k === 1 || k === 2) {
      const g = wys * 34;
      S.rr(x + 14, 280 + g * 0.2, 142, 34 + g * 0.6, 4, '#3b2412');
      if (wys > 0.2) {
        S.rr(x + 28, 278 + g * 0.3, 114, 20 * wys, 2, '#fdfcf7');
        if (k === 1) [48, 82, 118].forEach((a) => kamyk(x + a, 284 + g * 0.3, 13));
        else
          [48, 82, 118].forEach((a) => {
            S.el(x + a, 288 + g * 0.3, 15 * wys, 6 * wys, K.ink);
          });
      }
      S.rr(x + 14, 292 + g, 142, 28, 4, '#c08a50');
      S.el(x + 85, 306 + g, 7, 7, K.sun);
      if (k === 1 && t > 2.9) raz('zam', D.buch);
      if (k === 2 && t > 1) raz('otw', D.szur);
    } else S.rr(x + 14, 292, 142, 28, 4, noc ? '#6d3d1f' : '#c08a50');
    if (k === 0) [40, 78, 116].forEach((a) => kamyk(x + a, 244, 15));
    if (k === 2 && t > 2) {
      raz('blysk', () => {
        D.dobrze();
        S.iskry(x + 85, 200, 24);
      });
      S.rr(x + 26, 110, 122, 90, 5, '#fdfcf7');
      S.rr(x + 32, 116, 110, 78, 3, '#d9d2c0');
      [56, 86, 118].forEach((a, i) => S.el(x + a, 152 + (i % 2) * 14, 14, 11, '#2b2b2b'));
    }
    if (noc) {
      [40, 85, 130].forEach((a, i) => {
        for (let n = 0; n < 8; n++) {
          const q = (t * 0.7 + n / 8 + i * 0.2) % 1,
            f = PI + ((n + 0.5) / 8) * PI;
          S.el(x + a + Math.cos(f) * q * 130, 240 + Math.sin(f) * q * 150, 5, 5, `rgba(255,201,46,${1 - q})`);
        }
        kamyk(x + a, 244, 16, '#9bc46a');
      });
      if (Math.floor(t * 4) !== Math.floor((t - 0.017) * 4) && t % 1 < 0.5) D.pik();
    }
    ludek(c, x - 80, 366, 132, {
      w: 'krotkie',
      u: '#374151',
      m: k === 0 ? 'zle' : k === 2 && t > 2 ? 'o' : '',
      p: k === 1 ? 1.5 : k === 2 && t > 2 ? 2.5 : 0.6,
      l: k === 2 && t > 2 ? 2.5 : 0.5,
      oczy: [k === 0 ? -0.4 : 1, k === 0 ? -1 : 0.4],
    });
  },
};
const deska = (c, x, y, w, o = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  S.rr(-w / 2, -13, w, 26, 5, '#b27a45');
  kreska(c, '#8a5a34', 2.5, [-w / 2 + 8, -4], [w / 2 - 12, -5]);
  kreska(c, '#8a5a34', 2.5, [-w / 2 + 14, 5], [w / 2 - 8, 4]);
  S.el(w * 0.12, 0, 8, 5, '#8a5a34');
  c.restore();
};
const HIST4 = {
  linie: ['x_g4a', 'x_g4b', 'x_g4c', 'x_g4d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 2) {
      S.tlo('hist-g4n', () => {
        S.wiel(S.gr(0, 0, 0, 260, '#ffd38a', '#fff1cf'), [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel('#d9a040', [x + 60, 262], [x + 196, 262], [x + 128, 150]);
        S.wiel('#e9b95a', [0, 256], [W, 256], [W, 290], [0, 290]);
        S.wiel('#29a6d8', [0, 286], [W, 286], [W, H], [0, H]);
      });
      const a = x - 40 + Math.sin(t) * 14,
        b = 292 + Math.sin(t * 2) * 3;
      S.wiel('#8a4f2a', [a - 150, b - 40], [a - 100, b - 6], [a + 90, b - 6], [a + 140, b - 46], [a + 96, b + 26], [a - 104, b + 26]);
      kreska(c, '#6d3d1f', 7, [a, b - 6], [a, b - 170]);
      S.wiel('#fdfcf7', [a - 64, b - 164], [a + 64, b - 164], [a + 76, b - 56], [a - 76, b - 56]);
      for (let i = 0; i < 3; i++) S.wiel(K.or, [a - 66 - i * 3, b - 146 + i * 32], [a + 66 + i * 3, b - 146 + i * 32], [a + 68 + i * 3, b - 134 + i * 32], [a - 68 - i * 3, b - 134 + i * 32]);
      ludek(c, a + 62, b - 4, 78, { u: '#fdfcf7' });
      S.wiel('#1e3a8a', [a + 44, b - 48], [a + 48, b - 84], [a + 76, b - 84], [a + 80, b - 48], [a + 72, b - 60], [a + 52, b - 60]);
      S.el(a + 62, b - 66, 12, 12, '#ffd9b8');
      for (const e of [-4, 4]) S.el(a + 62 + e, b - 67, 2, 2.6, K.ink);
      S.wiel(K.sun, [a + 48, b - 78], [a + 76, b - 78], [a + 74, b - 86], [a + 50, b - 86]);
      if (t > 2) {
        raz('d', D.plum);
        deska(c, x + 100, 120 + Math.sin(t * 3) * 4, 120, -0.1);
        S.strz(x + 60, 220, 22, -58, '#fff');
      }
      return;
    }
    pokoj('hist-g4', W, H, '#a9cdb8', () => {});
    if (k === 0) {
      robocik(c, x - 30, 352, 176, { m: t > 2.6 ? 'zle' : '', czapka: 'detektyw', p: 1.9, l: 0.5, oczy: [1, -0.2] });
      deska(c, x + 74, 218 + Math.sin(t * 3) * 4, 130, -0.7);
      if (t > 2.4) {
        chmurka(c, x + 116, 90, 28);
        pisz(c, '…', x + 116, 84, 40, K.ink);
      }
      return;
    }
    if (k === 1) {
      ludek(c, x - 120, 366, 136, { w: 'krotkie', u: '#7c3aed', p: 1.6, oczy: [1, 0] });
      S.el(x + 62, 178, 122, 122, '#8a5f05');
      S.el(x + 62, 178, 112, 112, '#d9b27c');
      kreska(c, '#8a5f05', 20, [x - 24, 264], [x - 66, 308]);
      for (let i = 0; i < 16; i++) {
        const a = x + 2 + (i % 4) * 40,
          b = 118 + Math.floor(i / 4) * 40,
          z = 1.2 + ((i * 7) % 16) * 0.55,
          nie = i % 2 && t > z;
        if (nie) {
          raz(`z${i}`, () => {
            D.pik();
            S.iskry(a, b, 8, [K.sun, '#fff'], 150);
          });
          continue;
        }
        const j = i % 2 ? rnd(-1.4, 1.4) : 0;
        S.el(a + j, b + j, 15, 15, i % 2 ? K.or : '#7a5a34');
        oczka(a + j, b + j, 15, !(i % 2), c);
      }
      return;
    }
    // zapiski i zegar zgadzają się
    S.rr(x - 158, 90, 116, 150, 6, '#f5e6c8');
    for (const q of [84, 236]) S.rr(x - 166, q, 132, 14, 7, '#c9a56a');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) S.rr(x - 146 + j * 25, 112 + i * 28, 14, 14, (i + j) % 3 ? 7 : 2, ['#b45309', '#1e3a8a', '#8a4f2a'][(i * 2 + j) % 3]);
    zegar(c, x + 108, 166, 66, Math.min(t * 0.7, 0.7));
    if (t > 1.2) {
      raz('ok', () => {
        D.wygrana();
        S.konfetti();
      });
      pisz(c, '=', x + 0, 166, 76, K.mi);
    }
    ludek(c, x - 30, 378, 118, { w: 'krotkie', u: '#7c3aed', m: 'ha', l: 2.5, p: 2.5 });
    robocik(c, x + 70, 378, 90, { m: 'ha', l: 2.3, p: 2.3 });
  },
};

const ZNAK_SVG = '<path d="M60 6l48 78H12z" fill="#ffc92e" stroke="#0b2b36" stroke-width="6" stroke-linejoin="round"/>';
const SKRZ = [0, 120, 240].map((a) => `<path d="M60 58l-9 16a18 18 0 0 0 18 0z" fill="#0b2b36" transform="rotate(${a} 60 58)"/>`).join('');
export const PROMIENIE = [
  {
    id: 'g3',
    nazwa: 'Promienie',
    poziom: 2,
    obraz: rys(ZNAK_SVG + SKRZ + '<circle cx="60" cy="58" r="5" fill="#ffc92e"/><circle cx="60" cy="58" r="3" fill="#0b2b36"/>'),
    graj: promienie,
    historia: HIST3,
  },
  {
    id: 'g4',
    nazwa: 'Zegar mamuta',
    poziom: 3,
    obraz: rys(
      '<circle cx="60" cy="46" r="36" fill="#fdfcf7" stroke="#ff7b3a" stroke-width="7"/><path d="M60 46V10a36 36 0 0 1 36 36z" fill="#5df2a0"/>' +
        str('M60 46l20-14', '#ef4444') +
        mon(30, 78, 10) +
        mon(90, 78, 10),
    ),
    graj: zegarek,
    historia: HIST4,
  },
];
