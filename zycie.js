// Życie: dzioby, ćmy, serce i plaster miodu. Rysunek, ruch, przebieg i historia każdego doświadczenia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, chmurka, pokoj, trawa } from './historie.js';
import { pisz } from './matma.js';
const { K, clamp } = S;
const PI = Math.PI;
export const linia = (c, k, w, f, kreski = []) => {
  c.strokeStyle = k;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.setLineDash(kreski);
  c.beginPath();
  f();
  c.stroke();
  c.setLineDash([]);
};
export const zaokr = (c, k, w, f) => {
  c.fillStyle = k;
  c.beginPath();
  f();
  c.fill();
  if (w) linia(c, K.ink, w, f);
};

/* ===== Dzioby ===== */
const DZIOB = {
  gruby: { nz: 'Gruby dziób', g: 'M0-13Q26-12 32 4L0 3z', d: 'M0 3L30 5Q18 17 0 14z', dl: 30 },
  dlugi: { nz: 'Długi, cienki dziób', g: 'M0-5Q40-7 64 12Q36 0 0 1z', d: 'M0 1Q36 1 62 13Q34 7 0 5z', dl: 62 },
  hak: { nz: 'Dziób z haczykiem', g: 'M0-13Q34-15 33 20Q26 5 0 4z', d: 'M0 4L22 7Q14 14 0 13z', dl: 32 },
  dluto: { nz: 'Dziób jak dłuto', g: 'M0-8L46 1L0 2z', d: 'M0 2L46 1L0 10z', dl: 46 },
  worek: { nz: 'Dziób z workiem', g: 'M0-7L68 2Q70 8 64 7L0 2z', d: 'M0 2L64 7Q42 42 8 24z', dl: 60 },
  sitko: { nz: 'Płaski dziób z sitkiem', g: 'M0-8Q18-2 40-3Q50 0 46 5L0 3z', d: 'M0 3L45 6Q40 12 26 10L0 11z', dl: 44 },
};
const KOLOR = { gruby: '#c98a4a', dlugi: '#3fae7a', hak: '#5b8bd6', dluto: '#ef6a5a', worek: '#fdfcf7', sitko: '#2f8a6e' };
const sciezki = {};
const sciezka = (d) => (sciezki[d] ??= new Path2D(d));
// Ptak z boku, patrzy w prawo; (x, y) to środek głowy, o = otwarcie dzioba od 0 do 1.
const ptak = (c, x, y, s, typ, { o = 0, g = 0, k = KOLOR[typ], skrz = 0, nogi = 1 } = {}) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (nogi) for (const q of [-34, -20]) kreska(c, '#8a5a34', 4, [q, 66], [q, 88]);
  zaokr(c, k, 3, () => {
    c.moveTo(-58, 30);
    c.lineTo(-96, 22);
    c.lineTo(-92, 44);
    c.lineTo(-54, 56);
  });
  zaokr(c, k, 3, () => c.ellipse(-28, 38, 40, 32, 0.25, 0, 2 * PI));
  S.el(-14, 48, 20, 18, '#ffffff55');
  c.save();
  c.translate(-32, 28);
  c.rotate(-skrz);
  zaokr(c, '#00000033', 0, () => c.ellipse(-8, 10, 28, 15, 0.35, 0, 2 * PI));
  c.restore();
  c.rotate(g);
  const b = DZIOB[typ];
  for (const [d, a] of [
    [b.d, o * 0.42],
    [b.g, -o * 0.3],
  ]) {
    c.save();
    c.translate(18, 4);
    c.rotate(a);
    c.fillStyle = typ === 'worek' && d === b.d ? '#ff9a63' : K.sun;
    c.strokeStyle = K.ink;
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.fill(sciezka(d));
    c.stroke(sciezka(d));
    c.restore();
  }
  zaokr(c, k, 3, () => c.arc(0, 0, 24, 0, 2 * PI));
  S.el(7, -6, 7, 8, '#fff');
  S.el(9.5, -5, 3.8, 4.6, K.ink);
  c.restore();
};
const glowaSvg = (typ, x = 34, y = 44, s = 1.05) =>
  `<g transform="translate(${x} ${y}) scale(${s})" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"><g transform="translate(18 2)" fill="${K.sun}"><path d="${DZIOB[typ].d}"/><path d="${DZIOB[typ].g}"/></g><circle r="24" fill="${KOLOR[typ]}"/></g><circle cx="${x + 8 * s}" cy="${y - 6 * s}" r="7" fill="#fff"/><circle cx="${x + 10 * s}" cy="${y - 5 * s}" r="3.800" fill="#0b2b36"/>`;
const JEDZENIE = {
  gruby: (c, n = 1) => {
    for (const [a, b, r] of [
      [-17, 4, 0.4],
      [0, -8, -0.3],
      [17, 5, 0.2],
    ]) {
      S.el(a * n, b * n, 11, 8, '#6b4423', r);
      S.el(a * n - 3, b * n - 2, 4, 2, '#a8794a', r);
    }
  },
  dlugi: (c) => {
    kreska(c, '#2f8a4e', 6, [0, 14], [0, 44]);
    for (let i = 0; i < 5; i++) S.el(Math.cos((i * 2 * PI) / 5 - PI / 2) * 17, Math.sin((i * 2 * PI) / 5 - PI / 2) * 17, 13, 13, '#ff9ecb');
    S.el(0, 0, 9, 9, K.or);
    S.el(0, 0, 5, 5, K.sun);
  },
  hak: (c) => {
    S.wiel('#e06a6a', [-22, 0], [-42, -15], [-42, 15]);
    S.el(0, 0, 28, 15, '#ef8a7a');
    S.el(16, -4, 4, 4, '#fff');
    S.el(17, -4, 2, 2, K.ink);
    kreska(c, '#c95a52', 3, [2, -9], [-3, 0], [2, 9]);
  },
  dluto: (c) => {
    S.rr(-32, -26, 64, 52, 8, '#7a4a2b');
    for (const q of [-18, 0, 18]) kreska(c, '#5a3219', 4, [q, -24], [q + 4, 24]);
    S.el(4, 2, 17, 11, '#2e1a0e');
    kreska(c, '#ffe0c2', 8, [-4, 4], [2, -2], [8, 4], [13, 0]);
  },
  worek: (c) => {
    S.rr(-38, -20, 76, 42, 12, '#29a6d8');
    for (const [a, b] of [
      [-18, -6],
      [12, -2],
      [-6, 11],
    ]) {
      S.wiel(K.or, [a - 7, b], [a - 15, b - 6], [a - 15, b + 6]);
      S.el(a, b, 10, 5, K.or);
    }
    kreska(c, '#bdeefb', 3, [-32, -14], [-20, -18], [-8, -14], [4, -18], [16, -14], [30, -18]);
  },
  sitko: (c) => {
    S.el(0, 6, 40, 20, '#7a6a3c');
    S.el(-6, 2, 28, 10, '#94834d');
    for (let i = 0; i < 9; i++) S.el(-28 + i * 7, 3 + ((i * 5) % 11), 3, 3, i % 2 ? '#7be08a' : '#4fbf6a');
  },
};
const DZ = { ptaki: [], jed: null, faza: '', t: 0, kto: -1, gest: 0, dot: 0, syte: [] };
const DY = 128;
const dzO = () => clamp(S.szer() / 4.4, 130, 196); // odstęp między ptakami
const dzS = () => (dzO() < 160 ? 0.74 : 0.98);
const dzX = (i) => S.szer() / 2 + 4 + (i - 1) * dzO();
const najblizszy = (x) => clamp(Math.round((x - 14 - dzX(1)) / dzO()) + 1, 0, 2);
const dom0 = () => [S.szer() / 2, 318];
const podaj = (typ) => {
  const [x, y] = dom0();
  Object.assign(DZ, { jed: { typ, x, y, s: 0 }, faza: '', t: 0, kto: -1 });
  D.plum();
};
const daj = (i) => {
  if (DZ.faza || !DZ.jed) return;
  Object.assign(DZ, { faza: 'niesie', t: 0, kto: i, dot: 1, x0: DZ.jed.x, y0: DZ.jed.y });
  D.klik();
};
const karmnik = () => {
  let trz = 0;
  return {
    ta: 'none',
    d: (p) => {
      if (!DZ.gest || DZ.faza || !DZ.jed) return;
      if (Math.hypot(p.x - DZ.jed.x, p.y - DZ.jed.y) < 60) trz = 1;
      else if (p.y < 240) daj(najblizszy(p.x));
    },
    m: (p) => {
      if (!trz || !p.na || DZ.faza) return;
      DZ.jed.x = p.x;
      DZ.jed.y = p.y;
      DZ.dot = 1;
    },
    u: () => {
      if (!trz) return;
      trz = 0;
      const j = DZ.jed;
      if (!j || DZ.faza) return;
      if (j.y < 236) daj(najblizszy(j.x));
      else [j.x, j.y] = dom0();
    },
    r: (dt, c, W, H) => {
      trawa('karmnik', W, H, () => {
        S.rr(0, 214, W, 15, 7, '#8a5a34');
        for (let i = 0; i < W; i += 74) S.el(i + 20, 232, 15, 7, '#3f9a5a', 0.5);
      });
      DZ.t += dt;
      const j = DZ.jed;
      let je = 0,
        nie = 0;
      if (j) {
        j.s = Math.min(1, j.s + dt * 4);
        const typ = DZ.ptaki[DZ.kto],
          dobry = typ === j.typ;
        if (DZ.faza === 'niesie') {
          const q = gladko(lin(DZ.t, 0, 0.45)),
            cx = dzX(DZ.kto) + (18 + DZIOB[typ].dl) * dzS(),
            cy = DY + 12;
          j.x = DZ.x0 + (cx - DZ.x0) * q;
          j.y = DZ.y0 + (cy - DZ.y0) * q;
          if (q === 1) {
            DZ.faza = dobry ? 'je' : 'nie';
            DZ.t = 0;
            if (dobry) D.klik();
            else D.niewiem();
          }
        } else if (DZ.faza === 'je') {
          je = Math.abs(Math.sin(DZ.t * 9));
          if (DZ.t > 0.5 && !j.iskry) {
            j.iskry = 1;
            D.mniam();
            S.iskry(j.x, j.y, 16, [j.typ === 'gruby' ? '#a8794a' : K.sun, '#fff'], 160);
          }
          j.s = 1 - lin(DZ.t, 0.5, 1.2);
          if (DZ.t > 1.3) {
            DZ.syte.push(DZ.kto);
            Object.assign(DZ, { jed: null, faza: '' });
          }
        } else if (DZ.faza === 'nie') {
          nie = Math.sin(DZ.t * 16) * 0.3 * (1 - lin(DZ.t, 0.5, 0.9));
          if (DZ.t > 0.9) {
            const [x, y] = dom0();
            j.x += (x - j.x) * Math.min(1, dt * 9);
            j.y += (y - j.y) * Math.min(1, dt * 9);
            if (Math.abs(j.y - y) < 2) {
              [j.x, j.y] = [x, y];
              DZ.zle = (DZ.zle ?? 0) + 1;
              DZ.faza = '';
            }
          }
        }
      }
      DZ.ptaki.forEach((typ, i) => {
        const on = DZ.kto === i,
          rad = DZ.syte.includes(i);
        ptak(c, dzX(i), DY + (rad ? -Math.abs(Math.sin(performance.now() / 260 + i)) * 7 : 0), dzS(), typ, {
          o: on && DZ.faza === 'je' ? je : on && DZ.faza === 'niesie' ? 1 : 0,
          g: on ? nie : 0,
          skrz: rad ? 0.25 : 0,
        });
      });
      if (DZ.jed) {
        const J = DZ.jed;
        if (!DZ.faza && DZ.gest) S.el(J.x, J.y + 4, 58, 46, '#ffffff66');
        c.save();
        c.translate(J.x, J.y);
        c.scale(J.s * 1.12, J.s * 1.12);
        JEDZENIE[J.typ](c, DZ.faza === 'je' ? 1 + DZ.t : 1);
        c.restore();
        if (DZ.gest && !DZ.dot && !S.spok) {
          const q = (performance.now() / 1500) % 1;
          S.dlon(J.x + 6, J.y + 8 - gladko(q) * 100, 0.95 * Math.sin(q * PI));
        }
      }
    },
    oko: () => (DZ.jed ? [DZ.jed.x, DZ.jed.y] : [S.szer() / 2, DY]),
  };
};
const grubodziob = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      trawa('pestki', W, H, () => S.rr(0, 300, W, 18, 8, '#8a5a34'));
      const x = W / 2,
        q = (t * 0.8) % 1;
      ptak(c, x - 20, 176, 1.45, 'gruby', { o: q < 0.5 ? 0.9 - q * 1.8 : 0 });
      if (q < 0.5) S.el(x + 44, 190, 10, 9, '#e0b27a');
      else for (const e of [-1, 1]) S.el(x + 46 + e * (q - 0.5) * 60, 190 + (q - 0.5) * 150, 7, 9, '#e0b27a', e);
      for (const [a, b] of [
        [96, 78],
        [136, 104],
      ]) {
        kreska(c, '#2f8a4e', 4, [x + a, b], [x + 120, 34]);
        S.el(x + a, b, 13, 13, '#d62839');
      }
      if (q > 0.5 && t - DZ.trz > 0.8) {
        DZ.trz = t;
        D.klik();
      }
    },
    oko: () => [S.szer() / 2, 180],
  };
};
const zeby = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      pokoj('zeby', W, H, '#d9875a', () => {});
      const x = W / 2,
        q = Math.abs(Math.sin(t * 2.4)) * 30;
      S.rr(x - 150, 96, 300, 216, 100, '#ffd9b8');
      S.rr(x - 124, 124, 248, 164, 74, '#8e2a3c');
      S.el(x, 262, 62, 26, '#ef7a86');
      for (const [s, y] of [
        [-1, 128],
        [1, 284],
      ])
        for (let i = -3; i <= 3; i++) {
          const boczny = Math.abs(i) > 1,
            w = boczny ? 34 : 27,
            h = boczny ? 30 : 40,
            a = x + i * 32 + Math.sign(i) * (boczny ? 4 : 0),
            b = y + (s < 0 ? q * 0.5 : -h - q * 0.5) + Math.abs(i) * -s * 1;
          S.rr(a - w / 2, b, w - 3, h, boczny ? 9 : 5, boczny ? '#fff1c9' : '#fff');
          if (boczny) kreska(c, '#d8b66a', 3, [a - 9, b + (s < 0 ? h - 7 : 7)], [a - 1, b + (s < 0 ? h - 3 : 3)], [a + 7, b + (s < 0 ? h - 7 : 7)]);
        }
      S.el(x - 172, 344, 30, 30, '#ef4444');
      kreska(c, '#5a3219', 5, [x - 172, 316], [x - 166, 304]);
      for (let i = 0; i < 4; i++) S.el(x + 138 + i * 18, 350 - (i % 2) * 12, 10, 14, '#c98a4a', 0.4);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const SPINACZ = '<path d="M22 20h52l14 6v6H22zM22 48h52l14-6v-6H22z" fill="#e0a86a" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/><circle cx="54" cy="34" r="6" fill="#94a3ab" stroke="#0b2b36" stroke-width="3"/>';
const ZIARNA = (x, y, k = '#fdfcf7') => [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${x + i * 11}" cy="${y + (i % 2) * 7}" rx="6" ry="4" fill="${k}" stroke="#0b2b36" stroke-width="2"/>`).join('');
async function dzioby(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec } = L;
  Object.assign(DZ, { ptaki: ['gruby', 'dlugi', 'hak'], jed: null, faza: '', kto: -1, gest: 0, dot: 0, syte: [], zle: 0, trz: 0 });
  S.scena(karmnik());
  await sleep(500);
  for (const [i, id] of ['b1_1', 'b1_2', 'b1_3'].entries()) {
    podaj(DZ.ptaki[i]);
    const mowa = say(id);
    await sleep(900);
    daj(i);
    await Promise.all([mowa, S.kiedy(() => !DZ.jed)]);
    await sleep(250);
  }
  pasek(0.22);
  const traf = await zaklad(
    'b1_q',
    ['dlugi', 'gruby', 'hak'].map((d) => rys(glowaSvg(d))),
    ['dlugi', 'gruby', 'hak'].map((d) => DZIOB[d].nz),
    1,
  );
  przyciski('');
  S.scena(grubodziob());
  await sleep(1200);
  await werdykt(traf);
  await Promise.all([say('b1_4'), sleep(2200)]);
  for (const [n, id, ptaki, dania] of [
    [0, 'b1_5', ['hak', 'gruby', 'dlugi'], ['dlugi', 'hak', 'gruby']],
    [1, 'b1_6', ['worek', 'dluto', 'sitko'], ['dluto', 'sitko', 'worek']],
  ]) {
    Object.assign(DZ, { ptaki, jed: null, faza: '', kto: -1, gest: 1, dot: n, syte: [], zle: 0 });
    S.scena(karmnik());
    przyciski(ptaki.map((d, i) => `<button class="btn wybor" data-v="${i}" aria-label="${DZIOB[d].nz}">${rys(glowaSvg(d))}</button>`).join(''));
    klik((v) => daj(+v));
    for (const [i, typ] of dania.entries()) {
      pasek(0.36 + n * 0.22 + i * 0.07);
      podaj(typ);
      if (!i) cel(id);
      for (let zle = DZ.zle; ; zle = DZ.zle) {
        await S.kiedy(() => !DZ.jed || DZ.zle > zle);
        if (!DZ.jed) break;
        say('b1_nie');
        if (DZ.zle > 1) palec(ptaki.indexOf(typ));
      }
      palec(null);
      DZ.zle = 0;
      await sleep(350);
    }
    klik(null);
    przyciski('');
    DZ.gest = 0;
    S.konfetti();
    await sleep(900);
  }
  mina('jezyk');
  await say('b1_tak');
  mina();
  await say('b1_dom');
  await koniec(
    'b_zas',
    'b1_zyc',
    [
      rys(SPINACZ + ZIARNA(30, 70)),
      rys(`<ellipse cx="34" cy="34" rx="20" ry="14" fill="#94a3ab" stroke="#0b2b36" stroke-width="3"/>${str('M54 34h50', '#94a3ab')}${ZIARNA(30, 70, '#c0563b')}`),
      rys(`${str('M20 26l70 14L20 54', '#5d7480')}${ZIARNA(30, 70)}`),
    ],
    0,
    zeby,
  );
}

/* ===== Ćmy ===== */
const JASNA = '#e6decd',
  CIEMNA = '#3a312b';
const cma = (c, x, y, j, s = 1, o = 0, m = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s * (1 - m * 0.55), s);
  const k = j ? JASNA : CIEMNA,
    k2 = j ? '#b9ae98' : '#241d19';
  for (const e of [-1, 1]) {
    c.fillStyle = k;
    c.strokeStyle = k2;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -8);
    c.quadraticCurveTo(e * 30, -24, e * 33, 2);
    c.quadraticCurveTo(e * 28, 20, 0, 12);
    c.fill();
    c.stroke();
    for (const [a, b, r] of [
      [14, -7, 2.6],
      [23, 0, 2],
      [13, 5, 2],
    ])
      S.el(e * a, b, r, r, k2);
  }
  for (const e of [-1, 1]) kreska(c, k2, 1.6, [0, -8], [e * 5, -17], [e * 11, -21]);
  S.el(0, 3, 4, 13, k2);
  c.restore();
};
const cmaSvg = (x, y, j, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${j ? '#fdf6e6' : CIEMNA}" stroke="${j ? '#8a7f68' : '#fdfcf7'}" stroke-width="2"><path d="M0-8Q-30-24-33 2-28 20 0 12zM0-8Q30-24 33 2 28 20 0 12z"/><ellipse cy="3" rx="4" ry="13"/></g>`;
const kora = (W, H, j) =>
  S.tlo(`kora${j}`, () => {
    S.wiel(j ? '#ddd4c1' : '#433930', [0, 0], [W, 0], [W, H], [0, H]);
    for (let i = 0; i < W / 13; i++) {
      const x = i * 13 + ((i * 37) % 9);
      for (let y = -((i * 53) % 90); y < H; y += 92) S.rr(x, y, 4 + (i % 3), 66 + ((i * 29) % 24), 3, j ? (i % 2 ? '#cbbfa8' : '#ebe4d4') : i % 2 ? '#342b25' : '#50443a');
    }
    for (let i = 0; i < W / 4; i++) S.el((i * 71) % W, (i * 113) % H, 2 + (i % 3), 1.6 + (i % 2), j ? '#b5aa94' : '#2a221d');
  });
const MIEJSCA = [
  [-138, 136],
  [-46, 128],
  [46, 138],
  [138, 128],
  [-96, 224],
  [0, 218],
  [96, 226],
  [-138, 318],
  [-14, 314],
  [118, 316],
];
const CM = { las: 0, q: 0, lista: [], ptak: { x: 0, y: 0 }, kol: [], zlap: 0, gest: 0, dot: 0, pas: 1 };
const ileJ = () => CM.lista.filter((m) => m.j && !m.cel).length;
const ustawCmy = (jasne, razem = 10) => {
  const m = MIEJSCA.map((p) => [...p, Math.random()]).sort((a, b) => a[2] - b[2]);
  CM.lista = m.slice(0, razem).map(([x, y], i) => ({ x: x + S.rnd(-13, 13), y: y + S.rnd(-10, 10), j: i < jasne, o: S.rnd(-0.6, 0.6), s: 1 }));
  Object.assign(CM, { kol: [], zlap: 0 });
};
const lap = (m) => {
  if (!m || m.cel || CM.zlap + CM.kol.length >= 5) return;
  m.cel = 1;
  CM.kol.push(m);
  CM.dot = 1;
  D.klik();
};
// Najlepiej widoczna: innego koloru niż kora.
const widoczna = () => {
  const w = CM.lista.filter((m) => !m.cel);
  return w.find((m) => m.j !== !!CM.las) ?? w[0];
};
// Zostało pięć, każda ma jedno dziecko w swoim kolorze.
const dzieci = () => {
  const j = ileJ();
  const wolne = MIEJSCA.filter(([x, y]) => !CM.lista.some((m) => Math.hypot(m.x - x, m.y - y) < 40));
  CM.lista.slice().forEach((m) => {
    const [x, y] = wolne.splice(Math.floor(Math.random() * wolne.length), 1)[0] ?? [m.x + 30, m.y + 30];
    CM.lista.push({ x: m.x, y: m.y, nx: x, ny: y, j: m.j, o: S.rnd(-0.6, 0.6), s: 0.35 });
  });
  Object.assign(CM, { zlap: 0, kol: [] });
  D.plum();
  return j * 2;
};
const las = () => ({
  d: (p) => {
    if (!CM.gest) return;
    const x = p.x - S.szer() / 2;
    lap(CM.lista.filter((m) => !m.cel && Math.hypot(m.x - x, m.y - p.y) < 42).sort((a, b) => Math.hypot(a.x - x, a.y - p.y) - Math.hypot(b.x - x, b.y - p.y))[0]);
  },
  r: (dt, c, W, H) => {
    const x = W / 2;
    CM.q += (CM.las - CM.q) * Math.min(1, dt * 2.4);
    kora(W, H, 0);
    c.globalAlpha = clamp(CM.q, 0, 1);
    kora(W, H, 1);
    c.globalAlpha = 1;
    for (const m of CM.lista) {
      if (m.nx !== undefined) {
        m.x += (m.nx - m.x) * Math.min(1, dt * 3);
        m.y += (m.ny - m.y) * Math.min(1, dt * 3);
      }
      m.s = Math.min(1, m.s + dt * 0.8);
      cma(c, x + m.x, m.y, m.j, m.s, m.o, m.s < 1 ? Math.abs(Math.sin(performance.now() / 90)) : 0);
    }
    // ptak leci do kolejnej ćmy
    const P = CM.ptak,
      cel = CM.kol[0],
      gx = cel ? cel.x - 46 : -W / 2 - 80,
      gy = cel ? cel.y - 8 : 80,
      d = Math.hypot(gx - P.x, gy - P.y),
      v = 900 * dt;
    if (d > v) {
      P.x += ((gx - P.x) / d) * v;
      P.y += ((gy - P.y) / d) * v;
    } else if (cel) {
      CM.kol.shift();
      CM.lista = CM.lista.filter((m) => m !== cel);
      CM.zlap++;
      D.mniam();
      S.iskry(x + cel.x, cel.y, 9, [cel.j ? JASNA : '#7a6a5c', '#fff'], 150);
    }
    if (P.x > -W / 2 - 60) ptak(c, x + P.x, P.y, 0.72, 'gruby', { k: '#3d8fd6', o: 0.6, skrz: Math.sin(performance.now() / 60) * 0.9, nogi: 0 });
    // pasek: ile jasnych, ile ciemnych
    if (CM.pas) {
      const j = ileJ(),
        n = CM.lista.filter((m) => !m.cel).length;
      S.rr(x - 168, 10, 336, 54, 20, '#1b7690');
      for (let i = 0; i < 10; i++) {
        const a = x - 144 + i * 32;
        if (i < n) cma(c, a, 36, i < j, 0.42);
        else S.el(a, 37, 4, 4, '#0b2b3666');
      }
    }
    if (CM.gest && !CM.dot && !S.spok) {
      const m = widoczna();
      if (m) S.dlon(x + m.x + 4, m.y + 8 + Math.sin(performance.now() / 200) * 5, 0.95);
    }
  },
  oko: () => [S.szer() / 2 + (CM.kol[0]?.x ?? 0), CM.kol[0]?.y ?? 210],
});
const zajac = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      S.tlo('zajac', () => {
        S.wiel(S.gr(0, 0, 0, 280, '#9fc4dc', '#e9f2f7'), [0, 0], [W, 0], [W, H], [0, H]);
        S.wiel('#fdfcf7', [0, 236], [W, 226], [W, H], [0, H]);
        for (let i = 0; i < W / 90; i++) {
          S.wiel('#2f6b4a', [i * 96, 244], [i * 96 + 60, 244], [i * 96 + 30, 128]);
          S.wiel('#fdfcf7', [i * 96 + 18, 172], [i * 96 + 42, 172], [i * 96 + 30, 128]);
        }
      });
      const zx = x + 74,
        zy = 330;
      for (const [a, o] of [
        [16, 0.12],
        [30, 0.34],
      ]) {
        S.el(zx + a, zy - 92, 8, 30, '#f1f4f5', o);
        S.el(zx + a + 4, zy - 116, 5, 7, '#3b4a52', o);
      }
      S.el(zx - 20, zy - 24, 50, 32, '#f1f4f5');
      S.el(zx - 70, zy - 24, 12, 12, '#fff');
      S.el(zx + 24, zy - 52, 25, 22, '#f1f4f5');
      for (const a of [-46, 14]) S.el(zx + a, zy + 4, 24, 9, '#fff');
      S.el(zx + 32, zy - 57, 4, 5, K.ink);
      S.el(zx + 48, zy - 48, 4, 3, K.pi);
      // Alebob szuka zająca przez lupę i go nie widzi
      const a = Math.sin(t * 1.1);
      robocik(c, x - 118, 372, 150, { czapka: 'detektyw', p: 1.7, oczy: [a, 0.1], m: 'o' });
      kreska(c, '#8a5a34', 7, [x - 62, 312], [x - 48, 292]);
      S.el(x - 36, 274, 22, 22, '#bfeaf588');
      linia(c, K.ink, 5, () => c.arc(x - 36, 274, 22, 0, 2 * PI));
      for (let i = 0; i < 34; i++) S.el((i * 83 + Math.sin(t + i) * 12 + W) % W, (i * 57 + t * 50) % H, 3, 3, '#fff');
    },
    oko: () => [S.szer() / 2 + 74, 280],
  };
};
const LAS = (j, s) => rys(`<rect x="8" y="6" width="104" height="78" rx="14" fill="${j ? '#ddd4c1' : '#5a4c40'}"/>${s}`);
const TROJE = (a) => a.map((j, i) => cmaSvg([34, 84, 60][i], [28, 34, 64][i], j, 0.66)).join('');
const PIEN = (j) => rys(`<rect x="30" y="4" width="60" height="82" rx="6" fill="${j ? '#ddd4c1' : '#433930'}" stroke="#0b2b36" stroke-width="3"/>${str('M46 16v26M60 34v34M74 12v30M46 58v18M76 58v16', j ? '#b5aa94' : '#241d19')}`);
async function cmy(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec } = L;
  Object.assign(CM, { las: 0, q: 0, gest: 0, dot: 0, pas: 1, ptak: { x: -400, y: 80 } });
  // Sama z siebie: ptak łapie te, które widać; zlap = kogo, w kolejności.
  const samo = async (kogo) => {
    for (const j of kogo) {
      lap(CM.lista.find((m) => !m.cel && m.j === !!j) ?? widoczna());
      await sleep(330);
    }
    await S.kiedy(() => CM.zlap >= 5 || !CM.kol.length);
    await sleep(500);
  };
  ustawCmy(7);
  S.scena(las());
  await sleep(700);
  await Promise.all([say('b2_1'), sleep(900).then(() => samo([1, 1, 1, 1, 1]))]);
  await say('b2_2');
  dzieci();
  await sleep(1500);
  await samo([1, 1, 1, 0, 0]);
  dzieci();
  await Promise.all([say('b2_3'), sleep(1600)]);
  pasek(0.24);
  const traf = await zaklad('b2_q', [LAS(1, TROJE([0, 0, 1])), LAS(1, TROJE([1, 1, 0])), LAS(1, cmaSvg(36, 45, 1, 0.8) + cmaSvg(86, 45, 0, 0.8))], ['Ciemnych', 'Jasnych', 'Tyle samo'], 1);
  przyciski('');
  await say('b2_4');
  pasek(0.4);
  for (let proba = 0; ; proba++) {
    CM.las = 1;
    ustawCmy(2);
    await sleep(900);
    let jest = 0;
    for (let r = 0; r < 3 && !jest; r++) {
      Object.assign(CM, { gest: 1, dot: r || proba });
      przyciski('<button class="btn ow wybor" data-v="l">Łap!</button>');
      if (proba) palec('l');
      klik(() => lap(widoczna()));
      if (!r) cel('b2_5');
      await S.kiedy(() => CM.zlap >= 5);
      CM.gest = 0;
      klik(null);
      przyciski('');
      await sleep(400);
      if (!r && !proba) await say('b2_6');
      jest = dzieci() >= 8;
      await sleep(1500);
      pasek(0.46 + r * 0.06);
    }
    if (jest) break;
    D.niewiem();
    await say('b2_nie');
  }
  await werdykt(traf);
  await say('b2_7');
  pasek(0.66);
  for (let ok = 0; !ok; ) {
    ustawCmy(5);
    CM.las = 0.5;
    przyciski(`<button class="btn wybor" data-v="1" aria-label="Jasny las">${PIEN(1)}</button><button class="btn wybor" data-v="0" aria-label="Ciemny las">${PIEN(0)}</button>`);
    let v = null;
    klik((q) => {
      v ??= +q;
    });
    cel('b2_8');
    await S.kiedy(() => v !== null);
    klik(null);
    przyciski('');
    D.klik();
    CM.las = v;
    await sleep(1100);
    const zly = v ? 0 : 1;
    await samo([zly, zly, zly, 1 - zly, 1 - zly]);
    dzieci();
    await sleep(1300);
    await samo([zly, zly, zly, zly, 1 - zly]);
    dzieci();
    await sleep(1400);
    ok = !v;
    if (!ok) await say('b2_nie2');
  }
  S.konfetti();
  mina('happy tanczy');
  await say('b2_tak');
  mina();
  await koniec(
    'b_zas',
    'b2_zyc',
    [
      rys(`<path d="M20 70V26l26-10 26 10v44z" fill="#fff" stroke="#0b2b36" stroke-width="3"/>${cmaSvg(92, 28, 1, 0.5)}${cmaSvg(92, 62, 0, 0.5)}`),
      rys(`<rect x="8" y="10" width="104" height="72" rx="8" fill="#e58a4e"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${20 + (i * 29) % 88}" cy="${22 + (i * 17) % 50}" r="7" fill="${i % 2 ? '#fdfcf7' : '#7c3aed'}"/>`).join('')}${cmaSvg(40, 46, 1, 0.5)}${cmaSvg(82, 50, 0, 0.5)}`),
      rys(`<circle cx="60" cy="46" r="32" fill="#fff" stroke="#0b2b36" stroke-width="4"/>${str('M60 24v22l14 10')}${str('M60 14V6m-8 0h16', '#ff7b3a')}`),
    ],
    0,
    zajac,
  );
}

/* ===== Serce ===== */
const SERCE = 'M0 104C-150 16-118-104-46-92Q-12-86 0-52Q12-86 46-92C118-104 150 16 0 104z';
const serce = (c, x, y, s, { k = '#ef4444', w = 5 } = {}) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = k;
  c.fill(sciezka(SERCE));
  c.strokeStyle = K.ink;
  c.lineWidth = w / s;
  c.lineJoin = 'round';
  c.stroke(sciezka(SERCE));
  c.restore();
};
const SE = { f: 0, tempo: 0.75, drzwi: 0, glosno: 0 };
// Jedno uderzenie: 0–0,4 ściska się (drzwiczki dolne zamknięte, górne otwarte), potem się napełnia.
const krokSerca = (dt) => {
  const b = SE.f;
  SE.f += dt * SE.tempo;
  if (SE.glosno && Math.floor(b) !== Math.floor(SE.f)) D.buch();
  if (SE.glosno && b % 1 < 0.4 && SE.f % 1 >= 0.4) D.klik();
};
const scisk = (f) => (f % 1 < 0.4 ? Math.sin(((f % 1) / 0.4) * PI) : 0);
const TOR = [
  [-104, -128],
  [-74, -50],
  [-54, 42],
  [-26, -132],
];
const wSercu = () => ({
  r: (dt, c, W, H) => {
    krokSerca(dt);
    const x = W / 2,
      y = 220,
      f = SE.f % 1,
      z = scisk(SE.f);
    S.tlo('wsercu', () => {
      S.wiel(S.gr(0, 0, 0, H, '#5a1f3d', '#3c1430'), [0, 0], [W, 0], [W, H], [0, H]);
    });
    c.save();
    c.translate(x, y);
    const s = 1.42 * (1 - z * 0.05);
    c.scale(s, s);
    // rury na zewnątrz
    for (const e of [-1, 1]) {
      kreska(c, e < 0 ? '#a83a56' : '#ff8a8a', 30, [e * 104, -150], [e * 78, -66]);
      kreska(c, e < 0 ? '#a83a56' : '#ff8a8a', 26, [e * 26, -150], [e * 26, -40]);
    }
    c.fillStyle = '#ef4444';
    c.fill(sciezka(SERCE));
    c.strokeStyle = K.ink;
    c.lineWidth = 4;
    c.stroke(sciezka(SERCE));
    for (const e of [-1, 1]) {
      const m = e < 0 ? '#7a1f3a' : '#b52436';
      S.el(e * 72, -48, 25, 24, m);
      S.wiel(m, [e * 86, -34], [e * 54, -34], [e * 50, -4], [e * 76, -4]);
      S.el(e * 48, 26, 33 - z * 8, 42 - z * 9, m, e * 0.35);
      kreska(c, m, 22, [e * 34, 6], [e * 26, -60]);
      // krople krwi: trzy grupy, każda czeka na swoje drzwiczki
      for (let g = 0; g < 3; g++) {
        const st = (Math.floor(SE.f) + g) % 3,
          q = st === 1 ? gladko(lin(f, 0.45, 0.95)) : gladko(lin(f, 0.02, 0.4)),
          a = TOR[st],
          b = TOR[st + 1];
        for (let i = 0; i < 4; i++) S.el(-e * (a[0] + (b[0] - a[0]) * q) + ((i % 2) * 10 - 5), a[1] + (b[1] - a[1]) * q + (i > 1 ? 7 : -5), 5, 5, e < 0 ? '#e88aa0' : '#ffd0cc');
      }
      // drzwiczki: dwa skrzydła
      const dol = f < 0.4 ? 0 : Math.min(1, (f - 0.4) * 6) * (1 - lin(f, 0.93, 1)),
        gora = f < 0.4 ? Math.min(1, f * 8) * (1 - lin(f, 0.34, 0.4)) : 0;
      for (const [dx, dy, r, o, kier] of [
        [e * 64, -14, 15, dol, 1],
        [e * 29, -34, 12, gora, -1],
      ])
        for (const q of [-1, 1]) {
          const k = o * 1.25;
          kreska(c, o < 0.1 ? '#fff' : K.sun, 6, [dx + q * r, dy], [dx + q * r - q * Math.cos(k) * r, dy + kier * Math.sin(k) * r]);
        }
    }
    c.restore();
    if (SE.glosno) {
      if (f < 0.32) pisz(c, 'ŁUP', x - 160 + (W > 520 ? -30 : 10), 330, 34, K.sun);
      else if (f > 0.4 && f < 0.72) pisz(c, 'DUP', x + 160 + (W > 520 ? 30 : -10), 330, 34, K.sun);
    }
  },
  oko: () => [S.szer() / 2, 200],
});
const skakanka = (skacze) => {
  let t = 0;
  const slad = [];
  return {
    r: (dt, c, W, H) => {
      t += dt;
      SE.tempo += ((skacze ? 2.1 : 0.85) - SE.tempo) * Math.min(1, dt * 0.9);
      krokSerca(dt);
      const x = W / 2 - 74,
        y = 330 - (skacze ? Math.abs(Math.sin(t * 5)) * 34 : 0),
        z = scisk(SE.f);
      trawa('skakanka', W, H, () => {});
      const a = t * 10;
      if (skacze)
        linia(c, '#ef4444', 7, () => {
          c.moveTo(x - 62, y - 74);
          c.quadraticCurveTo(x, y - 74 + Math.cos(a) * 200, x + 62, y - 74);
        });
      ludek(c, x, y, 180, { w: 'dziecko', u: '#1e6eeb', m: skacze ? 'ha' : '', l: 1, p: 1, oczy: [0.7, 0] });
      serce(c, x + 6, y - 78, 0.17 + z * 0.05, { w: 2.5 });
      // wykres: każdy ząb to jedno uderzenie
      const bx = W / 2 + 12,
        bw = 176;
      S.rr(bx, 96, bw, 112, 18, K.ink);
      slad.push(z);
      if (slad.length > 150) slad.shift();
      kreska(c, K.mi, 5, ...slad.map((q, i) => [bx + 12 + (i / 150) * (bw - 24), 176 - q * 56]), [bx + 12 + (slad.length / 150) * (bw - 24), 176]);
    },
    oko: () => [S.szer() / 2 - 74, 220],
  };
};
const PO = { q: 0, cel: 0, od: 9, sc: 0, szybko: 0, gest: 0, dot: 0 };
const SKOK = 8;
const zyla = () => {
  const x = S.szer() / 2;
  return [
    [x - 104, 132],
    [x - 104, 76],
    [x - 80, 52],
    [x - 10, 52],
    [x + 14, 76],
    [x + 14, 250],
    [x + 36, 274],
    [x + 104, 274],
  ];
};
const doTej = (p, q) => {
  const d = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1]));
  let z = d.reduce((a, b) => a + b) * q;
  const w = [p[0]];
  for (let i = 0; i < d.length; i++) {
    if (z <= d[i]) {
      const k = z / d[i];
      w.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]);
      break;
    }
    w.push(p[i + 1]);
    z -= d[i];
  }
  return w;
};
const scisnij = () => {
  if (!PO.gest) return;
  PO.dot = 1;
  if (PO.od < 0.32) {
    PO.szybko++;
    D.szur();
    return;
  }
  PO.od = 0;
  PO.sc = 1;
  PO.cel = Math.min(1, PO.cel + 1 / SKOK);
  D.buch();
};
const pompa = () => ({
  d: (p) => {
    if (Math.hypot(p.x - (S.szer() / 2 - 104), p.y - 220) < 110) scisnij();
  },
  r: (dt, c, W, H) => {
    PO.od += dt;
    PO.sc = Math.max(0, PO.sc - dt * 3.4);
    PO.q += (PO.cel - PO.q) * Math.min(1, dt * 7);
    const x = W / 2,
      p = zyla(),
      pelne = lin(PO.od, 0, 0.32);
    S.tlo('pompa', () => {
      S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
    });
    // dłoń
    const cie = lin(PO.q, 0.88, 1),
      sk = cie > 0.9 ? '#ffb9a0' : '#ffe6d2';
    for (const [a, b, d, o] of [
      [118, 226, 56, -0.18],
      [142, 214, 62, -0.05],
      [165, 218, 58, 0.08],
      [186, 234, 46, 0.24],
      [92, 268, 44, -1.1],
    ]) {
      c.save();
      c.translate(x + a, b + 34);
      c.rotate(o);
      S.rr(-10, -d, 20, d + 10, 10, sk);
      if (cie) S.el(0, -d + 11, 7 * cie, 8 * cie, '#ef4444');
      c.restore();
    }
    S.rr(x + 102, 250, 96, 82, 26, sk);
    kreska(c, '#0b2b36', 30, ...p);
    kreska(c, '#e9c3c9', 22, ...p);
    if (PO.q > 0.01) kreska(c, '#ef4444', 22, ...doTej(p, PO.q));
    if (PO.q > 0.1) {
      const w = doTej(p, PO.q);
      S.el(...w[w.length - 1], 15 + PO.sc * 4, 15 + PO.sc * 4, '#ff8a8a');
    }
    serce(c, x - 104, 222, 0.86 * (1 - 0.13 * PO.sc) * (0.93 + 0.07 * pelne), { k: pelne < 1 ? '#c93a48' : '#ef4444' });
    // drzwiczki w rurze: otwarte tylko przy ściśnięciu
    for (const q of [-1, 1]) {
      const a = PO.sc > 0.3 ? 1.2 : 0;
      kreska(c, K.sun, 6, [x - 104 + q * 13, 118], [x - 104 + q * 13 - q * Math.cos(a) * 13, 118 - Math.sin(a) * 13]);
    }
    if (PO.gest && !PO.dot && !S.spok) S.dlon(x - 100, 232 + Math.sin(performance.now() / 180) * 7, 0.95);
  },
  oko: () => {
    const w = doTej(zyla(), PO.q);
    return w[w.length - 1];
  },
});
const OB = { br: [1, 1, 1, 1], t: 0, bieg: 0, zle: 0, gest: 0, dot: 0 };
const BRAMKI = [0.14, 0.38, 0.64, 0.88];
const petlaKrwi = (u) => {
  // prostokąt z zaokrągleniem, u od 0 do 1, zgodnie z zegarem od lewego środka
  const a = 134,
    b = 104,
    k = PI + u * 2 * PI,
    e = 0.62,
    p = (v) => Math.sign(v) * Math.abs(v) ** e;
  return [S.szer() / 2 + p(Math.cos(k)) * a, 206 + p(Math.sin(k)) * b];
};
const obroc = (i) => {
  if (!OB.gest || OB.bieg) return;
  OB.br[i] *= -1;
  OB.dot = 1;
  D.klik();
};
const obieg = () => ({
  d: (p) => {
    const i = BRAMKI.findIndex((u) => {
      const [x, y] = petlaKrwi(u);
      return Math.hypot(x - p.x, y - p.y) < 44;
    });
    if (i >= 0) obroc(i);
  },
  r: (dt, c, W, H) => {
    OB.t += dt;
    if (OB.bieg) OB.bieg += dt;
    const x = W / 2,
      pkt = Array.from({ length: 73 }, (_, i) => petlaKrwi(i / 72)),
      ud = scisk(OB.t * 1.1);
    S.tlo('pompa', () => {
      S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
    });
    kreska(c, K.ink, 40, ...pkt);
    kreska(c, '#f6d3d6', 30, ...pkt);
    // krew dochodzi do pierwszych źle ustawionych drzwiczek i staje
    const zla = OB.br.findIndex((b) => b < 0),
      kon = zla < 0 ? 1 : BRAMKI[zla];
    for (let i = 0; i < 26; i++) {
      let u;
      if (zla < 0) u = (i / 26 + OB.t * 0.16) % 1;
      else u = Math.min(kon - 0.035 - (i % 3) * 0.012, ((i / 26 + OB.t * 0.16) % 1) * Math.max(kon * 1.6, 0.2));
      const [a, b] = petlaKrwi(u);
      S.el(a, b + ((i % 3) - 1) * 6, 7, 7, '#ef4444');
    }
    serce(c, x - 134, 206, 0.44 * (1 - ud * 0.12));
    ludek(c, x + 134, 262, 104, { w: 'dziecko', u: '#1e6eeb', m: OB.bieg ? 'ha' : '', l: OB.bieg ? 2.3 : 0.5, p: OB.bieg ? 2.3 : 0.5, oczy: [-1, 0] });
    S.strz(x - 34, 206, 58 + Math.sin(OB.t * 4) * 5, 0, K.mi);
    BRAMKI.forEach((u, i) => {
      const [a, b] = petlaKrwi(u),
        [a2, b2] = petlaKrwi(u + 0.01),
        ok = OB.br[i] > 0;
      S.el(a, b, 27, 27, ok ? K.mi : K.sun);
      linia(c, K.ink, 4, () => c.arc(a, b, 27, 0, 2 * PI));
      c.save();
      c.translate(a, b);
      c.rotate(Math.atan2(b2 - b, a2 - a) + (ok ? 0 : PI));
      kreska(c, K.ink, 7, [-12, 0], [11, 0]);
      kreska(c, K.ink, 7, [2, -10], [12, 0], [2, 10]);
      c.restore();
      pisz(c, String(i + 1), a, b + (b < 206 ? -44 : 44), 24);
    });
    if (OB.gest && !OB.dot && !S.spok && zla >= 0) {
      const [a, b] = petlaKrwi(BRAMKI[zla]);
      S.dlon(a + 4, b + 8 + Math.sin(performance.now() / 200) * 5, 0.95);
    }
  },
  oko: () => [S.szer() / 2, 206],
});
const piesc = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      SE.tempo = 1;
      krokSerca(dt);
      pokoj('piesc', W, H, '#2f7f9a', () => {});
      const x = W / 2,
        z = scisk(SE.f);
      ludek(c, x - 126, 366, 196, { w: 'dziecko', u: '#7c3aed', m: 'ha', p: 2, oczy: [1, 0] });
      // pięść
      const px = x + 26,
        py = 186;
      S.rr(px - 28, py + 34, 48, 90, 10, '#ffd9b8');
      zaokr(c, '#ffd9b8', 4, () => c.roundRect(px - 44, py - 40, 82, 84, 26));
      for (let i = 0; i < 4; i++) zaokr(c, '#ffd9b8', 3.5, () => c.roundRect(px - 44 + i * 20, py - 46, 22, 46, 10));
      zaokr(c, '#ffd9b8', 3.5, () => c.roundRect(px - 40, py + 4, 58, 24, 12));
      pisz(c, '=', x + 92, 186, 54, K.sun);
      serce(c, x + 154, 186, 0.44 * (1 - 0.1 * z));
    },
    oko: () => [S.szer() / 2 + 40, 186],
  };
};
const ZABKI = (d) => rys(`<rect x="8" y="10" width="104" height="70" rx="14" fill="#0b2b36"/>${str(d, '#5df2a0')}`);
async function sercePompa(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec } = L;
  Object.assign(SE, { f: 0, tempo: 0.55, glosno: 0 });
  S.scena(wSercu());
  await Promise.all([say('b3_1'), sleep(3400)]);
  await Promise.all([say('b3_2'), sleep(3600)]);
  SE.glosno = 1;
  await Promise.all([say('b3_3'), sleep(4200)]);
  SE.glosno = 0;
  pasek(0.22);
  SE.tempo = 0.85;
  S.scena(skakanka(0));
  await sleep(1600);
  const traf = await zaklad('b3_q', [ZABKI('M18 60h20l6-34 6 34h52'), ZABKI('M18 60h12l6-34 6 34h22l6-34 6 34h26'), ZABKI('M16 60h4l5-34 5 34h6l5-34 5 34h6l5-34 5 34h6l5-34 5 34h6l5-34 5 34h5')], ['Rzadziej', 'Tak samo', 'Częściej'], 2);
  przyciski('');
  S.scena(skakanka(1));
  SE.glosno = 1;
  await sleep(3400);
  await werdykt(traf);
  await say('b3_4');
  SE.glosno = 0;
  pasek(0.42);
  Object.assign(PO, { q: 0, cel: 0, od: 9, sc: 0, szybko: 0, gest: 1, dot: 0 });
  S.scena(pompa());
  przyciski('<button class="btn ow" data-v="b">Bum!</button>');
  klik(scisnij);
  cel('b3_5');
  for (let s = 0; ; s = PO.szybko) {
    await S.kiedy(() => PO.q > 0.985 || PO.szybko > s + 2);
    if (PO.q > 0.985) break;
    say('b3_szyb');
  }
  PO.gest = 0;
  klik(null);
  przyciski('');
  S.konfetti();
  mina('happy');
  await say('b3_6');
  mina();
  pasek(0.6);
  Object.assign(OB, { br: [1, -1, 1, -1], t: 0, bieg: 0, gest: 1, dot: 0 });
  S.scena(obieg());
  przyciski([1, 2, 3, 4].map((n) => `<button class="btn go nr" data-v="${n - 1}" aria-label="Obróć drzwiczki ${n}">${n}</button>`).join(''));
  klik((v) => obroc(+v));
  cel('b3_7');
  const czas = performance.now();
  S.kiedy(() => OB.bieg || performance.now() - czas > 16000).then(() => {
    if (!OB.bieg) palec(OB.br.findIndex((b) => b < 0));
  });
  await S.kiedy(() => OB.br.every((b) => b > 0));
  OB.bieg = 0.01;
  klik(null);
  przyciski('');
  S.konfetti();
  mina('oczko');
  await Promise.all([say('b3_tak'), sleep(2600)]);
  mina();
  pasek(0.78);
  await say('b3_dom');
  await koniec(
    'b_zas',
    'b3_zyc',
    [
      rys(`<path d="M24 24h72v42H24z" fill="#fff" stroke="#0b2b36" stroke-width="3"/><ellipse cx="96" cy="45" rx="9" ry="21" fill="#d8f0f5" stroke="#0b2b36" stroke-width="3"/>${str('M34 34h48M34 56h48', '#c5d0d4')}`),
      rys(`<circle cx="30" cy="26" r="14" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/><path d="M8 84q0-40 22-40t22 40z" fill="#7c3aed" stroke="#0b2b36" stroke-width="3"/><path d="M52 58l40-12v18L52 68z" fill="#fff" stroke="#0b2b36" stroke-width="3"/><circle cx="100" cy="54" r="10" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/>`),
      rys(`<circle cx="44" cy="20" r="12" fill="#ffd9b8" stroke="#0b2b36" stroke-width="3"/><path d="M30 34h28v26H30z" fill="#1e6eeb"/>${str('M36 60l-6 10M52 60l6 10')}${str('M26 86h36', '#8fa3ab')}${str('M92 70V24m-10 10 10-10 10 10', '#ff7b3a')}`),
    ],
    0,
    piesc,
  );
}

/* ===== Plaster miodu ===== */
const MIOD = '#ffc92e';
const wielok = (c, x, y, r, n, o, k, w = 3, kk = '#a85b00') => {
  const f = () => {
    if (n > 20) c.arc(x, y, r, 0, 2 * PI);
    else {
      for (let i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(o + (i * 2 * PI) / n), y + r * Math.sin(o + (i * 2 * PI) / n));
      c.closePath();
    }
  };
  if (k) zaokr(c, k, 0, f);
  if (w) linia(c, kk, w, f);
};
const Q3 = Math.sqrt(3);
// Rozkład płytek jednego kształtu: [x, y, promień, ile boków, obrót]. Dziury wychodzą same z geometrii.
export const PLYTKI = {
  kolo: (W, H) => siatka(W, H, 74, 74 * (Q3 / 2), (i, j) => [j % 2 ? 37 : 0, 0, 37, 99, 0]),
  piec: (W, H) => {
    const r = 42,
      w = 2 * r * Math.sin(0.4 * PI),
      a = [];
    let y = 0;
    for (let j = 0; y < H + r; j++) {
      const g = j % 2;
      for (let x = -w; x < W + w; x += w) a.push([x + (Math.floor(j / 2) % 2 ? w / 2 : 0), y, r, 5, g ? PI / 2 : -PI / 2]);
      y += r * (g ? 1 + Math.cos(0.4 * PI) : 2 * Math.cos(0.2 * PI));
    }
    return a;
  },
  szesc: (W, H) => siatka(W, H, 42 * Q3, 63, (i, j) => [j % 2 ? 21 * Q3 : 0, 0, 42, 6, PI / 6]),
  kwad: (W, H) => siatka(W, H, 66, 66, () => [0, 0, 33 * Math.SQRT2, 4, PI / 4]),
  troj: (W, H) => siatka(W, H, 44, 44 * Q3, (i, j) => ((i + j) % 2 ? [0, -22 / Q3, 88 / Q3, 3, PI / 2] : [0, 22 / Q3, 88 / Q3, 3, -PI / 2])),
};
function siatka(W, H, dx, dy, f) {
  const a = [];
  for (let j = -1; j * dy < H + dy; j++)
    for (let i = -1; i * dx < W + dx; i++) {
      const [ox, oy, ...r] = f(i + 2, j + 2);
      a.push([i * dx + ox, j * dy + oy, ...r]);
    }
  return a;
}
const NZ = { kolo: 'Kółko', piec: 'Pięciokąt', szesc: 'Sześciokąt', kwad: 'Kwadrat', troj: 'Trójkąt' };
const FIG = { kolo: [30, 99, 0], piec: [33, 5, -PI / 2], szesc: [33, 6, PI / 6], kwad: [38, 4, PI / 4], troj: [38, 3, -PI / 2] };
const figSvg = (k, x = 60, y = 46, z = 1, f = MIOD) => {
  const [r, n, o] = FIG[k];
  if (n > 20) return `<circle cx="${x}" cy="${y}" r="${r * z}" fill="${f}" stroke="#0b2b36" stroke-width="4"/>`;
  const yy = y + (n === 3 ? 8 * z : 0);
  return `<path d="M${Array.from({ length: n }, (_, i) => `${(x + r * z * Math.cos(o + (i * 2 * PI) / n)).toFixed(1)} ${(yy + r * z * Math.sin(o + (i * 2 * PI) / n)).toFixed(1)}`).join('L')}z" fill="${f}" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/>`;
};
const PM = { k: 'kolo', t: 0, brak: 0, wloz: null, wt: 0, ile: 3, pok: 0 };
const pszczola = (c, x, y, s = 1) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const m = Math.sin(performance.now() / 35) * 0.35;
  for (const q of [-1, 1]) S.el(q * 4 - 4, -19, 9, 16, '#ffffffcc', q * 0.5 + m * q);
  zaokr(c, MIOD, 3, () => c.ellipse(0, 0, 24, 16, 0, 0, 2 * PI));
  for (const q of [-9, 3]) kreska(c, K.ink, 5, [q, -13], [q, 13]);
  S.el(15, -4, 4, 5, '#fff');
  S.el(16, -4, 2.2, 3, K.ink);
  kreska(c, K.ink, 2.5, [10, 5], [15, 7], [19, 4]);
  c.restore();
};
const podloga = () => {
  let kl = '',
    a = [];
  return {
    r: (dt, c, W, H) => {
      PM.t += dt;
      const n = `${PM.k}${W}`;
      if (n !== kl) {
        kl = n;
        const [mx, my] = [W / 2, 200];
        // środkowa płytka dokładnie na środku, żeby było gdzie wyjąć
        a = PLYTKI[PM.k](W + 160, 560).map(([x, y, ...r]) => [x, y, ...r]);
        const s = a.slice().sort((p, q) => Math.hypot(p[0] - mx - 80, p[1] - my - 80) - Math.hypot(q[0] - mx - 80, q[1] - my - 80))[0];
        a = a.map(([x, y, ...r]) => [x - s[0] + mx, y - s[1] + my, ...r]).filter(([x, y]) => x > -60 && x < W + 60 && y > -60 && y < H + 60);
        a.sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my));
      }
      const puls = 0.5 + 0.5 * Math.sin(PM.t * 6);
      S.wiel('#7a2a12', [0, 0], [W, 0], [W, H], [0, H]);
      c.globalAlpha = PM.pok ? puls : 0;
      S.wiel('#ff3b3b', [0, 0], [W, 0], [W, H], [0, H]);
      c.globalAlpha = 1;
      const kroku = a.length / 1.5;
      a.forEach(([x, y, r, b, o], i) => {
        const z = PM.brak ? 1 : gladko(lin(PM.t * kroku - i, 0, 9));
        if (!z || (PM.brak && !i)) return;
        wielok(c, x, y, r * z, b, o, i % 3 ? MIOD : '#ffd65c', 2.5, '#d18a00');
      });
      if (PM.brak) {
        const [x, y, r, b, o] = a[0];
        if (!PM.wloz) wielok(c, x, y, r - 4, b, o, null, 5, puls > 0.5 ? '#fff' : '#ffd65c');
        if (PM.wloz) {
          PM.wt += dt;
          const q = gladko(lin(PM.wt, 0, 0.4)),
            [, n2, o2] = FIG[PM.wloz],
            r2 = PM.wloz === PM.k ? r : r * (PM.wloz === 'kolo' ? 0.78 : 0.86);
          wielok(c, x, y - (1 - q) * 160, r2, n2, o2, '#ffd65c', 2.5, '#d18a00');
          if (PM.wloz !== PM.k && q === 1) {
            // miód ucieka dziurami
            for (const e of [-1, 1]) {
              const d = lin(PM.wt, 0.5, 1.8) * 90;
              S.el(x + e * r * 0.76, y + r * 0.6 + d, 9, 13 + d * 0.14, K.ink);
              S.el(x + e * r * 0.76, y + r * 0.6 + d, 6.5, 10.5 + d * 0.14, K.or);
            }
          }
        }
      }
      pszczola(c, W / 2 + Math.cos(PM.t * 0.9) * Math.min(W * 0.4, 230), 60 + Math.sin(PM.t * 1.7) * 22, 1.1);
    },
    oko: () => [S.szer() / 2, 200],
  };
};
// Trzy pięciokąty wokół jednego punktu: zostaje szpara.
const pieciokaty = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        y = 206,
        r = 80,
        puls = 0.5 + 0.5 * Math.sin(t * 6);
      S.tlo('piec', () => S.wiel('#7a2a12', [0, 0], [W, 0], [W, H], [0, H]));
      if (t > 2) {
        c.globalAlpha = 0.4 + 0.6 * puls;
        c.fillStyle = '#ff3b3b';
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, 118, -PI / 2 - PI / 10, -PI / 2 + PI / 10);
        c.fill();
        c.globalAlpha = 1;
      }
      for (let i = 0; i < 3; i++) {
        const q = gladko(lin(t, i * 0.55, i * 0.55 + 0.5));
        if (!q) continue;
        const a = -PI / 2 + PI / 10 + PI * 0.3 + i * PI * 0.6,
          d = r + (1 - q) * 220;
        wielok(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r, 5, a + PI, i % 2 ? '#ffd65c' : MIOD, 4, '#a85b00');
      }
    },
    oko: () => [S.szer() / 2, 150],
  };
};
/* Ten sam miód w środku, inna długość ścianek. */
const POLE = 4200;
export const OBWOD = { troj: 3 * Math.sqrt((4 * POLE) / Q3), kwad: 4 * Math.sqrt(POLE), szesc: 6 * Math.sqrt((2 * POLE) / (3 * Q3)) };
const WO = { roz: {}, wybor: null };
const RZEDY = ['troj', 'kwad', 'szesc'];
const wosk = (gest) => ({
  d: (p) => {
    const i = Math.floor((p.y - 14) / 126);
    if (RZEDY[i]) gest(RZEDY[i]);
  },
  r: (dt, c, W, H) => {
    const x = W / 2;
    S.tlo('wosk', () => {
      S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
      for (let i = 0; i < 3; i++) S.rr(x - 190, 14 + i * 126, 380, 116, 22, '#ffffff1a');
    });
    const wsz = RZEDY.every((k) => WO.roz[k] >= 1);
    RZEDY.forEach((k, i) => {
      const y = 72 + i * 126,
        n = FIG[k][1],
        bok = OBWOD[k] / n,
        r = bok / (2 * Math.sin(PI / n)),
        fy = y + (n === 3 ? 13 : 0),
        q = WO.roz[k] ?? 0,
        sk = 0.86;
      if (WO.roz[k] !== undefined) WO.roz[k] = Math.min(1, q + dt * 0.9);
      wielok(c, x - 132, fy, r, n, FIG[k][2], MIOD, 0);
      // wosk schodzi ze ścianek i układa się w prosty pasek
      const p = Array.from({ length: n + 1 }, (_, j) => [x - 132 + r * Math.cos(FIG[k][2] + (j * 2 * PI) / n), fy + r * Math.sin(FIG[k][2] + (j * 2 * PI) / n)]);
      if (q < 1) kreska(c, '#fff1b8', 9, ...doTej(p, 1 - q));
      if (q > 0) kreska(c, WO.wybor === k ? K.mi : '#fff1b8', 13, [x - 72, y], [x - 72 + OBWOD[k] * sk * q, y]);
    });
    if (wsz) {
      const a = x - 72 + OBWOD.szesc * 0.86 + 7;
      linia(c, '#ffffffaa', 3, () => { c.moveTo(a, 24); c.lineTo(a, 380); }, [4, 9]);
    }
    if (!Object.keys(WO.roz).length && !S.spok) S.dlon(x - 128, 84 + Math.sin(performance.now() / 200) * 5, 0.95);
  },
  oko: () => [S.szer() / 2, 200],
});
const teleskop = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        r = 36;
      S.tlo('teleskop', () => {
        S.wiel(S.gr(0, 0, W * 0.4, H, '#0a1c33', '#16305a'), [0, 0], [W, 0], [W, H], [0, H]);
        for (let i = 0; i < 90; i++) S.el((i * 97.3) % W, (i * i * 7.7 + i * 23) % H, 0.7 + (i % 4) * 0.4, 0.7 + (i % 4) * 0.4, '#ffffffaa');
      });
      S.wiel('#b9a7d6', [x - 178, 344], [x + 120, 344], [x + 178, 372], [x - 120, 372]);
      let n = 0;
      for (const [q, w] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
        [1, -1],
        [-1, 1],
        [2, -1],
        [-2, 1],
        [1, 1],
        [-1, -1],
        [1, -2],
        [-1, 2],
        [2, 0],
        [-2, 0],
        [0, 2],
        [0, -2],
        [2, -2],
        [-2, 2],
      ]) {
        const z = gladko(lin(t, n * 0.09, n * 0.09 + 0.4)),
          b = 0.5 + 0.5 * Math.sin(t * 2 + q + w);
        n++;
        if (z) wielok(c, x + r * 1.5 * q, 188 + r * Q3 * (w + q / 2), r * z - 1.5, 6, 0, b > 0.8 ? '#ffe28a' : '#f0b429', 3, '#8a5f05');
      }
      kreska(c, '#5d7480', 5, [x - 110, 330], [x, 196], [x + 110, 330]);
      S.el(x, 194, 11, 11, '#5d7480');
      robocik(c, x + 152, 118 + Math.sin(t * 1.4) * 9, 84, { m: 'ha', o: Math.sin(t) * 0.3, l: 2.2, p: 2.2 });
    },
    oko: () => [S.szer() / 2, 190],
  };
};
const STYK = (k, f) => rys(`<rect x="8" y="6" width="104" height="78" rx="14" fill="${f}"/>${k}`);
async function plaster(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  const uloz = (k) => {
    Object.assign(PM, { k, t: 0, pok: 0, brak: 0, wloz: null });
    D.szur();
  };
  uloz('kolo');
  S.scena(podloga());
  const mowa = say('b4_1');
  await sleep(1900);
  PM.pok = 1;
  await Promise.all([mowa, sleep(2200)]);
  uloz('szesc');
  await Promise.all([say('b4_2'), sleep(3400)]);
  pasek(0.2);
  const traf = await zaklad('b4_q', [STYK(figSvg('piec', 36, 46, 0.72) + figSvg('piec', 84, 46, 0.72), '#ffc92e'), STYK(figSvg('piec', 36, 46, 0.72) + figSvg('piec', 84, 46, 0.72), '#ef4444')], ['Bez dziur', 'Zostaną dziury'], 1);
  przyciski('');
  S.scena(pieciokaty());
  await sleep(2900);
  await werdykt(traf);
  // jedna płytka wypadła
  pasek(0.34);
  Object.assign(PM, { k: 'szesc', brak: 1, wloz: null, pok: 0 });
  S.scena(podloga());
  const guziki = (l) => l.map((k) => `<button class="btn wybor" data-v="${k}" aria-label="${NZ[k]}">${rys(figSvg(k))}</button>`).join('');
  przyciski(guziki(['kolo', 'piec', 'szesc']));
  klik((k) => {
    if (PM.wloz) return;
    Object.assign(PM, { wloz: k, wt: 0 });
    D.klik();
  });
  cel('b4_3');
  for (;;) {
    await S.kiedy(() => PM.wloz && PM.wt > (PM.wloz === 'szesc' ? 0.5 : 1.7));
    if (PM.wloz === 'szesc') break;
    D.niewiem();
    say('b4_dziu');
    await sleep(1300);
    PM.wloz = null;
  }
  klik(null);
  przyciski('');
  S.konfetti();
  await sleep(1100);
  // próbujemy każdego kształtu
  pasek(0.48);
  const wynik = {};
  const lista = ['troj', 'kolo', 'kwad', 'piec', 'szesc'];
  const DOBRE = ['troj', 'kwad', 'szesc'];
  let zajete = 0;
  const pokaz = () => {
    przyciski(guziki(lista));
    for (const k in wynik) {
      const b = L.akc.querySelector(`[data-v="${k}"]`);
      b.classList.add(wynik[k] ? 'pasuje' : 'dziury');
    }
  };
  pokaz();
  klik((k) => {
    if (zajete) return;
    zajete = 1;
    uloz(k);
    sleep(1900).then(() => {
      const ok = DOBRE.includes(k);
      PM.pok = !ok;
      wynik[k] = ok;
      ok ? D.dobrze() : D.niewiem();
      pokaz();
      zajete = 0;
    });
  });
  cel('b4_4');
  await S.kiedy(() => DOBRE.every((k) => wynik[k]));
  klik(null);
  zamroz();
  S.konfetti();
  await say('b4_5');
  // wosk
  pasek(0.64);
  Object.assign(WO, { roz: {}, wybor: null });
  let faza = 0;
  const wskaz = (k) => {
    if (!faza) {
      if (WO.roz[k] === undefined) {
        WO.roz[k] = 0;
        D.szur();
      }
    } else if (faza === 1 && WO.wybor === null) {
      WO.wybor = k;
      D.klik();
    }
  };
  S.scena(wosk(wskaz));
  przyciski(guziki(RZEDY));
  klik(wskaz);
  cel('b4_6');
  await S.kiedy(() => RZEDY.every((k) => WO.roz[k] >= 1));
  faza = 1;
  cel('b4_7');
  for (;;) {
    await S.kiedy(() => WO.wybor);
    if (WO.wybor === 'szesc') break;
    D.niewiem();
    say('b4_nie');
    await sleep(900);
    WO.wybor = null;
    palec('szesc');
  }
  klik(null);
  zamroz();
  S.konfetti();
  mina('happy tanczy');
  await say('b4_tak');
  mina();
  await koniec(
    'b_zas',
    'b4_zyc',
    [
      rys(`<rect x="10" y="6" width="100" height="78" rx="6" fill="#fff" stroke="#0b2b36" stroke-width="3"/>${[34, 60, 86].map((x) => figSvg('kolo', x, 34, 0.43)).join('')}${[47, 73].map((x) => figSvg('kolo', x, 57, 0.43)).join('')}`),
      rys(`${figSvg('szesc', 40, 46, 0.9)}${str('M74 24l30 40M104 24 74 64', '#5d7480')}<circle cx="74" cy="70" r="7" fill="none" stroke="#ff7b3a" stroke-width="5"/><circle cx="104" cy="70" r="7" fill="none" stroke="#ff7b3a" stroke-width="5"/>`),
      rys(`<rect x="10" y="6" width="100" height="78" rx="6" fill="#fff" stroke="#0b2b36" stroke-width="3"/>${[31.5, 60, 88.500].map((x) => figSvg('szesc', x, 31, 0.5)).join('')}${[45.8, 74.200].map((x) => figSvg('szesc', x, 55.700, 0.5)).join('')}`),
    ],
    1,
    teleskop,
  );
}

/* ===== Historie ===== */
const HIST1 = {
  linie: ['x_b1a', 'x_b1b', 'x_b1c', 'x_b1d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (!k) {
      S.wiel(S.gr(0, 0, 0, 280, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
      S.el(W * 0.16, 62, 26, 26, K.sun);
      S.wiel('#5d8a5a', [W - 170, 262], [W, 262], [W, 220], [W - 60, 196]);
      const bx = x - 110 + lin(t, 0, 5) * 70,
        by = 268 + Math.sin(t * 2) * 5;
      for (const [a, h] of [
        [-52, 130],
        [22, 156],
      ]) {
        S.rr(bx + a, by - h - 40, 6, h + 20, 2, '#6b4423');
        S.wiel('#fdfcf7', [bx + a + 6, by - h - 34], [bx + a + 66, by - h + 26], [bx + a + 6, by - 44]);
      }
      S.wiel('#8a4f2a', [bx - 110, by - 24], [bx + 118, by - 24], [bx + 80, by + 34], [bx - 78, by + 34]);
      ludek(c, bx - 6, by - 22, 92, { w: 'krotkie', u: '#5b3f8c', m: 'ha', p: 2.4 });
      for (const [i, a] of [60, 84].entries()) ptak(c, bx + a + 6, by - 52 - (i % 2) * 4, 0.28, i ? 'dlugi' : 'gruby');
      S.wiel('#1f9ccb', [0, 286], [W, 286], [W, H], [0, H]);
      for (let i = -1; i < W / 60; i++) S.el(i * 62 + ((t * 26) % 62), 288, 34, 9, '#1f9ccb');
      return;
    }
    pokoj('hist-b1', W, H, '#7a5a3c', () => {
      S.rr(x - 190, 250, 380, 14, 4, '#d9824a');
      for (const q of [-160, 150]) S.rr(x + q, 264, 12, 110, 2, '#b86835');
    });
    const T = ['gruby', 'dlugi', 'dluto'];
    T.forEach((d, i) => {
      const y = 186 - (k === 2 && t > 1 ? Math.abs(Math.sin(t * 5 + i)) * 8 : 0);
      ptak(c, x - 24 + i * 74, y, 0.64, d, { k: k > 1 ? '#8a6a4a' : ['#5b8bd6', '#3fae7a', '#ef6a5a'][i], o: k === 3 ? Math.abs(Math.sin(t * 4 + i)) * 0.7 : 0 });
    });
    if (k === 1) {
      ludek(c, x - 134, 372, 168, { w: 'krotkie', u: '#5b3f8c', p: 2.1, m: 'o', oczy: [1, -0.3] });
      for (let i = 0; i < 3; i++) if (t > 0.6 + i * 0.7) {
        raz(`z${i}`, D.niewiem);
        pisz(c, '?', x - 24 + i * 74, 124, 44, K.sun);
      }
    } else {
      ludek(c, x - 134, 372, 168, { w: '', u: '#1f6b52', p: k === 2 ? 2 : 0.6, m: 'ha', oczy: [1, -0.2] });
      if (k === 2 && t > 1) {
        raz('rod', D.dobrze);
        linia(c, K.mi, 5, () => c.roundRect(x - 92, 134, 268, 112, 40), [12, 12]);
      }
      if (k === 3) T.forEach((_, i) => pisz(c, '?', x - 4 + i * 74, 122 + Math.sin(t * 4 + i) * 5, 30, K.sun));
    }
  },
};
const komin = (c, x, y, h, t, dym) => {
  S.wiel('#8a3a2a', [x - 17, y], [x + 17, y], [x + 11, y - h], [x - 11, y - h]);
  S.rr(x - 15, y - h - 8, 30, 11, 2, '#6b2a1e');
  if (dym) for (let i = 0; i < 6; i++) {
    const q = (t * 0.34 + i / 6) % 1;
    S.el(x + q * 74, y - h - 14 - q * 84, 9 + q * 24, 8 + q * 19, `rgba(38,34,36,${0.75 * (1 - q)})`);
  }
};
const HIST2 = {
  linie: ['x_b2a', 'x_b2b', 'x_b2c', 'x_b2d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (!k) {
      S.wiel(S.gr(0, 0, 0, 320, '#7d7f88', '#c9b7a4'), [0, 0], [W, 0], [W, H], [0, H]);
      for (let i = 0; i < 7; i++) komin(c, x - 192 + i * 64, 330, 120 + ((i * 47) % 90), t + i, 1);
      for (let i = 0; i < 5; i++) {
        S.rr(x - 210 + i * 86, 282, 74, 60, 2, '#a5482f');
        for (const q of [12, 42]) S.rr(x - 210 + i * 86 + q, 298, 18, 18, 2, '#ffe28a');
      }
      S.rr(0, 340, W, 80, 0, '#4a4a44');
      return;
    }
    if (k === 3) {
      kora(W, H, 0);
      robocik(c, x - 20, 372, 214, { czapka: 'detektyw', p: 2, m: 'o', oczy: [1, -0.3] });
      kreska(c, '#8a5a34', 9, [x + 62, 262], [x + 78, 232]);
      S.el(x + 96, 196, 42, 42, '#bfeaf544');
      cma(c, x + 96, 198, 0, 1.15);
      linia(c, '#fdfcf7', 7, () => c.arc(x + 96, 196, 42, 0, 2 * PI));
      return;
    }
    const q = k === 1 ? lin(t, 0.8, 3) : 1;
    kora(W, H, 1);
    c.globalAlpha = q;
    kora(W, H, 0);
    c.globalAlpha = 1;
    if (k === 1) {
      for (let i = 0; i < 26; i++) S.el((i * 71 + t * 40) % W, (i * 47 + t * 90) % H, 6 + (i % 4) * 3, 5 + (i % 3) * 3, `rgba(30,26,26,${0.5 * (1 - lin(t, 3, 4.2))})`);
      cma(c, x - 60, 150, 1, 1.5, 0.2);
      cma(c, x + 70, 250, 1, 1.5, -0.3);
      return;
    }
    const n = Math.floor(clamp(t * 3, 0, 9));
    MIEJSCA.forEach(([a, b], i) => {
      const j = i % 9 === 4 ? 1 : 0;
      if (i <= n || j) cma(c, x + a, b - 20, j, 1.25, ((i * 7) % 5) * 0.2 - 0.4);
    });
    if (n) raz(`c${n}`, D.pik);
  },
};
const HIST3 = {
  linie: ['x_b3a', 'x_b3b', 'x_b3c', 'x_b3d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    pokoj('hist-b3', W, H, '#4f7a8c', () => {
      S.rr(x + 40, 40, 90, 100, 8, '#bfe6f2');
      S.rr(x + 82, 40, 6, 100, 0, '#fdfcf7');
    });
    const u = scisk(t * 1.2),
      lx = x - 86;
    ludek(c, x + 92, 370, 178, { w: '', u: '#d97706', m: k === 2 ? 'o' : '', oczy: [-1, 0] });
    const lek = { w: 'krotkie', u: '#fdfcf7', oczy: [1, 0.1] };
    if (!k) {
      ludek(c, lx, 370, 190, { ...lek, p: 2.3, m: 'o' });
      pisz(c, '?', lx + 4, 60 + Math.sin(t * 3) * 6, 66, K.sun);
      serce(c, x + 98, 290, 0.14 + u * 0.03, { w: 2.5 });
      return;
    }
    if (k === 1) {
      const q = gladko(lin(t, 0.8, 2.2)),
        w = 104 - q * 74;
      ludek(c, lx, 370, 190, { ...lek, p: 1.5, m: '' });
      if (t > 0.8) raz('zwin', D.szur);
      S.rr(x - 20 - w / 2 + 6, 232 - w * 0.14, w + q * 40, 62 - q * 34, 4 + q * 10, '#fff6d8');
      if (q < 1) for (let i = 0; i < 4; i++) kreska(c, '#c5b68a', 2.5, [x - 20 - w / 2 + 16, 236 + i * 9 - w * 0.1], [x - 26 + w / 2, 236 + i * 9 - w * 0.1]);
      else S.el(x + 41, 242, 6, 14, '#d8c88f');
      return;
    }
    if (k === 2) {
      const n = Math.floor(t * 1.2);
      raz(`b${n}`, D.buch);
      ludek(c, lx, 370, 190, { ...lek, p: 1.4, m: 'ha' });
      S.wiel('#fff6d8', [lx + 48, 226], [x + 64, 262], [x + 64, 292], [lx + 48, 246]);
      serce(c, x + 98, 280, 0.24 + u * 0.08, { w: 3 });
      for (let i = 0; i < 3; i++) linia(c, `rgba(255,201,46,${1 - ((t * 1.2) % 1)})`, 5, () => c.arc(x + 98, 280, 40 + i * 20 + ((t * 1.2) % 1) * 20, -0.9, 0.9));
      pisz(c, u > 0.2 ? 'ŁUP' : 'DUP', x + 10, 90, 48 + u * 8, K.sun);
      return;
    }
    ludek(c, lx, 370, 190, { ...lek, w: 'dziecko', m: 'ha', p: 1.5 });
    linia(c, K.ink, 6, () => {
      c.moveTo(lx - 24, 236);
      c.quadraticCurveTo(lx, 316, lx + 30, 262);
      c.quadraticCurveTo(x, 200, x + 74, 276);
    });
    linia(c, K.ink, 6, () => {
      c.moveTo(lx + 24, 236);
      c.quadraticCurveTo(lx + 16, 290, lx, 294);
    });
    S.el(x + 78, 280, 15, 15, '#94a3ab');
    S.el(x + 78, 280, 9, 9, '#d8f0f5');
  },
};
const HIST4 = {
  linie: ['x_b4a', 'x_b4b', 'x_b4c', 'x_b4d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    const plast = (px, py, r, ile) => {
      for (let i = 0; i < ile; i++) {
        const j = Math.floor(i / 4),
          a = px + ((i % 4) - 1.5) * r * Q3 + (j % 2 ? (r * Q3) / 2 : 0);
        wielok(c, a, py + (j - 1.5) * r * 1.5, r, 6, PI / 6, i % 3 ? MIOD : '#ffd65c', 5, '#a85b00');
      }
    };
    if (k < 2) {
      trawa('hist-b4', W, H, () => S.drzewo(W * 0.9, 330, 3));
      plast(x + 74, 168, 32, k ? 16 : Math.floor(clamp(t * 5, 0, 16)));
      ludek(c, x - 110, 370, 176, { w: 'turban', u: '#c2410c', p: k ? 2.4 : 1.4, l: k ? 2.4 : 0.5, m: k ? 'ha' : 'o', oczy: [1, -0.4] });
      for (let i = 0; i < 3; i++) pszczola(c, x + 70 + Math.cos(t * 1.3 + i * 2.1) * 108, 168 + Math.sin(t * 1.7 + i * 2.1) * 90, 0.9);
      return;
    }
    if (k === 2) {
      pokoj('hist-b4b', W, H, '#5b4a7a', () => {});
      for (const [i, [q, w, u]] of [
        [-130, 'turban', '#c2410c'],
        [-44, 'peruka', '#1e3a8a'],
        [42, 'krotkie', '#2f8a4e'],
        [128, 'dziecko', '#d97706'],
      ].entries()) {
        ludek(c, x + q, 370, 146, { w, u, m: 'o', p: 2.4, oczy: [0, -1] });
        if (t > i * 0.6) {
          raz(`p${i}`, D.pik);
          chmurka(c, x + q, 122 + Math.sin(t * 2 + i) * 6, 24);
          if (i % 2) pisz(c, '?', x + q, 124 + Math.sin(t * 2 + i) * 6, 34, K.sun);
          else wielok(c, x + q, 122 + Math.sin(t * 2 + i) * 6, 17, 6, PI / 6, MIOD, 3);
        }
      }
      return;
    }
    pokoj('hist-b4c', W, H, '#2f6f5a', () => {
      S.rr(x - 46, 50, 234, 170, 10, '#123c30');
      S.rr(x - 50, 216, 242, 10, 3, '#8a5a34');
    });
    ludek(c, x - 116, 370, 178, { w: '', u: '#1e6eeb', p: 2.2, m: 'ha', oczy: [1, -0.4] });
    plast(x + 60, 134, 21, 16);
    if (t > 1.4) {
      raz('jest', D.dobrze);
      kreska(c, K.mi, 13, [x + 124, 178], [x + 142, 198], [x + 176, 150]);
    }
  },
};

export const ZYCIE = [
  { id: 'b1', nazwa: 'Dzioby', poziom: 1, obraz: rys(glowaSvg('hak', 42, 42, 1.2)), graj: dzioby, historia: HIST1 },
  { id: 'b2', nazwa: 'Ćmy', poziom: 2, obraz: LAS(0, cmaSvg(44, 40, 1, 0.9) + cmaSvg(84, 60, 0, 0.7)), graj: cmy, historia: HIST2 },
  { id: 'b3', nazwa: 'Serce', poziom: 2, obraz: rys(`<g transform="translate(60 44) scale(.38)"><path d="${SERCE}" fill="#ef4444" stroke="#0b2b36" stroke-width="10" stroke-linejoin="round"/></g>${str('M14 46h26l7-14 9 28 9-20 5 6h36', '#fff')}`), graj: sercePompa, historia: HIST3 },
  { id: 'b4', nazwa: 'Plaster miodu', poziom: 3, obraz: rys(figSvg('szesc', 34, 30, 0.8) + figSvg('szesc', 80, 30, 0.8) + figSvg('szesc', 57, 69, 0.8, '#ffd65c')), graj: plaster, historia: HIST4 },
];
