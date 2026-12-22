// Minerały: jak rośnie kryształ i kto kogo zarysuje. Rysunek, ruch, przebieg i historia każdego doświadczenia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, napis, szklo, plomien, sniezka } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, chmurka, pokoj, trawa } from './historie.js';
import { pisz } from './matma.js';
const { K, rnd, clamp } = S;
const PI = Math.PI;
const SOL = ['#fdfcf7', '#c4a5ff']; // dwa rodzaje klocków soli
const klocek = (x, y, b, k, o = 0, c = null) => {
  if (o) {
    c.save();
    c.translate(x, y);
    c.rotate(o);
    x = y = 0;
  }
  S.rr(x - b / 2, y - b / 2, b, b, b * 0.18, '#0b2b3688');
  S.rr(x - b / 2 + 1, y - b / 2 + 1, b - 2, b - 2, b * 0.18, SOL[k]);
  S.rr(x - b * 0.32, y - b * 0.34, b * 0.4, b * 0.14, 2, '#ffffffaa');
  if (o) c.restore();
};

/* ===== Kryształ: klocki siadają równo ===== */
const G = { pot: [] };
const DNO = 326;
// ile klocków, ile zarodków, co ile sekund siada kolejny
const naczynie = (x, w, ile, ziarna, tempo, b = 18) => {
  const nakol = Math.ceil(Math.sqrt(ile / ziarna)),
    cele = [];
  for (let i = 0; i < ile; i++) {
    const z = i % ziarna,
      n = Math.floor(i / ziarna),
      sx = ziarna > 1 ? ((z + 0.5) / ziarna - 0.5) * (w - 26) : 0;
    const kol = n % nakol,
      rz = Math.floor(n / nakol);
    cele.push([sx + (kol - (nakol - 1) / 2) * b, DNO - 8 - b / 2 - rz * b, (kol + rz) % 2]);
  }
  return {
    x,
    w,
    b,
    tempo,
    cele,
    t: 0,
    ma: 0,
    bl: cele.map((q) => ({ x: rnd(-w / 2 + 16, w / 2 - 16), y: rnd(150, DNO - 30), a: rnd(0, 6), o: rnd(0, 6), k: q[2], s: 0 })),
  };
};
const krokN = (p, dt) => {
  p.t += dt;
  const pow = 126 + (p.ma / p.cele.length) * 118; // lustro wody opada
  if (p.start && p.ma < p.cele.length && p.t > p.tempo) {
    p.t = 0;
    const b = p.bl[p.ma];
    b.s = 1;
    b.cel = p.cele[p.ma++];
    if (p.ma % 3 === 0) D.klik();
  }
  p.gotowe = p.ma === p.cele.length && p.bl.every((b) => b.s === 2);
  for (const b of p.bl) {
    if (!b.s) {
      if (Math.random() < dt * 3) b.a = rnd(0, 2 * PI);
      b.x = clamp(b.x + Math.cos(b.a) * 46 * dt, -p.w / 2 + 14, p.w / 2 - 14);
      b.y = clamp(b.y + Math.sin(b.a) * 46 * dt, pow + 14, DNO - 16);
      b.o += dt;
    } else if (b.s === 1) {
      const e = Math.min(1, dt * 7);
      b.x += (b.cel[0] - b.x) * e;
      b.y += (b.cel[1] - b.y) * e;
      b.o *= 1 - e;
      if (Math.abs(b.x - b.cel[0]) + Math.abs(b.y - b.cel[1]) < 1.5) Object.assign(b, { s: 2, x: b.cel[0], y: b.cel[1], o: 0 });
    }
  }
  return pow;
};
const naczynia = () => ({
  r: (dt, c, W) => {
    S.pracownia();
    for (const p of G.pot) {
      const pow = krokN(p, dt),
        x = W / 2 + p.x,
        t = performance.now() / 400;
      S.el(x + 6, DNO + 8, p.w * 0.56, 9, '#7a3d1c66');
      c.fillStyle = '#5fc9e666';
      c.fillRect(x - p.w / 2 + 3, pow, p.w - 6, DNO - pow);
      c.fillStyle = '#ffffff77';
      c.fillRect(x - p.w / 2 + 3, pow, p.w - 6, 4);
      for (const b of p.bl) klocek(x + b.x, b.y, p.b, b.k, b.o, c);
      kreska(c, '#effbfd', 5, [x - p.w / 2, 104], [x - p.w / 2, DNO], [x + p.w / 2, DNO], [x + p.w / 2, 104]);
      // woda ucieka jako para
      if (p.start && !p.gotowe)
        for (let i = -1; i < 2; i++) {
          const f = t * (p.ogien ? 2.4 : 0.8) + i * 2,
            q = (f / 5) % 1;
          c.globalAlpha = 0.7 * Math.abs(Math.sin(q * PI));
          S.el(x + i * p.w * 0.26 + Math.sin(f) * 5, pow - 12 - Math.abs(q) * 60, 7, 10, '#fff');
          c.globalAlpha = 1;
        }
      if (p.ogien === 1)
        for (let i = -1; i < 2; i++) {
          const h = 24 * (1 + 0.16 * Math.sin(performance.now() / 90 + i * 2));
          S.el(x + i * 34, DNO + 34 - h * 0.5, 10, h * 0.62, K.or);
          S.el(x + i * 34, DNO + 36 - h * 0.35, 5, h * 0.34, K.sun);
        }
      if (p.ogien === 0) pisz(c, 'zzz', x, DNO + 28, 24, '#bdeefb');
    }
  },
  oko: () => [S.szer() / 2, 220],
});
// Układanka: każda kolumna ma wysokość; nowy klocek trzyma się tylu ścian, ilu ma sąsiadów.
const U = { h: [], lot: null, zle: 0 };
const UB = 40;
const sasiedzi = (i) => 1 + (U.h[i - 1] > U.h[i] ? 1 : 0) + (U.h[i + 1] > U.h[i] ? 1 : 0);
const wolne = () => {
  const m = Math.max(...U.h);
  return U.h.map((h, i) => (h < m || Math.min(...U.h) === m ? i : -1)).filter((i) => i >= 0);
};
const ux = (i) => S.szer() / 2 + (i - (U.h.length - 1) / 2) * UB;
const uy = (r) => DNO - UB / 2 - r * UB;
const ukladanka = (gest) => ({
  r: (dt, c, W, H) => {
    S.tlo('solanka', () => {
      S.wiel(S.gr(0, 0, 0, H, '#1c86a6', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#0b2b36', [0, DNO], [W, DNO], [W, H], [0, H]);
    });
    const t = performance.now() / 1000;
    for (let i = 0; i < 9; i++) klocek(((i * 131 + t * 14) % (W + 60)) - 30, 60 + ((i * 47) % 90) + Math.sin(t + i) * 8, 20, i % 2, t * 0.5 + i, c);
    const m = Math.max(...U.h);
    U.h.forEach((h, i) => {
      for (let r = 0; r < h; r++) klocek(ux(i), uy(r), UB, (i + r) % 2);
      if (h < m && !U.lot) {
        c.strokeStyle = '#ffffffcc';
        c.lineWidth = 3;
        c.setLineDash([7, 6]);
        c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
        c.beginPath();
        c.roundRect(ux(i) - UB / 2 + 3, uy(h) - UB / 2 + 3, UB - 6, UB - 6, 6);
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
      }
    });
    const L = U.lot;
    if (L) {
      L.t += dt;
      const q = gladko(clamp(L.t * 2.6, 0, 1));
      let x = W / 2 + (ux(L.i) - W / 2) * q,
        y = 96 + (uy(L.r) - 96) * q;
      if (L.zle && L.t > 0.5) {
        const z = L.t - 0.5;
        x += z < 0.5 ? Math.sin(z * 50) * 5 : (z - 0.5) * 160;
        y -= z < 0.5 ? 0 : (z - 0.5) * 260;
      }
      klocek(x, y, UB, (L.i + L.r) % 2, L.zle && L.t > 1 ? L.t * 3 : 0, c);
      // zielone łączenia: tyle ścian trzyma klocek
      if (L.t > 0.4 && (!L.zle || L.t < 1)) {
        const k = L.zle ? '#ef4444' : K.mi,
          a = UB / 2;
        kreska(c, k, 6, [x - a + 5, y + a], [x + a - 5, y + a]);
        if (U.h[L.i - 1] > L.r) kreska(c, k, 6, [x - a, y - a + 5], [x - a, y + a - 5]);
        if (U.h[L.i + 1] > L.r) kreska(c, k, 6, [x + a, y - a + 5], [x + a, y + a - 5]);
      }
      if (!L.zle && L.t > 0.4 && !L.ok) {
        L.ok = 1;
        D.buch();
        S.iskry(x, y, 10, [K.mi, '#fff'], 150);
      }
      if (L.t > (L.zle ? 1.6 : 0.8)) {
        if (!L.zle) U.h[L.i]++;
        U.lot = null;
      }
    } else if (Math.min(...U.h) < m) klocek(W / 2, 96 + Math.sin(t * 3) * 6, UB, 0, Math.sin(t) * 0.2, c);
  },
  oko: () => (U.lot ? [ux(U.lot.i), uy(U.lot.r)] : [S.szer() / 2, 200]),
  d: (p) => {
    if (U.lot || !gest) return;
    const i = Math.round((p.x - ux(0)) / UB);
    if (i >= 0 && i < U.h.length && p.y > 110) gest(i);
  },
});
/* z życia: płatki śniegu */
const snieg = () => {
  let t = 0;
  const pl = Array.from({ length: 16 }, (_, i) => ({ x: rnd(0, 1), y: rnd(-20, 400), r: 7 + (i % 4) * 4, v: rnd(16, 40) }));
  const platek = (c, x, y, r, o, q = 1) => {
    c.save();
    c.translate(x, y);
    c.rotate(o);
    for (let a = 0; a < 6; a++) {
      c.rotate(PI / 3);
      kreska(c, '#fff', Math.max(2, r * 0.07), [0, 0], [0, -r * q]);
      for (const [d, l] of [
        [0.4, 0.28],
        [0.68, 0.2],
      ])
        if (q > d) for (const s of [-1, 1]) kreska(c, '#fff', Math.max(1.5, r * 0.06), [0, -r * d], [s * r * l, -r * (d + l * 0.7)]);
    }
    c.restore();
  };
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel(S.gr(0, 0, 0, H, '#0b1026', '#29507f'), [0, 0], [W, 0], [W, H], [0, H]);
      for (const p of pl) {
        p.y = p.y > H + 20 ? -20 : p.y + p.v * dt;
        platek(c, p.x * W, p.y, p.r, t * 0.4 + p.x * 6);
      }
      S.el(W / 2, 200, 138, 138, '#1c3d6acc');
      platek(c, W / 2, 200, 118, 0, clamp(t / 3, 0.05, 1));
      const n = clamp(Math.floor((t - 2.6) / 0.35), 0, 6);
      for (let i = 0; i < n; i++) pisz(c, i + 1, W / 2 + Math.sin((i * PI) / 3) * 158, 200 - Math.cos((i * PI) / 3) * 158, 28, K.sun);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const KOST = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="#fff" stroke="#8b5cf6" stroke-width="3"/>`;
const DUZE = (x) => KOST(x + 7, 48, 22),
  MALE = (x) => [2, 11, 20].map((q) => KOST(x + q + 1, 62, 8)).join('');
async function krysztal(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, kroki } = L;
  G.pot = [naczynie(0, 280, 30, 1, 0.24, 24)];
  S.scena(naczynia());
  G.pot[0].start = 1;
  await say('g1_1');
  await S.kiedy(() => G.pot[0].gotowe);
  S.iskry(S.szer() / 2, 260, 26);
  D.dobrze();
  await say('g1_2');
  await sleep(300);
  pasek(0.25);
  G.pot = [naczynie(-98, 156, 36, 6, 0.09, 15), naczynie(98, 156, 36, 1, 0.24, 15)];
  G.pot[0].ogien = 1;
  G.pot[1].ogien = 0;
  const O = (a, b) =>
    rys(szklo(14, '#d8f0f5', 24) + szklo(70, '#d8f0f5', 24) + a(14) + b(70) + `<g transform="translate(20 66) scale(.7)">${plomien(16, 0)}</g>` + napis('zzz', 88, 88, 15, '#29a6d8'));
  const traf = await zaklad('g1_q', [O(DUZE, MALE), O(MALE, DUZE), O(DUZE, DUZE)], ['Tam, gdzie szybko', 'Tam, gdzie powoli', 'Takie same'], 1);
  przyciski('');
  for (const p of G.pot) p.start = 1;
  await S.kiedy(() => G.pot.every((p) => p.gotowe));
  await werdykt(traf);
  await say('g1_3');
  // dziecko sadza klocki tam, gdzie trzymają najmocniej
  for (const [n, h] of [
    [3, 3, 3, 2, 2, 1, 1],
    [4, 4, 3, 4, 2, 3, 3],
  ].entries()) {
    pasek(0.45 + n * 0.2);
    Object.assign(U, { h: [...h], lot: null });
    let powiedz = 0;
    S.scena(
      ukladanka((i) => {
        const w = wolne();
        if (!w.includes(i)) return;
        const zle = sasiedzi(i) < Math.max(...w.map(sasiedzi));
        U.lot = { i, r: U.h[i], t: 0, zle };
        D.klik();
        if (zle && !powiedz) {
          powiedz = 1;
          say('g1_nie').then(() => {
            powiedz = 0;
          });
        }
      }),
    );
    if (!n) cel('g1_4');
    kroki(null);
    await S.kiedy(() => !U.lot && Math.min(...U.h) === Math.max(...U.h));
    S.konfetti();
    D.wygrana();
    mina(n ? 'szok tanczy' : 'happy');
    await say('g1_tak');
    mina();
  }
  await koniec(
    'g_zas',
    'g1_zyc',
    [
      rys(szklo(42, '#8fe0f2', 30) + [0, 1, 2, 3].map((i) => KOST(44 + i * 8, 8 + (i % 2) * 8, 6)).join('')),
      rys(
        '<ellipse cx="60" cy="62" rx="44" ry="13" fill="#fff" stroke="#1f7a93" stroke-width="4"/><ellipse cx="60" cy="60" rx="30" ry="7" fill="#8fe0f2"/>' +
          str('M44 40q-6-8 0-16M60 40q-6-8 0-16M76 40q-6-8 0-16', '#8fa3ab'),
      ),
      rys('<circle cx="54" cy="38" r="28" fill="#d8f0f5" stroke="#0b2b36" stroke-width="5"/>' + KOST(44, 28, 20) + str('M75 58l22 24')),
    ],
    0,
    snieg,
  );
}

/* ===== Król kamieni: twardszy rysuje miękkiego ===== */
const KAM = {
  gips: { n: 'Gips', t: 2, k: ['#f5efe0', '#d9cfb8', '#fffdf5'] },
  kalcyt: { n: 'Kalcyt', t: 3, k: ['#f2b36b', '#c9853c', '#ffd9a3'] },
  fluoryt: { n: 'Fluoryt', t: 4, k: ['#5fc79a', '#2f8f68', '#a5efcb'] },
  kwarc: { n: 'Kwarc', t: 7, k: ['#f3a6d0', '#c06a9c', '#ffd6ec'] },
  rubin: { n: 'Rubin', t: 9, k: ['#e23b55', '#9c1a32', '#ff8a9b'] },
  diament: { n: 'Diament', t: 10, k: ['#a9e8ff', '#5bb4d9', '#effcff'] },
};
const KSZT = [
  [-0.95, 0.2],
  [-0.6, -0.62],
  [0.1, -0.9],
  [0.72, -0.5],
  [1, 0.25],
  [0.6, 0.8],
  [-0.55, 0.8],
];
const kamien = (c, x, y, r, id, { rysy = 0, mina = 'u', korona = 0 } = {}) => {
  const [a, b, d] = KAM[id].k,
    P = KSZT.map(([p, q]) => [x + p * r, y + q * r]);
  S.el(x, y + r * 0.84, r * 0.9, r * 0.16, '#7a3d1c55');
  S.wiel(a, ...P);
  S.wiel(b, P[4], P[5], P[6], [x + r * 0.05, y + r * 0.35]);
  S.wiel(d, P[1], P[2], [x, y - r * 0.3], [x - r * 0.45, y - r * 0.18]);
  c.strokeStyle = K.ink;
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.beginPath();
  P.forEach(([p, q], i) => (i ? c.lineTo(p, q) : c.moveTo(p, q)));
  c.closePath();
  c.stroke();
  for (let i = 0; i < Math.min(rysy, 3); i++) {
    const h = y + r * (-0.42 + i * 0.4);
    kreska(c, K.ink, 5, [x - r * 0.52, h], [x - r * 0.2, h + r * 0.12], [x + r * 0.1, h - r * 0.04], [x + r * 0.5, h + r * 0.14]);
    kreska(c, '#fff', 2, [x - r * 0.52, h], [x - r * 0.2, h + r * 0.12], [x + r * 0.1, h - r * 0.04], [x + r * 0.5, h + r * 0.14]);
  }
  for (const s of [-1, 1]) {
    S.el(x + s * r * 0.24, y - r * 0.02, r * 0.13, r * 0.16, '#fff');
    S.el(x + s * r * 0.24, y + r * 0.01, r * 0.07, r * 0.09, K.ink);
  }
  c.strokeStyle = K.ink;
  c.lineWidth = r * 0.07;
  c.lineCap = 'round';
  c.beginPath();
  if (mina === 'u') c.arc(x, y + r * 0.22, r * 0.17, 0.3, PI - 0.3);
  else c.arc(x, y + r * 0.44, r * 0.14, PI + 0.4, -0.4);
  c.stroke();
  if (korona)
    S.wiel(
      K.sun,
      [x - r * 0.4, y - r * 0.75],
      [x - r * 0.5, y - r * 1.4],
      [x - r * 0.2, y - r * 1.05],
      [x, y - r * 1.5],
      [x + r * 0.2, y - r * 1.05],
      [x + r * 0.5, y - r * 1.4],
      [x + r * 0.4, y - r * 0.75],
    );
};
const kamSvg = (id, dod = '') => {
  const p = KSZT.map(([a, b]) => `${(60 + a * 30).toFixed()},${(50 + b * 30).toFixed()}`).join(' ');
  return `<polygon points="${p}" fill="${KAM[id].k[0]}" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/><circle cx="52" cy="50" r="4" fill="#0b2b36"/><circle cx="68" cy="50" r="4" fill="#0b2b36"/>${dod}`;
};
const A = { ka: [], para: null };
const stawiaj = (ids) => {
  A.ka = ids.map((id) => ({ id, rysy: 0, sel: 0, dx: 0, dy: 0 }));
  Object.assign(A, { para: null, krol: -1 });
};
const ax = (i) => S.szer() / 2 + (i - (A.ka.length - 1) / 2) * Math.min(150, (S.szer() - 30) / A.ka.length);
const ar = () => Math.min(48, (S.szer() - 40) / A.ka.length / 2.3);
const ring = (gest) => ({
  r: (dt, c, W) => {
    S.pracownia();
    const r = ar();
    if (A.para) {
      const p = A.para;
      p.t += dt;
      const q = gladko(clamp(p.t * 2.4, 0, 1)) - gladko(clamp((p.t - 1.7) * 2.4, 0, 1)),
        tarcie = p.t > 0.5 && p.t < 1.6 ? Math.sin(p.t * 22) * 12 : 0;
      p.ij.forEach((i, s) => {
        const k = A.ka[i];
        k.dx = (W / 2 + (s ? 1 : -1) * r * 0.86 - ax(i)) * q + (s ? tarcie : -tarcie);
        k.dy = -118 * q;
      });
      if (p.t > 0.5 && p.t < 1.6 && Math.random() < 0.5) S.iskry(W / 2, 166, 2, [K.sun, '#fff'], 180);
      if (p.t > 0.6 && !p.s) {
        p.s = 1;
        D.szur();
      }
      if (p.t > 1.2 && !p.w) {
        p.w = 1;
        const [a, b] = p.ij.map((i) => A.ka[i]);
        (KAM[a.id].t < KAM[b.id].t ? a : b).rysy++;
        D.zle();
      }
      if (p.t > 2.2) {
        for (const i of p.ij) Object.assign(A.ka[i], { dx: 0, dy: 0, sel: 0 });
        A.para = null;
      }
    }
    A.ka.forEach((k, i) => {
      const x = ax(i) + k.dx,
        y = 284 + k.dy;
      if (k.sel) {
        c.strokeStyle = K.sun;
        c.lineWidth = 6;
        c.beginPath();
        c.arc(x, y, r * 1.18, 0, 7);
        c.stroke();
      }
      kamien(c, x, y, r, k.id, { rysy: k.rysy, mina: k.rysy ? 's' : 'u', korona: A.krol === i });
      if (!k.dy) pisz(c, KAM[k.id].n, x, 284 + r + 24, Math.min(22, r * 0.5));
    });
  },
  oko: () => (A.para ? [S.szer() / 2, 170] : [S.szer() / 2, 280]),
  d: (p) => {
    if (!gest || A.para) return;
    const i = A.ka.findIndex((k, n) => Math.hypot(p.x - ax(n), p.y - 284) < ar() * 1.25);
    if (i < 0) return;
    D.klik();
    A.ka[i].sel ^= 1;
    const s = A.ka.map((k, n) => (k.sel ? n : -1)).filter((n) => n >= 0);
    if (s.length === 2) {
      A.para = { ij: s, t: 0 };
      gest(s);
    }
  },
});
/* Zajrzyjmy do środka: kartki grafitu się ślizgają, sieć diamentu trzyma */
const grafit = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel('#eef7fa', [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#fff6d8', [0, 316], [W, 316], [W, H], [0, H]);
      const q = clamp((t - 1.2) / 3.4, 0, 1),
        x0 = W / 2 - 150 + q * 120;
      if (q > 0 && q < 1 && Math.floor(t * 3) !== Math.floor((t - dt) * 3)) D.szur();
      for (let w = 0; w < 5; w++) {
        // dolne kartki zostają na papierze jedna po drugiej
        const zostaje = clamp(q * 5 - (4 - w), 0, 1) * (w > 1 ? 1 : 0),
          x = x0 - zostaje * q * 60 * (w - 1),
          y = 132 + w * 42;
        for (let i = 0; i < 6; i++) {
          if (i < 5) kreska(c, '#64748b', 6, [x + i * 30, y], [x + i * 30 + 30, y]);
          S.el(x + i * 30, y, 12, 12, K.ink);
          S.el(x + i * 30 - 3, y - 4, 4, 3, '#94a3b8');
        }
      }
      // ołówek
      c.save();
      c.translate(x0 + 78, 112);
      c.rotate(0.35);
      S.wiel('#ffd9b8', [-26, -40], [26, -40], [0, 6]);
      S.wiel('#3b4a52', [-9, -10], [9, -10], [0, 6]);
      S.rr(-26, -170, 52, 132, 0, K.sun);
      S.rr(-8, -170, 16, 132, 0, '#ffe28a');
      c.restore();
      if (q > 0.2) S.strz(x0 + 166, 130, 34, 0, K.or);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const siec = () => {
  let t = 0,
    bum = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel(S.gr(0, 0, 0, H, '#dff6ff', '#9fdcf5'), [0, 0], [W, 0], [W, H], [0, H]);
      const f = (t % 1.5) / 1.5,
        kat = f < 0.5 ? -1.1 + f * 0.5 : -1.1 + 0.25 + clamp((f - 0.5) * 6, 0, 1) * 0.95;
      if (f > 0.66 && !bum) {
        bum = 1;
        D.brzek();
        S.iskry(W / 2 + 60, 130, 14, ['#fff', K.sun], 260);
      }
      if (f < 0.5) bum = 0;
      const P = (i, j) => [W / 2 + (i - 3) * 46, 150 + j * 44 + (bum ? Math.sin(t * 60) * 0.8 : 0)];
      for (let j = 0; j < 5; j++)
        for (let i = j % 2; i < 7; i += 2) {
          const [x, y] = P(i, j);
          for (const d of [-1, 1]) if (j < 4 && i + d >= 0 && i + d < 7) kreska(c, '#1f7a93', 8, [x, y], P(i + d, j + 1));
        }
      for (let j = 0; j < 5; j++)
        for (let i = j % 2; i < 7; i += 2) {
          const [x, y] = P(i, j),
            wzor = i === 3 && j === 1;
          S.el(x, y, 15, 15, wzor ? K.or : K.ink);
          S.el(x - 4, y - 5, 5, 4, '#94a3b8');
          if (wzor)
            for (const [a, b] of [
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ])
              kreska(c, K.or, 9, [x + a * 13, y + b * 12], [x + a * 31, y + b * 30]);
        }
      // młotek się odbija
      c.save();
      c.translate(W / 2 + 176, 96);
      c.rotate(kat);
      S.rr(-120, -6, 130, 12, 5, '#a86c42');
      S.rr(-136, -26, 30, 58, 6, '#64748b');
      c.restore();
    },
    oko: () => [S.szer() / 2 + 60, 140],
  };
};
/* z życia: wiertło z diamentem */
const wiertlo = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const q = clamp(t / 5, 0, 1),
        y = 150 + q * 110;
      S.wiel('#cfe9f2', [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#9aa8ae', [0, 200], [W, 200], [W, H], [0, H]);
      for (let i = 0; i < 40; i++) S.el((i * 73) % W, 212 + ((i * 41) % 180), 4 + (i % 3) * 2, 3 + (i % 2) * 2, i % 2 ? '#7d8b91' : '#b8c4c9');
      S.rr(W / 2 - 24, 200, 48, Math.max(0, y - 200 + 40), 4, '#5b686e');
      S.rr(W / 2 - 12, y - 170, 24, 176, 3, '#64748b');
      for (let i = 0; i < 6; i++) {
        const s = ((i * 28 + t * 160) % 168) - 168;
        kreska(c, '#cbd5e1', 5, [W / 2 - 11, y + s], [W / 2 + 11, y + s + 12]);
      }
      S.wiel('#a9e8ff', [W / 2 - 24, y], [W / 2 + 24, y], [W / 2 + 12, y + 40], [W / 2 - 12, y + 40]);
      S.wiel('#effcff', [W / 2 - 24, y], [W / 2, y], [W / 2 - 6, y + 20]);
      if (q < 1 && y > 162) S.iskry(W / 2 + rnd(-24, 24), Math.max(204, y + 30), 1, ['#e5e7eb', K.sun], 220);
      S.rr(W / 2 - 64, y - 230, 128, 66, 14, K.or);
      robocik(c, W / 2 + 150, 214, 110, { m: 'ha', l: 1.9, czapka: '' });
    },
    oko: () => [S.szer() / 2, 230],
  };
};
const tasuj = (t) =>
  t
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((v) => v[1]);
async function krol(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, kroki, krok } = L;
  S.scena(grafit());
  await Promise.all([say('g2_1'), sleep(4800)]);
  S.scena(siec());
  await Promise.all([say('g2_2'), sleep(3600)]);
  pasek(0.2);
  // palec i gips
  let drap = -1;
  const T = { t: 0 };
  S.scena({
    r: (dt, c, W) => {
      S.pracownia();
      if (drap >= 0) T.t += dt;
      kamien(c, W / 2, 250, 82, 'gips', { rysy: T.t > 0.9 ? 1 : 0, mina: T.t > 0.9 ? 's' : 'u' });
      const q = drap < 0 ? 0 : clamp(T.t / 1.2, 0, 1);
      c.save();
      c.translate(W / 2 - 44 + q * 92, 214 + (drap < 0 ? -84 + Math.sin(performance.now() / 300) * 6 : 0));
      c.rotate(PI - 0.4);
      S.rr(-17, 0, 34, 120, 17, '#ffd9b8');
      S.rr(-12, -7, 24, 34, 10, '#fff1e6');
      S.rr(-12, -7, 24, 8, 4, '#fff');
      c.restore();
    },
    oko: () => [S.szer() / 2, 240],
  });
  const PAL = (r) =>
    `<g transform="translate(88 6) rotate(28)"><rect width="22" height="44" rx="11" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/><rect x="4" y="26" width="14" height="16" rx="6" fill="#fff"/>${r ? str('M4 32l14 6', '#ef4444') : ''}</g>`;
  const RYSA = str('M42 62l12 5 10-4 14 6', '#ef4444');
  const traf = await zaklad(
    'g2_q',
    [rys(kamSvg('gips', RYSA) + PAL(0)), rys(kamSvg('gips') + PAL(1)), rys(kamSvg('gips') + PAL(0) + str('M10 14l12 12M22 14l-12 12', '#8fa3ab'))],
    ['Paznokieć porysuje gips', 'Gips porysuje paznokieć', 'Nikt nikogo'],
    0,
  );
  przyciski('');
  drap = 0;
  D.szur();
  await sleep(1500);
  await werdykt(traf);
  await say('g2_3');
  for (const [n, ids] of [
    [0, ['kalcyt', 'gips', 'kwarc']],
    [1, ['fluoryt', 'rubin', 'kwarc', 'diament']],
  ]) {
    pasek(0.42 + n * 0.2);
    const ka = tasuj(ids),
      top = ka.reduce((m, id, i) => (KAM[id].t > KAM[ka[m]].t ? i : m), 0);
    stawiaj(ka);
    let bylo = 0,
      dobrze = 0;
    S.scena(
      ring(() => {
        if (!bylo++) sleep(2300).then(() => !dobrze && (krok(1), cel('g2_5')));
      }),
    );
    kroki([
      rys(`<g transform="translate(-18 8) scale(.8)">${kamSvg(ka[0])}</g><g transform="translate(42 8) scale(.8)">${kamSvg(ka[1])}</g>` + str('M60 8v10M48 12l5 8M72 12l-5 8', '#ff7b3a')),
      rys(kamSvg(ka[top]) + '<path d="M44 24l-6-22 13 10 9-12 9 12 13-10-6 22z" fill="#ffc92e" stroke="#0b2b36" stroke-width="3"/>'),
    ]);
    przyciski(
      ka
        .map(
          (id, i) =>
            `<button class="btn" data-v="${i}" aria-label="Koronę dostaje ${KAM[id].n}"><svg viewBox="26 -4 68 84">${kamSvg(id, '<path d="M44 20l-6-20 13 9 9-12 9 12 13-9-6 20z" fill="#ffc92e" stroke="#0b2b36" stroke-width="3"/>')}</svg></button>`,
        )
        .join(''),
    );
    klik((v) => {
      if (A.para) return;
      if (+v === top) dobrze = 1;
      else {
        D.niewiem();
        say('g2_nie');
      }
    });
    cel(n ? 'g2_6' : 'g2_4');
    await S.kiedy(() => dobrze);
    klik(null);
    kroki(null);
    A.krol = top;
    D.wygrana();
    S.konfetti();
    mina(n ? 'szok tanczy' : 'happy');
    await say('g2_tak');
    mina();
  }
  await koniec(
    'g_zas',
    'g2_zyc',
    [
      rys(
        '<rect x="8" y="36" width="46" height="26" rx="10" fill="#f9a8d4" stroke="#0b2b36" stroke-width="3"/><rect x="72" y="20" width="18" height="50" rx="4" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3"/>' +
          str('M81 20q-5-6 0-12'),
      ),
      rys(
        `<rect x="30" y="44" width="60" height="32" rx="10" fill="#f9a8d4" stroke="#0b2b36" stroke-width="3"/>` +
          str('M42 58l14 5 12-5 12 6', '#ef4444') +
          `<g transform="translate(-22 -14)">${PAL(0)}</g>`,
      ),
      rys('<circle cx="36" cy="44" r="20" fill="#ffc92e" stroke="#8a5f05" stroke-width="4"/>' + `<g transform="translate(-14 14)">${PAL(0)}</g>` + napis('?', 62, 30, 26, '#c2410c')),
    ],
    0,
    wiertlo,
  );
}

/* ===== Historie ===== */
const krysztalek = (c, x, y, dl, g, o) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  S.wiel('#d8f0f5', [-g, 0], [-g, -dl + g], [0, -dl], [g, -dl + g], [g, 0]);
  S.wiel('#fff', [-g, 0], [-g, -dl + g], [0, -dl], [-g * 0.2, 0]);
  S.wiel('#9fcfe0', [g * 0.5, 0], [g * 0.5, -dl + g * 0.6], [g, -dl + g], [g, 0]);
  c.restore();
};
const kask = (c, x, y, h) => {
  S.el(x, y - h * 0.93, h * 0.21, h * 0.12, K.sun);
  S.rr(x - h * 0.24, y - h * 0.93, h * 0.48, h * 0.045, 3, '#d9a400');
  S.el(x, y - h * 0.99, h * 0.05, h * 0.05, '#fff');
};
const jaskinia = (W, H) => {
  S.wiel('#2a1d3f', [0, 0], [W, 0], [W, H], [0, H]);
  for (let i = 0; i < 26; i++) S.el((i * 97) % W, i % 2 ? 0 : H, 60, 26 + ((i * 31) % 40), i % 3 ? '#3a2a55' : '#1d1430');
};
const HIST1 = {
  linie: ['x_g1a', 'x_g1b', 'x_g1c', 'x_g1d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    S.tlo('hist-g1', () => jaskinia(W, H));
    if (k === 0) {
      const dz = lin(t, 2.4, 3);
      S.rr(x + 40, 90, W / 2, 260, 20, '#5b4a3a');
      for (let i = 0; i < 12; i++) S.el(x + 60 + ((i * 53) % (W / 2)), 110 + ((i * 67) % 220), 16, 12, i % 2 ? '#6d5a47' : '#4a3b2d');
      if (dz) {
        raz('bum', () => {
          D.buch();
          S.wstrzas(7);
          S.iskry(x + 74, 210, 26, ['#a8937c', '#fff']);
        });
        S.el(x + 78, 210, 52 * dz, 66 * dz, '#0b1026');
        for (let i = 0; i < 3; i++) krysztalek(c, x + 56 + i * 22, 262, 70 * dz, 8, (i - 1) * 0.4);
      }
      for (const [i, a] of [-130, -40].entries()) {
        const f = dz ? 0.6 : Math.abs(Math.sin(t * 4 + i)) * 1.6 + 0.8;
        ludek(c, x + a, 352, 118, { u: i ? '#0e7490' : '#b45309', m: dz ? 'o' : '', p: f, l: 0.4, oczy: [1, 0] });
        kask(c, x + a, 352, 118);
        const bx = x + a + 20 + Math.sin(f) * 34,
          by = 286 + Math.cos(f) * 30;
        if (!dz) {
          kreska(c, '#a86c42', 6, [bx - 4, by + 12], [bx + 18, by - 26]);
          kreska(c, '#cbd5e1', 7, [bx - 2, by - 28], [bx + 18, by - 28], [bx + 36, by - 14]);
        }
      }
      if (!dz && Math.floor(t * 1.3) !== Math.floor((t - 0.017) * 1.3)) D.buch();
      return;
    }
    if (k === 3) {
      const n = Math.min(35, Math.floor(t * 9));
      if (n % 5 === 1) raz(`k${n}`, D.klik);
      for (let i = 0; i < n; i++) {
        const kol = i % 5,
          rz = Math.floor(i / 5);
        klocek(x + (kol - 2) * 34, 350 - rz * 34, 34, (kol + rz) % 2);
      }
      for (let i = 0; i < 7; i++) klocek(x - 170 + ((i * 61 + t * 40) % 340), 70 + Math.sin(t * 2 + i) * 30, 18, i % 2, t + i, c);
      return;
    }
    for (const [a, b, dl, g, o] of [
      [-170, 380, 230, 17, 0.5],
      [150, 390, 250, 20, -0.55],
      [-30, 390, 170, 14, 0.15],
      [70, 385, 130, 12, 0.7],
      [-120, 390, 120, 12, -0.4],
    ])
      krysztalek(c, x + a, b, dl, g, o);
    if (k === 1) {
      ludek(c, x - 14, 366, 62, { u: '#b45309', m: 'o', oczy: [0, -1], l: 2.4, p: 2.4 });
      kask(c, x - 14, 366, 62);
      const q = lin(t, 1.8, 2.6);
      if (q) {
        raz('bus', D.silnik);
        const bx = x - 118 + (1 - q) * -200;
        S.rr(bx, 80, 236, 56, 10, K.sun);
        for (let i = 0; i < 6; i++) S.rr(bx + 12 + i * 37, 90, 29, 20, 4, '#0e4a5c');
        for (const e of [44, 190]) S.el(bx + e, 138, 13, 13, K.ink);
        krysztalek(c, x - 118, 178, 230, 14, PI / 2);
      }
    }
    if (k === 2) {
      const d = Math.sin(t * 24) * (t > 1 && t < 4 ? 2 : 0);
      krysztalek(c, x + 60 + d, 372, 250, 26, 0.35);
      robocik(c, x - 10 + d, 372, 130, { m: t > 2.6 ? 'zawrot' : 'zle', l: 1.4, p: 1.9, o: 0.12 });
      S.rr(x - 72, 288, 34, 48, 9, '#7c3aed');
      if (t > 1.4) for (let i = 0; i < 3; i++) S.el(x - 48 + i * 34, 220 - ((t * 60 + i * 20) % 50), 4, 6, K.sk);
    }
  },
};
const lupa = (c, x, y, r) => {
  S.el(x, y, r * 0.42, r, '#bdeefb99');
  c.strokeStyle = '#a8730a';
  c.lineWidth = 8;
  c.beginPath();
  c.ellipse(x, y, r * 0.42, r, 0, 0, 7);
  c.stroke();
  kreska(c, '#8a4f2a', 9, [x, y + r], [x, 320]);
  kreska(c, '#8a4f2a', 9, [x - 26, 322], [x + 26, 322]);
};
const brylant = (c, x, y, r) => {
  S.wiel('#a9e8ff', [x - r, y - r * 0.3], [x - r * 0.55, y - r * 0.8], [x + r * 0.55, y - r * 0.8], [x + r, y - r * 0.3], [x, y + r]);
  S.wiel('#effcff', [x - r, y - r * 0.3], [x - r * 0.55, y - r * 0.8], [x - r * 0.1, y - r * 0.3]);
  S.wiel('#5bb4d9', [x - r * 0.1, y - r * 0.3], [x + r, y - r * 0.3], [x, y + r]);
};
const HIST2 = {
  linie: ['x_g2a', 'x_g2b', 'x_g2c', 'x_g2d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k < 2) {
      trawa('hist-g2', W, H);
      S.rr(x + 74, 282, 96, 12, 4, '#8a4f2a');
      for (const e of [84, 152]) S.rr(x + e, 290, 9, 36, 2, '#6d3d1f');
      const swieci = k === 1 || t > 2;
      if (swieci) {
        c.globalAlpha = 0.55;
        S.wiel('#fff3a8', [W * 0.14, 44], [x - 4, 130], [x + 122, 264], [x - 4, 240], [W * 0.14, 78]);
        c.globalAlpha = 1;
      }
      lupa(c, x, 186, 62);
      const q = k === 1 ? lin(t, 0, 1.3) : 0;
      if (q < 1) {
        if (q) S.iskry(x + 122, 262, 1, [K.or, K.sun], 130);
        brylant(c, x + 122, 266, 18 * (1 - q) + 1);
      } else {
        raz('puf', () => {
          D.plum();
          S.iskry(x + 122, 262, 30, ['#cbd5e1', '#fff'], 200);
          S.wstrzas(5);
        });
        for (let i = 0; i < 4; i++) {
          c.globalAlpha = clamp(1.6 - (t - 1.3) * 0.5, 0, 0.8);
          S.el(x + 122 + Math.sin(i * 3 + t) * 16, 250 - i * 22 - (t - 1.3) * 26, 18 + i * 4, 14 + i * 3, '#94a3ab');
          c.globalAlpha = 1;
        }
      }
      ludek(c, x - 100, 330, 128, { w: 'peruka', u: '#1e3a8a', m: q === 1 ? 'o' : '', p: q === 1 ? 2.6 : 1.3, l: q === 1 ? 2.6 : 0.5, oczy: [1, 0] });
      return;
    }
    pokoj('hist-g2b', W, H, '#b9c4e8', () => {});
    if (k === 2) {
      const cien = [
        () => brylant(c, x - 120, 160, 44),
        () => {
          for (const [a, b, r] of [
            [0, 6, 40],
            [-24, 14, 24],
            [22, -8, 26],
          ])
            S.el(x + a, 160 + b, r, r * 0.8, '#27323a');
          S.el(x - 12, 146, 10, 6, '#5b6b75');
        },
        () => {
          c.save();
          c.translate(x + 120, 160);
          c.rotate(0.5);
          S.rr(-13, -62, 26, 84, 0, K.sun);
          S.wiel('#ffd9b8', [-13, 22], [13, 22], [0, 52]);
          S.wiel('#3b4a52', [-5, 40], [5, 40], [0, 52]);
          c.restore();
        },
      ];
      cien.forEach((f, i) => {
        if (t < i * 0.8) return;
        raz(`p${i}`, D.plum);
        f();
        if (t > 2.6) {
          raz('k', D.klik);
          kreska(c, '#fff', 4, [x - 120 + i * 120, 216], [x - 120 + i * 120, 246]);
          S.el(x - 120 + i * 120, 272, 24, 24, K.ink);
          S.el(x - 127 + i * 120, 263, 8, 6, '#94a3b8');
        }
      });
      return;
    }
    robocik(c, x, 352, 170, { m: 'o', l: 1.7, p: 1.7, oczy: [Math.sin(t * 3), 0] });
    brylant(c, x - 104, 262, 30);
    c.save();
    c.translate(x + 108, 250);
    c.rotate(0.3 + Math.sin(t * 4) * 0.1);
    S.rr(-9, -50, 18, 70, 0, K.sun);
    S.wiel('#ffd9b8', [-9, 20], [9, 20], [0, 42]);
    c.restore();
    chmurka(c, x, 74, 34);
    pisz(c, '?', x, 76, 44, K.or);
  },
};

export const MINERALY = [
  { id: 'g1', nazwa: 'Kryształ', poziom: 1, obraz: rys(KOST(26, 40, 40) + KOST(58, 22, 28) + KOST(70, 54, 24)), graj: krysztal, historia: HIST1 },
  {
    id: 'g2',
    nazwa: 'Król kamieni',
    poziom: 2,
    obraz: rys(kamSvg('kwarc', '<path d="M44 24l-6-22 13 10 9-12 9 12 13-10-6 22z" fill="#ffc92e" stroke="#0b2b36" stroke-width="3"/>')),
    graj: krol,
    historia: HIST2,
  },
];
