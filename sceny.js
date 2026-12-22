// Sceny laboratorium na płótnie: rysunek i prosty rachunek ruchu. Przebieg lekcji jest w lab.js.
import { sfx as D } from './sfx.js';
const PI = Math.PI;
export const K = { sun: '#ffc92e', or: '#ff7b3a', mi: '#5df2a0', sk: '#29d3ff', ca: '#fdfcf7', ink: '#0b2b36', pi: '#f472b6' };
export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const spok = matchMedia('(prefers-reduced-motion:reduce)').matches;
let c,
  cv,
  W = 640,
  H = 400,
  S = 1,
  tla = {},
  T = 0,
  cz = [],
  wst = 0,
  wolno = 1,
  sc = null;

/* cząsteczki */
export const iskry = (x, y, n = 16, kol = [K.sun, '#fff'], v = 260) => {
  for (let i = 0; i < (spok ? 4 : n); i++) {
    const a = rnd(0, 2 * PI),
      s = rnd(0.3, 1) * v;
    cz.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, l: rnd(0.4, 0.9), k: kol[i % kol.length], r: rnd(2, 5), g: 500 });
  }
};
export const konfetti = () => {
  D.wygrana();
  for (let i = 0; i < (spok ? 8 : 90); i++)
    cz.push({
      x: i % 2 ? 0 : W,
      y: 260,
      vx: (i % 2 ? 1 : -1) * rnd(80, 520),
      vy: rnd(-620, -260),
      l: rnd(1.2, 2.2),
      k: [K.sun, K.or, K.mi, K.sk, K.pi][i % 5],
      r: rnd(4, 8),
      g: 620,
      q: 1,
      a: rnd(0, 6),
    });
};
const rysCz = (dt) => {
  for (const p of cz) {
    p.l -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.q) p.vx *= 1 - dt;
    c.globalAlpha = clamp(p.l * 3, 0, 1);
    c.fillStyle = p.k;
    if (p.q) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate((p.a += dt * 7));
      c.fillRect(-p.r, (-p.r / 2) * Math.abs(Math.cos(p.a)), p.r * 2, p.r * Math.abs(Math.cos(p.a)) + 1);
      c.restore();
    } else {
      c.beginPath();
      c.arc(p.x, p.y, p.r * clamp(p.l * 2, 0.2, 1), 0, 7);
      c.fill();
    }
  }
  c.globalAlpha = 1;
  cz = cz.filter((p) => p.l > 0);
};
/* rysowanie */
export const gr = (x0, y0, x1, y1, ...s) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k));
  return g;
};
export const wiel = (k, ...p) => {
  c.fillStyle = k;
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
};
export const rr = (x, y, w, h, r, k) => {
  c.fillStyle = k;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
export const el = (x, y, a, b, k, o = 0) => {
  c.fillStyle = k;
  c.beginPath();
  c.ellipse(x, y, Math.max(a, 0.1), Math.max(b, 0.1), o, 0, 2 * PI);
  c.fill();
};
export const tlo = (n, f) => {
  const k = n + W.toFixed() + S.toFixed(2);
  if (!tla[k]) {
    const o = document.createElement('canvas');
    o.width = cv.width;
    o.height = cv.height;
    const s = c;
    c = o.getContext('2d');
    c.setTransform(S, 0, 0, S, 0, 0);
    f();
    c = s;
    tla[k] = o;
  }
  c.drawImage(tla[k], 0, 0, W, H);
};
export const pracownia = () =>
  tlo('lab', () => {
    c.fillStyle = gr(0, 0, 0, 300, '#1b7690', '#115468');
    c.fillRect(0, 0, W, H);
    const l = c.createRadialGradient(W * 0.5, 20, 10, W * 0.5, 60, 330);
    l.addColorStop(0, '#ffe9a066');
    l.addColorStop(1, '#ffe9a000');
    c.fillStyle = l;
    c.fillRect(0, 0, W, H);
    for (const m of [-1, 1]) {
      const x = W / 2 + m * (W / 2 - 70);
      rr(x - 90, 122, 180, 9, 4, '#0e4a5c');
      rr(x - 90, 131, 180, 5, 2, '#0b3a48');
      const f = (a, h, k) => {
        c.fillStyle = '#d8f0f540';
        c.beginPath();
        c.moveTo(a - 8, 122 - h);
        c.lineTo(a + 8, 122 - h);
        c.lineTo(a + 8, 122 - h * 0.55);
        c.lineTo(a + 24, 122);
        c.lineTo(a - 24, 122);
        c.lineTo(a - 8, 122 - h * 0.55);
        c.fill();
        wiel(k, [a - 15, 102], [a + 15, 102], [a + 24, 122], [a - 24, 122]);
      };
      f(x - 46, 62, m < 0 ? '#ff7b3a' : '#5df2a0');
      rr(x - 8, 76, 15, 46, 3, '#f472b6');
      rr(x + 9, 66, 17, 56, 3, '#ffc92e');
      rr(x + 28, 82, 13, 40, 3, '#29d3ff');
      rr(x - 8, 86, 15, 5, 0, '#ffffff55');
      rr(x + 9, 78, 17, 6, 0, '#0b2b3655');
    }
    c.fillStyle = gr(0, 292, 0, 362, '#f0a869', '#d9824a');
    c.fillRect(0, 292, W, 70);
    c.fillStyle = '#ffd3a0';
    c.fillRect(0, 292, W, 4);
    c.fillStyle = '#a3552a';
    c.fillRect(0, 362, W, H - 362);
    c.strokeStyle = '#b8683580';
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = 304 + i * 6.5,
        x = (i * 137) % W;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 70, y + 4, x + 150, y);
      c.stroke();
    }
  });
/* ===== FIZYKA: karta i moneta ===== */
const GY = 158,
  DY = 318,
  RG = 54,
  RD = 42,
  KP = 84;
const szklTyl = (x) => {
  el(x + 26, DY + 6, 62, 11, '#7a3d1c66');
  el(x, GY, RG, 10, '#d8f0f540');
};
const szklPrz = (x) => {
  c.fillStyle = gr(x - RG, 0, x + RG, 0, '#d8f0f577', '#d8f0f51c', '#d8f0f52a', '#d8f0f566');
  c.beginPath();
  c.moveTo(x - RG, GY);
  c.lineTo(x - RD, DY - 5);
  c.quadraticCurveTo(x, DY + 9, x + RD, DY - 5);
  c.lineTo(x + RG, GY);
  c.quadraticCurveTo(x, GY + 17, x - RG, GY);
  c.fill();
  c.strokeStyle = '#effbfd';
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x - RG, GY);
  c.lineTo(x - RD, DY - 5);
  c.quadraticCurveTo(x, DY + 9, x + RD, DY - 5);
  c.lineTo(x + RG, GY);
  c.stroke();
  c.beginPath();
  c.ellipse(x, GY, RG, 9, 0, 0, 2 * PI);
  c.stroke();
  wiel('#ffffff88', [x - RG + 13, GY + 20], [x - RG + 20, GY + 21], [x - RD + 14, DY - 24], [x - RD + 9, DY - 25]);
};
const karta = (x, y, a = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  wiel('#b5461a', [-KP, 5], [KP, 5], [KP, 9], [-KP, 9]);
  wiel('#ff7b3a', [-KP + 16, -9], [KP - 16, -9], [KP, 5], [-KP, 5]);
  wiel('#ffa36e', [-KP + 24, -6], [KP - 24, -6], [KP - 12, 2], [-KP + 12, 2]);
  wiel('#ff7b3a', [-KP + 28, -4.5], [KP - 28, -4.5], [KP - 20, 0.5], [-KP + 20, 0.5]);
  c.restore();
};
const mon = (x, y, o = 0) => {
  const b = Math.abs(Math.cos(o)) * 8 + 1.5,
    g = 6 * Math.abs(Math.sin(o)) + 5;
  c.save();
  c.translate(x, y);
  el(0, g * 0.6, 22, b, '#a8730a');
  c.fillStyle = '#c98f12';
  c.fillRect(-22, 0, 44, g * 0.6);
  el(0, 0, 22, b, '#ffc92e');
  el(0, 0, 15, b * 0.66, '#ffe28a');
  el(-5, -b * 0.2, 5, b * 0.22, '#fff');
  c.restore();
};
export const M = {};
export const nowa = (k = 1, m = 1) => {
  const x = W / 2;
  Object.assign(M, {
    k: { on: k, x: 0, y: GY - 5, v: 0, a: 0, w: 0, wj: spok ? 0 : 1 },
    m: { on: m, x: 0, y: 0, v: 0, vy: 0, o: 0, st: 'karta', wj: spok ? 0 : 1 },
    h: null,
    cel: null,
    wyn: null,
    sl: [],
  });
  wolno = 1;
};
const krokM = (dt) => {
  const cx = W / 2,
    k = M.k,
    m = M.m;
  k.wj = Math.max(0, k.wj - dt * 3.2);
  m.wj = Math.max(0, m.wj - dt * 2.4);
  if (k.on === 1) {
    let v = k.v;
    if (M.cel !== null) {
      v = clamp((M.cel - k.x) / Math.max(dt, 0.012), -3200, 3200);
    } else if (M.auto) v = M.auto;
    else v *= Math.exp(-5 * dt);
    k.v = v;
    k.x += v * dt;
    if (m.st === 'karta' && m.on) {
      const w = k.v - m.v,
        d = clamp(w, -620 * dt, 620 * dt);
      m.v += d;
      m.x += m.v * dt;
      m.y = k.y - 9;
    }
    if (Math.abs(k.x) > 58) {
      k.on = 2;
      M.cel = null;
      M.auto = 0;
      const s = Math.sign(k.x);
      if (Math.abs(k.v) < 130) k.v = s * 130;
      k.vy = Math.abs(k.v) > 700 ? -120 : 0;
      k.w = s * (Math.abs(k.v) > 700 ? 9 : 3);
      if (m.st === 'karta' && m.on) {
        const slizg = Math.abs(k.v - m.v) > 200;
        m.st = slizg ? 'wpada' : 'spada';
        if (slizg) {
          D.szur();
          if (!spok) wolno = 0.28;
        } else {
          m.v = k.v;
          D.zle();
        }
        m.vy = 0;
      }
    }
  } else if (k.on === 2) {
    k.vy += 1400 * dt;
    k.x += k.v * dt;
    k.y += k.vy * dt;
    k.a += k.w * dt;
    if (k.y > DY + 10 && Math.abs(k.v) < 700) {
      k.y = DY + 10;
      k.on = 3;
      k.a = 0;
      k.vy = 0;
    }
  }
  if (m.st === 'wpada' || m.st === 'spada') {
    m.vy += 1400 * dt;
    m.x += m.v * dt;
    m.y += m.vy * dt;
    m.o += dt * (m.st === 'wpada' ? 7 : 5);
    if (M.sl.length < 40) M.sl.push([m.x, m.y, 1]);
    const wsz = m.y > GY && m.st === 'wpada';
    if (wsz) {
      const r = RG - ((RG - RD) * (m.y - GY)) / (DY - GY) - 24;
      if (Math.abs(m.x) > r) {
        m.x = Math.sign(m.x) * r;
        m.v *= -0.4;
      }
    }
    const dno = m.st === 'wpada' ? DY - 12 : DY + 4;
    if (m.y > dno) {
      m.y = dno;
      if (m.vy > 160) {
        m.vy *= -0.32;
        m.v *= 0.5;
        if (m.st === 'wpada') {
          D.brzek();
          iskry(cx + m.x, m.y, 18);
          wst = 6;
          wolno = 1;
          navigator.vibrate?.(25);
        } else D.buch();
      } else {
        m.st = m.st === 'wpada' ? 'szkl' : 'stol';
        m.o = 0;
        wolno = 1;
        M.wyn = m.st === 'szkl' ? 1 : 2;
      }
    }
  }
  if (M.sl.length) for (const s of M.sl) s[2] -= dt * 1.6;
  M.sl = M.sl.filter((s) => s[2] > 0);
};
const rysM = () => {
  const cx = W / 2,
    k = M.k,
    m = M.m,
    wk = k.wj * k.wj * 200,
    wm = m.wj * m.wj * 170;
  szklTyl(cx);
  for (const s of M.sl) {
    c.globalAlpha = s[2] * 0.35;
    el(cx + s[0], s[1], 16 * s[2] + 4, 6 * s[2] + 2, K.sun);
  }
  c.globalAlpha = 1;
  const rm = () => m.on && mon(cx + m.x, m.y - wm, m.o);
  if ((m.st === 'wpada' && m.y > GY - 4) || m.st === 'szkl') rm();
  szklPrz(cx);
  if (k.on) karta(cx + k.x, k.y - wk, k.a);
  if (!((m.st === 'wpada' && m.y > GY - 4) || m.st === 'szkl')) rm();
};
/* autobus */
export const B = {};
export const drzewo = (x, y, s) => {
  rr(x - 4 * s, y - 30 * s, 8 * s, 30 * s, 2, '#7a4a2b');
  el(x, y - 46 * s, 22 * s, 26 * s, '#2f9e6b');
  el(x - 7 * s, y - 52 * s, 10 * s, 12 * s, '#5cc98f');
};
const rysBus = (dt) => {
  const cx = W / 2,
    w = Math.min(400, W - 36),
    x0 = cx - w / 2,
    y0 = 112;
  tlo('nieb', () => {
    c.fillStyle = gr(0, 0, 0, 290, '#6fd6f2', '#e5f8fb');
    c.fillRect(0, 0, W, H);
    el(W * 0.84, 60, 26, 26, '#fff3b8');
    el(W * 0.84, 60, 20, 20, K.sun);
  });
  for (let i = 0; i < 9; i++) {
    const b = ((((i * 150 - B.d * 0.25) % 1350) + 1350) % 1350) - 150,
      h = 60 + ((i * 53) % 80);
    rr(b, 292 - h, 96, h, 4, '#a9d9e6');
    for (let j = 0; j < 6; j++) rr(b + 14 + (j % 3) * 26, 300 - h + Math.floor(j / 3) * 26, 14, 14, 2, '#e5f8fb');
  }
  for (let i = 0; i < 8; i++) {
    const b = ((((i * 190 - B.d * 0.6) % 1520) + 1520) % 1520) - 100;
    drzewo(b, 300, 1 + (i % 3) * 0.2);
  }
  c.fillStyle = '#5d7480';
  c.fillRect(0, 298, W, H - 298);
  c.fillStyle = '#8197a2';
  c.fillRect(0, 298, W, 5);
  for (let i = 0; i < 9; i++) {
    const b = ((((i * 130 - B.d) % 1170) + 1170) % 1170) - 90;
    rr(b, 356, 66, 7, 3, K.sun);
  }
  if (B.a) {
    B.v = clamp(B.v + B.a * dt, 0, 420);
    B.pv -= B.a * dt * 0.55;
    if ((B.a < 0 && B.v === 0) || (B.a > 0 && B.v === 420)) B.a = 0;
  }
  B.d += B.v * dt;
  B.pv *= Math.exp(-0.7 * dt);
  B.p += B.pv * dt;
  const g = w / 2 - 42;
  if (Math.abs(B.p) > g) {
    B.p = Math.sign(B.p) * g;
    if (Math.abs(B.pv) > 60) {
      D.buch();
      iskry(cx + B.p, y0 + 140, 8);
      wst = 4;
    }
    B.pv *= -0.35;
  }
  const n = clamp(-B.a * 0.00006, -0.03, 0.03);
  B.n += (n - B.n) * Math.min(1, dt * 8);
  c.save();
  c.translate(cx, 300);
  c.rotate(B.n);
  c.translate(-cx, -300 + (spok ? 0 : Math.sin(T * 22) * B.v * 0.003));
  el(cx + 12, 322, w * 0.48, 9, '#0b2b3655');
  rr(x0, y0, w, 180, 30, '#e0a312');
  rr(x0, y0, w, 168, 30, K.sun);
  rr(x0 + 14, y0 + 16, w - 28, 134, 16, '#0e4a5c');
  rr(x0 + 14, y0 + 16, w - 28, 62, 16, '#bfeaf5');
  for (let i = 1; i < 4; i++) rr(x0 + 14 + ((w - 28) * i) / 4 - 4, y0 + 16, 8, 62, 0, '#e0a312');
  for (let i = 0; i < 3; i++) {
    const s = x0 + 48 + (i * (w - 140)) / 2.6;
    rr(s, y0 + 72, 14, 50, 6, K.or);
    rr(s, y0 + 106, 42, 14, 6, '#d85a1e');
  }
  rr(x0 + 14, y0 + 140, w - 28, 12, 0, '#0b3a48');
  rr(x0 + w - 16, y0 + 112, 16, 20, 6, '#fff3b8');
  if (B.a < 0) rr(x0 - 4, y0 + 112, 14, 24, 6, '#ff2b2b');
  for (const wx of [x0 + 80, x0 + w - 80]) {
    el(wx, 300, 29, 29, K.ink);
    el(wx, 300, 15, 15, '#d8f0f5');
    c.save();
    c.translate(wx, 300);
    c.rotate(B.d / 29);
    rr(-13, -2.5, 26, 5, 2, '#5d7480');
    rr(-2.5, -13, 5, 26, 2, '#5d7480');
    c.restore();
  }
  pilka(cx + B.p, y0 + 121, 19, B.p / 19);
  c.restore();
  if (B.a < 0 && B.v > 40 && !spok)
    for (const wx of [x0 + 80, x0 + w - 80]) if (Math.random() < 0.5) cz.push({ x: wx - 20, y: 326, vx: -rnd(20, 90), vy: -rnd(10, 50), l: 0.6, k: '#dfe9ec', r: rnd(4, 9), g: -40 });
};
export const pilka = (x, y, r, o) => {
  c.save();
  c.translate(x, y);
  el(0, 0, r, r, K.or);
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.clip();
  el(r * 0.4, r * 0.5, r, r, '#d9561c');
  el(-r * 0.12, -r * 0.14, r * 0.92, r * 0.92, K.or);
  c.rotate(o);
  c.strokeStyle = K.ink;
  c.lineWidth = r * 0.13;
  c.beginPath();
  c.moveTo(-r, 0);
  c.lineTo(r, 0);
  c.moveTo(0, -r);
  c.lineTo(0, r);
  c.stroke();
  c.beginPath();
  c.arc(-r * 1.25, 0, r * 0.85, -1.2, 1.2);
  c.stroke();
  c.beginPath();
  c.arc(r * 1.25, 0, r * 0.85, PI - 1.2, PI + 1.2);
  c.stroke();
  c.restore();
  el(-r * 0.38, -r * 0.42, r * 0.24, r * 0.15, '#ffffffcc', -0.6);
  c.restore();
};
/* kosmos */
export const P = {};
const rysKos = (dt) => {
  tlo('kos', () => {
    c.fillStyle = gr(0, 0, W * 0.4, H, '#0a2540', '#123f63');
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) {
      c.globalAlpha = 0.3 + (i % 7) / 10;
      el((i * 97.3) % W, (i * 61.7) % H, 0.8 + (i % 5) * 0.45, 0.8 + (i % 5) * 0.45, '#fff');
    }
    c.globalAlpha = 1;
    const x = W * 0.1,
      y = H * 1.02;
    el(x, y, 190, 190, '#1c7fb0');
    c.save();
    c.beginPath();
    c.arc(x, y, 190, 0, 7);
    c.clip();
    el(x + 50, y - 130, 70, 36, '#3fae7b', 0.5);
    el(x + 140, y - 30, 40, 60, '#3fae7b');
    el(x - 10, y - 165, 50, 10, '#ffffff88', 0.1);
    el(x + 110, y - 95, 46, 8, '#ffffff77', 0.7);
    el(x - 60, y + 60, 200, 200, '#0a254066');
    c.restore();
    el(W * 0.86, 74, 34, 34, '#e9eef0');
    el(W * 0.86 + 9, 82, 8, 8, '#c5d0d4');
    el(W * 0.86 - 12, 64, 6, 6, '#c5d0d4');
    el(W * 0.86 - 4, 90, 5, 5, '#c5d0d4');
  });
  if (!P.h) {
    P.x += P.vx * dt;
    P.y += P.vy * dt;
    let s = 0;
    if (P.x > W + 22) {
      P.x = -22;
      s = 1;
    }
    if (P.x < -22) {
      P.x = W + 22;
      s = 1;
    }
    if (P.y > H + 22) {
      P.y = -22;
      s = 1;
    }
    if (P.y < -22) {
      P.y = H + 22;
      s = 1;
    }
    if (s) P.t = [];
  }
  P.t.push([P.x, P.y]);
  if (P.t.length > 46) P.t.shift();
  P.t.forEach(([x, y], i) => {
    c.globalAlpha = (i / P.t.length) * 0.4;
    el(x, y, (16 * i) / P.t.length, (16 * i) / P.t.length, K.sk);
  });
  c.globalAlpha = 1;
  pilka(P.x, P.y, 22, (P.o += dt * P.vx * 0.01));
};
/* ===== chemia ===== */
export const C = {};
export const zlewka = () => ({ x: W / 2 - 62, g: 126, d: 262, r: 76 });
export const chNowa = () => {
  const z = zlewka();
  Object.assign(C, {
    ko: [0, 1, 2].map((i) => ({ x: W / 2 + 68 + i * 30 - (i === 2 ? 45 : 0), y: i === 2 ? 226 : 252, x0: 0, y0: 0, s: 'tal', n: 0 })),
    cu: [],
    wo: Array.from({ length: 120 }, () => ({ x: rnd(z.x - 68, z.x + 68), y: rnd(158, 254), a: rnd(0, 7) })),
    lu: 0,
    lx: W / 2 + 110,
    ly: 150,
    h: null,
    waga: 215,
    f: 0,
  });
  C.ko.forEach((k) => {
    k.x0 = k.x;
    k.y0 = k.y;
  });
};
export const kostka = (x, y, s = 13, a = 1) => {
  c.globalAlpha = a;
  wiel('#fff', [x - s, y - s], [x - s + 7, y - s - 7], [x + s + 7, y - s - 7], [x + s, y - s]);
  wiel('#c3d5da', [x + s, y - s], [x + s + 7, y - s - 7], [x + s + 7, y + s - 7], [x + s, y + s]);
  wiel('#eaf3f5', [x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]);
  c.globalAlpha = 1;
};
export const ruch = (p, z, dt, v) => {
  p.a += rnd(-1, 1) * dt * 14;
  p.x += (Math.cos(p.a) * v + (p.vx || 0)) * dt;
  p.y += (Math.sin(p.a) * v + (p.vy || 0)) * dt;
  p.vx = (p.vx || 0) * (1 - 2 * dt);
  p.vy = (p.vy || 0) * (1 - 2 * dt);
  if (p.x < z.x - 68 || p.x > z.x + 68) {
    p.x = clamp(p.x, z.x - 68, z.x + 68);
    p.a = PI - p.a;
  }
  if (p.y < 158 || p.y > 254) {
    p.y = clamp(p.y, 158, 254);
    p.a = -p.a;
  }
};
const rysChem = (dt) => {
  const z = zlewka();
  pracownia();
  el(W / 2 + 24, 346, 190, 13, '#7a3d1c66');
  rr(W / 2 - 176, 272, 352, 16, 8, '#fdfcf7');
  rr(W / 2 - 176, 281, 352, 7, 4, '#c9d6da');
  wiel('#e4ecee', [W / 2 - 150, 288], [W / 2 + 150, 288], [W / 2 + 170, 344], [W / 2 - 170, 344]);
  rr(W / 2 - 60, 297, 120, 38, 9, K.ink);
  const w = 215 - C.ko.filter((k) => k.s === 'rek').length * 5;
  C.waga += (w - C.waga) * Math.min(1, dt * 9);
  c.fillStyle = K.mi;
  c.font = '800 27px Nunito,sans-serif';
  c.textAlign = 'center';
  c.fillText(C.zak ? '? g' : Math.round(C.waga) + ' g', W / 2, 326);
  el(W / 2 + 82, 270, 64, 7, '#29a6c4');
  el(W / 2 + 82, 267, 64, 7, '#8fe0f2');
  const f = (x) => 150 + (spok ? 0 : Math.sin(x * 0.07 + T * 3) * (1.5 + C.f * 7));
  C.f *= 1 - 2 * dt;
  c.fillStyle = '#d8f0f522';
  c.fillRect(z.x - z.r, z.g, z.r * 2, z.d - z.g + 6);
  c.fillStyle = gr(0, 150, 0, 264, '#5fdcf7bb', '#1fa2ccdd');
  c.beginPath();
  c.moveTo(z.x - z.r + 4, f(-70));
  for (let i = -70; i <= 72; i += 6) c.lineTo(z.x + i, f(i));
  c.lineTo(z.x + z.r - 4, z.d);
  c.quadraticCurveTo(z.x, z.d + 9, z.x - z.r + 4, z.d);
  c.fill();
  for (const p of C.wo) ruch(p, z, dt, 26);
  for (const p of C.cu) {
    ruch(p, z, dt, 34);
    p.w = Math.max(0, p.w - dt * 0.45);
    if (p.w > 0) {
      c.globalAlpha = Math.min(1, p.w);
      c.fillStyle = '#fff';
      c.fillRect(p.x - 2.5, p.y - 2.5, 5, 5);
    }
  }
  c.globalAlpha = 1;
  for (const k of C.ko)
    if (k.s === 'woda') {
      k.y = Math.min(k.y + 90 * dt, 244);
      k.n += dt / 2.2;
      const q = Math.floor(k.n * 20);
      while (k.c < q && k.c < 20) {
        k.c++;
        C.cu.push({ x: k.x + rnd(-12, 12), y: k.y + rnd(-12, 8), a: rnd(0, 7), w: 1.3 });
      }
      if (k.n >= 1) {
        k.s = 'nic';
      } else kostka(k.x, k.y, 13 * (1 - k.n * 0.8), 1 - k.n * 0.4);
    }
  c.strokeStyle = '#effbfd';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(z.x - z.r - 6, z.g);
  c.lineTo(z.x - z.r, z.g + 6);
  c.lineTo(z.x - z.r, z.d - 4);
  c.quadraticCurveTo(z.x - z.r, z.d + 6, z.x - z.r + 12, z.d + 7);
  c.lineTo(z.x + z.r - 12, z.d + 7);
  c.quadraticCurveTo(z.x + z.r, z.d + 6, z.x + z.r, z.d - 4);
  c.lineTo(z.x + z.r, z.g);
  c.stroke();
  c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(z.x + z.r - 4, 172 + i * 22);
    c.lineTo(z.x + z.r - 20, 172 + i * 22);
    c.stroke();
  }
  rr(z.x - z.r + 9, z.g + 22, 6, 86, 3, '#ffffff77');
  if (C.lu) {
    const R = 54,
      x = C.lx,
      y = C.ly;
    c.save();
    c.translate(x, y);
    c.rotate(0.75);
    rr(R - 2, -8, 62, 16, 8, '#7a4a2b');
    rr(R - 2, -8, 62, 6, 4, '#a86c42');
    c.restore();
    c.save();
    c.beginPath();
    c.arc(x, y, R, 0, 7);
    c.clip();
    c.fillStyle = Math.abs(x - z.x) < z.r + 30 && y > 110 ? '#0d5f7c' : '#d8f0f533';
    c.fillRect(x - R, y - R, 2 * R, 2 * R);
    const zm = 1.7,
      wi = (p) => [x + (p.x - x) * zm, y + (p.y - y) * zm];
    for (const p of C.wo) {
      const [a, b] = wi(p);
      if (Math.hypot(a - x, b - y) < R + 8) {
        el(a, b, 7, 7, K.sk);
        el(a - 2, b - 2, 2.4, 2.4, '#c9f4ff');
      }
    }
    let n = 0;
    for (const p of C.cu) {
      const [a, b] = wi(p);
      if (Math.hypot(a - x, b - y) < R + 8) {
        n++;
        rr(a - 6, b - 6, 12, 12, 3, '#fff');
        rr(a - 6, b + 2, 12, 4, 2, '#c3d5da');
      }
    }
    C.wid = n;
    c.restore();
    c.lineWidth = 8;
    c.strokeStyle = K.sun;
    c.beginPath();
    c.arc(x, y, R, 0, 7);
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = '#fff8';
    c.beginPath();
    c.arc(x, y, R - 9, -2.6, -1.6);
    c.stroke();
  }
  for (const k of C.ko)
    if (k.s === 'tal' || k.s === 'rek') {
      if (k.s === 'tal') {
        k.x += (k.x0 - k.x) * Math.min(1, dt * 12);
        k.y += (k.y0 - k.y) * Math.min(1, dt * 12);
      }
      kostka(k.x, k.y - (k.s === 'tal' && C.zach && !spok ? Math.abs(Math.sin(T * 3 + k.x0)) * 5 : 0), k.s === 'rek' ? 15 : 13);
    }
};

/* ===== strzałki sił i dłoń ===== */
export const strz = (x, y, dx, dy, k) => {
  const d = Math.hypot(dx, dy);
  if (d < 6) return;
  const a = Math.atan2(dy, dx),
    g = 11;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = k;
  c.strokeStyle = K.ink;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -5);
  c.lineTo(d - g, -5);
  c.lineTo(d - g, -g);
  c.lineTo(d + 5, 0);
  c.lineTo(d - g, g);
  c.lineTo(d - g, 5);
  c.lineTo(0, 5);
  c.closePath();
  c.stroke();
  c.fill();
  c.restore();
};
export const dlon = (x, y, a = 1) => {
  c.save();
  c.globalAlpha = a;
  c.translate(x, y);
  c.fillStyle = '#ffd9b8';
  c.strokeStyle = K.ink;
  c.lineWidth = 2.5;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-6, 22);
  c.lineTo(-6, 4);
  c.quadraticCurveTo(-6, -4, 1, -4);
  c.quadraticCurveTo(8, -4, 8, 4);
  c.lineTo(8, 20);
  c.quadraticCurveTo(24, 20, 24, 34);
  c.lineTo(24, 42);
  c.quadraticCurveTo(24, 56, 8, 56);
  c.lineTo(2, 56);
  c.quadraticCurveTo(-12, 56, -16, 42);
  c.lineTo(-20, 30);
  c.quadraticCurveTo(-18, 20, -6, 30);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = K.sk;
  c.beginPath();
  c.roundRect(-14, 54, 40, 22, 6);
  c.fill();
  c.stroke();
  c.restore();
};
const reka = { x: 0, y: 0, a: 0 };
// Dłoń płynie do celu; czas w ms.
export const reko = (x, y, ms = 500) =>
  new Promise((ok) => {
    if (!reka.a) {
      reka.x = W + 30;
      reka.y = 330;
    }
    const x0 = reka.x,
      y0 = reka.y;
    let t = 0;
    reka.a = 1;
    reka.f = (dt) => {
      t += dt * 1000;
      const q = Math.min(1, t / ms),
        e = q * q * (3 - 2 * q);
      reka.x = x0 + (x - x0) * e;
      reka.y = y0 + (y - y0) * e;
      if (q === 1) {
        reka.f = null;
        ok();
      }
    };
  });
export const rekaPrecz = () => {
  reka.a = 0;
  reka.f = null;
};

/* ===== sceny ===== */
export const wys = () => H;
export const wstrzas = (n) => {
  wst = n;
};
export const szer = () => W;
export const szklanka = (gest) => ({
  r: (dt) => {
    pracownia();
    krokM(dt);
    rysM();
    const cx = W / 2,
      k = M.k,
      m = M.m;
    if (M.sch) {
      // schemat: pomarańczowa pcha kartę, niebieska to pchnięcie monety, biała ciągnie w dół
      if ((k.on === 1 && Math.abs(k.v) > 30) || (k.on === 2 && Math.abs(k.v) > 700)) strz(cx + k.x + Math.sign(k.v) * (KP - 20), k.y - 34, Math.sign(k.v) * clamp(Math.abs(k.v) / 12, 24, 90), 0, K.or);
      if (m.on && Math.abs(m.v) > 4 && m.st !== 'szkl' && m.st !== 'stol') strz(cx + m.x, m.y - 26, Math.sign(m.v) * clamp(Math.abs(m.v) * 0.62, 12, 90), 0, K.sk);
      if (m.st === 'wpada') strz(cx + m.x + 34, m.y - 10, 0, 44, '#fff');
    }
    if (M.dl) dlon(cx + k.x + KP - 6, GY + 4);
    if (gest && M.zacheta && M.cel === null && !M.auto && k.on === 1 && !spok) {
      const q = (T % 1.8) / 1.8;
      dlon(cx + KP - 24 + q * 80, GY + 2, clamp(Math.sin(q * PI) * 1.3, 0, 1));
    }
  },
  oko: () => (M.m.on ? [W / 2 + M.m.x, M.m.y] : [W / 2, GY]),
  d: (p) => {
    if (gest && M.k.on === 1 && !M.auto && Math.abs(p.x - W / 2 - M.k.x) < KP + 24 && Math.abs(p.y - GY) < 60) {
      M.h = p.x - M.k.x;
      M.cel = M.k.x;
      M.os = [];
      M.zacheta = 0;
    }
  },
  m: (p) => {
    if (M.h !== null && M.k.on === 1) {
      M.cel = p.x - M.h;
      M.os.push([performance.now(), p.x]);
    }
  },
  u: () => {
    if (M.h !== null && M.k.on === 1 && M.cel !== null) {
      const o = M.os.filter((q) => performance.now() - q[0] < 90);
      if (o.length > 1) M.k.v = clamp((o.at(-1)[1] - o[0][1]) / Math.max(0.008, (o.at(-1)[0] - o[0][0]) / 1000), -2600, 2600);
      M.cel = null;
    }
    M.h = null;
  },
});
export const pchnij = (v) => {
  if (M.k.on === 1 && M.m.st === 'karta' && !M.auto) {
    M.k.x = 0;
    M.auto = v;
    M.zacheta = 0;
  }
};
export const busNowy = () => Object.assign(B, { d: 0, v: 0, a: 0, p: 0, pv: 0, n: 0 });
export const autobus = () => ({
  r: (dt) => {
    rysBus(dt);
    const cx = W / 2;
    if (Math.abs(B.pv) > 25) strz(cx + B.p, 196, Math.sign(B.pv) * clamp(Math.abs(B.pv) * 0.4, 14, 80), 0, K.sk);
    if (B.a) strz(cx, 92, Math.sign(B.a) * 70, 0, B.a < 0 ? '#ef4444' : K.mi);
  },
  oko: () => [W / 2 + B.p, 230],
});
export const Tr = {};
export const lakaNowa = () => Object.assign(Tr, { x: -20, v: 330, o: 0 });
export const laka = () => ({
  r: (dt) => {
    tlo('laka', () => {
      c.fillStyle = gr(0, 0, 0, 280, '#6fd6f2', '#e5f8fb');
      c.fillRect(0, 0, W, H);
      el(W * 0.82, 66, 30, 30, K.sun);
      el(W * 0.2, 330, W * 0.5, 100, '#7fd39b');
      el(W * 0.85, 340, W * 0.5, 110, '#5cc98f');
      c.fillStyle = '#3fae7b';
      c.fillRect(0, 290, W, H - 290);
      for (let i = 0; i < 5; i++) drzewo((i * 173 + 40) % W, 292, 0.9 + (i % 3) * 0.25);
    });
    if (Tr.x > 0) Tr.v = Math.max(0, Tr.v - 118 * dt);
    Tr.x += (Tr.v * dt * W) / 640;
    Tr.o += (Tr.v * dt) / 26;
    el(Tr.x + 8, 328, 28, 6, '#1d6b4a88');
    pilka(Tr.x, 302, 26, Tr.o);
    c.strokeStyle = '#2b8f60';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (let x = 6; x < W; x += 13) {
      const g = Math.abs(x - Tr.x) < 34 ? 12 * Math.sign(x - Tr.x || 1) : 0;
      c.beginPath();
      c.moveTo(x, 338);
      c.quadraticCurveTo(x + 2, 326, x + 5 + g + ((x * 7) % 5), 316 + ((x * 13) % 8));
      c.stroke();
    }
    if (Tr.v > 12) {
      strz(Tr.x - 6, 256, clamp(Tr.v * 0.3, 14, 100), 0, K.sk);
      strz(Tr.x + 44, 322, -44, 0, '#ef4444');
    }
  },
  oko: () => [Tr.x, 302],
});
export const kosNowy = () => Object.assign(P, { x: W * 0.42, y: H * 0.42, vx: 0, vy: 0, o: 0, t: [], h: 0, ile: 0 });
export const kosmos = () => ({
  r: (dt) => {
    rysKos(dt);
    const v = Math.hypot(P.vx, P.vy);
    if (v > 10 && !P.h) {
      P.ile += dt;
      strz(P.x + (P.vx / v) * 30, P.y + (P.vy / v) * 30, P.vx * 0.3, P.vy * 0.3, K.sk);
    }
  },
  ta: 'none',
  oko: () => [P.x, P.y],
  d: (p) => {
    if (Math.hypot(p.x - P.x, p.y - P.y) < 64) {
      P.h = 1;
      P.os = [];
      P.vx = P.vy = 0;
    }
  },
  m: (p) => {
    if (P.h) {
      P.x = p.x;
      P.y = p.y;
      P.os.push([performance.now(), p.x, p.y]);
    }
  },
  u: () => {
    if (!P.h) return;
    P.h = 0;
    const o = P.os.filter((q) => performance.now() - q[0] < 110);
    if (o.length > 1) {
      const t = Math.max(0.016, (o.at(-1)[0] - o[0][0]) / 1000);
      P.vx = clamp((o.at(-1)[1] - o[0][1]) / t, -420, 420);
      P.vy = clamp((o.at(-1)[2] - o[0][2]) / t, -420, 420);
    }
  },
});
export const wrzuc = (k) => {
  if (!k || k.s === 'woda' || k.s === 'nic') return;
  const z = zlewka();
  k.x = clamp(k.x, z.x - 52, z.x + 52);
  k.y = clamp(k.y, 150, 190);
  k.s = 'woda';
  k.c = 0;
  C.f = 1;
  D.plum();
  iskry(k.x, 150, 12, ['#8fe0f2', '#fff'], 200);
  C.zach = 0;
};
export const waga = (gest) => ({
  r: rysChem,
  ta: gest ? 'none' : 'pan-y',
  oko: () => (C.lu ? [C.lx, C.ly] : [zlewka().x, 200]),
  d: (p) => {
    if (!gest) return;
    C.jedz = 0;
    if (C.lu) {
      if (Math.hypot(p.x - C.lx, p.y - C.ly) < 95) C.h = [p.x - C.lx, p.y - C.ly];
      return;
    }
    C.h = C.ko.find((k) => k.s === 'tal' && Math.hypot(k.x - p.x, k.y - p.y) < 34) || null;
    if (C.h) {
      C.h.s = 'rek';
      D.klik();
    }
  },
  m: (p) => {
    const z = zlewka();
    if (C.lu) {
      if (C.h) {
        C.lx = clamp(p.x - C.h[0], 40, W - 40);
        C.ly = clamp(p.y - C.h[1], 50, 300);
      }
      return;
    }
    if (C.h) {
      C.h.x = p.x;
      C.h.y = p.y;
    } else if (gest && p.na && Math.abs(p.x - z.x) < 76 && p.y > 150 && p.y < 262) {
      for (const q of [...C.cu, ...C.wo])
        if (Math.hypot(q.x - p.x, q.y - p.y) < 34) {
          q.vx = p.dx * 9;
          q.vy = p.dy * 9;
        }
      C.f = Math.min(1, C.f + 0.06);
    }
  },
  u: () => {
    const k = C.h,
      z = zlewka();
    if (k && !C.lu) {
      if (Math.abs(k.x - z.x) < z.r && k.y < 262) wrzuc(k);
      else k.s = 'tal';
    }
    C.h = null;
  },
  prz: (dx) => {
    for (const q of [...C.ko, ...C.cu, ...C.wo]) q.x += dx;
    for (const k of C.ko) k.x0 += dx;
    C.lx += dx;
  },
});
/* klocki 1, 2, 4, 8 */
export const N = {};
const MK = { 1: K.pi, 2: K.mi, 4: K.or, 8: K.sk },
  U = 16.5,
  NR = [1, 2, 4, 8];
const polka = (n) => W / 2 - 172 + NR.indexOf(n) * 68,
  wieza = () => W / 2 + 136;
export const klNowe = () => {
  N.k = {};
  for (const n of NR) N.k[n] = { x: polka(n), y: -30 * n, na: 0, ld: 0 };
  N.s = 0;
  N.cel = 0;
};
const klocek = (x, y, n) => {
  const h = n * U;
  rr(x - 30, y - h, 60, h - 2, 7, MK[n]);
  c.fillStyle = '#0b2b3626';
  c.fillRect(x + 19, y - h + 3, 8, h - 8);
  c.fillStyle = '#ffffff77';
  for (let i = 1; i < n; i++) c.fillRect(x - 26, y - i * U - 1.5, 52, 1.6);
  c.fillStyle = K.ink;
  c.font = `800 ${n === 1 ? 15 : 24}px Nunito,sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(n, x, y - h / 2);
  c.textBaseline = 'alphabetic';
};
export const klocki = (gest) => ({
  r: (dt) => {
    tlo('mat', () => {
      c.fillStyle = gr(0, 0, 0, H, '#17657d', '#0e4a5c');
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#ffffff12';
      c.lineWidth = 1;
      for (let x = (W / 2) % 34; x < W; x += 34) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, H);
        c.stroke();
      }
      for (let y = 16; y < H; y += 34) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      c.fillStyle = K.ink;
      c.fillRect(0, 362, W, H - 362);
    });
    const w = wieza();
    let h = 0;
    rr(w - 46, 356, 92, 10, 5, K.sun);
    for (const n of [8, 4, 2, 1]) {
      const k = N.k[n],
        tx = k.na ? w : polka(n),
        ty = k.na ? 356 - h * U : 360;
      if (k.na) h += n;
      const e = spok ? 1 : Math.min(1, dt * 10);
      k.x += (tx - k.x) * e;
      k.y += (ty - k.y) * e;
      if (k.na && !k.ld && Math.abs(k.y - ty) < 4 && Math.abs(k.x - tx) < 4) {
        k.ld = 1;
        D.buch();
        iskry(k.x, k.y, 8, [MK[n], '#fff'], 160);
      }
      klocek(k.x, k.y, n);
    }
    N.s += (h - N.s) * Math.min(1, dt * 12);
    N.h = h;
    c.textAlign = 'center';
    c.font = '800 58px Nunito,sans-serif';
    c.fillStyle = N.cel && h === N.cel ? K.mi : '#fff';
    c.fillText(Math.round(N.s), w, 344 - N.s * U);
    if (N.cel) {
      c.font = '800 96px Nunito,sans-serif';
      c.fillStyle = h === N.cel ? K.mi : '#ffffff40';
      c.fillText(N.cel, W / 2 - 70, 150);
    }
  },
  oko: () => [wieza(), 200],
  d: (p) => {
    if (gest) {
      const n = NR.find((q) => Math.abs(p.x - N.k[q].x) < 34 && p.y < N.k[q].y + 8 && p.y > N.k[q].y - Math.max(q * U, 30));
      if (n) gest(n);
    }
  },
});

/* ===== płótno ===== */
export const scena = (s) => {
  sc = s;
  cz = [];
  wolno = 1;
  cv.style.touchAction = s.ta || 'pan-y';
};
let warunki = [];
export const kiedy = (f) =>
  new Promise((ok) => {
    warunki.push([f, ok]);
  });
// Uruchamia pętlę. Zwraca funkcję, która ją zatrzymuje.
export function plotno(el2, { stoi, patrzNa }) {
  cv = el2;
  c = cv.getContext('2d');
  warunki = [];
  sc = null;
  rekaPrecz();
  const miar = () => {
    const w = cv.clientWidth,
      h = cv.clientHeight,
      d = Math.min(2, devicePixelRatio || 1),
      byl = W;
    if (!w || !h) return;
    W = Math.max(400, (w / h) * 400);
    S = (w * d) / W;
    H = (h * d) / S;
    cv.width = w * d;
    cv.height = h * d;
    tla = {};
    if (sc && Math.abs(W - byl) > 1) sc.prz?.((W - byl) / 2);
  };
  miar();
  const ro = new ResizeObserver(miar);
  ro.observe(cv);
  const poz = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.x) / r.width) * W, y: ((e.clientY - r.y) / r.height) * H, na: e.buttons > 0 };
  };
  let ost = null,
    zyje = true,
    po = performance.now();
  cv.onpointerdown = (e) => {
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {
      /* stary dotyk */
    }
    ost = poz(e);
    sc?.d?.(ost);
  };
  cv.onpointermove = (e) => {
    const p = poz(e);
    p.dx = ost ? p.x - ost.x : 0;
    p.dy = ost ? p.y - ost.y : 0;
    ost = p;
    sc?.m?.(p);
  };
  cv.onpointerup = cv.onpointercancel = () => sc?.u?.();
  const petla = (t) => {
    if (!zyje) return;
    const dt = Math.min(0.033, (t - po) / 1000);
    po = t;
    if (sc && dt > 0 && !stoi()) {
      T += dt;
      wst *= Math.exp(-9 * dt);
      c.setTransform(S, 0, 0, S, 0, 0);
      c.save();
      if (wst > 0.2 && !spok) c.translate(rnd(-wst, wst), rnd(-wst, wst));
      sc.r(dt * wolno, c, W, H);
      rysCz(dt);
      reka.f?.(dt);
      if (reka.a) dlon(reka.x, reka.y);
      c.restore();
      const o = sc.oko?.();
      if (o) {
        const r = cv.getBoundingClientRect();
        patrzNa(r.x + (o[0] / W) * r.width, r.y + (o[1] / H) * r.height);
      }
      const gotowe = warunki.filter(([f]) => f());
      warunki = warunki.filter((q) => !gotowe.includes(q));
      gotowe.forEach(([, ok]) => ok());
    }
    requestAnimationFrame(petla);
  };
  requestAnimationFrame(petla);
  return () => {
    zyje = false;
    ro.disconnect();
  };
}
