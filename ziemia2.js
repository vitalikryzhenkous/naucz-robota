// Ziemia, dwa kolejne doświadczenia: lądy, które się rozjechały, i miejsce trzęsienia z trzech kół. Rysunek, przebieg i historia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, pokoj, trawa } from './historie.js';
import { linia, zaokr } from './zycie.js';
import { pisz } from './matma.js';
const { K, clamp } = S;
const PI = Math.PI;

/* ===== Puzzle z lądów ===== */
// Uproszczone brzegi: długość i szerokość geograficzna.
const AFRYKA = [[-6, 35.5], [3, 37], [10, 37], [11, 34], [20, 32], [30, 31], [32.5, 30], [37, 20], [39.5, 15.5], [43, 11.7], [51, 12], [45.5, 2], [39.7, -4], [40.7, -14.5], [35, -20], [35.5, -24], [32.7, -26], [31, -30], [26, -34], [18.3, -34], [17, -29], [14.4, -23], [11.8, -17], [13.4, -12.5], [13.2, -9], [12, -5], [9.3, 0.5], [9.6, 4], [6, 4.3], [3.4, 6.4], [0, 5.5], [-4, 5.2], [-7.7, 4.4], [-10.8, 6.3], [-13.2, 8.5], [-16, 12], [-17.5, 14.7], [-16, 18], [-17, 21], [-14.5, 26], [-9.7, 30.4]];
const AMERYKA = [[-77.5, 8.5], [-75.5, 10.5], [-72, 12], [-67, 10.5], [-62, 10.7], [-60.5, 8.5], [-58, 6.8], [-55, 6], [-52, 4.8], [-50, 1], [-48, -0.7], [-44, -2.5], [-38.5, -3.7], [-35.3, -5.5], [-34.9, -8], [-36, -10], [-38.5, -13], [-39, -17], [-40.3, -20.3], [-42, -23], [-46.3, -24], [-48.5, -27.6], [-50.3, -30.5], [-55, -35], [-58, -34.5], [-57.5, -38], [-62, -39], [-64, -42.5], [-67.3, -46], [-65.8, -48], [-69, -51.5], [-66, -55], [-71, -54], [-75, -50], [-73.5, -42], [-71.6, -33], [-70.4, -23.6], [-70.3, -18.5], [-77.2, -12], [-81.3, -4.5], [-80, 0.5], [-77.3, 3.8]];
const RAD = PI / 180;
const wekt = ([l, f]) => [Math.cos(f * RAD) * Math.cos(l * RAD), Math.cos(f * RAD) * Math.sin(l * RAD), Math.sin(f * RAD)];
const obrot = (p, k, a) => {
  const c = Math.cos(a * RAD),
    s = Math.sin(a * RAD),
    d = p[0] * k[0] + p[1] * k[1] + p[2] * k[2],
    x = [k[1] * p[2] - k[2] * p[1], k[2] * p[0] - k[0] * p[2], k[0] * p[1] - k[1] * p[0]];
  return p.map((q, i) => q * c + x[i] * s + k[i] * d * (1 - c));
};
// Ocean zamyka się obrotem wokół tego punktu (biegun Eulera) o około 57 stopni: tak pasują do siebie te dwa lądy.
const OS = wekt([-30.6, 44]);
export const RAZEM = 53;
export const przesun = (p, kat) => {
  const v = obrot(wekt(p), OS, kat);
  return [Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2]) / RAD];
};
// Ślady narysowane na złączonych lądach; część z Ameryki jest cofnięta o ten sam obrót, więc połączą się tylko w dobrym miejscu.
const SLADY = [
  { k: '#7c5bd6', a: [[21, 9], [10.5, 4.5]], b: [[6, 1.5], [0, -3], [-7, -8]] },
  { k: '#d9674a', a: [[27, -19], [20, -20.5], [14.5, -21]], b: [[9, -21], [1, -20], [-5, -22]] },
];
const KOSCI = [[22, -30], [-3, -33]]; // mezozaur: Afryka i Ameryka (na złączonych lądach)
const cofnij = (p) => przesun(p, -RAZEM);
const AM_SLADY = SLADY.map((s) => ({ k: s.k, p: s.b.map(cofnij) }));
const AM_KOSC = cofnij(KOSCI[1]);
const GL = { kat: 0, cel: 0, gest: 0, dot: 0, slady: 1, kosci: 1, strz: 0, r: 178 };
const SROD = [-16, -9];
const rzut = ([l, f]) => {
  const a = (l - SROD[0]) * RAD,
    b = f * RAD,
    b0 = SROD[1] * RAD;
  return [S.szer() / 2 + GL.r * Math.cos(b) * Math.sin(a), 200 - GL.r * (Math.cos(b0) * Math.sin(b) - Math.sin(b0) * Math.cos(b) * Math.cos(a)), Math.sin(b0) * Math.sin(b) + Math.cos(b0) * Math.cos(b) * Math.cos(a)];
};
const lad = (c, pkt, k) => {
  const p = pkt.map(rzut);
  const f = () => {
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  };
  linia(c, '#7fd0ea', 13, f);
  linia(c, K.ink, 6, f);
  zaokr(c, k, 0, f);
};
const kosc = (c, x, y, s = 1) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(-0.15);
  const f = (k, w) => {
    kreska(c, k, w, [-24, 2], [-14, -3], [0, -4], [12, -1], [22, 4], [30, 2]);
    for (const [a, b] of [[-9, 8], [8, 8]]) kreska(c, k, w * 0.8, [a, -2], [a - 3, b]);
    S.el(-27, 2, 8 + (w > 5 ? 2 : 0), 4.5 + (w > 5 ? 2 : 0), k);
  };
  f(K.ink, 8);
  f('#fdfcf7', 3.6);
  S.el(-29, 1, 1.6, 1.6, K.ink);
  c.restore();
};
const pasmo = (c, k, pkt) => {
  const p = pkt.map(rzut);
  kreska(c, K.ink, 13, ...p);
  kreska(c, k, 8, ...p);
};
const globus = () => {
  let trz = 0,
    t = 0;
  return {
    ta: 'none',
    d: () => {
      if (GL.gest) trz = GL.dot = 1;
    },
    m: (p) => {
      if (trz && p.na && GL.gest) GL.cel = clamp(GL.cel + p.dx * 0.34, 0, 62);
    },
    u: () => (trz = 0),
    r: (dt, c, W, H) => {
      t += dt;
      GL.kat += (GL.cel - GL.kat) * Math.min(1, dt * (GL.gest ? 14 : GL.wolno ?? 2.4));
      GL.trz = trz;
      const x = W / 2;
      S.tlo('globus', () => {
        S.wiel(S.gr(0, 0, 0, H, '#0a1c33', '#16305a'), [0, 0], [W, 0], [W, H], [0, H]);
        for (let i = 0; i < 70; i++) S.el((i * 97.3) % W, (i * i * 7.7 + i * 23) % H, 0.8 + (i % 3) * 0.5, 0.8 + (i % 3) * 0.5, '#ffffffaa');
        S.el(x, 200, GL.r + 10, GL.r + 10, '#8fd8ff33');
        S.el(x, 200, GL.r, GL.r, '#2f8fd8');
        S.el(x - 50, 130, GL.r * 0.5, GL.r * 0.4, '#ffffff14', -0.5);
      });
      const am = (p) => przesun(p, GL.kat);
      lad(c, AFRYKA, '#e9b04a');
      lad(c, AMERYKA.map(am), '#57c26a');
      if (GL.slady) {
        SLADY.forEach((s) => pasmo(c, s.k, s.a));
        AM_SLADY.forEach((s) => pasmo(c, s.k, s.p.map(am)));
      }
      if (GL.kosci) {
        const q = GL.kosci > 1 ? 1 + 0.16 * Math.sin(t * 5) : 1,
          a = rzut(KOSCI[0]),
          b = rzut(am(AM_KOSC));
        kosc(c, a[0], a[1], q * 0.95);
        kosc(c, b[0], b[1], q * 0.95);
      }
      if (GL.strz) for (const e of [-1, 1]) S.strz(x + 10 + e * 26, 252, e * GL.strz * 44, 0, '#fff');
      if (GL.gest && !GL.dot && !S.spok) {
        const p = rzut(am([-60, -12])),
          q = (t / 1.5) % 1;
        S.dlon(p[0] + gladko(q) * 80, p[1], 0.95 * Math.sin(q * PI));
      }
    },
    oko: () => {
      const p = rzut(przesun([-55, -12], GL.kat));
      return [p[0], p[1]];
    },
  };
};
// Podarta mapa: brzeg to przesunięcia w siedmiu wysokościach, ślady to trzy wysokości.
const BRZEGI = [
  [6, -20, 14, 24, -10, 16, -6],
  [-14, 16, 22, -12, -22, 10, 20],
  [18, 2, -20, -8, 20, 14, -14],
];
const KOL = ['#7c5bd6', '#d9674a', '#1f7fae'];
export const KAWALKI = [
  { brzeg: 0, slad: [0.2, 0.5, 0.78], opcje: [{ brzeg: 0, slad: [0.38, 0.62, 0.9] }, { brzeg: 0, slad: [0.2, 0.5, 0.78] }, { brzeg: 1, slad: [0.2, 0.5, 0.78] }] },
  { brzeg: 2, slad: [0.14, 0.42, 0.7], opcje: [{ brzeg: 2, slad: [0.14, 0.42, 0.7] }, { brzeg: 0, slad: [0.14, 0.42, 0.7] }, { brzeg: 2, slad: [0.28, 0.56, 0.86] }] },
];
export const pasuje = (z, o) => z.brzeg === o.brzeg && z.slad.every((q, i) => q === o.slad[i]);
const brzegX = (b, q) => {
  const i = Math.min(5, Math.floor(q * 6)),
    r = q * 6 - i;
  return BRZEGI[b][i] * (1 - r) + BRZEGI[b][i + 1] * r;
};
const PO = { nr: 0, wyb: null, t: 0, ok: 0 };
const MH = 270,
  MY = 62;
const kawalek = (c, x, y, sz, z, lewy) => {
  const e = lewy ? -1 : 1,
    f = () => {
      BRZEGI[z.brzeg].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x + q, y + (i / 6) * MH));
      c.lineTo(x + e * sz, y + MH);
      c.lineTo(x + e * sz, y);
      c.closePath();
    };
  c.save();
  c.beginPath();
  f();
  c.fillStyle = '#bfe3c4';
  c.fill();
  c.clip();
  S.el(x + e * sz * 0.6, y + MH * 0.34, sz * 0.42, 40, '#8fcf9a');
  z.slad.forEach((q, i) => {
    kreska(c, KOL[i], 13, [x + brzegX(z.brzeg, q) - e * 6, y + q * MH], [x + e * sz * 0.5, y + q * MH + (i - 1) * 16], [x + e * sz * 1.1, y + q * MH + (i - 1) * 8]);
  });
  c.restore();
  linia(c, '#fdfcf7', 6, f);
  linia(c, '#0b2b3699', 2, f);
};
const podarta = () => ({
  r: (dt, c, W, H) => {
    PO.t += dt;
    S.tlo('podarta', () => {
      S.wiel('#a3552a', [0, 0], [W, 0], [W, H], [0, H]);
      for (let i = 0; i < 12; i++) S.rr(0, i * 38, W, 3, 0, '#8a4520');
    });
    const x = W / 2 + 4,
      z = KAWALKI[PO.nr];
    kawalek(c, x, MY, 174, z, 1);
    if (!PO.wyb) {
      c.globalAlpha = 0.5 + 0.3 * Math.sin(PO.t * 5);
      linia(c, '#fff', 4, () => c.roundRect(x + 30, MY + 6, 140, MH - 12, 12), [10, 10]);
      c.globalAlpha = 1;
      pisz(c, '?', x + 100, MY + MH / 2, 84, '#fff');
    } else {
      const q = gladko(lin(PO.t, 0, 0.7)),
        w = PO.ok ? 0 : PO.t > 1.9 ? gladko(lin(PO.t, 1.9, 2.4)) : 0;
      c.save();
      c.translate((1 - q + w) * (W / 2 + 40), 0);
      kawalek(c, x + (PO.ok ? 0 : 8), MY, 172, PO.wyb, 0);
      c.restore();
    }
  },
  oko: () => [S.szer() / 2 + 60, 200],
});
const kawalekSvg = (z) => {
  const y = (q) => 6 + q * 78,
    b = BRZEGI[z.brzeg].map((q, i) => `${(40 + q * 0.42).toFixed(1)} ${y(i / 6).toFixed(1)}`).join('L');
  return rys(`<path d="M${b}L108 84L108 6z" fill="#bfe3c4" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/>${z.slad.map((q, i) => `<path d="M${(43 + brzegX(z.brzeg, q) * 0.42).toFixed(1)} ${y(q).toFixed(1)}H104" stroke="${KOL[i]}" stroke-width="7"/>`).join('')}`);
};
const gory = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        q = gladko(lin(t, 0.6, 4.5));
      S.tlo('gory', () => {
        S.wiel(S.gr(0, 0, 0, 280, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel('#d9674a', [0, 380], [W, 380], [W, H], [0, H]);
      });
      if (q > 0.05 && q < 0.95 && Math.random() < 0.1) S.wstrzas(1.5);
      for (const [i, k] of ['#57c26a', '#c98a4a', '#8a5a34'].entries()) {
        const p = [];
        for (let a = -30; a <= W + 30; a += 6) {
          const d = (a - x) / 74,
            s = Math.exp(-d * d) * q;
          p.push([a, 262 + i * 34 - s * (150 - i * 22) * (0.72 + 0.28 * Math.cos((a - x) * 0.09))]);
        }
        S.wiel(k, ...p, [W + 30, 384], [-30, 384]);
        if (!i && q > 0.6) {
          c.save();
          c.beginPath();
          p.forEach(([a, b], n) => (n ? c.lineTo(a, b) : c.moveTo(a, b)));
          c.lineTo(W, 384);
          c.lineTo(0, 384);
          c.clip();
          S.rr(x - 90, 60, 180, 76 * lin(q, 0.6, 1) + 10, 0, '#fff');
          c.restore();
        }
      }
      for (const e of [-1, 1]) S.strz(x + e * 176, 330, -e * (70 - q * 30), 0, K.sun);
      robocik(c, x - 160, 264, 76, { m: 'o', oczy: [1, -0.6] });
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const MIN = (l, s) => rys(`<rect x="4" y="4" width="112" height="82" rx="14" fill="#2f8fd8"/><path d="M${8 + l} 14h20l10 18-8 26-12 18h-10z" fill="#57c26a" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/><path d="M${112 - l} 14H${88 - l}l-10 14 12 18 4 28h18z" fill="#e9b04a" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/>${s}`);
async function puzzle(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  Object.assign(GL, { kat: 0, cel: 0, gest: 0, dot: 0, slady: 0, kosci: 1, strz: 0, wolno: 1.3 });
  S.scena(globus());
  await sleep(700);
  GL.kosci = 2;
  await Promise.all([say('g7_1'), sleep(2400)]);
  await Promise.all([say('g7_2'), sleep(1800)]);
  GL.kosci = 1;
  GL.cel = RAZEM;
  const m = say('g7_3');
  await sleep(3400);
  D.dobrze();
  await m;
  GL.strz = 0.6;
  GL.cel = 0;
  await sleep(3300);
  GL.strz = 0;
  pasek(0.2);
  const traf = await zaklad('g7_q', [MIN(16, ''), MIN(6, ''), MIN(-8, '')], ['Będzie węższy', 'Nic się nie zmieni', 'Będzie szerszy'], 2);
  przyciski('');
  GL.strz = 1;
  GL.cel = -9;
  await sleep(2400);
  await werdykt(traf);
  await say('g7_4');
  // dosuń ląd
  pasek(0.42);
  Object.assign(GL, { cel: 0, strz: 0, slady: 1, wolno: 3 });
  await sleep(900);
  Object.assign(GL, { gest: 1, dot: 0 });
  przyciski(`<button class="btn wybor" data-v="l" aria-label="W lewo">${rys(str('M94 45H30m20-20-20 20 20 20'))}</button><button class="btn wybor" data-v="p" aria-label="W prawo">${rys(str('M26 45h64m-20-20 20 20-20 20'))}</button>`);
  klik((v) => {
    GL.cel = clamp(GL.cel + (v === 'p' ? 5 : -5), 0, 62);
    GL.dot = 1;
    D.szur();
  });
  cel('g7_5');
  let czas = 0,
    po = performance.now();
  await S.kiedy(() => {
    const n = performance.now();
    czas = Math.abs(GL.kat - RAZEM) < 3.2 ? czas + Math.min(50, n - po) : 0;
    po = n;
    return czas > 700;
  });
  Object.assign(GL, { gest: 0, cel: RAZEM });
  klik(null);
  zamroz();
  S.konfetti();
  mina('happy');
  await sleep(1800);
  mina();
  // podarta mapa
  for (const nr of [0, 1]) {
    pasek(0.58 + nr * 0.12);
    Object.assign(PO, { nr, wyb: null, t: 0, ok: 0 });
    S.scena(podarta());
    const op = KAWALKI[nr].opcje;
    const guziki = () => przyciski(op.map((o, i) => `<button class="btn duzy wybor" data-v="${i}" aria-label="Kawałek ${i + 1}">${kawalekSvg(o)}</button>`).join(''));
    guziki();
    klik((v) => {
      if (PO.wyb) return;
      Object.assign(PO, { wyb: op[v], t: 0, ok: pasuje(KAWALKI[nr], op[v]) });
      D.szur();
    });
    cel(nr ? 'g7_7' : 'g7_6');
    for (let raz = 0; ; raz++) {
      await S.kiedy(() => PO.wyb && PO.t > 0.9);
      if (PO.ok) break;
      D.niewiem();
      await Promise.all([say('g7_nie'), sleep(1700)]);
      PO.wyb = null;
      if (raz) palec(op.findIndex((o) => pasuje(KAWALKI[nr], o)));
    }
    klik(null);
    zamroz();
    S.konfetti();
    await sleep(1300);
  }
  mina('happy tanczy');
  await say('g7_tak');
  mina();
  const GAZ = (d, t = '') => `<g ${t}><path d="${d}" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/></g>`;
  await koniec(
    'g_zas',
    'g7_zyc',
    [
      rys(GAZ('M26 8h68v74H26z') + str('M38 24h44M38 40h44M38 56h30', '#94a3ab')),
      rys(GAZ('M10 12h34l6 14-8 16 10 20-6 18H10z') + GAZ('M110 12H72l6 14-8 16 10 20-6 18h36z') + str('M18 28h22M18 46h18M86 28h16M84 46h18', '#94a3ab')),
      rys(GAZ('M26 8h32l6 18-8 16 10 20-6 20H26z') + GAZ('M94 8H58l6 18-8 16 10 20-6 20h34z') + str('M36 24h48M36 42h48M36 62h48', '#94a3ab')),
    ],
    0,
    gory,
  );
}

/* ===== Smok i żaby ===== */
export const MIASTA = [
  { x: -112, y: 118, k: '#ff7b3a', n: 'Pomarańczowe miasto' },
  { x: 128, y: 104, k: '#7c5bd6', n: 'Fioletowe miasto' },
  { x: 34, y: 318, k: '#0b5f97', n: 'Niebieskie miasto' },
];
export const EPI = [
  { x: -46, y: 172 },
  { x: 40, y: 180 },
];
export const odl = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Drugie miejsce, w którym przecinają się koła dwóch pierwszych miast: odbicie względem prostej przez te miasta.
export const odbicie = (p, a = MIASTA[0], b = MIASTA[1]) => {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
  return { x: 2 * (a.x + t * dx) - p.x, y: 2 * (a.y + t * dy) - p.y };
};
const VF = 62;
const TR = { epi: EPI[0], fala: 0, bieg: 0, kola: [0, 0, 0], cel: null, gw: null, gest: 0, dot: 0, ab: null, spok: 0, bum: [] };
const domki = (c, x, y, k, d) => {
  for (const [a, h, i] of [[-17, 22, 0], [13, 18, 1], [-3, 32, 2]]) {
    c.save();
    c.translate(x + a + Math.sin(performance.now() / 28 + i) * d, y + 12);
    S.rr(-9, -h, 18, h, 2, i === 2 ? '#fdfcf7' : '#ffe9c4');
    zaokr(c, k, 2.5, () => { c.moveTo(-13, -h); c.lineTo(0, -h - 14); c.lineTo(13, -h); c.closePath(); });
    S.rr(-3, -9, 6, 9, 1, K.ink);
    c.restore();
  }
};
const gwiazda = (c, x, y, r, k) => zaokr(c, k, 3, () => {
  for (let i = 0; i < 10; i++) {
    const a = -PI / 2 + (i * PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
});
const mapaT = () => {
  let trz = 0;
  return {
    ta: 'none',
    d: (p) => {
      const x = S.szer() / 2;
      if (TR.ab && TR.gest) {
        const i = TR.ab.findIndex((q) => Math.hypot(p.x - x - q.x, p.y - q.y) < 36);
        if (i >= 0) TR.wybierz?.(i);
        return;
      }
      if (!TR.gest || !TR.gw) return;
      trz = TR.dot = 1;
      Object.assign(TR.gw, { x: p.x - x, y: p.y });
      TR.spok = 0;
    },
    m: (p) => {
      if (trz && p.na && TR.gest) {
        Object.assign(TR.gw, { x: clamp(p.x - S.szer() / 2, -190, 190), y: clamp(p.y, 20, 384) });
        TR.spok = 0;
      }
    },
    u: () => (trz = 0),
    r: (dt, c, W, H) => {
      const x = W / 2;
      if (!trz) TR.spok += dt;
      S.tlo('mapaT', () => {
        S.wiel('#cfe3b4', [0, 0], [W, 0], [W, H], [0, H]);
        for (let i = 0; i < 26; i++) S.el((i * 137) % W, (i * 89) % H, 26, 15, '#bcd69c', i);
        for (let i = 0; i < 7; i++) S.wiel('#8fa06f', [x - 188 + i * 17, 372 - (i % 2) * 8], [x - 164 + i * 17, 372 - (i % 2) * 8], [x - 176 + i * 17, 340 - (i % 3) * 10]);
      });
      kreska(c, '#8cc4dc', 13, [0, 252], [x - 120, 236], [x - 20, 262], [x + 110, 238], [W, 250]);
      if (TR.bieg) {
        TR.fala += dt * VF * (TR.szyb ?? 1);
        c.save();
        c.beginPath();
        c.rect(0, 0, W, H);
        c.clip();
        for (let i = 0; i < 4; i++) {
          const r = TR.fala - i * 17;
          if (r > 0) linia(c, `rgba(214,40,57,${0.85 - i * 0.2})`, 6 - i, () => c.arc(x + TR.epi.x, TR.epi.y, r, 0, 2 * PI));
        }
        c.restore();
      }
      MIASTA.forEach((m, i) => {
        const o = odl(m, TR.epi),
          drzy = TR.bieg && TR.fala > o && TR.fala < o + 90;
        if (drzy && !TR.bum.includes(i)) {
          TR.bum.push(i);
          D.buch();
        }
        if (TR.kola[i]) {
          TR.kola[i] = Math.min(1, TR.kola[i] + dt * 0.8);
          c.save();
          c.beginPath();
          c.rect(0, 0, W, H);
          c.clip();
          S.el(x + m.x, m.y, o * gladko(TR.kola[i]), o * gladko(TR.kola[i]), `${m.k}1c`);
          linia(c, m.k, 5, () => c.arc(x + m.x, m.y, o * gladko(TR.kola[i]), 0, 2 * PI));
          c.restore();
        }
        domki(c, x + m.x, m.y, m.k, drzy ? 3 : 0);
        const n = TR.bum.indexOf(i);
        if (TR.nr && n >= 0) {
          S.el(x + m.x + 30, m.y - 26, 15, 15, K.sun);
          pisz(c, String(n + 1), x + m.x + 30, m.y - 25, 20);
        }
      });
      if (TR.pok) gwiazda(c, x + TR.epi.x, TR.epi.y, 17 + Math.sin(performance.now() / 200) * 2, '#ef4444');
      if (TR.gw) {
        gwiazda(c, x + TR.gw.x, TR.gw.y, 20, '#ef4444');
        if (TR.gest && !TR.dot && !S.spok) S.dlon(x + TR.gw.x + 6, TR.gw.y + 10 + Math.sin(performance.now() / 200) * 6, 0.95);
      }
      TR.ab?.forEach((q, i) => {
        S.el(x + q.x, q.y, 21 + Math.sin(performance.now() / 220) * 2, 21 + Math.sin(performance.now() / 220) * 2, '#fff');
        pisz(c, 'AB'[i], x + q.x, q.y + 1, 26, K.ink);
      });
    },
    oko: () => (TR.gw ? [S.szer() / 2 + TR.gw.x, TR.gw.y] : [S.szer() / 2 + TR.epi.x, TR.epi.y]),
  };
};
// Wgląd: skała pęka, a kolejne kawałki popychają sąsiadów.
const popychanie = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      S.tlo('skala', () => {
        S.wiel(S.gr(0, 0, 0, 170, '#8adff5', '#e5f8fb'), [0, 0], [W, 0], [W, 170], [0, 170]);
        S.wiel(S.gr(0, 166, 0, H, '#a3714a', '#5d3a22'), [0, 166], [W, 166], [W, H], [0, H]);
        S.rr(0, 160, W, 12, 0, '#3fae7b');
      });
      const n = 7,
        cyk = t % 3.6;
      if (Math.floor(t / 3.6) !== Math.floor((t - dt) / 3.6) || t === dt) {
        D.buch();
        S.wstrzas(5);
      }
      for (let i = 0; i < n; i++) {
        const q = Math.max(0, cyk - 0.25 - i * 0.34),
          d = q > 0 && q < 1 ? Math.sin(q * PI * 3) * 13 * (1 - q) : 0,
          a = x - 142 + i * 48 + d;
        S.rr(a - 21, 238, 42, 58, 8, K.ink);
        S.rr(a - 18, 241, 36, 52, 6, q > 0 && q < 0.8 ? K.sun : '#d2a679');
        S.el(a - 6, 252, 5, 4, '#ffffff66');
      }
      gwiazda(c, x - 178, 268, 20 + 9 * Math.max(0, 1 - cyk * 2), '#ef4444');
      for (const [i, k] of [[1, 0], [5, 1]]) {
        const q = Math.max(0, cyk - 0.25 - i * 0.34);
        domki(c, x - 142 + i * 48, 152, MIASTA[k].k, q > 0 && q < 0.9 ? 3 : 0);
      }
      S.strz(x - 130, 338, 60 + Math.min(200, cyk * 110), 0, '#fff');
    },
    oko: () => [S.szer() / 2, 230],
  };
};
const satelity = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        px = x + 10,
        py = 266;
      S.tlo('satelity', () => {
        S.wiel(S.gr(0, 0, 0, H, '#0a1c33', '#24508a'), [0, 0], [W, 0], [W, H], [0, H]);
        for (let i = 0; i < 60; i++) S.el((i * 97.3) % W, (i * i * 7.7 + i * 23) % 250, 1.2, 1.2, '#ffffffaa');
        S.el(x, 560, 420, 250, '#3fae7b');
      });
      for (const [i, [a, b, k]] of [[-140, 74, K.or], [20, 44, '#b79bff'], [150, 92, K.sk]].entries()) {
        const q = gladko(lin(t, 0.4 + i * 0.7, 1.4 + i * 0.7)),
          d = Math.hypot(x + a - px, b - py);
        if (q) linia(c, k, 4, () => c.arc(x + a, b, d * q, 0, 2 * PI));
        if (q === 1) kreska(c, `${k}99`, 2.5, [x + a, b], [px, py]);
        c.save();
        c.translate(x + a, b);
        c.rotate(-0.3 + i * 0.3 + Math.sin(t + i) * 0.05);
        for (const e of [-1, 1]) S.rr(e * 27 - 15, -8, 30, 16, 2, '#4b8fe0');
        S.rr(-11, -13, 22, 26, 4, '#e5e7eb');
        S.el(0, 0, 5, 5, k);
        c.restore();
      }
      robocik(c, x - 74, 376, 116, { m: 'ha', p: 2, oczy: [1, -0.3] });
      S.rr(px - 24, py - 6, 48, 92, 9, K.ink);
      S.rr(px - 19, py + 2, 38, 74, 4, '#cfe3b4');
      kreska(c, '#8cc4dc', 6, [px - 18, py + 52], [px, py + 44], [px + 18, py + 56]);
      if (t > 2.9) {
        const s = 1 + 0.12 * Math.sin(t * 6);
        zaokr(c, '#ef4444', 2.5, () => { c.arc(px, py + 24, 10 * s, PI, 2 * PI); c.lineTo(px, py + 46); c.closePath(); });
        S.el(px, py + 24, 4, 4, '#fff');
      }
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const DOMEK = (k) => rys(`<path d="M34 80V46h52v34z" fill="#fdfcf7" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/><path d="M24 48L60 12l36 36z" fill="${k}" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/><rect x="52" y="58" width="16" height="22" fill="#0b2b36"/>`);
async function trzesienie(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  const czysto = (o) => {
    Object.assign(TR, { fala: 0, bieg: 0, kola: [0, 0, 0], gw: null, gest: 0, dot: 0, ab: null, spok: 0, bum: [], pok: 0, nr: 0, szyb: 1, wybierz: null, ...o });
  };
  czysto({ epi: { x: 0, y: 200 }, pok: 1, bieg: 1 });
  S.scena(mapaT());
  D.buch();
  S.wstrzas(8);
  await Promise.all([say('g8_1'), sleep(3600)]);
  S.scena(popychanie());
  await Promise.all([say('g8_2'), sleep(5200)]);
  pasek(0.2);
  czysto({ epi: { x: 72, y: 268 }, pok: 1 });
  S.scena(mapaT());
  const traf = await zaklad('g8_q', MIASTA.map((m) => DOMEK(m.k)), MIASTA.map((m) => m.n), 2);
  przyciski('');
  Object.assign(TR, { bieg: 1, nr: 1 });
  S.wstrzas(8);
  await S.kiedy(() => TR.bum.length === 3);
  await sleep(700);
  await werdykt(traf);
  await say('g8_3');
  // z czasu wychodzi odległość, a z odległości koło
  pasek(0.38);
  TR.kola = [0, 0, 0.01];
  await Promise.all([say('g8_4'), sleep(2600)]);
  czysto({ epi: EPI[0], kola: [0.01, 0.01, 0.01] });
  await sleep(1500);
  Object.assign(TR, { gw: { x: 120, y: 330 }, gest: 1, spok: 0 });
  przyciski('<button class="btn ow wybor" data-v="t">Tutaj!</button>');
  let spr = 0;
  klik(() => (spr = 1));
  cel('g8_5');
  for (;;) {
    await S.kiedy(() => spr || (TR.spok > 0.7 && TR.dot && odl(TR.gw, TR.epi) < 24));
    if (odl(TR.gw, TR.epi) < 24) break;
    spr = 0;
    D.niewiem();
    say('g8_nie');
  }
  Object.assign(TR, { gest: 0, gw: null, pok: 1, bieg: 1 });
  klik(null);
  zamroz();
  S.konfetti();
  mina('happy');
  await sleep(2600);
  mina();
  // dwa koła przecinają się w dwóch miejscach, trzecie miasto rozstrzyga
  pasek(0.62);
  const blisko = EPI[1],
    daleko = odbicie(blisko);
  czysto({ epi: daleko, kola: [0.01, 0.01, 0] });
  await sleep(1500);
  Object.assign(TR, { ab: [blisko, daleko], gest: 1 });
  przyciski(['A', 'B'].map((n, i) => `<button class="btn liczba wybor" data-v="${i}">${n}</button>`).join(''));
  let v = null;
  TR.wybierz = (i) => (v ??= i);
  klik((q) => TR.wybierz(+q));
  cel('g8_6');
  for (;;) {
    await S.kiedy(() => v !== null);
    D.klik();
    if (v === 1) break;
    D.niewiem();
    await say('g8_blisko');
    palec(1);
    v = null;
  }
  klik(null);
  zamroz();
  Object.assign(TR, { ab: null, gest: 0, pok: 1, bieg: 1, szyb: 1.6 });
  TR.kola[2] = 0.01;
  S.wstrzas(8);
  await S.kiedy(() => TR.bum.length === 3);
  S.konfetti();
  await sleep(700);
  mina('happy tanczy');
  await say('g8_tak');
  mina();
  await say('g8_dom');
  await koniec(
    'g_zas',
    'g8_zyc',
    [
      rys('<ellipse cx="60" cy="54" rx="50" ry="28" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/><ellipse cx="60" cy="50" rx="42" ry="21" fill="#5fc9e6"/>'),
      rys('<ellipse cx="60" cy="60" rx="50" ry="26" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/><ellipse cx="60" cy="57" rx="42" ry="20" fill="#5fc9e6"/><path d="M60 8q12 16 0 24q-12-8 0-24z" fill="#29a6d8" stroke="#0b2b36" stroke-width="3"/>'),
      rys('<ellipse cx="60" cy="54" rx="50" ry="28" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/><ellipse cx="60" cy="50" rx="42" ry="21" fill="#5fc9e6"/><g fill="none" stroke="#fff" stroke-width="3"><ellipse cx="60" cy="50" rx="8" ry="4"/><ellipse cx="60" cy="50" rx="20" ry="10"/><ellipse cx="60" cy="50" rx="32" ry="16"/></g>'),
    ],
    1,
    satelity,
  );
}

/* ===== Historie ===== */
const HIST7 = {
  linie: ['x_g7a', 'x_g7b', 'x_g7c', 'x_g7d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    pokoj('hist-g7', W, H, k === 2 ? '#7a5a3c' : '#4f7a8c', () => {
      if (k !== 2) S.rr(x - 44, 34, 238, 210, 8, '#8a5a34');
      if (k !== 2) S.rr(x - 36, 42, 222, 194, 4, '#2f8fd8');
    });
    const brzeg = [0, 26, 20, 4, -8, 6, 10];
    const mapa = (roz, y0 = 52, w = 1) => {
      const f = (e) => () => {
        brzeg.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x + 76 + (q + e * roz) * w, y0 + i * 27));
        c.lineTo(x + 76 + e * (roz + 34), y0 + 162);
        c.lineTo(x + 76 + e * (roz + 62), y0 + 60);
        c.lineTo(x + 76 + e * (roz + 44), y0);
        c.closePath();
      };
      zaokr(c, '#57c26a', 3, f(-1));
      zaokr(c, '#e9b04a', 3, f(1));
    };
    const weg = { w: 'krotkie', u: '#3b4a52' };
    if (k === 0) {
      mapa(34);
      ludek(c, x - 122, 372, 186, { ...weg, p: 2, m: 'o', oczy: [1, -0.4] });
      if (t > 1) {
        raz('p', D.pik);
        c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
        for (const e of [-1, 1]) linia(c, '#fff', 5, () => brzeg.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x + 76 + q + e * 34, 52 + i * 27)));
        c.globalAlpha = 1;
      }
      return;
    }
    if (k === 2) {
      ['#5b3f8c', '#1f6b52', '#a33b3b'].forEach((u, i) => ludek(c, x - 30 + i * 84, 372 + Math.abs(Math.sin(t * 7 + i)) * -9, 168, { w: ['peruka', '', 'krotkie'][i], u, m: 'ha', l: 1.5, oczy: [-1, 0] }));
      ludek(c, x - 138, 372, 178, { ...weg, m: 'zle', oczy: [1, 0] });
      pisz(c, '?', x - 138, 128 + Math.sin(t * 3) * 6, 60, K.sun);
      raz(`h${Math.floor(t * 1.5)}`, D.niewiem);
      return;
    }
    mapa(k === 1 ? 34 * gladko(lin(t, 0.6, 2.6)) : 34 * (1 - gladko(lin(t, 0.4, 2))));
    if (k === 1) {
      if (t > 0.6) raz('szur', D.szur);
      ludek(c, x - 122, 372, 186, { ...weg, p: 2.3, l: 2.3, m: 'ha', oczy: [1, -0.4] });
    } else {
      robocik(c, x - 122, 372, 160, { m: 'ha', p: 2.2, l: 2.2, oczy: [1, -0.4] });
      if (t > 2) {
        raz('tak', D.dobrze);
        kreska(c, K.mi, 13, [x + 46, 262], [x + 66, 282], [x + 104, 230]);
      }
    }
  },
};
const waza = (c, x, y, s, spad = -1, q = 0) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  zaokr(c, '#b8792e', 4, () => { c.moveTo(-40, -150); c.lineTo(40, -150); c.quadraticCurveTo(44, -118, 66, -96); c.quadraticCurveTo(96, -48, 52, 0); c.lineTo(-52, 0); c.quadraticCurveTo(-96, -48, -66, -96); c.quadraticCurveTo(-44, -118, -40, -150); });
  zaokr(c, '#d99b4a', 4, () => c.ellipse(0, -152, 46, 13, 0, 0, 2 * PI));
  linia(c, '#8a5618', 4, () => { c.moveTo(-70, -88); c.quadraticCurveTo(0, -66, 70, -88); });
  for (const [i, a] of [-82, -34, 34, 82].entries()) {
    const boczny = Math.abs(a) > 50,
      e = Math.sign(a),
      sy = boczny ? -62 : -46;
    zaokr(c, '#2f9e63', 3, () => { c.moveTo(a - e * 12, sy - 26); c.lineTo(a + e * 12, sy - 20); c.lineTo(a + e * 19, sy - 6); c.lineTo(a + e * 4, sy); c.lineTo(a - e * 13, sy - 4); c.closePath(); });
    S.el(a + e * 3, sy - 17, 3, 3, K.sun);
    kreska(c, '#ef4444', 3, [a - e * 8, sy - 26], [a - e * 15, sy - 36]);
    const ky = i === spad ? sy + 6 + q * 46 : sy + 1;
    S.el(a + e * 11, ky, 7, 7, K.sun);
    zaokr(c, '#6fbf4a', 3, () => c.ellipse(a + e * 13, 14, 19, 13, 0, 0, 2 * PI));
    S.el(a + e * 13, 6, 11, i === spad ? 7 : 5, '#7a1f2a');
    for (const g of [-9, 9]) {
      S.el(a + e * 13 + g, -1, 5, 5, '#fff');
      S.el(a + e * 13 + g, -1, 2.4, 2.4, K.ink);
    }
  }
  c.restore();
};
const HIST8 = {
  linie: ['x_g8a', 'x_g8b', 'x_g8c', 'x_g8d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    pokoj('hist-g8', W, H, '#a3442e', () => {
      for (const e of [-1, 1]) S.rr(x + e * 184 - 12, 0, 24, 306, 0, '#7a2a1c');
      S.wiel('#e9b04a', [0, 0], [W, 0], [W, 26], [0, 26]);
    });
    const zh = { w: 'krotkie', u: '#1f6b8f' };
    if (k < 2) {
      ludek(c, x - 128, 372, 174, { ...zh, p: k ? 1.7 : 2.2, m: 'ha', oczy: [1, 0] });
      const s = k ? 1 + 0.35 * gladko(lin(t, 0, 0.8)) : gladko(lin(t, 0.2, 1));
      if (s) waza(c, x + 58, 340, s * 1.05);
      if (!k && t > 0.4) raz('jest', D.brzek);
      if (k) for (let i = 0; i < 4; i++) if (t > 1 + i * 0.4) raz(`k${i}`, D.pik);
      return;
    }
    if (k === 2) {
      const q = lin(t, 1.2, 1.7),
        d = t > 0.7 && t < 1.8 ? Math.sin(t * 70) * 2.5 : 0;
      waza(c, x + d, 340, 1.5, 3, q * q);
      if (t > 1.7) raz('brz', () => {
        D.brzek();
        S.iskry(x + 140, 356, 18, [K.sun, '#fff'], 200);
      });
      if (t > 1.7) pisz(c, 'Brzdęk!', x, 70, 46, K.sun);
      return;
    }
    waza(c, x + 116, 340, 0.8, 3, 1);
    ludek(c, x + 4, 372, 166, { ...zh, l: 1.6, m: t > 1.8 ? 'ha' : 'o', oczy: [-1, 0] });
    const q = gladko(lin(t, 0, 1.6));
    ludek(c, x - 230 + q * 110, 372 - Math.abs(Math.sin(t * 10)) * 12 * (1 - q), 156, { w: 'dziecko', u: '#d97706', p: 2.2, m: 'o', oczy: [1, 0] });
    if (q === 1) {
      raz('list', D.dobrze);
      zaokr(c, '#fdf0d8', 3, () => c.roundRect(x - 100, 156, 46, 60, 4));
      for (let i = 0; i < 4; i++) S.rr(x - 92, 166 + i * 12, 30, 4, 1, '#8a5618');
    }
  },
};

export const ZIEMIA2 = [
  { id: 'g7', nazwa: 'Puzzle z lądów', poziom: 2, obraz: MIN(12, ''), graj: puzzle, historia: HIST7 },
  {
    id: 'g8',
    nazwa: 'Smok i żaby',
    poziom: 3,
    obraz: rys('<rect x="4" y="4" width="112" height="82" rx="14" fill="#cfe3b4"/><g fill="none" stroke-width="5"><circle cx="40" cy="36" r="25" stroke="#ff7b3a"/><circle cx="82" cy="34" r="23" stroke="#7c5bd6"/><circle cx="62" cy="66" r="17" stroke="#0b5f97"/></g><path d="M61 38l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ef4444" stroke="#0b2b36" stroke-width="2.500" stroke-linejoin="round"/>'),
    graj: trzesienie,
    historia: HIST8,
  },
];
