// Skamieniałości: ślad, który zamienił się w kamień, i warstwy ziemi. Rysunek, ruch, przebieg i historia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik } from './historie.js';
import { pisz } from './matma.js';
const { K, rnd, clamp } = S;
const PI = Math.PI;
const KOSC = '#f7e9c6',
  CIEN = '#8a6a3c';

/* ===== Ślady: każdy rysuje się wokół punktu (0,0), wielkość około 100 ===== */
const linia = (c, k, w, f) => {
  c.strokeStyle = k;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  f();
  c.stroke();
};
const SLAD = {
  trylobit: (c, k, g) => {
    S.el(0, 0, 32, 46, k);
    S.el(0, -30, 36, 20, k);
    linia(c, g, 4, () => {
      c.moveTo(-10, -16);
      c.lineTo(-7, 40);
      c.moveTo(10, -16);
      c.lineTo(7, 40);
      for (let i = 0; i < 5; i++) {
        const y = -10 + i * 11,
          w = 30 - i * 3;
        c.moveTo(-w, y + 4);
        c.quadraticCurveTo(0, y - 5, w, y + 4);
      }
    });
    for (const q of [-18, 18]) S.el(q, -32, 5, 6, g);
  },
  ryba: (c, k, g) => {
    S.wiel(k, [30, 0], [56, -26], [48, 0], [56, 26]);
    S.wiel(k, [-14, -18], [8, -38], [16, -14]);
    S.wiel(k, [-6, 18], [8, 34], [14, 14]);
    linia(c, k, 7, () => {
      c.moveTo(-22, 0);
      c.lineTo(38, 0);
      for (let i = 0; i < 6; i++) {
        const x = -14 + i * 9,
          h = 21 - i * 2.6;
        c.moveTo(x, 0);
        c.quadraticCurveTo(x + 7, -h * 0.6, x + 4, -h);
        c.moveTo(x, 0);
        c.quadraticCurveTo(x + 7, h * 0.6, x + 4, h);
      }
    });
    S.wiel(k, [-60, 4], [-36, -22], [-18, -16], [-16, 16], [-36, 20]);
    S.el(-36, -6, 6, 6, g);
    kreska(c, g, 3, [-58, 6], [-42, 8]);
  },
  amonit: (c, k, g) => {
    S.el(0, 0, 46, 46, k);
    linia(c, g, 6, () => {
      for (let a = 0; a < 5.2 * PI; a += 0.15) {
        const r = 4 + a * 2.6;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
    });
    linia(c, g, 3, () => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 2 * PI;
        c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
        c.lineTo(Math.cos(a + 0.1) * 45, Math.sin(a + 0.1) * 45);
      }
    });
  },
  tropy: (c, k) => {
    S.el(0, 20, 17, 21, k);
    for (const o of [-0.55, 0, 0.55]) {
      c.save();
      c.translate(0, 16);
      c.rotate(o);
      S.el(0, -34, 9, 25, k);
      S.wiel(k, [-6, -52], [6, -52], [0, -68]);
      c.restore();
    }
  },
  kiel: (c, k, g) => {
    linia(c, k, 20, () => {
      c.moveTo(-42, -22);
      c.bezierCurveTo(-30, 34, 26, 36, 44, -20);
    });
    S.el(-42, -24, 13, 12, k);
    linia(c, g, 3, () => {
      c.moveTo(-34, -8);
      c.bezierCurveTo(-20, 28, 20, 28, 38, -10);
    });
  },
  dino: (c, k, g) => {
    linia(c, k, 9, () => {
      c.moveTo(104, 34);
      c.quadraticCurveTo(66, 2, 34, -10);
      c.quadraticCurveTo(-4, -26, -36, -8);
      c.quadraticCurveTo(-62, 4, -70, -34);
      c.quadraticCurveTo(-74, -62, -88, -66);
      for (let i = 0; i < 6; i++) {
        const x = -30 + i * 12;
        c.moveTo(x, -12);
        c.quadraticCurveTo(x - 8, 12, x + 2, 26);
      }
      for (const [x, y] of [
        [-32, 0],
        [-20, 2],
        [36, -4],
        [48, 0],
      ]) {
        c.moveTo(x, y);
        c.lineTo(x - 4, 36);
        c.lineTo(x + 1, 66);
        c.lineTo(x - 9, 68);
      }
    });
    S.wiel(k, [-78, -78], [-94, -78], [-116, -62], [-112, -54], [-80, -56]);
    S.el(-90, -69, 4, 4, g);
    for (let i = 0; i < 9; i++) S.el(96 - i * 13, 26 - i * 6, 7, 7, k);
  },
};
const slad = (c, n, x, y, s, { k = KOSC, g = CIEN, o = 0, cien = 1 } = {}) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  if (cien) {
    c.save();
    c.translate(3, 5);
    SLAD[n](c, '#00000033', '#00000000');
    c.restore();
  }
  SLAD[n](c, k, g);
  c.restore();
};
const zywaRyba = (c, x, y, s, { k = K.or, t = 0, spi = 0, o = 0 } = {}) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  const m = Math.sin(t * 7) * 7;
  S.wiel(k, [28, 0], [56, -24 + m], [48, m * 0.6], [56, 24 + m]);
  S.wiel(k, [-14, -18], [10, -38], [20, -12]);
  S.el(-8, 0, 46, 23, k);
  S.el(-12, 7, 34, 13, '#ffffff33');
  if (spi) {
    kreska(c, K.ink, 4, [-38, -10], [-28, 0]);
    kreska(c, K.ink, 4, [-28, -10], [-38, 0]);
  } else {
    S.el(-33, -5, 8, 8, '#fff');
    S.el(-35, -5, 4, 4, K.ink);
  }
  c.restore();
};
const morze = (n, W, H, dno = 318) =>
  S.tlo(n, () => {
    S.wiel(S.gr(0, 0, 0, H, '#2aa8d6', '#0c4a6e'), [0, 0], [W, 0], [W, H], [0, H]);
    S.wiel('#ffffff10', [W * 0.2, 0], [W * 0.34, 0], [W * 0.2, H], [W * 0.02, H]);
    S.wiel('#ffffff10', [W * 0.6, 0], [W * 0.8, 0], [W * 0.66, H], [W * 0.44, H]);
    S.wiel('#c9a56a', [0, dno], [W, dno], [W, H], [0, H]);
  });

/* ===== Jak kość staje się kamieniem ===== */
const MUL = ['#a87f4b', '#8c6239', '#b98f5a', '#76522f'];
const zasyp = () => {
  let t = 0,
    n = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      morze('morze', W, H, 340);
      const q = gladko(lin(t, 0.4, 2.6)),
        y = 90 + q * 222;
      if (q >= 1) {
        S.wiel('#c9a56a', [0, 340], [W, 340], [W, H], [0, H]);
      }
      zywaRyba(c, W / 2, y, 1.5, { t: 0, spi: 1, o: Math.sin(t * 2) * 0.2 * (1 - q) });
      for (let i = 0; i < 4; i++) {
        const z = lin(t, 2.8 + i * 1.1, 3.7 + i * 1.1);
        if (z > 0 && n <= i) {
          n++;
          D.szur();
        }
        const g = H - (H - 340) - i * 34;
        if (z > 0) {
          c.globalAlpha = i < 2 ? 0.9 : 1;
          S.wiel(MUL[i], [0, g + 5], [W, g + 5], [W, g - 34 * z], [W * 0.7, g - 38 * z], [W * 0.4, g - 31 * z], [0, g - 35 * z]);
          c.globalAlpha = 1;
          if (z < 1) for (let j = 0; j < 40; j++) S.el((j * 47 + i * 19) % W, ((j * 71 + t * 320) % Math.max(40, g)) + 0, 3, 3, MUL[i]);
        }
      }
      if (t > 5) {
        c.globalAlpha = lin(t, 5, 6.4) * 0.9;
        slad(c, 'ryba', W / 2, 312, 1.5, { cien: 0 });
        c.globalAlpha = 1;
      }
      for (let i = 0; i < 6; i++) S.el(W * (0.15 + i * 0.14), 200 - ((t * 40 + i * 50) % 200), 4, 4, '#ffffff55');
    },
    oko: () => [S.szer() / 2, 90 + 222 * lin(t, 0.4, 2.6)],
  };
};
// Lupa: klocki kamienia przypływają z wodą i zajmują miejsce klocków kości.
const zamiana = () => {
  let t = 0;
  const kl = [];
  // kształt kości: dwie gałki na końcach i trzon pośrodku
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 11; i++) {
      const koniec = i < 2 || i > 8;
      if (koniec || j === 2 || j === 3) if (!((i === 0 || i === 10) && j !== 1 && j !== 4)) kl.push({ x: (i - 5) * 30, y: (j - 2.5) * 30, k: 0 });
    }
  const kolej = [...kl].sort(() => Math.random() - 0.5);
  kolej.forEach((k, i) => {
    k.kiedy = 1 + (i / kolej.length) * 4.6;
  });
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.wiel(S.gr(0, 0, 0, H, '#8c6239', '#5b3d20'), [0, 0], [W, 0], [W, H], [0, H]);
      const x = W / 2,
        y = 196;
      for (let i = 0; i < 40; i++) S.el((i * 97) % W, (i * 61) % H, 8, 5, '#00000018');
      for (let i = 0; i < 16; i++) {
        const q = (t * 0.22 + i / 16) % 1,
          a = -20 + q * (W + 40),
          b = 40 + ((i * 67) % 320) + Math.sin(q * 9 + i) * 10;
        S.el(a, b, 5, 7, '#4fc3e8cc');
      }
      for (const k of kl) {
        const q = clamp((t - k.kiedy) / 0.9, 0, 1),
          s = 27;
        if (q < 1) {
          c.globalAlpha = 1 - q;
          S.rr(x + k.x - s / 2 + q * 60, y + k.y - s / 2 - q * 10, s, s, 5, KOSC);
          c.globalAlpha = 1;
        }
        if (q > 0) {
          const e = gladko(q);
          if (q >= 1 && !k.k) {
            k.k = 1;
            if (Math.random() < 0.4) D.klik();
          }
          S.rr(x + k.x - s / 2 - (1 - e) * 190, y + k.y - s / 2, s, s, 5, '#7c6bd6');
          S.rr(x + k.x - s / 2 - (1 - e) * 190 + 4, y + k.y - s / 2 + 4, 9, 5, 2, '#c9bfff');
        }
      }
      const g = lin(t, 6.2, 7);
      if (g) {
        c.globalAlpha = g;
        c.lineWidth = 6;
        c.strokeStyle = K.sun;
        for (const k of kl) {
          for (const [a, b] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            if (!kl.some((m) => m.x === k.x + a * 30 && m.y === k.y + b * 30)) {
              const px = x + k.x + a * 15,
                py = y + k.y + b * 15;
              c.beginPath();
              c.moveTo(px - b * 15, py - a * 15);
              c.lineTo(px + b * 15, py + a * 15);
              c.stroke();
            }
        }
        c.globalAlpha = 1;
      }
    },
    oko: () => [S.szer() / 2, 196],
  };
};
/* ===== Zakład: jedna pod mułem, druga na wierzchu ===== */
const R2 = { f: 0, t: 0 };
const dwieRyby = () => ({
  r: (dt, c, W, H) => {
    R2.t += dt;
    const t = R2.f ? R2.t : 0,
      l = W / 2 - 96,
      p = W / 2 + 96,
      dno = 300;
    morze('morze2', W, H, dno);
    const s = 1.15;
    // lewa: przykryta mułem
    if (t > 4) slad(c, 'ryba', l, 322, s + 0.05, { cien: 0 });
    S.wiel('#8c6239', [0, H], [0, dno + 1], [l - 70, dno - 14], [l, dno - 26], [l + 70, dno - 12], [W / 2 + 6, dno + 4], [l + 84, H]);
    if (t < 4) {
      c.globalAlpha = 0.45;
      zywaRyba(c, l, 322, s, { spi: 1, k: '#ffb38a' });
      c.globalAlpha = 1;
    } else {
      const g = lin(t, 4, 5);
      c.globalAlpha = g;
      S.el(l, 322, 88, 50, '#5b3d20');
      slad(c, 'ryba', l, 322, s + 0.05, { cien: 0 });
      linia(c, K.sun, 6, () => c.arc(l, 322, 88, 0, 7));
      c.globalAlpha = 1;
    }
    // prawa: zjadają ją kraby, resztę zabiera woda
    const z = lin(t, 1.4, 3.6);
    if (z < 1) {
      c.save();
      c.beginPath();
      c.rect(p - 80 + z * 80, 200, 170 - z * 170, 140);
      c.clip();
      zywaRyba(c, p, 284, s, { spi: 1 });
      c.restore();
    }
    if (t > 0.3)
      for (const q of [-1, 1]) {
        const kx = p + q * (170 - 110 * lin(t, 0.3, 1.4) - (q < 0 ? -1 : 1) * 40 * z + 150 * lin(t, 3.8, 5)),
          b = 290 - Math.abs(Math.sin(t * 12)) * 5;
        for (const e of [-1, 1]) {
          kreska(c, '#ef4444', 5, [kx + e * 16, b], [kx + e * 30, b + 13]);
          kreska(c, '#ef4444', 5, [kx + e * 14, b - 8], [kx + e * 28, b - 20]);
          S.el(kx + e * 30, b - 24, 8, 7, '#ef4444');
          S.el(kx + e * 6, b - 17, 5, 5, '#fff');
          S.el(kx + e * 6, b - 17, 2.4, 2.4, K.ink);
        }
        S.el(kx, b, 20, 13, '#ef4444');
      }
    if (t > 1.4 && t < 3.6 && Math.floor(t * 3) !== Math.floor((t - dt) * 3)) {
      D.mniam();
      S.iskry(p, 280, 5, ['#ffb38a', '#fff'], 110);
    }
    if (t > 4.4) pisz(c, '?', p, 270, 70, '#ffffff88');
  },
  oko: () => [S.szer() / 2, 280],
});

/* ===== Kopanie: palec zdejmuje piasek ===== */
const G = { ile: 0, jakie: 'ryba', kom: [], cv: null, ruch: 0, gotowe: 0 };
const POLE = { w: 320, h: 250 };
const RYS = { ryba: 2, amonit: 2.2, dino: 1.18 };
const noweKop = (jakie) => {
  Object.assign(G, { jakie, ile: 0, gotowe: 0, ruch: 0, dot: 0, x: null });
  G.kom = [];
  for (let y = 12; y < POLE.h; y += 24) for (let x = 12; x < POLE.w; x += 24) if (Math.hypot((x - POLE.w / 2) / 150, (y - POLE.h / 2) / 100) < 1) G.kom.push([x, y, 0]);
  const o = (G.cv = document.createElement('canvas'));
  o.width = POLE.w * 2;
  o.height = POLE.h * 2;
  const g = o.getContext('2d');
  g.scale(2, 2);
  g.fillStyle = '#e3bd78';
  g.fillRect(0, 0, POLE.w, POLE.h);
  for (let i = 0; i < 520; i++) {
    g.fillStyle = ['#d0a55c', '#f0d29a', '#b98a45'][i % 3];
    g.beginPath();
    g.arc(rnd(0, POLE.w), rnd(0, POLE.h), rnd(1, 3), 0, 7);
    g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = 'round';
  g.lineWidth = 52;
  G.g = g;
};
const zetrzyj = (p) => {
  if (G.gotowe) return;
  const x = p.x - (S.szer() / 2 - POLE.w / 2),
    y = p.y - 62;
  const a = G.x ?? x - 0.1,
    b = G.y ?? y;
  G.g.beginPath();
  G.g.moveTo(a, b);
  G.g.lineTo(x, y);
  G.g.stroke();
  const n = Math.ceil(Math.hypot(x - a, y - b) / 12) || 1;
  for (let i = 0; i <= n; i++) {
    const u = a + ((x - a) * i) / n,
      v = b + ((y - b) * i) / n;
    for (const k of G.kom) if (!k[2] && Math.hypot(k[0] - u, k[1] - v) < 27) k[2] = 1;
  }
  G.ruch += Math.hypot(x - a, y - b);
  if (G.ruch > 46) {
    G.ruch = 0;
    D.szur();
    S.iskry(p.x, p.y, 5, ['#e3bd78', '#b98a45'], 150);
  }
  Object.assign(G, { x, y, dot: 1, ile: G.kom.filter((k) => k[2]).length / G.kom.length });
};
const kopanie = () => ({
  ta: 'none',
  r: (dt, c, W, H) => {
    S.pracownia();
    const x0 = W / 2 - POLE.w / 2;
    S.rr(x0 - 14, 48, POLE.w + 28, POLE.h + 28, 18, '#8a4f2a');
    S.rr(x0, 62, POLE.w, POLE.h, 8, '#8b8f98');
    for (let i = 0; i < 14; i++) S.el(x0 + 20 + ((i * 83) % (POLE.w - 40)), 76 + ((i * 59) % (POLE.h - 30)), 12, 6, '#7a7e88');
    slad(c, G.jakie, W / 2 + (G.jakie === 'dino' ? 6 : 0), 62 + POLE.h / 2, RYS[G.jakie]);
    if (G.gotowe) {
      G.zn = Math.max(0, (G.zn ?? 1) - dt * 2);
      c.globalAlpha = G.zn;
    } else G.zn = 1;
    c.drawImage(G.cv, x0, 62, POLE.w, POLE.h);
    c.globalAlpha = 1;
    // pasek: ile już odkryte
    S.rr(W / 2 - 90, 20, 180, 16, 8, K.ink);
    S.rr(W / 2 - 87, 23, 6 + 168 * clamp(G.ile / 0.8, 0, 1), 10, 5, K.mi);
    if (!G.dot && !S.spok) {
      const a = performance.now() / 500;
      S.dlon(W / 2 + Math.sin(a) * 90, 190 + Math.sin(a * 2) * 24);
    }
  },
  oko: () => (G.x === null ? [S.szer() / 2, 190] : [G.x + S.szer() / 2 - POLE.w / 2, G.y + 62]),
  d: (p) => {
    G.x = null;
    zetrzyj(p);
  },
  m: (p) => {
    if (p.na) zetrzyj(p);
  },
  u: () => {
    G.x = null;
  },
});
/* z życia: bursztyn */
const bursztyn = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.tlo('plaza', () => {
        S.wiel(S.gr(0, 0, 0, 180, '#8fdcf2', '#e9f9fc'), [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel('#2a8fb8', [0, 140], [W, 140], [W, 250], [0, 250]);
        S.wiel('#ecd29a', [0, 220], [W * 0.5, 204], [W, 224], [W, H], [0, H]);
      });
      for (let i = 0; i < 3; i++)
        linia(c, '#ffffffaa', 4, () => {
          const y = 158 + i * 20;
          for (let x = 0; x <= W; x += 16) c.lineTo(x, y + Math.sin(x / 26 + t * 2 + i) * 3);
        });
      const x = W / 2,
        y = 250;
      S.el(x, y + 96, 120, 14, '#b98a4566');
      c.save();
      c.shadowColor = '#ffb52e';
      c.shadowBlur = 20 + Math.sin(t * 2) * 8;
      S.wiel(S.gr(x, y - 90, x, y + 90, '#ffd25e', '#e07a10'), [x - 108, y + 20], [x - 84, y - 54], [x - 10, y - 88], [x + 78, y - 62], [x + 112, y + 8], [x + 70, y + 78], [x - 50, y + 86]);
      c.restore();
      S.wiel('#fff3b066', [x - 78, y - 46], [x - 12, y - 78], [x + 10, y - 62], [x - 62, y - 22]);
      // mucha
      for (const q of [-1, 1]) {
        S.el(x + q * 26, y - 2, 28, 12, '#ffffff77', q * -0.5);
        for (let i = 0; i < 3; i++) kreska(c, '#3b2412', 3.5, [x + q * 9, y + 6 + i * 10], [x + q * 28, y + 14 + i * 12], [x + q * 32, y + 26 + i * 12]);
        S.el(x + q * 9, y - 25, 8, 9, '#b91c1c');
      }
      S.el(x, y + 16, 13, 27, '#3b2412');
      S.el(x, y - 17, 12, 11, '#3b2412');
      for (let i = 0; i < 5; i++) S.el(x - 70 + i * 36, y + 50 - (i % 2) * 90 + Math.sin(t + i) * 2, 5, 5, '#fff3b0aa');
      robocik(c, x + 158, 384, 86, { m: 'o', oczy: [-1, -0.4] });
    },
    oko: () => [S.szer() / 2, 240],
  };
};
const OKO = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff"/><circle cx="${x - 1}" cy="${y}" r="2.300" fill="#0b2b36"/>`;
const ZYWE = {
  ryba:
    '<path d="M80 46l26-20-6 20 6 20z" fill="#ff7b3a"/><path d="M46 30l22-18 8 22z" fill="#ff7b3a"/><ellipse cx="52" cy="46" rx="38" ry="20" fill="#ff7b3a"/><ellipse cx="50" cy="52" rx="28" ry="10" fill="#ffb38a"/>' +
    OKO(30, 42),
  amonit:
    '<path d="M36 52C10 44 8 62 18 60M36 58C14 58 12 76 24 72M38 64C24 72 26 84 34 80" fill="none" stroke="#f472b6" stroke-width="6" stroke-linecap="round"/><circle cx="68" cy="42" r="32" fill="#f59e0b"/><path d="M68 42m0-4a5 5 0 0 1 4 8a11 11 0 0 1-17-5a17 17 0 0 1 18-16a23 23 0 0 1 21 26" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round"/><ellipse cx="38" cy="56" rx="12" ry="11" fill="#f472b6"/>' +
    OKO(35, 53),
  dino:
    '<path d="M22 22q8-2 12 8l6 22q14-14 34-8 20 8 40 24-22-4-34-6v22H70V68H54v16H44V66Q30 60 26 34l-14-2q-4-8 10-10z" fill="#4ade80"/><path d="M44 66v18h10V68M70 68v16h10V62" fill="none" stroke="#15803d" stroke-width="2.500"/>' +
    OKO(22, 27),
};
const NAZWY = { ryba: 'Ryba', amonit: 'Amonit', dino: 'Dinozaur' };
async function kosc(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, wybor, koniec } = L;
  S.scena(zasyp());
  await Promise.all([say('g5_1'), sleep(6800)]);
  S.scena(zamiana());
  await Promise.all([say('g5_2'), sleep(7400)]);
  pasek(0.2);
  Object.assign(R2, { f: 0, t: 0 });
  S.scena(dwieRyby());
  const ryb = (y, a = 1) =>
    `<g opacity="${a}"><path d="M78 ${y}l22-15v30z" fill="#ff7b3a"/><ellipse cx="54" cy="${y}" rx="32" ry="15" fill="#ff7b3a"/><path d="M34 ${y - 6}l8 8m0-8l-8 8" stroke="#0b2b36" stroke-width="3"/></g>`;
  const traf = await zaklad(
    'g5_q',
    [rys(ryb(62, 0.55) + '<path d="M4 86V44q26-12 56-8t56 6v44z" fill="#8c6239cc"/>'), rys('<path d="M4 86V66h112v20z" fill="#c9a56a"/>' + ryb(52))],
    ['Ryba pod mułem', 'Ryba na wierzchu'],
    0,
  );
  przyciski('');
  Object.assign(R2, { f: 1, t: 0 });
  await sleep(5400);
  D.dobrze();
  await werdykt(traf);
  await say('g5_3');
  for (const [n, jakie] of ['ryba', 'amonit', 'dino'].entries()) {
    pasek(0.35 + n * 0.17);
    noweKop(jakie);
    S.scena(kopanie());
    przyciski('');
    cel(n ? 'g5_6' : 'g5_4');
    await S.kiedy(() => G.ile > 0.8);
    G.gotowe = 1;
    D.dobrze();
    await sleep(600);
    const op = Object.keys(ZYWE);
    L.zadanie('g5_5');
    przyciski(op.map((o) => `<button class="btn duzy" data-v="${o}" aria-label="${NAZWY[o]}">${rys(ZYWE[o])}</button>`).join(''));
    let v = await L.ask('g5_5');
    while (v !== jakie) {
      D.niewiem();
      L.akc.querySelector(`[data-v="${v}"]`).disabled = true;
      const c = wybor();
      say('g5_nie');
      v = await c;
    }
    L.zamroz();
    S.konfetti();
    D.wygrana();
    mina('happy tanczy');
    if (n) await sleep(1500);
    else await say('g5_tak');
    mina();
  }
  przyciski('');
  await koniec(
    'g_zas',
    'g5_zyc',
    [
      rys('<ellipse cx="60" cy="54" rx="44" ry="22" fill="#a78bfa" stroke="#0b2b36" stroke-width="4"/>' + str('M30 20q6 10 0 18M60 14q6 10 0 18M90 20q6 10 0 18', '#94a3ab')),
      rys(
        '<ellipse cx="60" cy="62" rx="44" ry="20" fill="#a78bfa" stroke="#0b2b36" stroke-width="4"/><path d="M60 14c22 0 26 24 24 32q-24 10-48 0c-2-8 2-32 24-32z" fill="#ffd9b8" stroke="#0b2b36" stroke-width="4"/><path d="M60 16v30M48 20l-4 25M72 20l4 25" stroke="#b45309" stroke-width="3"/>',
      ),
      rys(
        '<ellipse cx="60" cy="54" rx="46" ry="26" fill="#a78bfa" stroke="#0b2b36" stroke-width="4"/><path d="M60 36c16 0 20 14 18 22q-18 8-36 0c-2-8 2-22 18-22z" fill="#7c5bd6"/><path d="M60 38v22M51 40l-3 20M69 40l3 20" stroke="#a78bfa" stroke-width="3"/>',
      ),
    ],
    0,
    bursztyn,
  );
}

/* ===== Warstwy ===== */
const WAR = [
  { n: 'trylobit', k: '#7c5bd6', nz: 'Trylobit' },
  { n: 'ryba', k: '#2a9d8f', nz: 'Ryba' },
  { n: 'amonit', k: '#e9a23b', nz: 'Amonit' },
  { n: 'tropy', k: '#d9674a', nz: 'Trop dinozaura' },
  { n: 'kiel', k: '#8fa3ab', nz: 'Kieł mamuta' },
];
const Wa = { ile: 4, fala: 0, nr: 0, gotowe: 0, t: 0, zle: -1, zt: 0, xs: [] };
const DOL = 372;
const gr0 = () => (Wa.ile === 4 ? 68 : 54);
const fala = (x) => (Wa.fala ? Math.sin((x - S.szer() / 2) / 62) * 46 * Wa.fala : 0);
const gora = (i, x) => DOL - Wa.fala * 14 - (i + 1) * gr0() + fala(x);
const wstega = (c, i, W, h = 1) => {
  c.fillStyle = WAR[i].k;
  c.beginPath();
  for (let x = 0; x < W + 10; x += 10) c.lineTo(x, gora(i, x) + (1 - h) * gr0());
  for (let x = W + 10; x > -10; x -= 10) c.lineTo(x, (i || Wa.fala ? gora(i - 1, x) : DOL) + 1);
  c.closePath();
  c.fill();
  c.save();
  c.clip();
  for (let j = 0; j < 46; j++) {
    const x = (j * 53 + i * 17) % W;
    S.el(x, gora(i, x) + 8 + ((j * 29) % (gr0() - 12)), 3, 2, '#00000022');
  }
  c.restore();
};
const niebo = (n, W, H) =>
  S.tlo(n, () => {
    S.wiel(S.gr(0, 0, 0, 240, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
    S.el(W * 0.12, 46, 24, 24, K.sun);
    S.wiel('#3b2f4a', [0, DOL - 60], [W, DOL - 60], [W, H], [0, H]);
  });
const sypie = () => {
  let t = 0,
    n = 0;
  Object.assign(Wa, { ile: 4, fala: 0, xs: [-110, 60, -50, 110], nr: 0, zle: -1 });
  return {
    r: (dt, c, W, H) => {
      t += dt;
      niebo('niebo', W, H);
      for (let i = 0; i < 4; i++) {
        const z = lin(t, 0.4 + i * 1.7, 1.8 + i * 1.7);
        if (!z) continue;
        if (n <= i) {
          n++;
          D.szur();
        }
        wstega(c, i, W, z);
        const x = W / 2 + Wa.xs[i],
          y = gora(i, x) + gr0() / 2;
        // zwierzę opada razem z piaskiem i zostaje w swojej warstwie
        slad(c, WAR[i].n, x, z < 1 ? y - (1 - gladko(z)) * 150 : y, 0.5);
        if (z < 1) for (let j = 0; j < 46; j++) S.el((j * 41 + i * 13) % W, (j * 67 + t * 300) % gora(i, 0), 3.5, 3, WAR[i].k);
      }
      if (t > 7.6) {
        for (const [q, y, tx] of [
          [-1, DOL - 24, 'dawno'],
          [1, gora(3, 0) + 30, 'teraz'],
        ]) {
          const b = 1 + Math.sin(t * 5) * 0.04;
          pisz(c, tx, W / 2 - 150 + (q > 0 ? 0 : 172), y, 25 * b, q > 0 ? K.mi : K.sun);
        }
        S.strz(W / 2 + 172, DOL - 20, 0, -(gr0() * 3.2), K.mi);
      }
      robocik(c, W / 2 + 60, gora(3, 0) + (t > 6.9 ? 6 : -400), 74, { m: 'ha', oczy: [0, 1] });
    },
    oko: () => [S.szer() / 2, 240],
  };
};
const warstwy = () => ({
  r: (dt, c, W, H) => {
    Wa.t += dt;
    Wa.zt = Math.max(0, Wa.zt - dt);
    niebo('niebo', W, H);
    if (Wa.celF !== undefined) Wa.fala += (Wa.celF - Wa.fala) * Math.min(1, dt * 2.2);
    for (let i = 0; i < Wa.ile; i++) {
      wstega(c, i, W);
      if (Wa.zle === i && Wa.zt > 0) {
        c.globalAlpha = Wa.zt * 0.5;
        c.fillStyle = '#ef4444';
        c.beginPath();
        for (let x = 0; x < W + 10; x += 10) c.lineTo(x, gora(i, x));
        for (let x = W + 10; x > -10; x -= 10) c.lineTo(x, gora(i - 1, x));
        c.fill();
        c.globalAlpha = 1;
      }
    }
    for (let i = 0; i < Wa.ile; i++) {
      const x = W / 2 + Wa.xs[i],
        y = gora(i, x) + gr0() / 2,
        ok = i < Wa.nr;
      const r = 27;
      S.el(x, y, r + 3, r + 1, ok ? K.mi : '#0b2b3644');
      slad(c, WAR[i].n, x, y, 0.46, { k: ok ? '#fff' : KOSC, cien: 0 });
      if (ok) {
        S.el(x + 34, y - 12, 14, 14, K.ink);
        pisz(c, i + 1, x + 34, y - 11, 19, K.sun);
      }
    }
    robocik(c, W / 2 + 160, gora(Wa.ile - 1, W / 2 + 160) + 6, 62, { m: Wa.gotowe ? 'ha' : '', oczy: [-0.6, 1] });
  },
  oko: () => {
    const i = Math.min(Wa.nr, Wa.ile - 1);
    return Wa.nr ? [S.szer() / 2 + Wa.xs[i - 1 < 0 ? 0 : i - 1], gora(i - 1 < 0 ? 0 : i - 1, 0)] : [S.szer() / 2, 200];
  },
  d: (p) => {
    for (let i = 0; i < Wa.ile; i++) if (p.y > gora(i, p.x) && p.y <= gora(i - 1, p.x)) dotknij(i);
  },
});
let zlaWarstwa = () => {};
const dotknij = (i) => {
  if (Wa.gotowe || i < Wa.nr) return;
  if (i === Wa.nr) {
    Wa.nr++;
    D.dobrze();
    const x = S.szer() / 2 + Wa.xs[i];
    S.iskry(x, gora(i, x) + gr0() / 2, 14);
  } else {
    Object.assign(Wa, { zle: i, zt: 1 });
    D.niewiem();
    zlaWarstwa();
  }
};
/* Dwa brzegi: po prawej stronie warstwy straciły kolor, zostały muszle */
const Br = { cel: 0, ok: [], t: 0, zle: -1, zt: 0 };
const LH = [70, 62, 66, 70],
  PH = [48, 84, 52, 76];
const brzegY = (h, i) => DOL + 16 - h.slice(0, i + 1).reduce((a, b) => a + b, 0);
const brzegi = () => ({
  r: (dt, c, W, H) => {
    Br.t += dt;
    Br.zt = Math.max(0, Br.zt - dt);
    niebo('niebo', W, H);
    const l = W / 2 - 62,
      p = W / 2 + 62;
    S.wiel(S.gr(0, 200, 0, H, '#4fc3e8', '#1b7fae'), [0, 236], [W, 236], [W, H], [0, H]);
    for (let i = 0; i < 4; i++)
      linia(c, '#ffffff88', 3, () => {
        const y = 262 + i * 34;
        for (let x = l - 10; x <= p + 10; x += 8) c.lineTo(x, y + Math.sin(x / 12 + Br.t * 3 + i) * 3);
      });
    for (let i = 0; i < 4; i++) {
      const a = brzegY(LH, i),
        b = brzegY(PH, i),
        ok = Br.ok[i],
        ten = i === Br.cel && !ok;
      S.wiel(WAR[i].k, [0, a], [l + (i % 2) * 8, a], [l + ((i + 1) % 2) * 8, a + LH[i] + 1], [0, a + LH[i] + 1]);
      S.wiel(ok ? WAR[i].k : ['#8b8f98', '#9a9ea7', '#858993', '#a2a6ae'][i], [W, b], [p - (i % 2) * 8, b], [p - ((i + 1) % 2) * 8, b + PH[i] + 1], [W, b + PH[i] + 1]);
      if (Br.zle === i && Br.zt > 0) {
        c.globalAlpha = Br.zt * 0.6;
        S.wiel('#ef4444', [W, b], [p, b], [p, b + PH[i]], [W, b + PH[i]]);
        c.globalAlpha = 1;
      }
      const u = a + LH[i] / 2,
        v = b + PH[i] / 2;
      if (ten) {
        S.el(l - 68, u, 46 + Math.sin(Br.t * 6) * 3, 29, '#ffffff66');
        S.strz(l - 22, u, 40, 0, K.sun);
      }
      slad(c, WAR[i].n, l - 68, u, 0.5, { cien: 0 });
      for (const q of [50, 120]) slad(c, WAR[i].n, p + q, v, 0.42, { cien: 0, o: q > 60 ? 0.4 : -0.1 });
      if (ok)
        linia(c, WAR[i].k, 9, () => {
          c.setLineDash([12, 14]);
          c.lineDashOffset = -Br.t * 30;
          c.moveTo(l + 4, u);
          c.bezierCurveTo(l + 50, u - 14, p - 50, v - 14, p - 4, v);
        });
      c.setLineDash([]);
    }
  },
  oko: () => [S.szer() / 2 + 60, brzegY(PH, Br.cel) + 20],
  d: (p) => {
    if (p.x < S.szer() / 2 + 40) return;
    for (let i = 0; i < 4; i++) if (p.y > brzegY(PH, i) && p.y <= brzegY(PH, i) + PH[i]) polacz(i);
  },
});
const polacz = (i) => {
  if (Br.koniec || Br.ok[i]) return;
  if (i === Br.cel) {
    Br.ok[i] = 1;
    D.dobrze();
    S.iskry(S.szer() / 2 + 112, brzegY(PH, i) + PH[i] / 2, 16);
  } else {
    Object.assign(Br, { zle: i, zt: 1 });
    D.niewiem();
    zlaWarstwa();
  }
};
/* z życia: kosz na pranie */
const kosz = () => {
  let t = 0,
    n = 0;
  const R = [
    ['#7c5bd6', 'pon.'],
    ['#2a9d8f', 'wt.'],
    ['#e9a23b', 'śr.'],
    ['#d9674a', 'czw.'],
  ];
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.tlo('pokoj-g6', () => {
        S.wiel('#bfe3ea', [0, 0], [W, 0], [W, H], [0, H]);
        for (let x = 20; x < W; x += 46) S.rr(x, 0, 14, 330, 0, '#ffffff33');
        S.wiel('#a3552a', [0, 330], [W, 330], [W, H], [0, H]);
      });
      const x = W / 2 + 40;
      S.rr(x - 92, 150, 184, 212, 18, '#d9c7a066');
      R.forEach(([k, d], i) => {
        const z = lin(t, 0.4 + i * 1.1, 1.1 + i * 1.1);
        if (!z) return;
        if (z >= 1 && n <= i) {
          n++;
          D.buch();
        }
        const y = 336 - i * 46 - (1 - z) * (1 - z) * 220,
          a = x - (1 - z) * 150;
        S.rr(a - 76, y - 24, 152, 46, 20, k);
        S.el(a - 40, y - 20, 30, 12, k);
        S.el(a + 36, y - 21, 34, 12, k);
        kreska(c, '#00000022', 5, [a - 56, y + 2], [a - 10, y + 8], [a + 50, y]);
        pisz(c, d, a, y - 1, 24);
      });
      linia(c, '#b88a4a', 9, () => c.roundRect(x - 92, 150, 184, 212, 18));
      for (let i = 1; i < 6; i++) kreska(c, '#b88a4a66', 5, [x - 92 + i * 31, 154], [x - 92 + i * 31, 358]);
      robocik(c, x - 156, 372, 132, { m: t > 4.6 ? 'ha' : '', p: t < 4.6 ? 2.2 + Math.sin(t * 6) * 0.5 : 1.2, oczy: [1, 0] });
      if (t > 5) S.strz(x + 142, 346, 0, -150, K.or);
    },
    oko: () => [S.szer() / 2 + 40, 250],
  };
};
const slSvg = {
  trylobit:
    '<ellipse cx="60" cy="48" rx="25" ry="35" fill="#f7e9c6" stroke="#8a6a3c" stroke-width="4"/><path d="M53 34v46M67 34v46M37 42q23-9 46 0M37 54q23-9 46 0M41 66q19-8 38 0" fill="none" stroke="#8a6a3c" stroke-width="3.500"/><path d="M32 34q28-34 56 0-28 10-56 0z" fill="#f7e9c6" stroke="#8a6a3c" stroke-width="4"/><circle cx="48" cy="25" r="3.500" fill="#8a6a3c"/><circle cx="72" cy="25" r="3.500" fill="#8a6a3c"/>',
  ryba: '<path d="M12 48l22-18q14 0 14 18t-14 16z" fill="#f7e9c6" stroke="#8a6a3c" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="42" r="4" fill="#8a6a3c"/><path d="M48 47h42M58 30v34M69 33v28M80 37v20" stroke="#8a6a3c" stroke-width="5" stroke-linecap="round"/><path d="M88 47l20-18-6 18 6 18z" fill="#f7e9c6" stroke="#8a6a3c" stroke-width="4" stroke-linejoin="round"/>',
  amonit:
    '<circle cx="60" cy="46" r="36" fill="#f7e9c6" stroke="#8a6a3c" stroke-width="4"/><path d="M60 46a6 6 0 0 1 6 6 12 12 0 0 1-20-4 18 18 0 0 1 20-18 24 24 0 0 1 14 34" fill="none" stroke="#8a6a3c" stroke-width="5" stroke-linecap="round"/>',
  tropy:
    '<g fill="#8a6a3c"><ellipse cx="60" cy="62" rx="15" ry="18"/><ellipse cx="60" cy="28" rx="7" ry="20"/><ellipse cx="38" cy="36" rx="7" ry="20" transform="rotate(-32 38 36)"/><ellipse cx="82" cy="36" rx="7" ry="20" transform="rotate(32 82 36)"/></g>',
  kiel: '<path d="M18 22C26 84 94 84 104 20 84 58 44 58 34 20z" fill="#f7e9c6" stroke="#8a6a3c" stroke-width="4" stroke-linejoin="round"/>',
};
const guziki = (lista) => lista.map((i) => `<button class="btn" data-v="${i}" aria-label="${WAR[i].nz}">${rys(slSvg[WAR[i].n])}</button>`).join('');
const miesz = (n) => {
  const a = Array.from({ length: n }, (_, i) => i);
  do a.sort(() => Math.random() - 0.5);
  while (a.every((v, i) => v === i));
  return a;
};
async function tort(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, klik, koniec } = L;
  S.scena(sypie());
  await Promise.all([say('g6_1'), sleep(7600)]);
  await Promise.all([say('g6_2'), sleep(2600)]);
  pasek(0.2);
  Object.assign(Wa, { nr: 0, gotowe: 0, celF: 0, fala: 0, xs: [90, -60, 40, -80], t: 0, zt: 0 });
  S.scena({ ...warstwy(), d: undefined });
  const traf = await zaklad('g6_q', [rys(slSvg.tropy), rys(slSvg.trylobit), rys(slSvg.amonit)], ['Dinozaur', 'Trylobit', 'Amonit'], 1);
  przyciski('');
  Wa.nr = 1;
  S.iskry(S.szer() / 2 + 90, gora(0, 0) + 30, 20);
  await werdykt(traf);
  let mowi = 0;
  const powiedz = (id) => () => {
    if (mowi) return;
    mowi = 1;
    say(id).then(() => {
      mowi = 0;
    });
  };
  zlaWarstwa = powiedz('g6_nie');
  for (const [n, ile] of [4, 5].entries()) {
    pasek(0.36 + n * 0.16);
    Object.assign(Wa, { ile, nr: 0, gotowe: 0, fala: 0, celF: 0, zt: 0, xs: n ? [98, -98, 70, -60, 110] : [-60, 80, -100, 30] });
    S.scena(warstwy());
    if (n) {
      await sleep(700);
      Wa.celF = 1;
      D.buch();
      S.wstrzas(10);
      mina('szok');
      await sleep(1500);
      mina();
    }
    przyciski(guziki(miesz(ile)));
    klik((v) => dotknij(+v));
    cel(n ? 'g6_4' : 'g6_3');
    for (let i = 0; i < ile; i++) {
      await S.kiedy(() => Wa.nr > i);
      L.akc.querySelector(`[data-v="${i}"]`).disabled = true;
    }
    klik(null);
    Wa.gotowe = 1;
    S.konfetti();
    D.wygrana();
    mina('happy');
    await sleep(1300);
    mina();
    przyciski('');
  }
  pasek(0.7);
  zlaWarstwa = powiedz('g6_zle');
  Object.assign(Br, { ok: [], t: 0, zt: 0, zle: -1, koniec: 0 });
  S.scena(brzegi());
  for (const [n, i] of [2, 0, 3].entries()) {
    Br.cel = i;
    if (!n) cel('g6_5');
    await S.kiedy(() => Br.ok[i]);
    await sleep(500);
  }
  Br.ok[1] = 1;
  Br.koniec = 1;
  S.konfetti();
  D.wygrana();
  mina('happy tanczy');
  await say('g6_tak');
  mina();
  const pl = (n) =>
    ['#7c5bd6', '#2a9d8f', '#e9a23b']
      .slice(0, n)
      .map((k, i) => `<rect x="22" y="${62 - i * 17}" width="76" height="15" rx="7" fill="${k}"/>`)
      .join('');
  await koniec(
    'g_zas',
    'g6_zyc',
    [
      rys(pl(1) + '<rect x="34" y="14" width="52" height="15" rx="7" fill="#2a9d8f" opacity=".6"/>' + str('M60 34v16m-7-7 7 7 7-7', '#ef4444')),
      rys(pl(3)),
      rys(
        '<g transform="rotate(-10 34 60)"><rect x="8" y="58" width="42" height="13" rx="4" fill="#7c5bd6"/><rect x="8" y="43" width="42" height="13" rx="4" fill="#2a9d8f"/><rect x="8" y="28" width="42" height="13" rx="4" fill="#e9a23b"/></g><g transform="rotate(10 88 60)"><rect x="70" y="58" width="42" height="13" rx="4" fill="#7c5bd6"/><rect x="70" y="43" width="42" height="13" rx="4" fill="#2a9d8f"/><rect x="70" y="28" width="42" height="13" rx="4" fill="#e9a23b"/></g><path d="M60 6v78" stroke="#94a3ab" stroke-width="5" stroke-dasharray="8 6"/>',
      ),
    ],
    0,
    kosz,
  );
}

/* ===== Historie ===== */
const ichtio = (c, x, y, s, t, k = '#3f6d95') => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const m = Math.sin(t * 5) * 8;
  S.wiel(k, [70, 0], [112, -34 + m], [98, m], [112, 36 + m]);
  S.wiel(k, [-6, -26], [18, -56], [30, -20]);
  S.wiel('#2f587c', [-22, 20], [-6, 52], [6, 22]);
  S.el(10, 0, 74, 30, k);
  S.el(6, 12, 58, 16, '#cfe3ee');
  S.wiel(k, [-40, -20], [-122, -2], [-122, 4], [-40, 18]);
  for (let i = 0; i < 9; i++) S.wiel('#fff', [-116 + i * 8, 1], [-110 + i * 8, 1], [-113 + i * 8, 8]);
  S.el(-42, -8, 11, 11, '#fff');
  S.el(-44, -8, 6, 6, K.ink);
  c.restore();
};
const czaszka = (c, x, y, s, o = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  S.wiel(CIEN, [-102, 6], [-40, -20], [0, -36], [38, -26], [48, 10], [30, 30], [-30, 24], [-102, 14]);
  S.wiel(KOSC, [-98, 5], [-38, -16], [0, -31], [34, -22], [43, 9], [28, 25], [-28, 19], [-98, 11]);
  kreska(c, CIEN, 3, [-96, 8], [10, 8]);
  for (let i = 0; i < 11; i++) {
    S.wiel('#fff', [-92 + i * 9, 8], [-86 + i * 9, 8], [-89 + i * 9, 0]);
    S.wiel('#fff', [-90 + i * 9, 8], [-84 + i * 9, 8], [-87 + i * 9, 16]);
  }
  S.el(12, -8, 13, 12, CIEN);
  c.restore();
};
// Mary w czepku i spódnicy
const mary = (c, x, y, h, o = {}) => {
  ludek(c, x, y, h, { w: 'dziecko', u: '#b45309', ...o });
  const j = h / 100;
  S.wiel('#92400e', [x - 18 * j, y - 38 * j], [x + 18 * j, y - 38 * j], [x + 26 * j, y - 7 * j], [x - 26 * j, y - 7 * j]);
  c.save();
  c.translate(x, y - 78 * j);
  c.scale(j, j);
  linia(c, '#fdfcf7', 9, () => c.arc(0, 0, 21, PI * 0.86, PI * 2.14));
  c.restore();
};
const HIST5 = {
  linie: ['x_g5a', 'x_g5b', 'x_g5c', 'x_g5d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 3) {
      morze('hist-morze', W, H, 352);
      for (let i = 0; i < 8; i++) S.el(W * (0.1 + i * 0.12), 330 - ((t * 50 + i * 47) % 320), 5, 5, '#ffffff66');
      for (let i = 0; i < 4; i++) zywaRyba(c, x - 190 + ((t * 46 + i * 34) % 60) - i * 12 + 20, 110 + i * 30 + Math.sin(t * 3 + i) * 6, 0.34, { t, k: K.sun });
      ichtio(c, x + 40 - Math.sin(t * 0.8) * 20, 200 + Math.sin(t * 1.6) * 12, 1.35, t);
      if (t > 0.3) raz('plum', D.plum);
      return;
    }
    S.tlo('hist-g5', () => {
      S.wiel(S.gr(0, 0, 0, 220, '#8fdcf2', '#eefafc'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#2a8fb8', [0, 196], [W, 196], [W, 260], [0, 260]);
      for (let i = 0; i < 6; i++) S.wiel(['#8d99a6', '#b5a58a'][i % 2], [x + 60 - i * 7, 300 - i * 40], [W, 300 - i * 40], [W, 262 - i * 40], [x + 54 - i * 7, 260 - i * 40]);
      S.wiel('#ecd29a', [0, 246], [W * 0.4, 236], [W, 262], [W, H], [0, H]);
      for (let i = 0; i < 12; i++) S.el((i * 79) % W, 300 + ((i * 37) % 80), 9, 5, '#c9a56a');
    });
    if (k === 0) {
      const q = Math.min(1, t / 4) * 46;
      ludek(c, x - 130 + q, 368, 128, { w: 'dziecko', u: '#1e40af', oczy: [1, 1], p: 0.9 + Math.sin(t * 5) * 0.3 });
      mary(c, x - 50 + q, 374, 106, { oczy: [1, 1], l: 0.6 + Math.sin(t * 5) * 0.3 });
      slad(c, 'amonit', x + 86, 348, 0.44);
      slad(c, 'amonit', x + 132, 372, 0.3);
      return;
    }
    if (k === 1) {
      const q = gladko(lin(t, 0.6, 1.8));
      if (q > 0.5)
        raz('glowa', () => {
          D.buch();
          S.wstrzas(8);
          S.iskry(x + 40, 300, 22, ['#e3bd78', '#fff'], 260);
        });
      c.save();
      c.beginPath();
      c.rect(0, 0, W, 346);
      c.clip();
      czaszka(c, x + 72, 390 - q * 90, 1.25, 0.12);
      c.restore();
      ludek(c, x - 150, 376, 128, { w: 'dziecko', u: '#1e40af', m: 'o', l: 2.6, p: 2.6, oczy: [1, 0] });
      mary(c, x - 78, 380, 106, { m: q > 0.8 ? 'o' : '', oczy: [1, 0] });
      return;
    }
    const q = lin(t, 0.4, 2.6);
    c.save();
    c.beginPath();
    c.rect(x - 220, 0, 100 + q * 370, H);
    c.clip();
    c.globalAlpha = 0.95;
    czaszka(c, x - 76, 336, 0.8, 0.05);
    for (let i = 0; i < 13; i++) {
      const a = x - 32 + i * 15,
        b = 340 + Math.sin(i / 3) * 5;
      S.el(a, b, 8, 7, KOSC);
      if (i > 0 && i < 9) kreska(c, KOSC, 5, [a, b], [a + 5, b + 18 - i], [a + 1, b + 30 - i * 1.6]);
    }
    S.wiel(KOSC, [x + 160, 344], [x + 194, 318], [x + 184, 346], [x + 194, 374]);
    c.globalAlpha = 1;
    c.restore();
    mary(c, x - 60 + q * 180, 312, 92, { p: 1 + Math.abs(Math.sin(t * 8)), oczy: [0, 1] });
    if (t < 2.6 && Math.floor(t * 2.5) !== Math.floor((t - 0.017) * 2.5)) D.szur();
    if (t > 2.2) {
      raz('krzyk', D.pisk);
      ludek(c, x - 152, 300, 88, { w: 'krotkie', u: '#7c3aed', m: 'o', l: 2.7, p: 2.7 });
      pisz(c, '!', x - 152, 188 + Math.sin(t * 9) * 4, 40, '#ef4444');
    }
    if (t > 3.6) {
      raz('kro', D.klik);
      ludek(c, x - 96, 300, 88, { w: 'peruka', u: '#374151', p: 1.4 });
      S.el(x - 36, 96, 66, 36, '#fff');
      S.el(x - 78, 142, 9, 8, '#fff');
      S.el(x - 88, 160, 5, 5, '#fff');
      S.rr(x - 72, 96, 52, 15, 7, '#22a35a');
      S.wiel('#22a35a', [x - 24, 96], [x + 18, 102], [x - 24, 112]);
      S.el(x - 56, 92, 8, 8, '#22a35a');
      S.el(x - 57, 91, 3, 3, K.ink);
      for (let i = 0; i < 4; i++) S.wiel('#fff', [x - 72 + i * 7, 109], [x - 67 + i * 7, 109], [x - 69 + i * 7, 115]);
    }
  },
};
const SMI = { w: 'krotkie', u: '#0e7490' };
const HIST6 = {
  linie: ['x_g6a', 'x_g6b', 'x_g6c', 'x_g6d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 3) {
      S.tlo('hist-g6m', () => {
        S.wiel('#b98f5a', [0, 0], [W, 0], [W, H], [0, H]);
        for (let y = 30; y < H; y += 50) S.rr(0, y, W, 3, 0, '#8a5a3444');
      });
      const q = gladko(lin(t, 0.2, 1.4)),
        w = 250 * q;
      S.rr(x - 60 - w / 2, 34, w, 330, 6, '#f5e6c8');
      for (const e of [-1, 1]) S.rr(x - 60 + (e * w) / 2 - 8, 26, 16, 346, 7, '#8a4f2a');
      c.save();
      c.beginPath();
      c.rect(x - 60 - w / 2 + 8, 34, Math.max(0, w - 16), 330);
      c.clip();
      // zarys wyspy, a w środku kolorowe pasy skał
      const wyspa = () => {
        c.beginPath();
        [
          [-84, 52],
          [-40, 44],
          [-52, 88],
          [-14, 128],
          [-20, 164],
          [18, 206],
          [44, 222],
          [38, 262],
          [54, 292],
          [10, 314],
          [-60, 322],
          [-110, 344],
          [-82, 300],
          [-108, 262],
          [-70, 240],
          [-58, 196],
          [-74, 158],
          [-98, 120],
        ].forEach(([a, b]) => c.lineTo(x - 26 + a, b));
        c.closePath();
      };
      wyspa();
      c.save();
      c.clip();
      for (let i = 0; i < 9; i++) {
        const z = lin(t, 1.2 + i * 0.22, 1.7 + i * 0.22);
        if (z) S.wiel(WAR[i % 5].k, [x - 170 + i * 30, 380], [x - 170 + i * 30 + 34 * z, 380], [x - 110 + i * 30 + 34 * z, 20], [x - 110 + i * 30, 20]);
      }
      c.restore();
      wyspa();
      c.strokeStyle = K.ink;
      c.lineWidth = 4;
      c.stroke();
      c.restore();
      if (t > 3.4)
        raz('m', () => {
          D.wygrana();
          S.konfetti();
        });
      ludek(c, x + 140, 384, 142, { ...SMI, m: 'ha', l: 1.9, p: t > 3.4 ? 2.6 : 0.6, oczy: [-1, 0] });
      return;
    }
    // wykop pod kanał
    S.tlo('hist-g6', () => {
      S.wiel(S.gr(0, 0, 0, 160, '#8fdcf2', '#eefafc'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#7a5a3a', [0, 128], [W, 128], [W, H], [0, H]);
      S.wiel('#3fae7b', [0, 118], [W, 118], [W, 134], [0, 134]);
      S.wiel('#4d3722', [0, 352], [W, 352], [W, H], [0, H]);
    });
    const kol = k === 0 ? 0 : k === 1 ? gladko(lin(t, 0.8, 2.6)) : 1;
    for (let i = 0; i < 4; i++) {
      const y = 134 + (3 - i) * 54.5;
      c.globalAlpha = kol;
      S.rr(0, y, W, 55, 0, WAR[i].k);
      if (kol > 0.5) S.rr(0, y - 3, W, 7, 0, '#fff3d6');
      c.globalAlpha = 1;
      if (k === 2 && t > 0.3 + i * 0.9) {
        raz(`m${i}`, D.plum);
        for (const q of [-170, -20, 60]) slad(c, WAR[i].n, x + q + (i % 2) * 34, y + 29, 0.42 * (1 + Math.max(0, 0.5 - (t - 0.3 - i * 0.9)) * 0.6), { k: '#fff' });
      }
    }
    if (k === 0) {
      for (let i = 0; i < 40; i++) S.el((i * 61) % W, 150 + ((i * 47) % 190), 14, 8, '#6b4c2e');
      for (const [a, f] of [
        [-150, 0],
        [-70, 1.5],
      ]) {
        const m = Math.abs(Math.sin(t * 4 + f));
        ludek(c, x + a, 370, 118, { w: 'dziecko', u: '#b45309', m: 'zle', p: 1 + m, oczy: [1, 0] });
        kreska(c, '#5b4630', 5, [x + a + 26, 300 - m * 20], [x + a + 62, 340 - m * 40]);
        S.el(x + a + 66, 345 - m * 42, 11, 14, '#94a3ab');
      }
      if (Math.floor(t * 1.3) !== Math.floor((t - 0.017) * 1.3)) D.szur();
    }
    ludek(c, x + 130, 372, 132, { ...SMI, m: k ? 'ha' : '', l: k === 1 ? 2.2 : 0.8, p: k === 1 ? 2.4 : 0.6, oczy: [-1, k ? -0.5 : 0] });
    if (k === 1 && t > 2.4) {
      raz('tort', D.dobrze);
      // świeczka na torcie
      S.rr(x - 66, 84, 12, 36, 3, K.pi);
      S.el(x - 60, 74 + Math.sin(t * 9), 7, 12, K.sun);
      S.el(x - 60, 77, 3, 6, K.or);
      S.el(x - 110, 112, 13, 12, '#ef4444');
      S.el(x - 10, 112, 13, 12, '#ef4444');
    }
  },
};

export const SKAMIENIALOSCI = [
  { id: 'g5', nazwa: 'Kość w kamieniu', poziom: 1, obraz: rys('<rect x="6" y="6" width="108" height="78" rx="14" fill="#a8adb8"/>' + slSvg.ryba), graj: kosc, historia: HIST5 },
  {
    id: 'g6',
    nazwa: 'Tort z ziemi',
    poziom: 2,
    obraz: rys(
      ['#d9674a', '#e9a23b', '#2a9d8f', '#7c5bd6'].map((k, i) => `<rect x="16" y="${22 + i * 16}" width="88" height="16" fill="${k}"/>`).join('') +
        '<path d="M16 22h88v5q-7 8-14 0-8 8-15 0-8 8-15 0-8 8-15 0-8 8-15 0-7 8-14 0z" fill="#fff"/><rect x="57" y="6" width="6" height="16" fill="#f472b6"/><circle cx="60" cy="5" r="3.500" fill="#ffc92e"/>',
    ),
    graj: tort,
    historia: HIST6,
  },
];
