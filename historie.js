// Wesołe historie na początek doświadczeń. Każda ma kilka kwestii (x_…) i jedną animowaną scenę.
// k = numer kwestii, t = sekundy od jej początku. Fakty i legendy są rozdzielone: legenda ma „podobno” albo „legenda mówi”.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
const { K, clamp } = S;
const PI = Math.PI;
export const lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const gladko = (q) => q * q * (3 - 2 * q);
export const kreska = (c, k, w, ...p) => {
  c.strokeStyle = k;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
const usta = (c, x, y, r, typ, k = K.ink) => {
  c.strokeStyle = k;
  c.lineWidth = Math.max(2, r * 0.3);
  c.lineCap = 'round';
  if (typ === 'o') return S.el(x, y + r * 0.2, r * 0.45, r * 0.6, k);
  if (typ === 'ha') {
    c.fillStyle = k;
    c.beginPath();
    c.arc(x, y - r * 0.2, r, 0.1, PI - 0.1);
    c.fill();
    return S.el(x, y + r * 0.5, r * 0.45, r * 0.22, '#ef4444');
  }
  c.beginPath();
  if (typ === 'zle') c.arc(x, y + r, r, PI + 0.5, -0.5);
  else c.arc(x, y - r * 0.4, r, 0.4, PI - 0.4);
  c.stroke();
};
/* Człowiek: w = włosy, u = ubranie, m = usta, l i p = kąty rąk, s = siedzi */
export const ludek = (c, x, y, h, { w = '', u = '#7c3aed', m = '', l = 0.5, p = 0.5, s = 0, o = 0, oczy = [0, 0] } = {}) => {
  const j = h / 100;
  c.save();
  c.translate(x, y);
  c.scale(j, j);
  if (s) {
    S.rr(-16, -14, 46, 13, 6, '#3b4a52');
    S.rr(22, -14, 14, 14, 5, '#3b4a52');
  } else for (const q of [-13, 3]) S.rr(q, -26, 10, 26, 4, '#3b4a52');
  for (const [q, a] of [
    [-1, l],
    [1, p],
  ]) {
    const ax = q * 17,
      ay = -56,
      bx = ax + q * Math.sin(a) * 27,
      by = ay + Math.cos(a) * 27;
    kreska(c, u, 9, [ax, ay], [bx, by]);
    S.el(bx, by, 6, 6, '#ffd9b8');
  }
  S.rr(-20, -64, 40, 46, 13, u);
  c.translate(0, -78);
  c.rotate(o);
  if (w === 'peruka')
    for (const [a, b, r] of [
      [-20, 2, 11],
      [20, 2, 11],
      [-22, 16, 10],
      [22, 16, 10],
      [-13, -14, 12],
      [13, -14, 12],
      [0, -18, 12],
    ])
      S.el(a, b, r, r, '#e5e7eb');
  S.el(0, 0, 20, 20, '#ffd9b8');
  if (w === 'dziecko') S.el(0, -14, 20, 10, '#8a4f2a');
  if (w === 'krotkie') {
    S.el(0, -15, 19, 8, '#3b2a1a');
    S.rr(-9, 5, 18, 5, 2, '#3b2a1a');
  }
  if (w === 'korona') {
    S.wiel(K.sun, [-19, -12], [-23, -34], [-10, -22], [0, -37], [10, -22], [23, -34], [19, -12]);
    S.el(0, -17, 4, 4, '#ef4444');
    S.el(0, 17, 14, 10, '#8a4f2a');
  }
  if (w === 'turban') {
    S.el(0, -14, 23, 13, '#fdfcf7');
    S.el(0, -16, 5, 5, K.sk);
    S.wiel('#e5e7eb', [-10, 12], [10, 12], [0, 32]);
  }
  for (const q of [-7, 7]) {
    S.el(q, -2, 5, 6, '#fff');
    S.el(q + clamp(oczy[0], -1, 1) * 2, -2 + clamp(oczy[1], -1, 1) * 2.5, 2.7, 3.2, K.ink);
  }
  usta(c, 0, 9, 6, m);
  c.restore();
};
/* Mały Alebob: m = mina, c0 = czapka */
export const robocik = (c, x, y, h, { m = '', o = 0, czapka = '', l = 0.5, p = 0.5, oczy = [0, 0] } = {}) => {
  const j = h / 100;
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(j, j);
  for (const q of [-14, 5]) S.rr(q, -14, 9, 14, 4, K.sun);
  for (const [q, a] of [
    [-1, l],
    [1, p],
  ])
    kreska(c, K.sun, 8, [q * 18, -36], [q * 18 + q * Math.sin(a) * 22, -36 + Math.cos(a) * 22]);
  S.rr(-18, -44, 36, 32, 9, K.or);
  S.el(0, -28, 6, 6, K.ink);
  S.rr(-34, -90, 68, 48, 16, '#fdfcf7');
  S.rr(-39, -76, 7, 20, 3, K.or);
  S.rr(32, -76, 7, 20, 3, K.or);
  S.rr(-27, -84, 54, 36, 11, K.ink);
  if (!czapka) {
    kreska(c, '#fdfcf7', 4, [0, -90], [0, -100]);
    S.el(0, -103, 5, 5, K.sk);
  }
  for (const q of [-11, 11]) {
    if (m === 'ha') kreska(c, K.mi, 4, [q - 6, -68], [q, -74], [q + 6, -68]);
    else if (m === 'zawrot') {
      kreska(c, K.sun, 4, [q - 5, -74], [q + 5, -64]);
      kreska(c, K.sun, 4, [q + 5, -74], [q - 5, -64]);
    } else S.el(q + oczy[0] * 3, -69 + oczy[1] * 3, 5, m === 'o' ? 9 : 7, K.sk);
  }
  usta(c, 0, -57, 5, m === 'zawrot' ? 'o' : m, K.sun);
  if (czapka === 'kucharz') {
    S.rr(-22, -104, 44, 16, 3, '#fff');
    for (const [a, b] of [
      [-15, -110],
      [15, -110],
      [0, -118],
    ])
      S.el(a, b, 15, 13, '#fff');
  }
  if (czapka === 'detektyw') {
    S.el(0, -90, 42, 8, '#8a5a34');
    S.el(0, -96, 28, 16, '#a86c42');
  }
  if (czapka === 'mag') {
    S.wiel('#4c1d95', [-30, -88], [30, -88], [6, -150]);
    S.el(0, -88, 40, 7, '#6d28d9');
    for (const [a, b] of [
      [-6, -104],
      [8, -118],
    ])
      S.el(a, b, 4, 4, K.sun);
  }
  c.restore();
};
export const trawa = (nazwa, W, H, wiecej) =>
  S.tlo(nazwa, () => {
    S.wiel(S.gr(0, 0, 0, 300, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
    S.el(W * 0.14, 60, 26, 26, K.sun);
    S.el(W * 0.8, 340, W * 0.5, 90, '#7fd39b');
    S.wiel('#3fae7b', [0, 306], [W, 306], [W, H], [0, H]);
    wiecej?.();
  });
export const pokoj = (nazwa, W, H, sciana, wiecej) =>
  S.tlo(nazwa, () => {
    S.wiel(sciana, [0, 0], [W, 0], [W, H], [0, H]);
    for (let x = 20; x < W; x += 46) S.rr(x, 0, 14, 300, 0, '#ffffff22');
    S.wiel('#a3552a', [0, 300], [W, 300], [W, H], [0, H]);
    S.wiel('#8a4f2a', [0, 300], [W, 300], [W, 308], [0, 308]);
    wiecej?.();
  });
export const stol = (x, y, w) => {
  S.rr(x - w / 2, y, w, 12, 4, '#d9824a');
  for (const q of [-1, 1]) S.rr(x + q * (w / 2 - 20) - 6, y + 12, 12, 300, 2, '#b86835');
};
const butla = (c, x, y, k) => {
  S.wiel('#d8f0f588', [x - 7, y - 60], [x + 7, y - 60], [x + 7, y - 36], [x + 24, y], [x - 24, y], [x - 7, y - 36]);
  S.wiel(k, [x - 14, y - 20], [x + 14, y - 20], [x + 24, y], [x - 24, y]);
  kreska(c, '#effbfd', 3, [x - 7, y - 60], [x - 7, y - 36], [x - 24, y], [x + 24, y], [x + 7, y - 36], [x + 7, y - 60]);
};
export const chmurka = (c, x, y, r) => {
  S.el(x, y, r * 1.5, r, '#fff');
  S.el(x - r, y + r * 0.2, r * 0.8, r * 0.7, '#fff');
  S.el(x + r, y + r * 0.2, r * 0.8, r * 0.7, '#fff');
};
const kwadraty = (n) => Array.from({ length: n }, (_, i) => i);

export const HISTORIE = {
  // deskorolka i kamień
  f1: {
    linie: ['x_f1a', 'x_f1b', 'x_f1c'],
    r: ({ k, t, raz }, c, W, H) => {
      const kam = W / 2 + 20;
      trawa('hist-f1', W, H, () => {
        S.rr(0, 306, W, 26, 0, '#94a3ab');
        S.el(W / 2 + 160, 318, 62, 46, '#f2c14e');
        for (let i = 0; i < 14; i++) S.rr(W / 2 + 106 + i * 8, 280 + ((i * 7) % 20), 14, 3, 1, '#d99b22');
      });
      let dx = k === 0 ? -60 + ((t * 90) % kam) : kam - 48,
        rx = dx,
        ry = 296,
        o = 0,
        m = 'ha';
      if (k === 0) dx = rx = Math.min(-60 + t * 95, kam - 90);
      if (k === 1) {
        const q = lin(t, 0, 0.5);
        dx = rx = kam - 90 + q * 42;
        if (t > 0.5) {
          raz('stuk', () => {
            D.buch();
            S.wstrzas(7);
            S.iskry(kam - 10, 304, 16);
          });
          const z = clamp(t - 0.5, 0, 0.42);
          rx = dx + z * 130;
          ry = 296 - z * 110;
          o = z * 1.2;
          m = 'o';
        }
      }
      if (k === 2) {
        const q = lin(t, 0, 1.3);
        rx = dx + 55 + q * (W / 2 + 160 - dx - 55);
        ry = 250 - Math.sin(q * PI) * 90 + q * 66;
        o = 0.5 + q * 5.6;
        m = q < 1 ? 'o' : 'ha';
        if (q === 1) {
          raz('siano', () => {
            D.szur();
            S.iskry(rx, 290, 26, ['#f2c14e', '#ffe28a'], 260);
          });
          o = 0;
          ry = 312;
        }
      }
      S.el(kam, 306, 20, 14, '#5b6f78');
      S.rr(dx - 34, 294, 68, 7, 4, '#ef4444');
      for (const q of [-22, 22]) S.el(dx + q, 304, 6, 6, K.ink);
      robocik(c, rx, ry, 88, { m, o, l: k ? 2.4 : 1.6, p: k ? 2.4 : 1.6 });
      if (k === 0) for (let i = 0; i < 3; i++) S.rr(dx - 74 - i * 9, 230 + i * 22, 26, 4, 2, '#ffffffbb');
      if (k === 2 && t > 1.3) for (let i = 0; i < 6; i++) S.rr(rx - 44 + i * 15, 296 + (i % 3) * 5, 20, 4, 2, '#d99b22');
    },
  },
  // Newton i jabłko
  f2: {
    linie: ['x_f2a', 'x_f2b', 'x_f2c', 'x_f2d'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2 - 40;
      trawa('hist-f2', W, H, () => {
        S.rr(x - 74, 130, 34, 190, 8, '#8a4f2a');
        for (const [a, b, r] of [
          [-60, 90, 78],
          [-120, 118, 52],
          [6, 104, 62],
          [60, 86, 44],
        ])
          S.el(x + a, b, r, r * 0.72, '#2f9e63');
        for (const [a, b] of [
          [-104, 96],
          [-50, 62],
          [-12, 118],
          [58, 92],
        ])
          S.el(x + a, b, 9, 9, '#ef4444');
      });
      const glowa = 322 - 118 - 20,
        spad = 1.9;
      let jx = x + 4,
        jy = 128,
        m = '',
        oczy = [0, 0];
      if (k === 0 && t > spad) {
        const z = t - spad;
        jy = Math.min(128 + 420 * z * z, glowa);
        if (jy >= glowa) {
          raz('pac', () => {
            D.buch();
            S.wstrzas(6);
            S.iskry(jx, glowa, 14);
          });
          const q = clamp((z - 0.37) * 1.6, 0, 1);
          jx = x + 4 + q * 74;
          jy = glowa - Math.sin(q * PI) * 40 + q * (312 - glowa);
          m = 'o';
        }
      }
      if (k > 0) {
        jx = x + 78;
        jy = 312;
        m = k === 1 ? 'ha' : '';
        oczy = [1, k === 2 ? 0.6 : 0];
      }
      if (k === 2) {
        // jabłko z głowy: w bok, w górę, w dół
        chmurka(c, x + 120, 110, 46);
        const f = Math.floor(t / 1.3) % 3,
          q = (t % 1.3) / 1.3,
          d = [
            [1, 0],
            [0, -1],
            [0, 1],
          ][f];
        S.el(x + 120 + d[0] * q * 40, 110 + d[1] * q * 28, 10, 10, '#ef4444');
        S.strz(x + 120 + d[0] * (q * 40 + 14), 110 + d[1] * (q * 28 + 14), d[0] * 26, d[1] * 26, f === 2 ? '#fff' : '#94a3ab');
        for (const [a, b, r] of [
          [44, 176, 7],
          [60, 158, 10],
        ])
          S.el(x + a, b, r, r * 0.8, '#fff');
      }
      if (k === 3) {
        S.el(W - 60, 70, 26, 26, '#e5e7eb');
        S.el(W - 68, 62, 6, 5, '#b7bec8');
        const p = 6 * Math.sin(t * 5);
        S.strz(W - 60, 104, -6, 40 + p, '#fff');
        S.strz(jx, 262, 0, 30 + p, '#fff');
        S.strz(x + 34, 214, 0, 34 + p, '#fff');
      }
      ludek(c, x, 322, 118, { w: 'peruka', u: '#b91c1c', m, s: 1, oczy, l: k === 2 ? 2.4 : 0.5, o: m === 'o' ? 0.12 : 0 });
      S.el(jx, jy, 10, 10, '#ef4444');
      kreska(c, '#5b2f17', 3, [jx, jy - 8], [jx + 3, jy - 14]);
      if (k === 1) {
        // guz i gwiazdki
        S.el(x + 6, glowa + 6, 9, 8, '#ff9a8a');
        for (let i = 0; i < 3; i++) S.el(x + Math.cos(t * 4 + i * 2.1) * 34, glowa - 4 + Math.sin(t * 4 + i * 2.1) * 9, 4, 4, K.sun);
      }
    },
  },
  // kucharz i surowe jajko
  f3: {
    linie: ['x_f3a', 'x_f3b', 'x_f3c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      pokoj('hist-f3', W, H, '#f6c177', () => {
        S.rr(x - 190, 60, 90, 70, 8, '#e5f8fb');
        S.rr(x + 100, 70, 100, 10, 3, '#a3552a');
        for (const q of [112, 140, 168]) S.rr(x + q, 40, 20, 30, 6, q === 140 ? K.sk : K.mi);
      });
      const bach = k > 0 || t > 1.7;
      robocik(c, x, 306, 150, { m: bach ? (k === 1 ? 'zawrot' : 'ha') : '', czapka: 'kucharz', l: 0.8, p: bach ? 0.8 : 2.7 });
      if (!bach) S.el(x + 38, 160 - Math.abs(Math.sin(t * 5)) * 10, 12, 15, '#ffe9d2');
      else {
        raz('chlap', () => {
          D.plum();
          S.wstrzas(5);
          S.iskry(x, 150, 24, [K.sun, '#fff'], 240);
        });
        const q = k > 0 ? 1 : lin(t, 1.7, 2.4);
        S.el(x, 128, 54, 12, '#fffbe8');
        for (const [a, b] of [
          [-38, 40],
          [-6, 58],
          [30, 34],
        ])
          S.rr(x + a - 7, 126, 14, b * q, 7, '#fffbe8');
        S.el(x + 6, 122, 19, 13, K.sun);
        S.el(x, 118, 5, 3, '#fff6c2');
      }
      stol(x, 292, 300);
      if (k >= 1)
        for (const q of [-1, 1]) {
          S.el(x + q * 96, 274 - Math.abs(Math.sin(t * 3 + q)) * 5, 17, 22, '#ffe9d2');
          if (k === 1 && t > 0.8) S.rr(x + q * 96 - 5, 226, 10, 16, 3, K.sun);
          if (k === 1 && t > 0.8) S.el(x + q * 96, 220, 9, 9, K.sun);
        }
    },
  },
  // Goddard i kapusta
  f4: {
    linie: ['x_f4a', 'x_f4b', 'x_f4c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2,
        kap = x + 150;
      if (k < 2) {
        trawa('hist-f4', W, H, () => {
          for (let i = 0; i < 5; i++) {
            S.el(kap - 76 + i * 34, 316 + (i % 2) * 14, 20, 15, '#6cc24a');
            S.el(kap - 76 + i * 34, 312 + (i % 2) * 14, 11, 8, '#a5e07f');
          }
        });
        ludek(c, x - 130, 326, 112, { w: 'krotkie', u: '#5b6f78', m: k ? (t > 2.5 ? 'ha' : 'o') : 'zle', p: k ? 2.5 : 0.6, oczy: [1, k && t < 2.5 ? -1 : 0] });
        if (k === 0) {
          const o = Math.sin(t * 9) * 0.04;
          c.save();
          c.translate(x + 60, 150);
          c.rotate(o);
          S.rr(-66, -52, 132, 104, 4, '#fdfcf7');
          for (let i = 0; i < 5; i++) S.rr(-54, 10 + i * 8, i % 2 ? 90 : 108, 4, 1, '#b7bec8');
          c.fillStyle = K.ink;
          c.font = '800 26px Nunito,sans-serif';
          c.textAlign = 'center';
          c.fillText('HA HA HA!', 0, -20);
          S.wiel('#ef4444', [-10, 4], [10, 4], [0, -12]);
          c.restore();
        }
      } else {
        S.tlo('hist-f4k', () => {
          S.wiel('#0b1026', [0, 0], [W, 0], [W, H], [0, H]);
          for (let i = 0; i < 60; i++) S.el((i * 97.3) % W, (i * 53.7) % 300, 1.3, 1.3, '#ffffffbb');
          S.el(x, 480, W * 0.8, 190, '#c9ced6');
        });
      }
      const rak = (a, b, o, ogien) => {
        c.save();
        c.translate(a, b);
        c.rotate(o);
        if (ogien) S.el(0, 40, 8, 16 + Math.random() * 8, K.or);
        S.wiel('#ef4444', [-10, 20], [-20, 34], [-8, 32]);
        S.wiel('#ef4444', [10, 20], [20, 34], [8, 32]);
        S.el(0, 4, 11, 32, '#fdfcf7');
        S.el(0, -18, 7, 10, '#ef4444');
        c.restore();
      };
      if (k === 0) rak(x - 60, 288, 0, 0);
      if (k === 1) {
        const q = lin(t, 0.3, 2.8);
        if (q > 0) raz('start', D.silnik);
        if (q < 1) rak(x - 60 + q * 210, 288 - Math.sin(q * PI) * 210 + q * 10, q * 2.9, q < 0.5);
        else {
          raz('kapusta', () => {
            D.buch();
            S.wstrzas(7);
            S.iskry(kap, 306, 30, ['#6cc24a', '#a5e07f'], 280);
          });
          rak(kap, 302, 2.9, 0);
          S.el(kap - 14, 314, 17, 13, '#6cc24a');
          S.el(kap + 16, 316, 17, 13, '#a5e07f');
        }
      }
      if (k === 2) {
        const a = x + 40,
          y = 326 - Math.abs(Math.sin(t * 2.2)) * 44;
        S.rr(a - 24, y - 62, 48, 44, 14, '#fdfcf7');
        S.el(a, y - 80, 27, 25, '#fdfcf7');
        S.el(a, y - 80, 19, 16, K.sun);
        for (const q of [-14, 4]) S.rr(a + q, y - 20, 11, 20, 5, '#fdfcf7');
        kreska(c, '#c6d5da', 4, [x - 60, 316], [x - 60, 200]);
        S.rr(x - 60, 200, 54, 32, 2, K.or);
        S.rr(x - 180, 60, 104, 66, 4, '#fdfcf7');
        c.fillStyle = K.ink;
        c.font = '800 22px Nunito,sans-serif';
        c.textAlign = 'center';
        c.fillText('UPS!', x - 128, 90);
        for (let i = 0; i < 2; i++) S.rr(x - 168, 102 + i * 9, 80, 4, 1, '#b7bec8');
      }
    },
  },
  // kto ukradł cukier
  c1: {
    linie: ['x_c1a', 'x_c1b', 'x_c1c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      pokoj('hist-c1', W, H, '#7fc8c2', () => S.rr(x + 90, 60, 92, 70, 4, '#d9824a'));
      const f = k === 1 ? Math.min(2, Math.floor(t / 1.1)) : -1,
        o = Math.sin(t * 14) * 0.04;
      if (f >= 0) raz(`f${f}`, D.niewiem);
      // obraz odchyla się, gdy Alebob zagląda za niego
      c.save();
      c.translate(x + 136, 60);
      c.rotate(f === 2 ? 0.35 : 0);
      S.rr(-46, 0, 92, 70, 4, '#8a4f2a');
      S.rr(-38, 8, 76, 54, 2, '#bdeefb');
      S.el(6, 44, 26, 12, '#5cc98f');
      S.el(-18, 24, 7, 7, K.sun);
      c.restore();
      const px = [x - 80, x - 10, x + 78][f] ?? x - 40;
      robocik(c, px, 306, 130, {
        czapka: f === 0 ? '' : 'detektyw',
        m: k === 0 ? 'o' : k === 2 ? '' : 'o',
        o: k === 0 ? o : 0,
        l: k === 0 ? 2.6 : 0.8,
        p: k === 0 ? 2.6 : f === 2 ? 2.4 : 0.8,
        oczy: [f === 2 ? 1 : k === 2 ? 1 : -1, f === 1 ? 1 : 0],
      });
      if (f === 0) {
        S.el(x - 150, 200, 40, 8, '#8a5a34');
        S.el(x - 150, 192, 27, 16, '#a86c42');
      }
      S.rr(x - 6, 318, 34, 14, 6, '#5b2f17');
      S.rr(x - 6, 298, 16, 26, 5, '#7b4422');
      stol(x + 140, 250, 120);
      S.rr(x + 112, 214, 50, 36, 8, '#fdfcf7');
      kreska(c, '#fdfcf7', 6, [x + 162, 222], [x + 174, 226], [x + 172, 238], [x + 160, 240]);
      S.el(x + 137, 216, 22, 5, '#c08a50');
      if (k === 0 && t < 1.2) S.rr(x + 128, 196 + lin(t, 0, 1.2) * 22, 15, 15, 3, '#fff');
      else if (k === 0) raz('plum', D.plum);
      if (k === 2) for (let i = 0; i < 7; i++) S.rr(x + 122 + i * 5, 226 + Math.sin(t * 3 + i * 2) * 6, 4, 4, 1, '#fff');
    },
  },
  // Brown i tańczące okruszki
  c2: {
    linie: ['x_c2a', 'x_c2b', 'x_c2c'],
    r: ({ k, t }, c, W, H) => {
      const x = W / 2,
        ox = x + 86,
        oy = 160,
        R = 104;
      pokoj('hist-c2', W, H, '#a3b8d9');
      stol(x - 130, 262, 170);
      ludek(c, x - 160, 330, 150, { w: 'krotkie', u: '#0e7490', m: k === 1 ? 'o' : k ? 'ha' : 'o', p: 1.5, oczy: [1, 0.4] });
      // mikroskop
      S.rr(x - 96, 250, 54, 12, 4, '#3b4a52');
      kreska(c, '#3b4a52', 9, [x - 54, 250], [x - 50, 206], [x - 72, 190]);
      kreska(c, '#5b6f78', 14, [x - 96, 170], [x - 72, 226]);
      // to, co widać w okularze
      S.el(ox, oy, R + 9, R + 9, K.ink);
      S.el(ox, oy, R, R, '#d8f3fb');
      c.save();
      c.beginPath();
      c.arc(ox, oy, R, 0, 7);
      c.clip();
      if (k === 2)
        for (let i = 0; i < 46; i++) {
          const a = i * 2.4 + t * (i % 2 ? 1.6 : -1.9),
            r = 12 + ((i * 29) % 92);
          S.rr(ox + Math.cos(a) * r - 5, oy + Math.sin(a * 1.3) * r - 5, 10, 10, 2, i % 3 ? '#8fd3ee' : '#5cbfe4');
        }
      for (let i = 0; i < 6; i++) {
        const dx = Math.sin(t * 9 + i * 3) * 6 + Math.sin(t * 17 + i) * 4,
          dy = Math.cos(t * 8 + i * 5) * 6 + Math.sin(t * 13 + i * 2) * 4,
          a = ox + Math.cos(i * 1.05) * 58 + dx,
          b = oy + Math.sin(i * 1.05) * 58 + dy;
        if (k === 1 && t > 1.6) S.wiel('#94d8c8', [a - 12, b - 6], [a + 4, b - 13], [a + 13, b + 3], [a - 2, b + 12]);
        else {
          S.el(a, b, 14, 12, K.sun);
          for (const q of [-4, 4]) S.el(a + q, b - 2, 1.8, 2.4, K.ink);
          usta(c, a, b + 3, 3, '');
        }
      }
      c.restore();
    },
  },
  // Boyle i fiołki
  c3: {
    linie: ['x_c3a', 'x_c3b', 'x_c3c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2,
        chlap = k > 0 || t > 1.9;
      pokoj('hist-c3', W, H, '#c7b5e0');
      ludek(c, x - 96, 330, 158, { w: 'peruka', u: '#1e3a8a', m: k === 0 ? (chlap ? 'o' : '') : k === 1 ? 'o' : 'ha', p: k === 0 && !chlap ? 1.9 : 0.9, oczy: [1, 0.5] });
      stol(x + 40, 268, 250);
      if (k === 0) {
        c.save();
        c.translate(x + 6, 206);
        c.rotate(chlap ? 1.5 : 0.2);
        butla(c, 0, 30, '#a5e07f');
        c.restore();
      } else butla(c, x - 40, 268, '#a5e07f');
      if (chlap)
        raz('chlap', () => {
          D.plum();
          S.iskry(x + 90, 180, 26, ['#a5e07f', '#fff'], 240);
        });
      const q = k === 0 ? 0 : k === 1 ? lin(t, 1.3, 2.8) : 1;
      if (k === 1 && q > 0.5) raz('kolor', D.dobrze);
      const kol = `rgb(${[124, 58, 237].map((v, i) => Math.round(v + ([239, 45, 86][i] - v) * q)).join()})`;
      S.wiel('#29d3ff', [x + 70, 220], [x + 126, 220], [x + 116, 268], [x + 80, 268]);
      for (const [a, b] of [
        [-34, -76],
        [0, -96],
        [34, -78],
        [-16, -50],
        [20, -48],
      ]) {
        kreska(c, '#2f9e63', 4, [x + 98, 222], [x + 98 + a, 222 + b]);
        for (let i = 0; i < 5; i++) S.el(x + 98 + a + Math.cos(i * 1.26 + 0.3) * 10, 222 + b + Math.sin(i * 1.26 + 0.3) * 10, 8, 8, kol);
        S.el(x + 98 + a, 222 + b, 5, 5, K.sun);
      }
      if (k === 1 && t < 1.8) for (let i = 0; i < 9; i++) S.rr(x + 66 + i * 8, 70 + ((t * 260 + i * 37) % 130), 4, 14, 2, '#8fe0f2');
      if (k === 2) {
        const y = 240 - Math.abs(Math.sin(t * 4)) * 10;
        S.el(x - 6, y, 32, 30, '#804cb2');
        for (const a of [-0.7, 0, 0.7]) kreska(c, '#e9d5ff', 3, [x - 6, y + 26], [x - 6 + Math.sin(a) * 26, y - 20]);
        for (const e of [-9, 9]) {
          S.el(x - 6 + e, y, 6, 7, '#fff');
          S.el(x - 5 + e, y, 3, 4, K.ink);
        }
        usta(c, x - 6, y + 11, 6, 'ha');
      }
    },
  },
  // Priestley i woda z bąbelkami
  c4: {
    linie: ['x_c4a', 'x_c4b', 'x_c4c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      pokoj('hist-c4', W, H, '#f0b8a8');
      if (k < 2) ludek(c, x - 130, 330, 154, { w: 'peruka', u: '#166534', m: k ? 'ha' : t > 1.6 ? 'o' : '', p: 1.7, oczy: [1, 0.3] });
      stol(x + 40, 268, 260);
      if (k === 0) {
        S.wiel('#d8f0f5aa', [x + 4, 204], [x + 84, 204], [x + 76, 268], [x + 12, 268]);
        for (const [a, b] of [
          [24, 252],
          [44, 256],
          [60, 250],
        ])
          S.rr(x + a - 10, b - 6, 22, 16, 4, '#fff');
        c.save();
        c.translate(x - 26, 180);
        c.rotate(1.1);
        butla(c, 0, 30, '#ffe28a');
        c.restore();
        if (t > 0.7) S.rr(x + 26, 190, 5, 50, 2, '#ffc92e');
        if (t > 1.4) {
          raz('psss', D.szur);
          for (let i = 0; i < 16; i++) {
            const q = (t * 0.7 + i / 16) % 1;
            c.globalAlpha = 1 - q;
            S.el(x + 44 + Math.sin(i * 5 + q * 4) * (14 + q * 40), 236 - q * 190, 7 + q * 14, 7 + q * 14, '#fff');
          }
          c.globalAlpha = 1;
        }
      }
      if (k === 1) {
        const q = lin(t, 0.8, 2.6),
          r = 52 - q * 34;
        S.el(x - 6, 178, r, r * 1.05, '#c98f6a');
        S.el(x - 6 - r * 0.3, 178 - r * 0.35, r * 0.2, r * 0.26, '#ffffff66');
        kreska(c, '#8a4f2a', 7, [x - 6, 178 + r], [x + 20, 254], [x + 72, 150], [x + 92, 240]);
      }
      if (k >= 1) {
        const a = k === 1 ? x + 92 : x + 100;
        S.wiel('#8fe0f2cc', [a - 34, 196], [a + 34, 196], [a + 28, 268], [a - 28, 268]);
        kreska(c, '#effbfd', 4, [a - 38, 176], [a - 28, 268], [a + 28, 268], [a + 38, 176]);
        if (k === 2 || t > 1) for (let i = 0; i < 14; i++) S.el(a + Math.sin(i * 7) * 22, 264 - ((t * 70 + i * 23) % 66), 2.5 + (i % 3), 2.5 + (i % 3), '#fff');
      }
      if (k === 2) {
        const hyk = t > 1.9 && t < 2.4;
        if (hyk)
          raz('hyk', () => {
            D.mniam();
            S.iskry(x - 40, 190, 14, ['#fff', '#8fe0f2'], 160);
          });
        robocik(c, x - 50, 306 - (hyk ? 22 : 0), 150, { m: hyk ? 'o' : 'ha', p: 1.9, oczy: [1, 0] });
        kreska(c, '#ef4444', 6, [x + 6, 196], [x + 60, 170], [x + 92, 250]);
      }
    },
  },
  // mag Alebob
  m1: {
    linie: ['x_m1a', 'x_m1b'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      S.tlo('hist-m1', () => {
        S.wiel(S.gr(0, 0, 0, H, '#3b0764', '#1e1b4b'), [0, 0], [W, 0], [W, H], [0, H]);
        for (const m of [-1, 1]) for (let i = 0; i < 4; i++) S.rr(m < 0 ? i * 22 : W - 22 - i * 22, 0, 20, H - 60, 0, i % 2 ? '#b91c1c' : '#ef4444');
        S.el(x, 330, 230, 44, '#facc1533');
        S.wiel('#5b2f17', [0, 330], [W, 330], [W, H], [0, H]);
      });
      const hop = t > 1.5 || k > 0,
        w = Math.sin(t * 6) * 0.5;
      robocik(c, x - 60, 330, 170, { czapka: 'mag', m: hop ? 'ha' : '', p: 1.9 + w, l: 0.9, oczy: [1, 0] });
      kreska(c, '#fff', 5, [x + 2 + w * 10, 258 - w * 40], [x + 34 + w * 10, 226 - w * 50]);
      if (hop)
        raz('hop', () => {
          D.wygrana();
          S.iskry(x + 110, 220, 30, [K.sun, K.pi, K.mi], 280);
        });
      kwadraty(4).forEach((i) => {
        const q = hop ? (k > 0 ? 1 : lin(t, 1.5, 2.2)) : 0,
          a = -0.6 + i * 0.4,
          r = 40 + q * 62;
        c.save();
        c.translate(x + 110 + Math.sin(a) * r * q, 300 - Math.cos(a) * r * q);
        c.rotate(a * q);
        S.rr(-20, -56, 40, 56, 6, k === 1 && t > 0.8 ? '#fdfcf7' : '#2563eb');
        if (k === 1 && t > 0.8) {
          c.fillStyle = K.ink;
          c.font = '800 26px Nunito,sans-serif';
          c.textAlign = 'center';
          c.fillText('?', 0, -20);
        } else S.el(0, -28, 9, 9, K.sun);
        c.restore();
      });
      S.wiel(K.ink, [x + 74, 300], [x + 146, 300], [x + 138, 346], [x + 82, 346]);
      S.el(x + 110, 300, 48, 9, '#17394a');
    },
  },
  // liczenie po jednej kostce i ślimak
  m2: {
    linie: ['x_m2a', 'x_m2b', 'x_m2c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      pokoj('hist-m2', W, H, '#9fd8b8');
      const b = 24,
        x0 = x - 30,
        y0 = 94;
      const ile = k === 0 ? Math.floor(t * 4) : k === 1 ? (t < 0.8 ? 14 : Math.floor((t - 0.8) * 3)) : 0;
      const pek = k === 2 && t > 2.6;
      if (k < 2 && ile) raz(`i${k}${ile}`, D.klik);
      if (pek)
        raz('pek', () => {
          D.buch();
          S.wstrzas(5);
          S.iskry(x0 + 5 * b, 170, 20, ['#8a4f2a', '#c08a50']);
        });
      for (let i = 0; i < 56; i++) {
        const kol = i % 8,
          w = Math.floor(i / 8),
          dx = pek && kol >= 5 ? 22 : 0;
        S.rr(x0 + kol * b + dx, y0 + w * b, b - 2, b - 2, 4, i < ile ? '#c08a50' : '#7b4422');
      }
      robocik(c, x - 110, 312, 150, { m: k === 1 ? 'zawrot' : k === 2 ? 'ha' : '', p: 1.8, o: k === 1 ? Math.sin(t * 5) * 0.08 : 0, oczy: [1, -0.3] });
      if (k === 1) for (let i = 0; i < 3; i++) S.el(x - 110 + Math.cos(t * 5 + i * 2.1) * 54, 156 + Math.sin(t * 5 + i * 2.1) * 12, 5, 5, K.sun);
      // ślimak na mecie
      const sx = k === 2 ? x + 40 + Math.min(80, t * 26) : x - 190 + (k * 90 + t * 16);
      S.el(sx, 334, 30, 8, '#f2c98a');
      S.el(sx + 26, 322, 8, 11, '#f2c98a');
      kreska(c, '#f2c98a', 3, [sx + 28, 314], [sx + 33, 302]);
      S.el(sx + 33, 301, 3, 3, K.ink);
      S.el(sx - 6, 320, 19, 18, '#c2410c');
      c.strokeStyle = '#ffd3a0';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(sx - 6, 320, 10, 0, 5);
      c.stroke();
    },
  },
  // mały Gauss
  m3: {
    linie: ['x_m3a', 'x_m3b', 'x_m3c'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      pokoj('hist-m3', W, H, '#ffe2b0', () => {
        S.rr(x - 180, 26, 270, 134, 8, '#8a4f2a');
        S.rr(x - 172, 34, 254, 118, 4, '#1f5c46');
      });
      if (k < 2) {
        c.fillStyle = '#fdfcf7';
        c.font = '800 28px Nunito,sans-serif';
        c.textAlign = 'center';
        c.fillText('1 + 2 + 3', x - 45, 80);
        c.fillText('+ 4 + 5 …', x - 45, 122);
      } else {
        // pary: mały słupek wskakuje na duży
        const q = gladko(lin(t, 1.6, 2.8)),
          u = 15,
          y = 142;
        if (q === 1) raz('buch', D.dobrze);
        for (let i = 0; i < 4; i++) {
          const n = i + 1,
            maly = n < 3,
            cx = x - 120 + i * 50,
            tx = maly ? x - 120 + (3 - i) * 50 : cx;
          S.rr(cx + (tx - cx) * q - 18, y - n * u - (maly ? q * (5 - n) * u + Math.sin(q * PI) * 20 : 0), 36, n * u - 2, 4, [K.pi, K.mi, K.mi, K.pi][i]);
        }
      }
      // nauczyciel drzemie, dzieci liczą
      ludek(c, x + 150, 306, 138, { w: 'peruka', u: '#5b2f17', m: k === 0 ? 'ha' : k === 1 && t > 2.4 ? 'o' : '', l: k ? 0.5 : 2.2, o: k === 1 && t < 2.4 ? 0.3 : 0, oczy: [-1, 0] });
      if (k === 1 && t < 2.4) {
        c.fillStyle = K.ink;
        c.font = '800 24px Nunito,sans-serif';
        c.fillText('Zzz', x + 172, 170 - ((t * 20) % 24));
      }
      for (const [i, a] of [-150, -70, 10].entries()) {
        const ga = i === 1,
          hop = ga && k >= 1 && t > (k === 1 ? 2.4 : -1);
        ludek(c, x + a, 352 - (hop ? Math.abs(Math.sin(t * 6)) * 12 : 0), 104, {
          w: 'dziecko',
          u: [K.or, '#2563eb', '#2f9e63'][i],
          m: hop ? 'ha' : 'zle',
          p: hop ? 2.8 : 0.9,
          oczy: [0, hop ? -0.5 : 1],
        });
        S.rr(x + a - 34, 330, 68, 10, 3, '#d9824a');
        S.rr(x + a - 28, 340, 8, 60, 0, '#b86835');
        S.rr(x + a + 20, 340, 8, 60, 0, '#b86835');
        if (!hop) {
          S.rr(x + a - 14, 320, 28, 10, 1, '#fff');
          kreska(c, K.ink, 3, [x + a + 6 + Math.sin(t * 12 + i) * 5, 326], [x + a + 16 + Math.sin(t * 12 + i) * 5, 306]);
        }
      }
    },
  },
  // król i ziarenka
  m4: {
    linie: ['x_m4a', 'x_m4b', 'x_m4c', 'x_m4d'],
    r: ({ k, t, raz }, c, W, H) => {
      const x = W / 2;
      pokoj('hist-m4', W, H, '#e8a13a', () => {
        for (const q of [-1, 1]) S.rr(x + q * 180 - 14, 0, 28, 300, 4, '#c97f1d');
        S.rr(x - 190, 306, 380, 20, 0, '#b91c1c');
      });
      if (k < 3) {
        S.rr(x - 166, 150, 86, 160, 10, '#b91c1c');
        ludek(c, x - 122, 326, 142, {
          w: 'korona',
          u: '#6d28d9',
          m: k === 0 ? '' : k === 1 ? '' : t < 1.4 ? 'ha' : 'o',
          p: k === 0 ? 1.4 : k === 2 && t > 1.4 ? 2.6 : 0.6,
          l: k === 2 && t > 1.4 ? 2.6 : 0.6,
          oczy: [1, 0],
        });
        ludek(c, x + 140, 328, 128, { w: 'turban', u: '#0e7490', m: k === 1 ? 'ha' : '', l: k === 1 ? 1.7 : 0.5, oczy: [-1, k === 1 ? -0.3 : 0] });
      }
      if (k === 0) {
        for (const [i, a] of [-26, 40].entries())
          if (t > 1.6 + i) {
            chmurka(c, x + a, 110, 24);
            if (i) {
              S.wiel('#94a3ab', [x + a - 16, 122], [x + a - 16, 96], [x + a - 6, 104], [x + a, 92], [x + a + 6, 104], [x + a + 16, 96], [x + a + 16, 122]);
            } else for (const q of [-8, 8, 0]) S.el(x + a + q, q ? 116 : 106, 9, 6, K.sun);
          }
      }
      if (k === 1 || k === 2) {
        // pola szachownicy, na każdym dwa razy więcej
        const n = k === 1 ? Math.min(4, Math.floor(Math.max(0, t - 0.9) / 0.75)) : 4;
        if (k === 1 && n) raz(`p${n}`, D.klik);
        for (let i = 0; i < 4; i++) {
          const a = x - 76 + i * 38,
            y = 206;
          S.wiel(i % 2 ? '#fdfcf7' : '#5b2f17', [a, y], [a + 37, y], [a + 37, y + 37], [a, y + 37]);
          if (i < n) for (let z = 0; z < 2 ** i; z++) S.el(a + 9 + (z % 3) * 9.5, y + 10 + Math.floor(z / 3) * 9, 4, 3, K.sun, 0.6);
        }
      }
      if (k === 2 && t > 1.2) {
        const q = lin(t, 1.2, 4.2),
          h = 10 * 2 ** (q * 5);
        if (Math.floor(q * 6)) raz(`g${Math.floor(q * 6)}`, D.szur);
        S.el(x + 10, H + 10, 60 + h * 1.3, h, '#e0a21c');
        S.el(x + 10, H + 10, 40 + h * 1.15, h * 0.88, K.sun);
        for (let i = 0; i < 60 * q; i++) S.el(x + 10 + Math.sin(i * 5.3) * (30 + h), H + 4 - Math.abs(Math.cos(i * 3.1)) * h * 0.8, 5, 3.5, '#ffe28a', i);
        if (q > 0.85) for (const e of [-1, 1]) S.el(x - 122 + e * 8, 214, 6, 8, '#fff');
      }
      if (k === 3) {
        for (let i = 0; i < 5; i++) {
          const q = clamp(t * 1.6 - i * 0.6, 0, 1),
            h = 8 * 2 ** i;
          S.rr(x - 150 + i * 64, 300 - h * q, 46, h * q, 3, i % 2 ? '#fff' : '#fff6d8');
          if (q === 1) raz(`s${i}`, D.plum);
        }
      }
    },
  },
};
// Scena historii; stan.k ustawia lab.js.
export const opowiesc = (h) => {
  const stan = { k: 0, t: 0, byly: new Set() };
  stan.raz = (id, f) => {
    const n = `${stan.k}/${id}`;
    if (!stan.byly.has(n)) {
      stan.byly.add(n);
      f();
    }
  };
  return {
    stan,
    r: (dt, c, W, H) => {
      stan.t += dt;
      h.r(stan, c, W, H);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
