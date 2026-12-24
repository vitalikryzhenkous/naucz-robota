// Chemia, dwa kolejne doświadczenia: barwniki rozdziela woda (tajny mazak) i skórka wody (pieprz ucieka). Rysunek, przebieg i historia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, pokoj, trawa } from './historie.js';
import { linia, zaokr } from './zycie.js';
import { pisz } from './matma.js';
const { K } = S;
const PI = Math.PI;

/* ===== Tajny mazak ===== */
// Barwniki i to, jaką część drogi wody przebiegają. Ten sam barwnik zawsze zatrzymuje się w tym samym miejscu.
export const BARWNIK = { zolty: { k: '#ffd400', r: 0.3 }, rozowy: { k: '#ff4fa3', r: 0.58 }, niebieski: { k: '#2b8cff', r: 0.86 } };
export const MAZAKI = { a: ['rozowy', 'niebieski'], b: ['zolty', 'rozowy', 'niebieski'], c: ['zolty', 'niebieski'] };
const LUSTRO = 312,
  GORA = 62,
  KROPKA = 40; // kropka jest tyle nad dolnym brzegiem paska
// yb = dolny brzeg paska, f = jak wysoko doszła woda (0–1), m = barwniki, kropla = kolor kropki przed startem
const pasek1 = (c, x, yb, { f = 0, m = [], kropla = '#101418', szer = 56, pusta = 0 } = {}) => {
  const yk = yb - KROPKA,
    lustro = Math.min(LUSTRO, yb),
    droga = (yk - GORA - 14) * f,
    front = f ? yk - droga : lustro,
    g = yb - 268;
  S.rr(x - szer / 2, g, szer, 268, 4, '#fdfcf7');
  if (f || yb > LUSTRO) S.rr(x - szer / 2, Math.max(g, front - (f ? 10 : 8)), szer, yb - Math.max(g, front - (f ? 10 : 8)), 4, '#d5e6ec');
  if (pusta) return;
  c.save();
  c.globalCompositeOperation = 'multiply';
  for (const n of m) {
    const b = BARWNIK[n],
      y = yk - droga * b.r;
    c.globalAlpha = 0.92;
    S.el(x, y, 13 + 9 * Math.min(1, f * 3), 10 + 9 * f, b.k);
    c.globalAlpha = 0.35;
    if (f > 0.1) S.rr(x - 12, y, 24, droga * b.r * 0.55, 8, b.k);
  }
  c.restore();
  c.globalAlpha = 1 - lin(f, 0.02, 0.35);
  S.el(x, yk, 13, 10, kropla);
  c.globalAlpha = 1;
};
const szklankaTyl = (x, w) => S.wiel('#29b6dd66', [x - w + 5, LUSTRO], [x + w - 5, LUSTRO], [x + w - 10, 366], [x - w + 10, 366]);
const szklankaPrz = (c, x, w, brud = 0) => {
  S.wiel(brud ? `rgba(40,40,60,${0.25 + brud * 0.4})` : '#29b6dd77', [x - w + 5, LUSTRO], [x + w - 5, LUSTRO], [x + w - 10, 366], [x - w + 10, 366]);
  kreska(c, '#effbfd', 4, [x - w, 236], [x - w + 10, 368], [x + w - 10, 368], [x + w, 236]);
};
const olowek = (x, y, w) => {
  S.rr(x - w, y - 5, 2 * w, 10, 4, '#a86c42');
  S.wiel('#ffe0c2', [x + w, y - 5], [x + w, y + 5], [x + w + 14, y]);
};
const MA = { yb: 330, f: 0, bieg: 0, m: [], kropla: '#101418', gest: 0, dot: 0, brud: 0, spok: 0 };
const probowka = () => {
  let trz = 0;
  return {
    ta: 'none',
    d: () => {
      if (MA.gest) trz = MA.dot = 1;
    },
    m: (p) => {
      if (trz && p.na && MA.gest) {
        MA.yb = S.clamp(MA.yb + p.dy, 240, 362);
        MA.spok = 0;
      }
    },
    u: () => {
      trz = 0;
    },
    r: (dt, c, W) => {
      S.pracownia();
      const x = W / 2;
      if (MA.bieg) MA.f = Math.min(1, MA.f + dt * 0.3);
      if (!trz) MA.spok += dt;
      S.rr(x - 90, 366, 180, 8, 4, '#7a3d1c66');
      szklankaTyl(x, 76);
      if (MA.gest) {
        // tu ma być kropka: nad wodą
        c.globalAlpha = 0.5 + 0.3 * Math.sin(performance.now() / 250);
        linia(c, K.mi, 4, () => { c.moveTo(x - 66, LUSTRO); c.lineTo(x + 66, LUSTRO); }, [3, 9]);
        c.globalAlpha = 1;
      }
      pasek1(c, x, MA.yb, MA);
      olowek(x, MA.yb - 268, 54);
      szklankaPrz(c, x, 76, MA.brud);
      if (MA.gest && !MA.dot && !S.spok) S.dlon(x + 8, 190 + ((performance.now() / 1400) % 1) * 46, 0.95);
    },
    oko: () => [S.szer() / 2, MA.f ? MA.yb - KROPKA - 200 * MA.f : 280],
  };
};
const klocek = (c, x, y, s, k, buzia = 1) => {
  zaokr(c, k, 3, () => c.roundRect(x - s / 2, y - s / 2, s, s, s * 0.24));
  if (!buzia) return;
  for (const e of [-1, 1]) S.el(x + e * s * 0.17, y - s * 0.08, s * 0.07, s * 0.1, K.ink);
  linia(c, K.ink, 2, () => c.arc(x, y + s * 0.06, s * 0.14, 0.3, PI - 0.3));
};
// Zbliżenie: papier jako stojące słupki, woda jako rzeka klocków, barwniki płyną z różną prędkością.
const wyscig = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      S.wiel('#e9efe9', [0, 0], [W, 0], [W, H], [0, H]);
      const front = H + 20 - Math.min(t * 130, H + 10);
      S.wiel('#bfe3f2', [0, front], [W, front], [W, H], [0, H]);
      for (let i = 0; i < W / 40 + 1; i++) for (let j = 0; j < 12; j++) {
        const a = (x % 40) + i * 40 - 20 + (j % 2) * 14,
          b = H - ((j * 44 + t * 90) % (H + 40));
        if (b > front) S.rr(a, b, 11, 11, 3, '#5cb8e0');
      }
      for (let i = -Math.ceil(W / 168); i <= Math.ceil(W / 168); i++) {
        const a = i * 84 - 42;
        kreska(c, '#c9b99a', 15, [x + a, -10], [x + a + 5, H / 2], [x + a, H + 10]);
        kreska(c, '#ddd0b5', 5, [x + a - 3, -10], [x + a + 2, H / 2], [x + a - 3, H + 10]);
      }
      Object.values(BARWNIK).forEach((b, i) => {
        const q = Math.max(0, t - 0.8) * 92 * b.r,
          y = Math.max(H - 34 - q, H - 34 - (H - 84) * b.r),
          a = x + (i - 1) * 84;
        klocek(c, a + Math.sin(t * 4 + i) * 3, y, 46, b.k);
        // żółty trzyma się papieru rękami
        if (b.r < 0.5) for (const e of [-1, 1]) kreska(c, K.ink, 4, [a + e * 22, y], [a + e * 36, y - 6]);
        if (b.r > 0.8 && t > 0.8) for (const e of [-1, 0, 1]) kreska(c, '#ffffffcc', 4, [a + e * 13, y + 32], [a + e * 13, y + 48]);
      });
    },
    oko: () => [S.szer() / 2, 200],
  };
};
// Liścik i trzy mazaki do sprawdzenia.
const LI = { f: {}, wz: 'c', wyb: null };
const lx = (i) => S.szer() / 2 + (i - 1.5) * 96;
const detektyw = (gest) => ({
  d: (p) => {
    const i = Math.round((p.x - lx(1)) / 96);
    if (i >= 0 && i < 3 && Math.abs(p.x - lx(i + 1)) < 46) gest('abc'[i]);
  },
  r: (dt, c) => {
    S.pracownia();
    S.rr(lx(0) - 42, 38, 84, 330, 12, '#ffe9a0');
    S.rr(lx(0) - 42, 38, 84, 330, 12, '#ffffff33');
    pasek1(c, lx(0), 340, { f: 1, m: MAZAKI[LI.wz], szer: 48 });
    zaokr(c, '#fdfcf7', 3, () => c.roundRect(lx(0) - 25, 14, 50, 34, 4));
    kreska(c, K.ink, 3, [lx(0) - 25, 16], [lx(0), 34], [lx(0) + 25, 16]);
    [...'abc'].forEach((k, i) => {
      const x = lx(i + 1);
      if (LI.f[k] !== undefined) LI.f[k] = Math.min(1, LI.f[k] + dt * 0.42);
      szklankaTyl(x, 42);
      pasek1(c, x, LI.f[k] === undefined ? 296 : 330, { f: LI.f[k] ?? 0, m: MAZAKI[k], szer: 48 });
      olowek(x, (LI.f[k] === undefined ? 296 : 330) - 268, 32);
      szklankaPrz(c, x, 42);
      pisz(c, String(i + 1), x, 388, 26, LI.wyb === k ? K.mi : '#fff');
    });
  },
  oko: () => [S.szer() / 2, 200],
});
const jesien = () => {
  let t = 0;
  const l = Array.from({ length: 15 }, (_, i) => ({ x: ((i * 73) % 340) - 170, y: (i * 47) % 130, o: i }));
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        q = lin(t, 0.8, 4);
      trawa('jesien', W, H, () => {});
      kreska(c, '#7a4a2b', 26, [x, 340], [x, 190]);
      for (const e of [-1, 1]) kreska(c, '#7a4a2b', 12, [x, 230], [x + e * 90, 130]);
      const kol = (z) => `rgb(${Math.round(63 + (255 - 63) * z)},${Math.round(174 + (201 - 174) * z)},${Math.round(90 - 44 * z)})`;
      for (const [i, m] of l.entries()) {
        const z = lin(q * 1.6 - (i % 5) * 0.12, 0, 1),
          sp = i % 4 === 0 ? Math.max(0, t - 4 - i * 0.2) * 60 : 0,
          y = Math.min(350, 58 + m.y + sp);
        c.save();
        c.translate(x + m.x + (sp ? Math.sin(t * 2 + i) * 14 : 0), y);
        c.rotate(m.o + Math.sin(t + i) * 0.14);
        zaokr(c, kol(z), 2.5, () => {
          c.moveTo(-32, 0);
          c.quadraticCurveTo(0, -30, 34, 0);
          c.quadraticCurveTo(0, 30, -32, 0);
        });
        kreska(c, '#0b2b3655', 2.5, [-40, 0], [24, 0]);
        c.restore();
      }
      robocik(c, x + 136, 372, 96, { m: q < 1 ? 'o' : 'ha', oczy: [-0.8, -0.8] });
    },
    oko: () => [S.szer() / 2, 140],
  };
};
const KROP = (k, x = 60, y = 45, r = 13) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${k}"/>`;
const PAPIER = (s) => rys(`<rect x="34" y="4" width="52" height="82" rx="4" fill="#fff" stroke="#0b2b36" stroke-width="3"/>${s}`);
const TECZA = KROP('#2b8cff', 60, 22, 17) + KROP('#ff4fa3', 60, 43, 17) + KROP('#ffd400', 60, 64, 17);
const mazSvg = (n) => rys(`<rect x="10" y="30" width="62" height="26" rx="7" fill="#27323a"/><rect x="70" y="35" width="18" height="16" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/><path d="M88 38l16 5-16 5z" fill="#101418"/><text x="40" y="51" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">${n}</text>`);
async function mazak(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  Object.assign(MA, { yb: 330, f: 0, bieg: 0, m: ['zolty', 'niebieski'], kropla: '#2f9e44', gest: 0, dot: 0, brud: 0 });
  S.scena(probowka());
  const m = say('c5_1');
  await sleep(1500);
  MA.bieg = 1;
  await Promise.all([m, sleep(3600)]);
  await say('c5_2');
  pasek(0.12);
  S.scena(wyscig());
  await Promise.all([say('c5_3'), sleep(2800)]);
  await Promise.all([say('c5_4'), sleep(2400)]);
  pasek(0.22);
  const traf = await zaklad('c5_q', [PAPIER(KROP('#101418')), PAPIER(''), PAPIER(TECZA)], ['Zostanie czarna', 'Zniknie', 'Zrobi się kolorowa'], 2);
  przyciski('');
  Object.assign(MA, { yb: 330, f: 0, bieg: 1, m: MAZAKI.b, kropla: '#101418' });
  S.scena(probowka());
  await sleep(3700);
  await werdykt(traf);
  await say('c5_5');
  // zanurz sam: kropka ma zostać nad wodą
  pasek(0.4);
  const start = () => {
    Object.assign(MA, { yb: 256, f: 0, bieg: 0, m: MAZAKI.a, kropla: '#101418', gest: 1, brud: 0, spok: 0 });
    przyciski(`<button class="btn wybor" data-v="d" aria-label="Niżej">${rys(str('M60 14v58m-20-20 20 20 20-20'))}</button><button class="btn wybor" data-v="g" aria-label="Wyżej">${rys(str('M60 76V18m-20 20 20-20 20 20'))}</button>`);
  };
  MA.dot = 0;
  start();
  klik((v) => {
    if (!MA.gest) return;
    MA.yb = S.clamp(MA.yb + (v === 'd' ? 14 : -14), 240, 362);
    MA.dot = 1;
    MA.spok = 0;
    D.klik();
  });
  cel('c5_6');
  for (;;) {
    await S.kiedy(() => MA.spok > 1.1 && MA.yb > LUSTRO + 3);
    MA.gest = 0;
    if (MA.yb - KROPKA < LUSTRO - 6) break;
    D.plum();
    for (let i = 1; i <= 12; i++) {
      MA.brud = i / 12;
      await sleep(60);
    }
    await say('c5_mokra');
    start();
  }
  zamroz();
  klik(null);
  MA.bieg = 1;
  await sleep(3800);
  S.konfetti();
  await sleep(700);
  // detektyw: który mazak napisał liścik
  pasek(0.6);
  Object.assign(LI, { f: {}, wz: 'c', wyb: null });
  let faza = 0;
  const wskaz = (k) => {
    if (!faza && LI.f[k] === undefined) {
      LI.f[k] = 0;
      D.plum();
    } else if (faza && !LI.wyb) {
      LI.wyb = k;
      D.klik();
    }
  };
  S.scena(detektyw(wskaz));
  const guziki = () => przyciski([...'abc'].map((k, i) => `<button class="btn duzy wybor" data-v="${k}" aria-label="Mazak ${i + 1}">${mazSvg(i + 1)}</button>`).join(''));
  guziki();
  klik(wskaz);
  cel('c5_7');
  await S.kiedy(() => [...'abc'].every((k) => LI.f[k] >= 1));
  faza = 1;
  pasek(0.7);
  cel('c5_8');
  for (let raz = 0; ; raz++) {
    await S.kiedy(() => LI.wyb);
    if (LI.wyb === LI.wz) break;
    D.niewiem();
    say('c5_nie');
    await sleep(1100);
    LI.wyb = null;
    if (raz) palec(LI.wz);
  }
  klik(null);
  zamroz();
  S.konfetti();
  mina('happy tanczy');
  await say('c5_tak');
  mina();
  await koniec(
    'c_zas',
    'c5_zyc',
    [PAPIER(KROP('#101418', 60, 62, 9)), rys(`<path d="M30 40h60l-6 44H36z" fill="#29b6dd88" stroke="#1f7a93" stroke-width="4"/><rect x="48" y="4" width="24" height="60" fill="#fff" stroke="#0b2b36" stroke-width="3"/>${KROP('#101418', 60, 28, 7)}`), PAPIER(TECZA)],
    0,
    jesien,
  );
}

/* ===== Pieprz ucieka ===== */
const RX = 172,
  RY = 138,
  CY = 208;
const PP = { z: [], pal: null, myd: 0, fala: 0, gest: 0, dot: 0, lod: null, port: null, kap: null, mydlo: 0 };
const nowyPieprz = () => {
  PP.z = Array.from({ length: 110 }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / 110) * 0.9,
      a = i * 2.39996 + S.rnd(-0.2, 0.2);
    return { x: r * Math.cos(a), y: r * Math.sin(a), s: S.rnd(1.6, 3.4), k: i % 3 ? '#1f2428' : '#5d4a36', c: null, w: S.rnd(0.87, 0.95) };
  });
  Object.assign(PP, { pal: null, myd: 0, fala: 0, kap: null });
};
const naWode = (p) => ({ x: (p.x - S.szer() / 2) / RX, y: (p.y - CY) / RY });
// Mydło w punkcie a: każde ziarenko ucieka po prostej od mydła aż do brzegu.
export const ucieczka = (z, a) => {
  const dx = z.x - a.x,
    dy = z.y - a.y,
    d = Math.hypot(dx, dy) || 1,
    ux = dx / d,
    uy = dy / d,
    b = z.x * ux + z.y * uy,
    q = z.x * z.x + z.y * z.y - z.w * z.w;
  const t = b * b < q ? 0 : Math.max(0, -b + Math.sqrt(b * b - q));
  return { x: z.x + ux * t, y: z.y + uy * t };
};
const dotknij = (a, mydlo) => {
  Object.assign(PP, { pal: { ...a, t: 0 }, fala: 0.001, dot: 1 });
  D.plum();
  if (!mydlo) return;
  PP.myd = 1;
  for (const z of PP.z) z.c = ucieczka(z, a);
};
const talerz = (gest) => ({
  d: (p) => {
    const a = naWode(p);
    if (PP.gest && Math.hypot(a.x, a.y) < 0.95) gest?.(a);
  },
  r: (dt, c, W, H) => {
    const x = W / 2;
    S.tlo('talerz', () => {
      S.wiel('#e58a4e', [0, 0], [W, 0], [W, H], [0, H]);
      for (let i = 0; i < 12; i++) S.rr(0, i * 38, W, 3, 0, '#cf7439');
      S.el(x, CY + 14, 194, 160, '#9c502555');
      S.el(x, CY, 192, 158, '#fdfcf7');
      S.el(x, CY, 181, 147, '#dfe8ea');
      S.el(x, CY, RX, RY, '#5fc9e6');
      S.el(x - 50, CY - 56, 66, 30, '#8bdcf0', -0.3);
    });
    if (PP.fala) {
      PP.fala += dt;
      for (let i = 0; i < 3; i++) {
        const q = PP.fala * 0.9 - i * 0.16;
        if (q > 0 && q < 1) {
          c.save();
          c.beginPath();
          c.ellipse(x, CY, RX, RY, 0, 0, 2 * PI);
          c.clip();
          linia(c, `rgba(255,255,255,${0.7 * (1 - q)})`, 3, () => c.ellipse(x + PP.pal.x * RX, CY + PP.pal.y * RY, 20 + q * 210, 16 + q * 170, 0, 0, 2 * PI));
          c.restore();
        }
      }
    }
    if (PP.myd && PP.pal) S.el(x + PP.pal.x * RX, CY + PP.pal.y * RY, 26 + Math.min(1, PP.fala) * 22, 21 + Math.min(1, PP.fala) * 18, '#f9a8d466');
    for (const z of PP.z) {
      if (z.c) {
        z.x += (z.c.x - z.x) * Math.min(1, dt * 4.5);
        z.y += (z.c.y - z.y) * Math.min(1, dt * 4.5);
      }
      S.el(x + z.x * RX, CY + z.y * RY, z.s, z.s * 0.85, z.k);
    }
    if (PP.port) {
      const px = x + PP.port.x * RX,
        py = CY + PP.port.y * RY;
      S.el(px, py, 34, 26, '#e9cf8f');
      S.el(px, py, 25, 18, '#57c26a');
      kreska(c, '#7a4a2b', 5, [px, py], [px, py - 40]);
      S.wiel('#ef4444', [px + 2, py - 42], [px + 30, py - 32], [px + 2, py - 22]);
    }
    if (PP.lod) {
      const l = PP.lod;
      if (l.c) {
        l.x += (l.c.x - l.x) * Math.min(1, dt * 2.6);
        l.y += (l.c.y - l.y) * Math.min(1, dt * 2.6);
      }
      c.save();
      c.translate(x + l.x * RX, CY + l.y * RY);
      c.rotate(Math.sin(performance.now() / 400) * 0.07);
      S.el(0, 12, 38, 9, '#0b2b3633');
      zaokr(c, '#fdfcf7', 3, () => { c.moveTo(-36, -6); c.lineTo(36, -6); c.lineTo(22, 14); c.lineTo(-22, 14); c.closePath(); });
      zaokr(c, '#ffe28a', 3, () => { c.moveTo(-16, -7); c.lineTo(0, -40); c.lineTo(16, -7); c.closePath(); });
      c.restore();
    }
    for (const s of PP.spoty ?? []) {
      const a = x + s.x * RX,
        b = CY + s.y * RY,
        p = 1 + 0.12 * Math.sin(performance.now() / 260);
      linia(c, '#f472b6', 4, () => c.arc(a, b, 15 * p, 0, 2 * PI), [5, 6]);
    }
    if (PP.pal) {
      PP.pal.t += dt;
      const g = PP.pal.t < 0.9 ? 0 : (PP.pal.t - 0.9) * 200;
      if (g < 260) {
        S.dlon(x + PP.pal.x * RX, CY + PP.pal.y * RY - 2 + g, 1);
        if (PP.pal.m) S.el(x + PP.pal.x * RX + 1, CY + PP.pal.y * RY + 2 + g, 7, 6, '#f472b6');
      }
    } else if (PP.gest && !PP.dot && !S.spok) S.dlon(x, CY + 14 + Math.sin(performance.now() / 200) * 7, 0.95);
  },
  oko: () => (PP.lod ? [S.szer() / 2 + PP.lod.x * RX, CY + PP.lod.y * RY] : [S.szer() / 2, CY]),
});
// Wgląd do środka: klocki wody trzymają się za ręce, mydło rozłącza środek.
const WG = { m: 0, t: 0 };
const zaRece = () => ({
  r: (dt, c, W, H) => {
    WG.t += dt;
    S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
    S.wiel('#29a6d844', [0, 226], [W, 226], [W, H], [0, H]);
    const x = W / 2,
      q = WG.m ? gladko(lin(WG.t, 0.9, 2.2)) : 0,
      n = 2 * Math.ceil(W / 94) + 2,
      poz = (i) => {
        const e = i < n / 2 ? -1 : 1,
          j = i < n / 2 ? n / 2 - 1 - i : i - n / 2;
        return [x + e * (24 + j * (47 - q * 6) + q * 66) + Math.sin(WG.t * 2.4 + i) * 2, 214 + Math.sin(WG.t * 2 + i * 0.9) * 4];
      };
    for (let i = 0; i < n - 1; i++) {
      if (q && i === n / 2 - 1) continue;
      const a = poz(i),
        b = poz(i + 1);
      kreska(c, '#bdeefb', 7, [a[0] + 14, a[1] + 3], [(a[0] + b[0]) / 2, a[1] + 11], [b[0] - 14, b[1] + 3]);
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = poz(i);
      klocek(c, a, b, 36, '#4bb8e6');
      if (i % 2) {
        S.el(a, b - 27, 11, 9, '#2a2f33');
        S.el(a - 3, b - 30, 3, 2, '#ffffff55');
      }
    }
    for (let i = 0, m = 2 * Math.ceil(W / 96) + 1; i < 2 * m; i++) klocek(c, x + ((i % m) - (m - 1) / 2) * 48 + (i >= m ? 22 : 0), 286 + (i >= m ? 50 : 0) + Math.sin(WG.t * 1.6 + i * 2) * 5, 32, '#2f8fc0', 0);
    if (WG.m) {
      const y = 90 + gladko(lin(WG.t, 0, 0.9)) * 122;
      for (const [i, e] of [-1, 0, 1].entries()) klocek(c, x + e * (4 + q * 40), y + (e ? 0 : -4) - (1 - q) * i * 6, 34, '#f472b6');
      if (q > 0 && q < 1) for (const e of [-1, 1]) S.strz(x + e * 90, 140, e * 60, 0, K.sun);
    } else for (const e of [-1, 1]) S.strz(x + e * 110, 140, e * 54, 0, '#fff');
  },
  oko: () => [S.szer() / 2, 210],
});
const nartnik = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2 + Math.sin(t * 0.7) * 60 + gladko((t * 0.8) % 1) * 24,
        y = 236;
      S.tlo('staw', () => {
        S.wiel(S.gr(0, 0, 0, 190, '#8adff5', '#d9f5e3'), [0, 0], [W, 0], [W, H], [0, H]);
        S.el(W * 0.3, 170, W * 0.5, 40, '#57b86a');
        S.wiel(S.gr(0, 170, 0, H, '#5cc7c4', '#1f6f86'), [0, 170], [W, 170], [W, H], [0, H]);
        for (const [a, b] of [[0.12, 330], [0.85, 210], [0.72, 350]]) {
          S.el(W * a, b, 46, 15, '#3f9a5a');
          S.wiel('#2d8396', [W * a, b], [W * a + 46, b - 12], [W * a + 46, b + 5]);
        }
      });
      for (const [a, b] of [[-96, 34], [92, 38], [-78, -22], [82, -18], [-30, 48], [30, 50]]) {
        S.el(x + a, y + b, 19, 7, '#0b4a5c55');
        linia(c, '#e5fbff', 2.5, () => c.ellipse(x + a, y + b, 19 + Math.sin(t * 3) * 2, 7, 0, 0, 2 * PI));
        kreska(c, '#3a2a1c', 5, [x + a * 0.12, y - 14], [x + a * 0.55, y - 38], [x + a, y + b]);
      }
      zaokr(c, '#6b4423', 4, () => c.ellipse(x, y - 14, 46, 12, 0, 0, 2 * PI));
      S.el(x + 48, y - 18, 13, 11, '#6b4423');
      S.el(x + 53, y - 21, 6, 7, '#fff');
      S.el(x + 55, y - 20, 3, 4, K.ink);
      for (const e of [6, 14]) kreska(c, '#3a2a1c', 3, [x + 54, y - 27], [x + 60 + e, y - 46 + e]);
    },
    oko: () => [S.szer() / 2, 220],
  };
};
const MISKA = (s) => rys(`<ellipse cx="60" cy="46" rx="54" ry="38" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/><ellipse cx="60" cy="46" rx="45" ry="30" fill="#5fc9e6"/>${s}`);
const ZIARNKA = (r0, r1, n = 22) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = r0 + (r1 - r0) * Math.sqrt((i + 0.5) / n); return `<circle cx="${(60 + 45 * r * Math.cos(a)).toFixed(1)}" cy="${(46 + 30 * r * Math.sin(a)).toFixed(1)}" r="2.600" fill="#1f2428"/>`; }).join('');
const PALEC = (m) => `<path d="M53 44q0-9 7-9t7 9v34H53z" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/>${m ? '<circle cx="60" cy="42" r="5" fill="#f472b6"/>' : ''}`;
const MYDLO = `<svg viewBox="0 0 34 34"><path d="M17 3q13 16 13 21a13 10 0 0 1-26 0Q4 19 17 3z" fill="#f472b6" stroke="#0b2b36" stroke-width="3"/></svg>`;
async function pieprz(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  Object.assign(PP, { lod: null, port: null, gest: 0, dot: 0, spoty: null });
  nowyPieprz();
  S.scena(talerz());
  await Promise.all([say('c6_1'), sleep(2400)]);
  dotknij({ x: 0, y: 0 }, 1);
  PP.pal.m = 1;
  await sleep(2300);
  pasek(0.12);
  Object.assign(WG, { m: 0, t: 0 });
  S.scena(zaRece());
  await Promise.all([say('c6_2'), sleep(3000)]);
  Object.assign(WG, { m: 1, t: 0 });
  await Promise.all([say('c6_3'), sleep(3200)]);
  pasek(0.22);
  nowyPieprz();
  S.scena(talerz());
  const traf = await zaklad('c6_q', [MISKA(ZIARNKA(0.72, 0.95) + PALEC(0)), MISKA(ZIARNKA(0.1, 0.92, 34) + PALEC(0))], ['Pieprz ucieknie', 'Pieprz zostanie'], 1);
  przyciski('');
  dotknij({ x: 0, y: 0 }, 0);
  await sleep(1900);
  await werdykt(traf);
  await say('c6_4');
  // namydl palec i dotknij
  pasek(0.42);
  let mydlo = 0;
  nowyPieprz();
  Object.assign(PP, { gest: 1, dot: 1 });
  const dotyk = (a) => {
    if (PP.myd) return;
    if (!mydlo) {
      dotknij(a, 0);
      say('c6_sucho');
      palec('m');
      return;
    }
    dotknij(a, 1);
    PP.pal.m = 1;
  };
  S.scena(talerz(dotyk));
  przyciski(`<button class="btn ow wybor" data-v="m">${MYDLO} Mydło</button><button class="btn wybor" data-v="d">Dotknij!</button>`);
  palec('m');
  klik((v) => {
    if (v === 'm') {
      mydlo = 1;
      PP.dot = 0;
      D.szur();
      palec('d');
    } else dotyk({ x: 0, y: 0 });
  });
  cel('c6_5');
  await S.kiedy(() => PP.myd);
  klik(null);
  zamroz();
  palec(null);
  PP.gest = 0;
  await sleep(1500);
  S.konfetti();
  mina('happy');
  await sleep(1400);
  mina();
  // łódka na mydło: płynie w stronę przeciwną do mydła
  const G4 = [[0, 'Z prawej', 'M94 45H34m18-18-18 18 18 18'], [90, 'Z dołu', 'M60 80V18m-18 18 18-18 18 18'], [180, 'Z lewej', 'M26 45h60m-18-18 18 18-18 18'], [270, 'Z góry', 'M60 10v62m-18-18 18 18 18-18']];
  const wek = (k, r) => ({ x: Math.cos((k * PI) / 180) * r, y: Math.sin((k * PI) / 180) * r });
  for (const [nr, port] of [0, 270, 135].entries()) {
    pasek(0.54 + nr * 0.09);
    nowyPieprz();
    const katy = nr < 2 ? G4.map((g) => g[0]) : [45, 135, 225, 315];
    Object.assign(PP, { z: [], lod: { x: 0, y: 0 }, port: wek(port, 0.74), gest: 1, dot: 1, spoty: katy.map((k) => wek(k, 0.36)) });
    let ruch = 0;
    const kap = (k) => {
      if (ruch) return;
      ruch = 1;
      zamroz();
      dotknij(wek(k, 0.36), 0);
      PP.pal.m = PP.myd = 1;
      PP.spoty = null;
      PP.lod.c = wek(k + 180, 0.6);
      PP.trafiony = Math.cos(((k + 180 - port) * PI) / 180) > 0.99;
    };
    S.scena(talerz((a) => {
      const k = (Math.atan2(a.y, a.x) * 180) / PI + 360;
      if (Math.hypot(a.x, a.y) > 0.12) kap(katy.reduce((p, q) => (Math.cos(((k - q) * PI) / 180) > Math.cos(((k - p) * PI) / 180) ? q : p)));
    }));
    const guziki = () =>
      przyciski(katy.map((k, i) => `<button class="btn duzy wybor" data-v="${k}" aria-label="Mydło ${nr < 2 ? G4[i][1].toLowerCase() : ['z prawej na dole', 'z lewej na dole', 'z lewej u góry', 'z prawej u góry'][i]}">${rys(`<circle cx="${60 + 40 * Math.cos((k * PI) / 180)}" cy="${45 + 32 * Math.sin((k * PI) / 180)}" r="11" fill="#f472b6" stroke="#0b2b36" stroke-width="3"/><path d="M38 40h44l-9 16H47z" fill="#fff" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/><path d="M51 38l9-20 9 20z" fill="#ffe28a" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/>`)}</button>`).join(''));
    guziki();
    klik((v) => kap(+v));
    if (nr) say('c6_7');
    else cel('c6_6');
    for (let raz = 0; ; raz++) {
      await S.kiedy(() => ruch);
      await sleep(1700);
      if (PP.trafiony) break;
      D.niewiem();
      await say('c6_zle');
      Object.assign(PP, { lod: { x: 0, y: 0 }, pal: null, myd: 0, fala: 0, spoty: katy.map((k) => wek(k, 0.36)) });
      ruch = 0;
      guziki();
      if (raz) palec((port + 180) % 360);
    }
    klik(null);
    zamroz();
    S.konfetti();
    await sleep(1200);
  }
  Object.assign(PP, { spoty: null, gest: 0 });
  mina('happy tanczy');
  await say('c6_tak');
  mina();
  pasek(0.82);
  await say('c6_dom');
  Object.assign(PP, { lod: null, port: null });
  await koniec('c_zas', 'c6_zyc', [MISKA(ZIARNKA(0.1, 0.92, 34)), rys(`${PALEC(1)}${str('M22 20v24m-9-9 9 9 9-9', '#f472b6')}`), MISKA(ZIARNKA(0.72, 0.95) + PALEC(1))], 1, nartnik);
}

/* ===== Historie ===== */
const LISC = (c, x, y, s, k = '#3fae5a', o = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  zaokr(c, k, 3 / s, () => {
    c.moveTo(-32, 0);
    c.quadraticCurveTo(0, -30, 34, 0);
    c.quadraticCurveTo(0, 30, -32, 0);
  });
  kreska(c, '#0b2b3655', 3, [-44, 0], [26, 0]);
  c.restore();
};
const HIST5 = {
  linie: ['x_c5a', 'x_c5b', 'x_c5c', 'x_c5d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    pokoj('hist-c5', W, H, '#4f7f6a', () => {
      S.rr(x - 190, 262, 380, 14, 4, '#d9824a');
      for (const q of [-164, 152]) S.rr(x + q, 276, 12, 110, 2, '#b86835');
      S.rr(x + 90, 40, 90, 96, 6, '#bfe6f2');
      // za oknem dachy miasta
      for (const [a, h] of [[94, 40], [118, 58], [146, 34]]) {
        S.rr(x + a, 136 - h, 26, h, 0, '#c9824a');
        S.wiel('#a3442e', [x + a - 3, 136 - h], [x + a + 29, 136 - h], [x + a + 13, 122 - h]);
      }
      S.rr(x + 132, 40, 5, 96, 0, '#fdfcf7');
    });
    const kto = { w: 'krotkie', u: '#fdfcf7', oczy: [1, 0.3] };
    if (k === 3) {
      robocik(c, x - 100, 262, 150, { czapka: 'detektyw', m: 'o', p: 1.6, oczy: [1, 0] });
      zaokr(c, '#27323a', 4, () => c.roundRect(x + 10, 176, 116, 38, 10));
      S.rr(x + 126, 184, 22, 22, 3, '#fdfcf7');
      S.wiel('#101418', [x + 148, 188], [x + 170, 195], [x + 148, 202]);
      pisz(c, '?', x + 72, 118 + Math.sin(t * 3) * 6, 66, K.sun);
      return;
    }
    ludek(c, x - 112, 372, 190, { ...kto, p: k ? 2 : 1.4, m: k === 2 ? 'ha' : 'o' });
    if (!k) {
      for (let i = 0; i < 5; i++) LISC(c, x - 10 + i * 40, 244 - (i % 2) * 14, 0.8, '#3fae5a', i * 0.9);
      if (t > 1) raz('lisc', D.szur);
      return;
    }
    // szklana rurka z kredą
    const q = k === 1 ? gladko(lin(t, 0.8, 3)) : 1,
      rx = x + 62;
    S.rr(rx - 26, 70, 52, 178, 8, '#fdfcf7');
    if (k === 1) S.rr(rx - 24, 74, 48, 14 + q * 70, 6, '#3fae5a');
    else {
      const z = gladko(lin(t, 0.4, 2.6));
      for (const [kol, m, h] of [['#2f8a4e', 0.25, 26], ['#8bc34a', 0.5, 22], ['#ffd23f', 0.8, 20], ['#ff9f2e', 1, 18]]) S.rr(rx - 24, 88 + z * m * 120, 48, h, 5, kol);
      if (z === 1) raz('kol', D.dobrze);
    }
    linia(c, '#d8f0f5', 5, () => c.roundRect(rx - 27, 60, 54, 192, 10));
    if (k === 1) for (let i = 0; i < 3; i++) S.el(rx, 34 + ((t * 60 + i * 14) % 34), 5, 7, '#3fae5a');
  },
};
const HIST6 = {
  linie: ['x_c6a', 'x_c6b', 'x_c6c', 'x_c6d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    const agnes = (a, y, h, o = {}) => {
      // spódnica i kok, reszta jak u innych ludzi
      ludek(c, a, y, h, { u: '#7c3aed', ...o });
      S.wiel('#7c3aed', [a - h * 0.19, y - h * 0.3], [a + h * 0.19, y - h * 0.3], [a + h * 0.3, y - 2], [a - h * 0.3, y - 2]);
      S.el(a, y - h * 0.955, h * 0.19, h * 0.08, '#6b3f1f');
      S.el(a, y - h * 1.04, h * 0.08, h * 0.07, '#6b3f1f');
    };
    if (!k) {
      pokoj('hist-c6', W, H, '#b9694f', () => {
        S.rr(x - 20, 250, 200, 12, 4, '#d9824a');
        for (const q of [-6, 156]) S.rr(x + q, 262, 12, 120, 2, '#7a3d1c');
      });
      agnes(x - 100, 372, 190, { m: 'o', oczy: [1, 0.6] });
      S.wiel('#5fc9e6', [x + 12, 214], [x + 148, 214], [x + 138, 250], [x + 22, 250]);
      kreska(c, '#fdfcf7', 6, [x + 6, 204], [x + 22, 250], [x + 138, 250], [x + 154, 204]);
      S.el(x + 80, 214, 68, 7, '#8bdcf0');
      for (let i = 0; i < 9; i++) S.el(x + 28 + i * 13 + Math.sin(t * 2 + i) * 3, 213 + (i % 2) * 3, 3, 2, K.ink);
      return;
    }
    if (k === 1) {
      trawa('hist-c6b', W, H, () => {
        S.rr(x - 20, 130, 220, 180, 4, '#f3d9ae');
        S.wiel('#a3442e', [x - 34, 132], [x + 214, 132], [x + 90, 64]);
        for (const q of [0, 50, 130, 180]) S.rr(x + q, 150, 14, 156, 3, '#fff6e0');
        S.rr(x + 68, 200, 48, 108, 4, '#7a3d1c');
      });
      ludek(c, x + 92, 352, 130, { w: 'krotkie', u: K.ink, l: 1.6, p: 1.6, m: 'zle', oczy: [-1, 0] });
      agnes(x - 110, 366, 160, { m: 'zle', oczy: [1, 0] });
      if (t > 0.8) {
        raz('nie', D.zle);
        S.el(x + 92, 176, 32, 32, '#ef4444');
        S.rr(x + 72, 170, 40, 12, 3, '#fff');
      }
      return;
    }
    pokoj('hist-c6c', W, H, '#5b7fa8', () => {
      S.rr(x - 30, 270, 220, 12, 4, '#d9824a');
      for (const q of [-14, 166]) S.rr(x + q, 282, 12, 110, 2, '#7a3d1c');
    });
    if (k === 2) {
      agnes(x - 112, 372, 180, { m: 'ha', p: 1.8, oczy: [1, 0.2] });
      // korytko z wodą, waga i guzik na nitce
      S.rr(x - 16, 236, 190, 34, 4, '#94a3ab');
      S.rr(x - 10, 236, 178, 12, 3, '#5fc9e6');
      const o = Math.sin(t * 2) * 0.08;
      kreska(c, '#a86c42', 7, [x + 150, 270], [x + 150, 120]);
      c.save();
      c.translate(x + 150, 122);
      c.rotate(o);
      kreska(c, K.sun, 6, [-92, 0], [30, 0]);
      S.el(30, 12, 13, 10, K.sun);
      c.restore();
      const gy = 214 + Math.sin(t * 2) * 7;
      kreska(c, '#fdfcf7', 2.5, [x + 58, 122 - Math.sin(o) * 92], [x + 58, gy]);
      S.el(x + 58, gy + 8, 24, 8, '#ef4444');
      for (const q of [-7, 7]) S.el(x + 58 + q, gy + 7, 3, 2, '#7a1f1f');
      return;
    }
    const q = gladko(lin(t, 0.2, 1.8));
    ludek(c, x + 116, 372, 180, { w: '', u: '#3b4a52', m: t > 2 ? 'ha' : 'o', l: 1.5, oczy: [-1, 0.2] });
    agnes(x - 130, 372, 170, { p: 2, m: 'ha', oczy: [1, 0] });
    if (t < 2) {
      zaokr(c, '#fdfcf7', 4, () => c.roundRect(x - 100 + q * 130, 190 - Math.sin(q * PI) * 60, 70, 46, 5));
      kreska(c, K.ink, 3, [x - 98 + q * 130, 194 - Math.sin(q * PI) * 60], [x - 65 + q * 130, 214 - Math.sin(q * PI) * 60], [x - 32 + q * 130, 194 - Math.sin(q * PI) * 60]);
    } else {
      raz('druk', D.wygrana);
      S.rr(x - 62, 90, 116, 144, 4, '#fdfcf7');
      S.rr(x - 50, 102, 92, 16, 2, K.ink);
      S.el(x - 28, 146, 18, 14, '#5fc9e6');
      for (let i = 0; i < 7; i++) S.rr(x - 50 + (i < 3 ? 46 : 0), 132 + i * 13, i < 3 ? 46 : 92, 5, 2, '#94a3ab');
    }
  },
};

export const CHEMIA2 = [
  { id: 'c5', nazwa: 'Tajny mazak', poziom: 1, obraz: PAPIER(TECZA), graj: mazak, historia: HIST5 },
  { id: 'c6', nazwa: 'Pieprz ucieka', poziom: 2, obraz: MISKA(ZIARNKA(0.72, 0.95) + PALEC(1)), graj: pieprz, historia: HIST6 },
];
