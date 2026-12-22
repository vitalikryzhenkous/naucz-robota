// Fizyka: kartka i książka, dwa jajka, balon-rakieta. Rysunek, ruch i przebieg każdego doświadczenia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, napis, jajo, rakieta, ksiazka, papier } from './rysunki.js';
const { K, rnd, clamp } = S;
const PI = Math.PI;

/* ===== Kartka i książka: opór powietrza ===== */
const Q = { rz: [], pyl: [] };
const STOL = 304,
  ZOOM = 1.4;
// g i opór w pikselach; prędkość graniczna = sqrt(g / opor)
const RZECZ = {
  ksiazka: { h: 26, opor: 0.0002 },
  kartka: { h: 4, opor: 0.055 },
  kulka: { h: 26, opor: 0.0011 },
  mlotek: { h: 30, opor: 0.0002 },
  piorko: { h: 10, opor: 0.16 },
};
const G_ZIEMIA = 900,
  G_KSIEZYC = 150;
const poloz = (rz) => {
  Q.rz = rz.map((r) => ({ y: 74, v: 0, st: 'reka', gn: 0, o: 0, t: 0, ...r }));
  Q.lot = 0;
  Q.wyn = null;
};
const pusc = () => {
  if (Q.lot) return;
  Q.lot = 1;
  D.klik();
  for (const r of Q.rz) r.st = 'leci';
};
const pylki = () => {
  Q.pyl = [];
  for (let y = 50; y < 296; y += 27) for (let x = S.szer() / 2 - 190; x < S.szer() / 2 + 200; x += 27) Q.pyl.push({ x: x + rnd(-7, 7), y: y + rnd(-7, 7), dx: 0, dy: 0 });
};
const opor = (r) => (r.t === 'kartka' ? [RZECZ.kartka.opor, 0.012, 0.0035, RZECZ.kulka.opor][r.gn] : RZECZ[r.t].opor);
const krokQ = (dt) => {
  const mx = S.szer() / 2;
  for (const r of Q.rz) {
    if (r.st !== 'leci') continue;
    const nosi = r.na !== undefined && Q.rz[r.na];
    r.t0 = (r.t0 || 0) + dt;
    if (nosi) r.y = nosi.y - RZECZ[nosi.t].h * ZOOM;
    else {
      const g = Q.ksiezyc ? G_KSIEZYC : G_ZIEMIA;
      r.v += (g - (Q.ksiezyc ? 0 : opor(r) * r.v * r.v)) * dt;
      r.y += r.v * dt;
    }
    const lekka = !Q.ksiezyc && !nosi && (r.t === 'piorko' || (r.t === 'kartka' && r.gn === 0));
    r.o = lekka ? Math.sin(r.t0 * 4) * 0.35 : 0;
    r.dx = lekka ? Math.sin(r.t0 * 4 + 1.5) * 26 - 26 : 0;
    const dno = nosi ? STOL - RZECZ[nosi.t].h * ZOOM : STOL;
    if (r.y >= dno) {
      r.y = dno;
      r.st = 'lezy';
      r.o = 0;
      if (r.t === 'ksiazka' || r.t === 'mlotek') {
        D.buch();
        S.wstrzas(5);
        S.iskry(mx + r.x, STOL, 12, ['#ffd3a0', '#fff'], 180);
      } else D.szur();
    }
  }
  if (Q.lot && !Q.wyn && Q.rz.every((r) => r.st === 'lezy')) Q.wyn = Math.max(...Q.rz.map((r) => r.t0)) - Math.min(...Q.rz.map((r) => r.t0)) + 0.001;
  if (Q.ksiezyc) return;
  for (const p of Q.pyl) {
    for (const r of Q.rz) {
      if (r.st !== 'leci') continue;
      const x = mx + r.x + (r.dx || 0) - p.x - p.dx,
        y = r.y + 8 - p.y - p.dy;
      if (Math.abs(x) < 52 && y > -34 && y < 26) {
        p.dy += (26 - y) * dt * 9;
        p.dx -= Math.sign(x || 1) * (52 - Math.abs(x)) * dt * 7;
      }
    }
    p.dx *= Math.exp(-2.4 * dt);
    p.dy *= Math.exp(-2.4 * dt);
  }
};
const RYS = {
  ksiazka: (c) => {
    S.rr(-42, -26, 84, 26, 4, '#b5461a');
    S.rr(-38, -21, 80, 16, 2, '#fdf6e3');
    c.fillStyle = '#d9cfb4';
    for (let y = -17; y < -6; y += 4) c.fillRect(-36, y, 78, 1);
    S.rr(-42, -26, 84, 6, 3, K.or);
    S.rr(-42, -26, 9, 26, 3, K.or);
  },
  kartka: (c, r) => {
    if (r.gn === 0) {
      S.wiel('#b9cdd3', [-34, 0], [34, 0], [34, 3], [-34, 3]);
      S.wiel('#fff', [-26, -9], [26, -9], [34, 0], [-34, 0]);
      return;
    }
    const n = [0, 9, 8, 11][r.gn],
      a = [0, 32, 22, 15][r.gn],
      b = [0, 9, 13, 14][r.gn];
    c.fillStyle = '#fff';
    c.strokeStyle = '#9fb8c0';
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const k = (i / n) * 2 * PI,
        q = i % 2 ? 0.84 : 1.08;
      c.lineTo(Math.cos(k) * a * q, -b + Math.sin(k) * b * q);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-a * 0.5, -b);
    c.lineTo(0, -b * 1.3);
    c.lineTo(a * 0.4, -b * 0.7);
    c.lineTo(-a * 0.1, -b * 0.4);
    c.stroke();
  },
  mlotek: (c) => {
    S.rr(-4, -30, 9, 30, 3, '#d9824a');
    S.rr(-24, -42, 48, 17, 4, '#8fa3ab');
    S.rr(-24, -42, 48, 5, 3, '#c6d5da');
  },
  piorko: (c) => {
    c.strokeStyle = '#0e7490';
    c.lineWidth = 2;
    S.el(0, -6, 30, 8, K.sk, -0.15);
    S.el(4, -8, 20, 3, '#a5ecfb', -0.15);
    c.beginPath();
    c.moveTo(-40, 0);
    c.lineTo(28, -10);
    c.stroke();
  },
};
const rysRzecz = (c, r) => {
  const x = S.szer() / 2 + r.x + (r.dx || 0);
  c.save();
  c.translate(x, r.y);
  c.rotate(r.o);
  c.scale(ZOOM, ZOOM);
  RYS[r.t](c, r);
  c.restore();
};
const ksiezyc = (W, H) =>
  S.tlo('ksie', () => {
    S.wiel('#0b1026', [0, 0], [W, 0], [W, H], [0, H]);
    for (let i = 0; i < 70; i++) S.el((i * 97.3) % W, (i * 53.7) % 270, 0.8 + (i % 3) * 0.6, 0.8 + (i % 3) * 0.6, '#ffffffbb');
    S.el(W - 74, 72, 34, 34, '#29a6d8');
    S.el(W - 84, 62, 13, 9, '#5cc98f', 0.4);
    S.el(W - 62, 84, 11, 8, '#5cc98f', -0.3);
    S.el(W / 2, 470, W * 0.9, 190, '#c9ced6');
    S.wiel('#aab1bc', [0, 330], [W, 330], [W, H], [0, H]);
    S.el(W / 2, 330, W * 0.6, 30, '#c9ced6');
    for (const [x, y, a] of [
      [-150, 330, 30],
      [130, 346, 40],
      [10, 372, 26],
      [-60, 300, 12],
    ]) {
      S.el(W / 2 + x, y, a, a * 0.24, '#8e96a3');
      S.el(W / 2 + x, y + 3, a * 0.88, a * 0.18, '#b7bec8');
    }
  });
const upadek = (stuk) => ({
  r: (dt, c, W, H) => {
    if (Q.ksiezyc) ksiezyc(W, H);
    else S.pracownia();
    krokQ(dt);
    if (!Q.ksiezyc && Q.powietrze) for (const p of Q.pyl) S.el(p.x + p.dx, p.y + p.dy, 3.2, 3.2, '#c9f3fd99');
    for (const r of Q.rz) {
      if (r.st === 'lezy' && r.na === undefined) S.el(W / 2 + r.x + (r.dx || 0), STOL + 2, 60, 7, '#0b2b3644');
      rysRzecz(c, r);
      if (r.st === 'reka' && r.na === undefined) S.dlon(W / 2 + r.x + (r.t === 'piorko' ? 34 : r.t === 'mlotek' ? 20 : 48), r.y - 6);
      if (r.st === 'leci' && !Q.ksiezyc && r.na === undefined && Q.powietrze) {
        // schemat: biała ciągnie w dół, błękitna to powietrze, które hamuje
        const h = clamp(opor(r) * r.v * r.v * 0.06, 0, 54);
        if (h > 6) S.strz(W / 2 + r.x + (r.dx || 0), r.y + 12 + h, 0, -h, K.sk);
      }
    }
  },
  oko: () => (Q.rz[0] ? [S.szer() / 2 + Q.rz[0].x, Q.rz[0].y] : [S.szer() / 2, 200]),
  d: (p) => {
    const r = Q.rz.find((q) => q.st === 'reka' && Math.abs(S.szer() / 2 + q.x - p.x) < 60 && Math.abs(q.y - p.y) < 50);
    if (r) stuk?.(r);
  },
});
/* z życia: spadochron */
const spadochron = () => {
  let y = -20,
    v = 120,
    o = 0;
  return {
    r: (dt, c, W, H) => {
      S.tlo('niebo', () => {
        S.wiel(S.gr(0, 0, 0, H, '#4bb9e0', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
        for (const [x, q] of [
          [0.16, 90],
          [0.82, 150],
          [0.3, 250],
        ]) {
          S.el(W * x, q, 46, 15, '#fff');
          S.el(W * x - 14, q - 12, 22, 17, '#fff');
          S.el(W * x + 14, q - 9, 18, 13, '#fff');
        }
        S.el(W / 2, 430, W, 80, '#5cc98f');
      });
      if (y > 90 && !o) {
        o = 0.01;
        D.szur();
      }
      if (o) o = Math.min(1, o + dt * 3);
      v += (430 - (o ? o * 0.075 : 0.0012) * v * v) * dt;
      y += v * dt;
      if (y > 318) y = 318;
      const x = W / 2 + Math.sin(y / 40) * 10 * o,
        a = 76 * o,
        b = 44 * o;
      if (o) {
        c.strokeStyle = '#0b2b36';
        c.lineWidth = 1.5;
        for (const q of [-1, -0.4, 0.4, 1]) {
          c.beginPath();
          c.moveTo(x, y - 14);
          c.lineTo(x + a * q, y - 86);
          c.stroke();
        }
        c.fillStyle = K.or;
        c.beginPath();
        c.ellipse(x, y - 86, a, b, 0, PI, 0);
        c.fill();
        c.fillStyle = K.sun;
        c.beginPath();
        c.ellipse(x, y - 86, a * 0.4, b, 0, PI, 0);
        c.fill();
        if (y < 318) for (const q of [-46, 0, 46]) S.strz(x + q * o, y - 38, 0, -26 * o, K.sk);
      }
      S.rr(x - 9, y - 14, 18, 24, 7, '#7c3aed');
      S.el(x, y - 22, 10, 10, '#ffd9b8');
      S.el(x, y - 27, 11, 6, '#ef4444');
    },
    oko: () => [S.szer() / 2, y],
  };
};
const LEZY = rys(ksiazka(37, 66) + papier(40, 58) + str('M60 10v30m-8-8 8 8 8-8'));
const ZOSTAJE = rys(ksiazka(37, 68) + papier(40, 22) + str('M60 34v22m-7-7 7 7 7-7'));
const WGORE = rys(ksiazka(37, 68) + papier(40, 44) + str('M60 36V10m-8 8 8-8 8 8', '#29a6d8'));
async function kartka(L, w) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, wybor, przyciski, koniec } = L;
  Object.assign(Q, { ksiezyc: 0, powietrze: 0 });
  pylki();
  const obie = () =>
    poloz([
      { t: 'ksiazka', x: -92 },
      { t: 'kartka', x: 92 },
    ]);
  obie();
  S.scena(upadek());
  await sleep(700);
  pusc();
  await Promise.all([say('p_1'), S.kiedy(() => Q.wyn)]);
  await sleep(300);
  Q.powietrze = 1;
  obie();
  await sleep(300);
  pusc();
  await Promise.all([say('p_2'), S.kiedy(() => Q.wyn)]);
  pasek(0.2);
  Q.powietrze = 0;
  poloz([
    { t: 'ksiazka', x: 0 },
    { t: 'kartka', x: 0, na: 0, y: 74 - RZECZ.ksiazka.h * ZOOM },
  ]);
  const traf = await zaklad('p_q', [WGORE, ZOSTAJE, LEZY], ['Odleci w górę', 'Spadnie wolniej', 'Spadnie razem z książką'], 2);
  przyciski('');
  Q.powietrze = 1;
  pusc();
  await S.kiedy(() => Q.wyn);
  await werdykt(traf);
  await say('p_3');
  // próba 1: zgnieć kartkę
  pasek(0.4);
  const gniec = (r) => {
    if (r.t === 'kartka' && r.gn < 3) {
      r.gn++;
      D.szur();
      S.iskry(S.szer() / 2 + r.x, r.y - 8, 6, ['#fff'], 120);
    }
  };
  obie();
  S.scena(upadek(gniec));
  cel('p_4');
  const guz = () =>
    przyciski(
      `<button class="btn" data-v="g">${rys(papier(12, 42, 34) + str('M54 45h14m-6-6 6 6-6 6') + '<path d="M76 44l8-12 13-3 13 8 1 14-9 11-15 1-10-8z" fill="#fff" stroke="#0b2b36" stroke-width="3"/>')}Zgnieć</button><button class="btn ow" data-v="p">Puść!</button>`,
    );
  guz();
  for (;;) {
    if ((await wybor()) === 'g') {
      gniec(Q.rz[1]);
      continue;
    }
    pusc();
    L.zamroz();
    await S.kiedy(() => Q.wyn);
    if (Q.wyn < 0.12) break;
    mina('sad');
    await sleep(500);
    mina();
    const g = Q.rz[1].gn;
    obie();
    Q.rz[1].gn = g;
    guz();
    cel('p_4');
  }
  S.konfetti();
  mina('happy');
  await say('p_4ok');
  mina();
  // próba 2: piórko i młotek na Księżycu
  pasek(0.6);
  const para = () =>
    poloz([
      { t: 'mlotek', x: -92 },
      { t: 'piorko', x: 92 },
    ]);
  para();
  S.scena(upadek());
  cel('p_5');
  const gdzie = () =>
    przyciski(
      `<button class="btn ${Q.ksiezyc ? '' : 'wyb'}" data-v="z"><img src="img/house.svg" alt="">Ziemia</button><button class="btn ${Q.ksiezyc ? 'wyb' : ''}" data-v="k"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#c9ced6"/><circle cx="8" cy="9" r="2.5" fill="#8e96a3"/><circle cx="15" cy="14" r="3" fill="#8e96a3"/></svg>Księżyc</button><button class="btn ow" data-v="p">Puść!</button>`,
    );
  for (;;) {
    gdzie();
    const v = await wybor();
    if (v !== 'p') {
      Q.ksiezyc = v === 'k' ? 1 : 0;
      para();
      continue;
    }
    const naK = Q.ksiezyc;
    pusc();
    L.zamroz();
    await S.kiedy(() => Q.wyn);
    if (naK) break;
    say('p_5no');
    para();
  }
  S.konfetti();
  mina('szok tanczy');
  await say('p_5ok');
  mina();
  await say('p_5hist');
  await koniec('f_zas', 'p_zyc', [rys(ksiazka(8, 40) + papier(68, 42)), rys(ksiazka(37, 40) + papier(40, 32)), rys(ksiazka(37, 72) + papier(40, 64) + str('M60 12v36m-8-8 8 8 8-8'))], 0, spadochron);
}

/* ===== Dwa jajka: płyn w środku kręci się dalej ===== */
const J = { ja: [] };
const jajka = (surowe, n, kol = ['#f7d9b8', '#fff1df', '#eebd91']) => {
  J.ja = Array.from({ length: n }, (_, i) => ({ i, a: 0.5 + i, w: 0, ap: 0, wp: 0, sur: i === surowe, k: kol[i % 3], h: 0 }));
};
const jx = (i) => S.szer() / 2 + (i - (J.ja.length - 1) / 2) * Math.min(150, (S.szer() - 60) / J.ja.length);
const JY = 205;
const krokJ = (dt) => {
  for (const j of J.ja) {
    if (j.h) {
      if (j.cel === undefined) j.w = 0;
      else {
        j.w = clamp((j.cel - j.a) / Math.max(dt, 0.012), -16, 16);
        j.a = j.cel;
      }
    }
    if (j.sur) {
      const d = j.wp - j.w;
      if (!j.h) j.w += d * 2.6 * dt;
      j.wp -= d * (j.h ? (j.cel === undefined ? 0.35 : 5) : 1.6) * dt;
    } else j.wp = j.w;
    if (!j.h) {
      const t = 0.75 * dt;
      j.w = Math.abs(j.w) < t ? 0 : j.w - Math.sign(j.w) * t;
      j.a += j.w * dt;
    }
    j.ap += j.wp * dt;
  }
};
const blat = (W, H) =>
  S.tlo('blat', () => {
    S.wiel('#d9824a', [0, 0], [W, 0], [W, H], [0, H]);
    for (let y = 0; y < H; y += 62) {
      S.wiel(y % 124 ? '#e09255' : '#d68147', [0, y], [W, y], [W, y + 60], [0, y + 60]);
      for (let i = 0; i < 5; i++) S.el((i * 211 + y * 3) % W, y + 14 + i * 9, 60, 1.2, '#b8683577');
    }
  });
const krojJajka = (c, x, y, j, xr) => {
  const q0 = J.ja.length > 2 && S.szer() < 460 ? 0.84 : 1; // trzy jajka mieszczą się na telefonie
  S.el(x + 6, y + 9, 60, 54, '#7a3d1c55');
  c.save();
  c.translate(x, y);
  c.scale(q0, q0);
  c.rotate(j.a);
  c.beginPath();
  for (let i = 0; i < 40; i++) {
    const q = (i / 40) * 2 * PI,
      r = 1 + 0.14 * Math.cos(q);
    c.lineTo(Math.cos(q) * 60 * r - 6, Math.sin(q) * 44 * (1 - 0.1 * Math.cos(q)));
  }
  c.closePath();
  c.fillStyle = xr ? '#fff8ea' : j.k;
  c.fill();
  c.strokeStyle = xr ? '#fff' : '#a86c42';
  c.lineWidth = xr ? 5 : 3;
  c.stroke();
  if (!xr) {
    for (const [a, b, r] of [
      [-34, -12, 4],
      [-10, 20, 3],
      [18, -22, 3.5],
      [34, 8, 4.5],
      [2, -4, 3],
      [-28, 16, 2.5],
    ])
      S.el(a, b, r, r * 0.8, '#a86c4288');
    S.el(-14, -20, 18, 6, '#ffffff77', 0.2);
  }
  c.restore();
  if (xr) {
    c.save();
    c.translate(x, y);
    c.scale(q0, q0);
    if (j.sur) {
      c.rotate(j.ap);
      S.el(0, 0, 36, 32, '#ffe28a55');
      c.strokeStyle = '#29a6d8';
      c.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(0, 0, 30, i * 2.1, i * 2.1 + 1.2);
        c.stroke();
      }
      S.el(9, 0, 15, 14, K.sun);
    } else {
      c.rotate(j.a);
      S.el(0, 0, 20, 19, K.sun);
      S.el(-5, -5, 6, 4, '#ffe9a0');
    }
    c.restore();
  }
};
const jajeczna = (gest) => ({
  ta: gest ? 'none' : 'pan-y',
  r: (dt, c, W, H) => {
    blat(W, H);
    krokJ(dt);
    for (const j of J.ja) {
      const x = jx(j.i);
      krojJajka(c, x, JY, j, J.xr);
      if (Math.abs(j.w) > 1.5) {
        const k = Math.min(1, Math.abs(j.w) / 9),
          s = Math.sign(j.w);
        c.strokeStyle = `rgba(255,255,255,${0.75 * k})`;
        c.lineWidth = 5;
        for (const q of [0, PI]) {
          c.beginPath();
          c.arc(x, JY, 76, q + j.a * 0.3, q + j.a * 0.3 + s * (0.5 + k), s < 0);
          c.stroke();
        }
      }
      if (J.dl === j.i) S.dlon(x + 6, JY + 4);
      if (J.nr) {
        S.el(x, 88, 19, 19, K.ink);
        c.fillStyle = '#fff';
        c.font = '800 22px Nunito,sans-serif';
        c.textAlign = 'center';
        c.fillText(j.i + 1, x, 96);
      }
    }
    if (gest && J.zach && !S.spok) {
      J.zach += dt;
      const q = (J.zach % 2) / 2;
      S.dlon(jx(0) - 50 + q * 100, JY - 30 + Math.sin(q * PI) * -26, clamp(Math.sin(q * PI) * 1.4, 0, 1));
    }
  },
  oko: () => {
    const j = J.ja.find((q) => q.w) || J.ja[0];
    return [jx(j.i), JY];
  },
  d: (p) => {
    if (!gest) return;
    const j = J.ja.find((q) => Math.hypot(jx(q.i) - p.x, JY - p.y) < 74);
    if (!j) return;
    J.zach = 0;
    J.h = j;
    j.h = 1;
    j.cel = undefined;
    j.os = [];
    J.kat = Math.atan2(p.y - JY, p.x - jx(j.i)) - j.a;
    D.klik();
  },
  m: (p) => {
    const j = J.h;
    if (!j || !p.na) return;
    const k = Math.atan2(p.y - JY, p.x - jx(j.i)) - J.kat,
      d = ((((k - j.a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
    if (Math.abs(d) > 0.03 || j.cel !== undefined) j.cel = j.a + d;
    j.os.push([performance.now(), j.a + d]);
  },
  u: () => {
    const j = J.h;
    J.h = null;
    if (!j) return;
    const o = j.os.filter((q) => performance.now() - q[0] < 110);
    j.h = 0;
    if (o.length > 1) {
      j.w = clamp((o.at(-1)[1] - o[0][1]) / Math.max(0.02, (o.at(-1)[0] - o[0][0]) / 1000), -15, 15);
      if (Math.abs(j.w) > 3) {
        j.wp = j.w * 0.85;
        D.szur();
      }
    }
    j.cel = undefined;
  },
});
const zakrec = (w = 13) => {
  D.szur();
  J.zach = 0;
  for (const j of J.ja) Object.assign(j, { w, wp: w * 0.92, h: 0 });
};
const zatrzymaj = (h) => {
  for (const j of J.ja) Object.assign(j, { h, cel: undefined });
  D.klik();
};
/* z życia: auto na zakręcie, z góry */
const zakret = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      const X = Math.max(W / 2 - 40, 256),
        Y = 330,
        R = 190;
      S.tlo('zakret', () => S.wiel('#5cc98f', [0, 0], [W, 0], [W, H], [0, H]));
      c.lineCap = 'butt';
      for (const [k, g, d] of [
        ['#3b4a52', 92, []],
        ['#fff', 4, [22, 18]],
      ]) {
        c.strokeStyle = k;
        c.lineWidth = g;
        c.setLineDash(d);
        c.beginPath();
        c.moveTo(X - R, H + 20);
        c.lineTo(X - R, Y);
        c.arc(X, Y, R, PI, 1.5 * PI);
        c.lineTo(W + 20, Y - R);
        c.stroke();
      }
      c.setLineDash([]);
      t = (t + dt * 0.24) % 1.25;
      const q = clamp((t - 0.25) / 0.5, 0, 1),
        a = PI + (q * PI) / 2;
      const x = t < 0.25 ? X - R : X + R * Math.cos(a) + (q === 1 ? (t - 0.75) * 700 : 0),
        y = t < 0.25 ? H + 30 - (t / 0.25) * (H + 30 - Y) : Y + R * Math.sin(a);
      const buja = Math.sin(clamp((t - 0.25) / 0.55, 0, 1) * PI) * 17;
      c.save();
      c.translate(x, y);
      c.rotate(q * PI * 0.5);
      S.rr(-30, -50, 60, 100, 16, K.sun);
      S.rr(-23, -30, 46, 62, 10, '#0b2b36');
      S.rr(-23, -38, 46, 14, 6, '#bdeefb');
      S.el(-buja, 2, 14, 11, '#7c3aed');
      S.el(-buja, 0, 9, 9, '#ffd9b8');
      if (buja > 4) S.strz(-buja, 0, 0, -78, K.sk);
      c.restore();
    },
    oko: () => [S.szer() / 2, 200],
  };
};
const krecStrz = str('M88 24a34 34 0 1 1-12-10m1-10 1 12-12 1', '#ff7b3a');
async function dwaJajka(L, w) {
  const { say, sleep, mina, sfx, pasek, cel, zaklad, werdykt, przyciski, koniec, klik } = L;
  Object.assign(J, { xr: 0, nr: 0, zach: 0, dl: -1, h: null });
  jajka(-1, 1);
  S.scena(jajeczna());
  let t = say('j_1');
  await sleep(500);
  zakrec();
  await sleep(1500);
  J.dl = 0;
  zatrzymaj(1);
  await sleep(700);
  J.dl = -1;
  zatrzymaj(0);
  await t;
  await sleep(700);
  jajka(0, 1);
  pasek(0.2);
  zakrec();
  await sleep(1300);
  J.dl = 0;
  zatrzymaj(1);
  const traf = await zaklad(
    'j_q',
    [rys(jajo(60, 45)), rys(jajo(60, 45) + krecStrz), rys(jajo(60, 45) + str('M52 26l8 9-9 8 12 8', '#ef4444'))],
    ['Zostanie na miejscu', 'Znowu zacznie się kręcić', 'Pęknie'],
    1,
  );
  przyciski('');
  J.ja[0].wp = 13;
  J.dl = -1;
  zatrzymaj(0);
  await sleep(1400);
  await werdykt(traf);
  J.xr = 1;
  zakrec();
  t = say('j_2');
  await sleep(1300);
  J.dl = 0;
  zatrzymaj(1);
  J.ja[0].wp = 13;
  await t;
  await sleep(900);
  J.dl = -1;
  zatrzymaj(0);
  await sleep(1200);
  J.xr = 0;
  // zagadki: znajdź surowe
  let nr = 0;
  for (const [ile, id] of [
    [2, 'j_3'],
    [3, 'j_4'],
  ]) {
    pasek(0.45 + nr++ * 0.18);
    const sur = Math.floor(Math.random() * ile);
    jajka(sur, ile);
    J.nr = 1;
    J.zach = nr === 1 ? 1 : 0;
    S.scena(jajeczna(true));
    przyciski(
      `<button class="btn ow" data-v="z">Zakręć</button><button class="btn" data-v="s">Stop i puść</button><span class="tyl">${J.ja.map((j) => `<button class="btn go nr" data-v="${j.i}" aria-label="Surowe jest jajko ${j.i + 1}">${j.i + 1}</button>`).join('')}</span>`,
    );
    L.kroki([rys(jajo(60, 45) + krecStrz), rys(jajo(60, 52) + str('M60 4v18m-7-6 7 7 7-7', '#ef4444')), rys(jajo(34, 45) + jajo(86, 45, '#fff1df') + napis('?', 60, 58, 34))]);
    if (nr === 1) L.palec('z');
    let dobrze = 0;
    klik(async (v) => {
      if (v === 'z') {
        zakrec();
        L.krok(1);
        if (nr === 1) L.palec('s');
      } else if (v === 's') {
        L.krok(2);
        L.palec(null);
        zatrzymaj(1);
        await sleep(380);
        zatrzymaj(0);
      } else if (+v === sur) dobrze = 1;
      else {
        sfx.niewiem();
        say('j_nie');
      }
    });
    cel(id);
    await S.kiedy(() => dobrze);
    klik(null);
    L.kroki(null);
    J.xr = 1;
    zakrec(9);
    S.konfetti();
    mina('happy tanczy');
    await say('j_tak');
    await sleep(600);
    mina();
    J.xr = 0;
  }
  J.nr = 0;
  await koniec('f_zas', 'j_zyc', [rys(jajo(34, 45) + jajo(84, 45, '#fff1df')), rys(jajo(60, 45) + krecStrz), rys(jajo(60, 48) + str('M60 4v14m-7-6 7 7 7-7', '#ef4444'))], 1, zakret);
}

/* ===== Balon-rakieta: powietrze w tył, balon w przód ===== */
const R = { p: 0 };
const L0 = 74;
const zasieg = (p, m) => {
  let x = 0,
    v = 0;
  for (let i = 0; i < 900; i++) {
    if (p > 0) v += (900 / m) * 0.01;
    p -= 0.01;
    v *= 1 - 0.022;
    x += v * 0.01;
  }
  return x;
};
const PELNY = zasieg(1, 1);
const skala = () => (S.szer() - L0 - 74) / PELNY;
const naStart = () => Object.assign(R, { p: 0, x: 0, v: 0, lot: 0, pomp: 0, wyn: null, reszta: 0 });
const krokR = (dt) => {
  if (R.pomp && !R.lot) {
    const b = R.p;
    R.p = Math.min(1, R.p + dt * 0.42);
    if (Math.floor(b * 12) !== Math.floor(R.p * 12)) D.skan();
  }
  if (!R.lot) return;
  // stały krok, żeby lot zgadzał się z położeniem gwiazdki
  R.reszta += dt;
  while (R.reszta > 0.01) {
    R.reszta -= 0.01;
    if (R.p > 0) R.v += (900 / R.m) * 0.01;
    R.p = Math.max(0, R.p - 0.01);
    R.v *= 1 - 0.022;
    R.x += R.v * 0.01;
  }
  if (R.p > 0 && Math.random() < 0.7) S.iskry(L0 + R.x * skala() - 34 - R.p * 26, 176, 2, ['#e5f8fb', '#bdeefb'], 150);
  if (R.p <= 0 && R.v < 6 && !R.wyn) R.wyn = 1;
};
const odpal = () => {
  if (R.lot || R.p < 0.06) return;
  R.pomp = 0;
  R.lot = 1;
  R.start = R.p;
  D.silnik();
};
const linka = () => ({
  r: (dt, c, W) => {
    S.pracownia();
    krokR(dt);
    c.strokeStyle = '#fdfcf7';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 150);
    c.lineTo(W, 150);
    c.stroke();
    if (R.cel) {
      const x = L0 + R.cel * skala();
      c.save();
      c.translate(x, 150);
      c.rotate(Math.sin(performance.now() / 400) * 0.12);
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -PI / 2 + (i * PI) / 5,
          q = i % 2 ? 13 : 30;
        c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      c.closePath();
      c.fillStyle = K.sun;
      c.fill();
      c.strokeStyle = '#a8730a';
      c.lineWidth = 3;
      c.stroke();
      c.restore();
    }
    for (const [x, p] of R.slad || []) {
      const px = L0 + x * skala();
      S.el(px, 236, 9 + p * 15, 8 + p * 13, '#ffffff30');
      S.el(px, 150, 4, 4, '#fff');
      c.strokeStyle = '#ffffff30';
      c.beginPath();
      c.moveTo(px, 154);
      c.lineTo(px, 226);
      c.stroke();
    }
    const x = L0 + R.x * skala(),
      a = 17 + 40 * Math.sqrt(R.p),
      b = 13 + 30 * Math.sqrt(R.p),
      y = 158 + b;
    S.rr(x - 26, 145, 52, 10, 4, K.sk);
    S.rr(x - 3, 153, 6, 8, 0, '#fdfcf7');
    S.wiel('#b91c1c', [x - a + 3, y], [x - a - 12, y - 7], [x - a - 12, y + 7]);
    S.el(x, y, a, b, '#ef4444');
    S.el(x + a * 0.3, y - b * 0.42, a * 0.25, b * 0.16, '#ffffffaa', 0.2);
    if (R.m > 1) {
      c.strokeStyle = '#0b2b36';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y + b);
      c.lineTo(x, y + b + 12);
      c.stroke();
      S.rr(x - 17, y + b + 11, 34, 24, 6, '#5b6f78');
      S.rr(x - 17, y + b + 11, 34, 6, 4, '#8fa3ab');
    }
    if (R.lot && R.p > 0) {
      S.strz(x - a - 20, y, -clamp(R.p * 90, 26, 80), 0, K.or);
      S.strz(x + a + 8, y, clamp(R.p * 90, 26, 80), 0, K.sk);
    }
    if (R.pomp) S.dlon(x - a - 20, y + 4);
  },
  oko: () => [L0 + R.x * skala(), 180],
});
/* z życia: rakieta */
const start = () => {
  let y = 236,
    v = 0,
    t = 0;
  return {
    r: (dt, c, W, H) => {
      S.tlo('start', () => {
        S.wiel(S.gr(0, 0, 0, H, '#0b1026', '#29709c', '#ffb27a'), [0, 0], [W, 0], [W, H], [0, H]);
        for (let i = 0; i < 40; i++) S.el((i * 97.3) % W, (i * 31.7) % 160, 1.2, 1.2, '#ffffffbb');
        S.wiel('#0b2b36', [0, 334], [W, 334], [W, H], [0, H]);
        S.rr(W / 2 - 66, 326, 132, 12, 4, '#5b6f78');
      });
      t += dt;
      if (t > 1) {
        v += 90 * dt;
        y -= v * dt;
        if (Math.random() < 0.8) S.iskry(W / 2, y + 92, 3, [K.sun, K.or, '#fff'], 190);
      }
      if (y < -220) {
        y = 236;
        v = t = 0;
      }
      const x = W / 2;
      if (t > 1) {
        S.el(x, y + 104, 13, 30 + rnd(0, 10), K.or);
        S.el(x, y + 98, 7, 18 + rnd(0, 6), '#ffe9a0');
        S.strz(x + 46, y + 80, 0, 56, K.or);
        S.strz(x + 46, y + 20, 0, -56, K.sk);
      }
      S.wiel('#ef4444', [x - 22, y + 50], [x - 42, y + 86], [x - 20, y + 80]);
      S.wiel('#ef4444', [x + 22, y + 50], [x + 42, y + 86], [x + 20, y + 80]);
      S.el(x, y + 24, 25, 66, '#fdfcf7');
      S.wiel('#fdfcf7', [x - 23, y + 30], [x + 23, y + 30], [x + 18, y + 84], [x - 18, y + 84]);
      S.el(x, y - 22, 15, 19, '#ef4444');
      S.el(x, y + 14, 11, 11, K.ink);
      S.el(x, y + 14, 8, 8, K.sk);
    },
    oko: () => [S.szer() / 2, clamp(y, 0, 300)],
  };
};
const linaObr = (x, r) => rys(str('M4 20h112', '#8fa3ab') + rakieta(x, 42, r) + '<path d="M60 4l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffc92e" stroke="#a8730a" stroke-width="2"/>');
async function balonRakieta(L, w) {
  const { say, sleep, mina, sfx, pasek, cel, zaklad, werdykt, przyciski, koniec, trzymaj, akc } = L;
  naStart();
  Object.assign(R, { m: 1, cel: 0, slad: [] });
  S.scena(linka());
  const dmuchnij = async (p) => {
    R.pomp = 1;
    await S.kiedy(() => R.p >= p);
    R.pomp = 0;
    await sleep(350);
    odpal();
  };
  await sleep(300);
  await dmuchnij(0.4);
  await Promise.all([say('r_1'), S.kiedy(() => R.wyn)]);
  await sleep(300);
  R.cel = R.x;
  R.slad = [[R.x, 0.4]];
  naStart();
  pasek(0.2);
  const traf = await zaklad('r_q', [linaObr(28, 14), linaObr(60, 14), linaObr(96, 14)], ['Bliżej', 'Do gwiazdki', 'Dalej'], 2);
  przyciski('');
  await dmuchnij(0.85);
  await S.kiedy(() => R.wyn);
  await werdykt(traf);
  await say('r_2');
  await say('r_jak');
  // trzy cele, ostatni z ciężarkiem
  const cele = [
    [rnd(0.42, 0.52), 1],
    [rnd(0.7, 0.82), 1],
    [rnd(0.72, 0.86), 1.7],
  ];
  L.kroki([
    rys(rakieta(60, 46, 16) + str('M60 4v16m-7-6 7 7 7-7')),
    rys(rakieta(76, 46, 20) + str('M36 46H10m8-8-8 8 8 8', '#ff7b3a')),
    rys('<path d="M60 12l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#ffc92e" stroke="#a8730a" stroke-width="3"/>'),
  ]);
  for (let n = 0; n < 3; n++) {
    pasek(0.4 + n * 0.14);
    const [p, m] = cele[n];
    Object.assign(R, { m, cel: zasieg(p, m), slad: [] });
    if (n !== 1) cel(n ? 'r_4' : 'r_3');
    for (;;) {
      naStart();
      L.krok(0);
      przyciski(
        `<button class="btn ow trz"><svg viewBox="0 0 34 30"><path d="M17 3v14M9 3h16M11 17h12v10H11z" fill="none" stroke="#0b2b36" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/></svg>Pompuj</button>`,
      );
      trzymaj(
        akc.querySelector('.trz'),
        () => {
          R.pomp = 1;
        },
        odpal,
      );
      await S.kiedy(() => R.lot);
      L.krok(1);
      akc.querySelector('.trz').disabled = true;
      await S.kiedy(() => R.wyn);
      const d = (R.x - R.cel) * skala();
      R.slad = [...R.slad.slice(-2), [R.x, R.start]];
      if (Math.abs(d) < 32) break;
      L.krok(0);
      sfx.niewiem();
      await say(d < 0 ? 'r_malo' : 'r_duzo');
    }
    L.krok(2);
    S.iskry(L0 + R.cel * skala(), 150, 30);
    sfx.dobrze();
    if (n === 1) await sleep(700);
    else {
      mina('happy');
      if (n) S.konfetti();
      await say('r_tak');
      mina();
    }
  }
  await koniec(
    'f_zas',
    'r_zyc',
    [
      rys(str('M4 24h112', '#8fa3ab') + '<rect x="42" y="18" width="36" height="12" rx="5" fill="#29d3ff" stroke="#0b2b36" stroke-width="3"/>'),
      rys(str('M4 14h112', '#8fa3ab') + '<rect x="42" y="8" width="36" height="12" rx="5" fill="#29d3ff" stroke="#0b2b36" stroke-width="3"/>' + rakieta(60, 48, 24)),
      rys(str('M4 14h112', '#8fa3ab') + rakieta(82, 44, 18) + str('M40 44H12m9-9-9 9 9 9', '#ff7b3a')),
    ],
    1,
    start,
  );
}

export const FIZYKA = [
  { id: 'f2', nazwa: 'Kartka', poziom: 1, obraz: rys(ksiazka(10, 64) + papier(68, 22) + str('M33 14v38m-8-8 8 8 8-8') + str('M88 36v12')), graj: kartka },
  { id: 'f3', nazwa: 'Jajka', poziom: 2, obraz: rys(jajo(60, 45) + krecStrz), graj: dwaJajka },
  { id: 'f4', nazwa: 'Rakieta', poziom: 3, obraz: rys(str('M4 14h112', '#8fa3ab') + rakieta(76, 46, 24) + str('M34 46H10m8-8-8 8 8 8', '#ff7b3a')), graj: balonRakieta },
];
