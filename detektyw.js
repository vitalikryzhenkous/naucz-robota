// Detektyw: fałszywa moneta i obraz Aleboba. Jedna zasada: skreśl to, co niemożliwe, zostanie prawda.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, mon, napis } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, chmurka, pokoj, trawa, stol } from './historie.js';
import { pisz } from './matma.js';
import { rowno, zwaz, skresl } from './podejrzane.js';
const { K, clamp } = S;
const PI = Math.PI;
const teraz = () => performance.now() / 1000;
const zwierz = (n) => Object.assign(new Image(), { src: `img/${n}.svg` });
// Kształt ze ścieżki SVG, z obrysem jak w całej grze.
const fig = (c, d, k, w = 4, ob = K.ink) => {
  const p = new Path2D(d);
  if (k) {
    c.fillStyle = k;
    c.fill(p);
  }
  if (w) {
    c.strokeStyle = ob;
    c.lineWidth = w;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(p);
  }
};
const w = (c, [x, y, s = 1], f, o = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  f();
  c.restore();
};

/* ===== Fałszywa moneta ===== */
const F = { m: [], prz: 0, cel: 0, zn: 0, ile: 0, stop: 1 };
const R = 17;
const monety = (n, waz) => Object.assign(F, { m: Array.from({ length: n }, () => ({ g: 0, x: S.szer() / 2, y: 420, out: 0 })), prz: 0, cel: 0, zn: 0, ile: waz, stop: 1, zlapana: null });
const ramie = () => Math.min(140, S.szer() / 2 - 78);
const szalka = (g) => {
  const s = g === 1 ? -1 : 1;
  return [S.szer() / 2 + s * ramie(), 206 - s * F.prz * 34];
};
const miejsce = (i) => {
  const { g } = F.m[i];
  if (!g) {
    const n = F.m.length,
      od = Math.min(52, (S.szer() - 50) / Math.max(n, 1));
    return [S.szer() / 2 + (i - (n - 1) / 2) * od, 348];
  }
  const j = F.m.slice(0, i).filter((x) => x.g === g).length,
    [x, y] = szalka(g);
  return [x + ((j % 3) - 1) * 35, y - 13 - Math.floor(j / 3) * 27];
};
const moneta = (c, x, y, r, n, { out = 0, zla = 0 } = {}) => {
  c.globalAlpha = out ? 0.42 : 1;
  S.el(x, y, r, r, zla ? '#7a3d1c' : '#8a5f05');
  S.el(x, y, r - 3, r - 3, zla ? '#f59e8b' : K.sun);
  c.globalAlpha = out ? 0.5 : 1;
  c.font = `800 ${r}px Nunito,sans-serif`;
  c.textAlign = 'center';
  c.fillStyle = '#5a3a00';
  c.fillText(n, x, y + r * 0.36);
  c.globalAlpha = 1;
  if (out) kreska(c, '#ef4444', 4, [x - r * 0.7, y + r * 0.7], [x + r * 0.7, y - r * 0.7]);
};
const wagaRys = (c, x, y, a, s, prz) => {
  S.wiel(K.or, [x - 9 * s, y], [x + 9 * s, y], [x + 17 * s, y + 214 * s], [x - 17 * s, y + 214 * s]);
  S.rr(x - 74 * s, y + 208 * s, 148 * s, 16 * s, 8 * s, K.ink);
  const kon = [-1, 1].map((q) => [x + q * a, y - q * prz * 34 * s]);
  kreska(c, K.ca, 11 * s, ...kon);
  S.el(x, y, 13 * s, 13 * s, K.sun);
  for (const [px, py] of kon) {
    const d = 124 * s;
    kreska(c, '#d8f0f5', 3 * s, [px - 58 * s, py + d], [px, py], [px + 58 * s, py + d]);
    c.fillStyle = K.sk;
    c.beginPath();
    c.ellipse(px, py + d, 64 * s, 22 * s, 0, 0, PI);
    c.fill();
  }
};
const ZNAK = ['=', '↑', '↑'];
const monetaScena = (gest) => ({
  r: (dt, c, W, H) => {
    S.pracownia();
    S.rr(0, 324, W, H, 0, '#a86c42');
    S.rr(0, 324, W, 7, 0, '#d9824a');
    F.prz += (F.cel - F.prz) * Math.min(1, dt * 5);
    wagaRys(c, W / 2, 82, ramie(), 1, F.prz);
    if (F.zn) {
      const g = F.wynik;
      if (g) pisz(c, ZNAK[g], szalka(g)[0], 34, 46, K.mi);
      else pisz(c, ZNAK[0], W / 2, 36, 52, K.mi);
    }
    // ile ważeń zostało
    if (F.ile) S.rr(6, 8, 6 + F.ile * 50, 48, 12, '#0b2b36cc');
    for (let i = 0; i < F.ile; i++) wagaRys(c, 34 + i * 50, 18, 13, 0.16, 0);
    F.m.forEach((m, i) => {
      const [x, y] = miejsce(i),
        q = Math.min(1, dt * 9);
      m.x += (x - m.x) * q;
      m.y += (y - m.y) * q;
      const dr = F.zlapana === i ? Math.sin(teraz() * 9) * 4 : 0;
      moneta(c, m.x, m.y + dr, F.zlapana === i ? R + 5 : R, i + 1, { out: m.out, zla: F.zlapana === i });
    });
  },
  oko: () => [S.szer() / 2, 200],
  d: (p) => {
    if (!gest || F.stop) return;
    const o = F.m.map((m, i) => [Math.hypot(m.x - p.x, m.y - p.y), i]).sort((a, b) => a[0] - b[0])[0];
    if (o && o[0] < 27) gest(o[1]);
  },
});
const wazenie = async (L, wynik) => {
  F.stop = 1;
  D.skan();
  // waga chwilę się waha, zanim pokaże
  for (const q of [0.35, -0.3, 0.16]) {
    F.cel = q;
    await L.sleep(230);
  }
  F.wynik = wynik;
  F.cel = [0, -1, 1][wynik];
  F.ile--;
  await L.sleep(700);
  F.zn = 1;
  (wynik ? D.plum : D.dobrze)();
  await L.sleep(400);
};
const naStol = () => {
  F.zn = F.cel = 0;
  F.m.forEach((m) => { m.g = 0; });
};
const M3 = (x, y, k = K.sun) => [0, 1, 2].map((i) => mon(x + i * 17, y, 9).replace('#ffc92e', k)).join('');
const WAG = (s) => str('M60 14v58M40 78h40', '#ff7b3a') + str(`M22 ${20 + s * 9} 98 ${20 - s * 9}`) + str(`M8 ${50 + s * 9}h32M80 ${50 - s * 9}h32`, '#1fa2cc');
const GDZIE = ['Na stole', 'Lewa szalka', 'Prawa szalka'];
const KUPKI = [
  rys(M3(43, 40) + '<rect x="28" y="22" width="64" height="38" rx="10" fill="none" stroke="#0b2b36" stroke-width="3" stroke-dasharray="7 6"/>'),
  rys(WAG(0) + M3(7, 42) + str('M24 84v-20m-7 7 7-7 7 7', '#ef4444')),
  rys(WAG(0) + M3(79, 42) + str('M96 84v-20m-7 7 7-7 7 7', '#ef4444')),
];

async function falszywa(L, wy) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, kroki, krok, wybor, palec } = L;
  // pokaz: trzy monety i jedno ważenie
  monety(3, 1);
  S.scena(monetaScena());
  await say('d3_1');
  let t = say('d3_2');
  await sleep(400);
  F.m[0].g = 1;
  D.klik();
  await sleep(700);
  F.m[1].g = 2;
  D.klik();
  await sleep(800);
  await wazenie(L, 0);
  await t;
  skresl(F.m, 0);
  F.zlapana = 2;
  await say('d3_3');
  await sleep(700);
  pasek(0.12);
  // w środku: waga zna trzy odpowiedzi
  const T = { t: 0 };
  S.scena({
    r: (dt, c, W, H) => {
      S.pracownia();
      T.t += dt;
      S.rr(0, 324, W, H, 0, '#a86c42');
      const o = Math.min(200, W / 3.1);
      [-1, 0, 1].forEach((q, i) => {
        const j = lin(T.t, 0.4 + i * 1.1, 1 + i * 1.1);
        if (!j) return;
        const x = W / 2 + q * o;
        wagaRys(c, x, 150, 40, 0.42, q * gladko(j) * 1.5);
        pisz(c, i + 1, x, 92, 40, [K.pi, K.sun, K.mi][i]);
      });
    },
    oko: () => [S.szer() / 2, 200],
  });
  await Promise.all([say('d3_jak'), sleep(4200)]);
  pasek(0.2);
  // zakład: dziewięć monet, waga stoi równo
  monety(9, 1);
  S.scena(monetaScena());
  F.m.forEach((m, i) => { m.g = [1, 2, 0][Math.floor(i / 3)]; });
  t = say('d3_4');
  await sleep(1300);
  await wazenie(L, 0);
  await t;
  const traf = await zaklad('d3_q', [1, 2, 0].map((i) => KUPKI[i]), [1, 2, 0].map((i) => GDZIE[i]), 2);
  skresl(F.m, 0);
  D.buch();
  await werdykt(traf);
  await say('d3_5');
  // sam: najpierw trzy monety, potem dziewięć
  for (const [n, waz] of [
    [3, 1],
    [9, 2],
  ]) {
    pasek(n === 3 ? 0.35 : 0.5);
    let raz = 0,
      dobrze = 0;
    while (!dobrze) {
      monety(n, waz);
      S.scena(monetaScena((i) => {
        const m = F.m[i];
        m.g = (m.g + 1) % 3;
        F.zn = F.cel = 0;
        D.klik();
      }));
      const KROKI = [rys(M3(43, 20) + str('M34 34 20 58m-1-11 1 11 10-5M86 34l14 24m1-11-1 11-10-5', '#ff7b3a')), rys(WAG(1))];
      const zwazB = `<button class="btn go" data-v="waz">Zważ!</button>`;
      if (raz) cel('d3_jeszcze');
      else cel(n === 3 ? 'd3_6' : 'd3_7');
      while (F.ile) {
        kroki(KROKI);
        przyciski(zwazB);
        F.stop = 0;
        let v = await wybor();
        while (!rowno(F.m)) {
          D.niewiem();
          say('d3_tyle');
          v = await wybor();
        }
        przyciski('');
        krok(1);
        const wynik = zwaz(F.m);
        await wazenie(L, wynik);
        kroki(null);
        // dziecko samo mówi, gdzie szukać dalej; dopiero wtedy reszta jest skreślona
        przyciski([1, 0, 2].map((g) => `<button class="odp" data-v="${g}" aria-label="${GDZIE[g]}">${KUPKI[g]}</button>`).join(''));
        cel('d3_gdzie');
        v = await wybor();
        while (+v !== wynik) {
          D.niewiem();
          L.akc.querySelector(`[data-v="${v}"]`).disabled = true;
          say('d3_nie');
          v = await wybor();
        }
        przyciski('');
        skresl(F.m, wynik);
        D.buch();
        const zostalo = F.m.filter((m) => !m.out).length;
        await sleep(500);
        naStol();
        if (zostalo === 1) {
          dobrze = 1;
          F.ile = 0;
          F.zlapana = F.m.findIndex((m) => !m.out);
        } else if (F.ile) cel('d3_dalej');
        await sleep(600);
      }
      if (!dobrze) {
        raz++;
        kroki(null);
        mina('mysli');
        await say('d3_za');
        mina();
      }
    }
    if (n === 9) wy.podejscia = raz + 1;
    kroki(null);
    S.konfetti();
    mina('happy');
    await say(n === 3 ? 'd3_tak' : 'd3_tak2');
    mina();
  }
  klik(null);
  // trudniej: plan Aleboba cztery na cztery
  pasek(0.72);
  monety(9, 2);
  S.scena(monetaScena());
  mina('oczko');
  t = say('d3_rob');
  F.m.forEach((m, i) => { m.g = i < 4 ? 1 : i < 8 ? 2 : 0; });
  await t;
  mina();
  await wazenie(L, 1);
  skresl(F.m, 1);
  await sleep(500);
  L.zadanie('d3_robq');
  przyciski('<button class="btn" data-v="tak"><img src="img/check-mark-button.svg" alt="">Uda się</button><button class="btn" data-v="nie"><img src="img/cross-mark.svg" alt="">Nie uda się</button>');
  const mial = (await L.ask('d3_robq')) === 'nie';
  przyciski('');
  // sprawdzamy na wadze: dwie na dwie i dalej dwie podejrzane
  F.zn = F.cel = 0;
  F.m.forEach((m, i) => { m.g = i < 2 ? 1 : i < 4 ? 2 : 0; });
  await sleep(900);
  await wazenie(L, 2);
  skresl(F.m, 2);
  await say('d3_robw');
  mina(mial ? 'happy' : 'zez');
  if (mial) S.konfetti();
  await say('d3_robok');
  mina();
  await koniec('d3_zas', 'd3_zyc', DOM_M, false, rekawiczka);
}
const WOR = (x) => `<path d="M${x} 44q-4 32 14 32t14-32z" fill="#c4a5ff" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/>`;
const DOM_M = [
  rys(M3(24, 30) + M3(24, 48) + M3(24, 66) + napis('9', 100, 60, 34)),
  rys(str('M60 6v12M22 28 60 18l38 10') + str('M26 28v16M94 28v16', '#6f929c') + WOR(12) + WOR(80)),
  rys(M3(10, 45) + M3(68, 45) + str('M6 62 58 28', '#ef4444') + napis('?', 93, 32, 26)),
];
/* z życia: rękawiczka jest tam, gdzie jeszcze nie sprawdzono */
const rekawiczka = () => {
  let t = 0;
  const byl = new Set();
  return {
    r: (dt, c, W, H) => {
      t += dt;
      pokoj('det-rek', W, H, '#7fb8c9');
      const o = Math.min(150, W / 3.2);
      for (const i of [0, 1, 2]) {
        const x = W / 2 + (i - 1) * o,
          q = gladko(lin(t, 0.6 + i * 1.3, 1.1 + i * 1.3));
        if (q > 0.5 && !byl.has(i)) {
          byl.add(i);
          (i === 2 ? D.dobrze : D.klik)();
          if (i === 2) S.iskry(x, 220, 20);
        }
        S.rr(x - 46, 236, 92, 78, 8, ['#e2603a', '#8b5cf6', '#1fa2cc'][i]);
        if (i === 2 && q > 0) {
          const y = 240 - q * 46;
          S.rr(x - 17, y - 22, 34, 44, 13, K.pi);
          S.rr(x + 10, y - 10, 20, 15, 7, K.pi);
          S.rr(x - 18, y + 16, 36, 12, 5, '#fff');
          S.rr(x - 46, 246, 92, 68, 8, '#1fa2cc');
        }
        c.save();
        c.translate(x - 50, 236);
        c.rotate(-q * 1.1);
        S.rr(0, -12, 100, 14, 5, K.ink);
        c.restore();
        if (q === 1 && i < 2) kreska(c, '#ef4444', 9, [x - 26, 300], [x + 26, 252]);
      }
    },
    oko: () => [S.szer() / 2 + 120, 230],
  };
};

/* ===== Alebob maluje ===== */
// q[k]: 0 to pomyłka, 1 to świat, jaki jest naprawdę; pomiędzy obraz się poprawia.
const O = { q: {}, jest: [] };
const wez = (k) => gladko(clamp(O.q[k] ?? 0, 0, 1));
const rosnie = (dt) => { for (const k of O.jest) O.q[k] = Math.min(1, (O.q[k] ?? 0) + dt * 1.1); };
const kolko = (c, [x, y, r], n) => {
  c.globalAlpha = 0.9;
  c.strokeStyle = K.sun;
  c.lineWidth = 5;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.stroke();
  c.globalAlpha = 1;
  const a = x + r * 0.72,
    b = Math.max(13, y - r * 0.72);
  S.el(a, b, 12, 12, K.ink);
  S.el(a, b, 10, 10, K.sun);
  c.font = '800 14px Nunito,sans-serif';
  c.textAlign = 'center';
  c.fillStyle = K.ink;
  c.fillText(n, a, b + 5);
};
let slon, mysz;
const lakaXY = (W, H) =>
  W < 560
    ? { s: [54, 52, 0.8], t: [112, 176, 0.66], d: [274, 160, 0.68], h: [108, H - 142, 0.72], l: [282, H - 122, 0.68], st: [112, H - 22, 0.7], hy: 158 }
    : (() => {
        const s = W < 820 ? 0.76 : 1;
        return { s: [W * 0.085, 64, s], t: [W * 0.36, 205, s], d: [W * 0.56, 192, s * 0.95], h: [W * 0.157, 330, s], l: [W * 0.81, 258, s], st: [W * 0.53, 372, s * 0.92], hy: 170 };
      })();
const lodka = (c, f) => {
  kreska(c, K.ink, 5, [0, 0], [0, -74]);
  c.save();
  c.scale(Math.abs(f) < 0.05 ? 0.05 : f, 1);
  fig(c, 'M5-70 46-10H5z', K.ca);
  c.restore();
  fig(c, 'M-42 0h84l-14 22h-56z', '#e2603a');
};
const drzewko = (c, cien, dl = 1) => {
  c.save();
  c.scale(cien * dl, 1);
  fig(c, 'M-2 0q60 6 108 34-18 14-52 6-40-14-66-40z', '#1f5f3a77', 0);
  c.restore();
  fig(c, 'M-10 4q4-50 0-70h20q-4 20 0 70z', '#8a5320');
  fig(c, 'M0-150q44 0 44 38 14 40-30 44-40 8-54-14-24-34 0-50 8-20 40-18z', '#2f9e58');
  for (const [a, b] of [[-14, -104], [20, -120], [16, -86]]) S.el(a, b, 7, 7, '#ef4444');
};
const slonce = (c) => {
  for (let i = 0; i < 10; i++) {
    c.save();
    c.rotate((i * PI) / 5 + teraz() * 0.2);
    kreska(c, '#ff9a2e', 7, [0, -44], [0, -56]);
    c.restore();
  }
  S.el(0, 0, 36, 36, '#ff9a2e');
  S.el(0, 0, 32, 32, K.sun);
};
const lemoniada = (c, q) => {
  fig(c, 'M-26-88h52l-6 84h-40z', '#effbfd', 0);
  fig(c, 'M-23-66h46l-5 59h-36z', '#ffd34d', 0);
  for (const [a, o] of [[-9, -0.1], [10, 0.15]]) {
    c.save();
    c.translate(a, -17 - q * 50 + Math.sin(teraz() * 3 + a) * 1.5 * q);
    c.rotate(o);
    S.rr(-9, -9, 18, 18, 4, '#8fb6c2');
    S.rr(-7, -7, 14, 14, 3, '#fff');
    c.restore();
  }
  kreska(c, '#ef4444', 6, [12, -60], [30, -112]);
  fig(c, 'M-26-88h52l-6 84h-40z', null, 4, '#1f7a93');
};
const laka = (gest) => ({
  cele: () => {
    const p = lakaXY(S.szer(), S.wys()),
      z = (k, x, y, r) => [p[k][0] + x * p[k][2], p[k][1] + y * p[k][2], r * p[k][2]];
    return { cien: z('t', -62, 24, 44), hust: z('h', 0, -50, 92), dym: z('d', -6, -112, 82), odb: z('l', 0, 46, 48), lod: z('st', 0, -44, 52) };
  },
  r: (dt, c, W, H) => {
    rosnie(dt);
    const p = lakaXY(W, H),
      t = teraz(),
      hy = p.hy;
    S.wiel(S.gr(0, 0, 0, hy + 20, '#7cd3ee', '#d9f4f6'), [0, 0], [W, 0], [W, H], [0, H]);
    fig(c, `M0 ${hy}q${W * 0.15}-44 ${W * 0.32}-12t${W * 0.33}-14 ${W * 0.35} 10v60H0z`, '#9bd3a5', 0);
    S.rr(0, hy, W, H, 0, '#6cc07a');
    chmurka(c, W < 560 ? 180 : W * 0.74, 38, 15);
    w(c, p.s, () => slonce(c));
    w(c, p.t, () => drzewko(c, -1 + 2 * wez('cien')));
    w(c, p.d, () => {
      fig(c, 'M52 0q42 6 86 22-8 10-34 8L-30 6z', '#1f5f3a55', 0);
      S.rr(22, -114, 18, 40, 0, '#a8503a');
      fig(c, 'M22-114h18v34h-18z', '#a8503a');
      fig(c, 'M-54-62h108v66h-108z', '#fff0d2');
      fig(c, 'M-68-60 0-108l68 48z', '#e2603a');
      fig(c, 'M-12-36h24v40h-24z', '#8a5320');
      fig(c, 'M-44-44h20v20h-20z', '#7cd3ee', 3);
      kreska(c, K.ink, 5, [-58, 4], [-58, -136]);
      // flaga: wiatr odwraca ją w stronę dymu
      const f = -1 + 2 * wez('dym'),
        fa = (x) => Math.sin(t * 5 - x / 14) * 4;
      c.save();
      c.translate(-58, 0);
      c.scale(Math.abs(f) < 0.06 ? 0.06 : f, 1);
      fig(c, `M2-134Q20 ${-140 + fa(20)} 38 ${-134 + fa(38)}T72 ${-134 + fa(72)}V${-104 + fa(72)}Q52 ${-98 + fa(52)} 38 ${-104 + fa(38)}T2-104z`, K.pi);
      c.restore();
      for (let i = 0; i < 4; i++) {
        const q = (t * 0.28 + i / 4) % 1;
        c.globalAlpha = Math.min(1, (1 - q) * 2.2);
        S.el(34 + q * 74, -122 - q * 34, 7 + q * 11, 7 + q * 11, '#8fb6c2');
        S.el(34 + q * 74, -122 - q * 34, 5 + q * 11, 5 + q * 11, '#eef4f5');
        c.globalAlpha = 1;
      }
    });
    w(c, p.l, () => {
      S.el(0, 34, 160, 66, '#e8d9a4');
      S.el(0, 34, 151, 57, '#3fb0d6');
      const b = Math.sin(t * 1.6) * 2;
      c.save();
      c.globalAlpha = 0.5;
      c.translate(0, 34 - b);
      c.scale(1, -0.72);
      lodka(c, -1 + 2 * wez('odb'));
      c.restore();
      c.save();
      c.translate(0, b);
      lodka(c, 1);
      c.restore();
      for (const [a, d, l] of [[-120, 40, 34], [70, 64, 40], [-70, 74, 30]]) kreska(c, '#d9f4f6', 4, [a + Math.sin(t + a) * 6, d], [a + l + Math.sin(t + a) * 6, d]);
    });
    w(c, p.h, () => {
      S.el(4, 4, 104, 11, '#1f5f3a66');
      const o = -0.27 + 0.54 * wez('hust');
      fig(c, 'M-18 0 0-34 18 0z', K.sun);
      c.save();
      c.translate(0, -36);
      c.rotate(o);
      kreska(c, '#e2603a', 12, [-98, 0], [98, 0]);
      for (const [o, x, y, b] of [[mysz, -110, -40, 36], [slon, 30, -88, 86]]) if (o?.naturalWidth) c.drawImage(o, x, y, b, b);
      c.restore();
    });
    w(c, p.st, () => {
      S.el(6, 24, 86, 9, '#1f5f3a66');
      for (const a of [-54, 54]) kreska(c, '#8a5320', 9, [a, 6], [a, 24]);
      fig(c, 'M-78-4h156v13h-156z', '#c98a5a');
      lemoniada(c, wez('lod'));
    });
    O.jest.forEach((k, i) => { if ((O.q[k] ?? 0) < 1) kolko(c, sceny1.cele()[k], i + 1); });
  },
  oko: () => [S.szer() / 2, 210],
  d: (q) => gest?.(q),
});
const sceny1 = laka();
// Drugi obraz: wieczór w pokoju.
const pokXY = (W, H) =>
  W < 560
    ? { ok: [24, 26, 0.8], sw: [222, H - 88, 0.95], bu: [318, H - 88, 0.9], st: H - 88 }
    : { ok: [W * 0.09, 30, 1.12], sw: [W * 0.52, 316, 1.1], bu: [W * 0.74, 316, 1.1], st: 316 };
const gwiazda = (c, x, y, r) => {
  c.fillStyle = K.sun;
  c.beginPath();
  for (let i = 0; i < 10; i++) c.lineTo(x + Math.sin((i * PI) / 5) * (i % 2 ? r * 0.45 : r), y - Math.cos((i * PI) / 5) * (i % 2 ? r * 0.45 : r));
  c.fill();
};
const wieczor = (gest) => ({
  cele: () => {
    const p = pokXY(S.szer(), S.wys()),
      z = (k, x, y, r) => [p[k][0] + x * p[k][2], p[k][1] + y * p[k][2], r * p[k][2]];
    return { gwi: z('ok', 142, 66, 38), sop: z('ok', 100, 178, 40), plom: z('sw', 0, -100, 34), but: z('bu', 4, -52, 56) };
  },
  r: (dt, c, W, H) => {
    rosnie(dt);
    const p = pokXY(W, H),
      t = teraz();
    S.wiel('#5b4a8a', [0, 0], [W, 0], [W, H], [0, H]);
    for (let x = 14; x < W; x += 44) S.rr(x, 0, 12, H, 0, '#ffffff0e');
    w(c, p.ok, () => {
      S.rr(-10, -10, 220, 220, 10, '#fdfcf7');
      c.save();
      c.beginPath();
      c.rect(0, 0, 200, 196);
      c.clip();
      S.rr(0, 0, 200, 200, 0, '#132a52');
      for (const [a, b] of [[24, 30], [58, 84], [84, 26], [30, 120], [178, 128]]) gwiazda(c, a, b, 5 + Math.sin(t * 2 + a) * 0.8);
      S.el(60, 214, 120, 40, '#e8f3f8');
      S.el(170, 218, 90, 40, '#d3e6ef');
      // księżyc: ciemna część też tam jest i zasłania gwiazdy
      S.el(134, 62, 34, 34, '#22407a');
      c.save();
      c.beginPath();
      c.arc(134, 62, 34, 0, 7);
      c.clip();
      S.el(134, 62, 34, 34, '#ffe9a0');
      S.el(148, 60, 33, 35, '#22407a');
      c.restore();
      const q = wez('gwi');
      gwiazda(c, 146 - q * 60, 64 - q * 4, 9);
      // sople na parapecie rosną w górę; poprawione wiszą u góry okna
      const so = wez('sop');
      for (const [i, h] of [30, 44, 24, 38].entries()) {
        const x = 70 + i * 20;
        if (so < 0.5) S.wiel('#bfe6f5', [x - 7, 196], [x + 7, 196], [x, 196 - h * (1 - so * 2)]);
        else S.wiel('#bfe6f5', [x - 7, 0], [x + 7, 0], [x, h * (so * 2 - 1) * 0.7]);
      }
      c.restore();
      S.rr(96, 0, 7, 40, 0, '#fdfcf7');
      S.rr(96, 100, 7, 96, 0, '#fdfcf7');
      S.rr(0, 104, 200, 7, 0, '#fdfcf7');
      S.rr(-20, 196, 240, 16, 5, '#e3d9c6');
    });
    S.rr(0, p.st, W, H, 0, '#a86c42');
    S.rr(0, p.st, W, 9, 0, '#d9824a');
    w(c, p.sw, () => {
      S.el(0, 0, 40, 9, '#e8eef0');
      S.rr(-14, -72, 28, 72, 4, '#fff4df');
      kreska(c, K.ink, 3, [0, -72], [0, -80]);
      const f = 1 - 2 * wez('plom');
      S.el(0, -96, 40, 40, '#ffe9a022');
      c.save();
      c.translate(0, -96);
      c.scale(1 + Math.sin(t * 11) * 0.05, Math.abs(f) < 0.05 ? 0.05 : f);
      fig(c, 'M0 34q21-27 13-41-13-12-26 0-8 14 13 41z', '#ffb52e', 3, K.or);
      fig(c, 'M0 20q9-14 6-20-6-6-12 0-3 6 6 20z', '#fff3a8', 0);
      c.restore();
    });
    w(c, p.bu, () => {
      S.rr(20, -26, 62, 13, 3, '#e2603a');
      S.rr(14, -13, 72, 13, 3, '#2f9e58');
      // butelka oparta na książkach: woda musi leżeć płasko
      const o = 0.62,
        q = wez('but');
      c.save();
      c.translate(-30, -18);
      c.rotate(PI / 2 - o);
      const d = new Path2D('M-22 0q-4 0-4-6v-62q0-16 14-22v-22h24v22q14 6 14 22v62q0 6-4 6z');
      c.save();
      c.clip(d);
      S.rr(-60, -140, 120, 150, 0, '#e6f8fc');
      c.translate(0, -46);
      c.rotate(-(PI / 2 - o) * q + Math.sin(t * 2) * 0.02);
      S.rr(-140, 0, 280, 160, 0, '#4fc0e0');
      c.restore();
      c.strokeStyle = '#1f7a93';
      c.lineWidth = 4;
      c.stroke(d);
      S.rr(-14, -122, 28, 12, 4, K.or);
      c.restore();
    });
    O.jest.forEach((k, i) => { if ((O.q[k] ?? 0) < 1) kolko(c, sceny2.cele()[k], i + 1); });
  },
  oko: () => [S.szer() / 2, 210],
  d: (q) => gest?.(q),
});
const sceny2 = wieczor();

/* odpowiedzi: jak jest naprawdę i jak namalował Alebob */
const SL = (x) => `<circle cx="${x}" cy="18" r="11" fill="#ffc92e" stroke="#ff9a2e" stroke-width="3"/>`;
const DRZ = '<path d="M57 72V48h6v24z" fill="#8a5320" stroke="#0b2b36" stroke-width="2"/><circle cx="60" cy="36" r="17" fill="#2f9e58" stroke="#0b2b36" stroke-width="3"/>';
const CIEN = (f) => `<path d="M60 72h${f * 44}l${f * 4} 9H${60 - f * 3}z" fill="#1f5f3a99"/>`;
const HUS = (f) => str(`M16 ${54 - f * 14} 104 ${54 + f * 14}`, '#e2603a') + '<path d="M50 78l10-22 10 22z" fill="#ffc92e" stroke="#0b2b36" stroke-width="3"/>' + `<circle cx="24" cy="${44 - f * 13}" r="6" fill="#b9a7a0" stroke="#0b2b36" stroke-width="2.5"/><circle cx="92" cy="${34 + f * 13}" r="17" fill="#8fa3ab" stroke="#0b2b36" stroke-width="3"/>`;
const DYM = (f) => str('M42 84V22') + `<path d="M${42 + f * 3} 22h${f * 28}v17h${-f * 28}z" fill="#f472b6" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/><path d="M76 84V56h16v28z" fill="#a8503a" stroke="#0b2b36" stroke-width="3"/><g fill="#eef4f5" stroke="#8fb6c2" stroke-width="3"><circle cx="90" cy="46" r="6"/><circle cx="99" cy="35" r="8"/><circle cx="110" cy="20" r="9"/></g>`;
const LODZ = (f) => `<rect x="4" y="46" width="112" height="40" rx="8" fill="#3fb0d6"/>` + [[1, 1], [-1, f]].map(([g, s]) => `<g transform="translate(60 46) scale(1 ${g})" opacity="${g > 0 ? 1 : 0.6}"><path d="M0-6v-34" stroke="#0b2b36" stroke-width="4"/><path d="M${s * 3}-38 ${s * 24}-10H${s * 3}z" fill="#fdfcf7" stroke="#0b2b36" stroke-width="3" stroke-linejoin="round"/><path d="M-22-6h44l-7 7h-30z" fill="#e2603a" stroke="#0b2b36" stroke-width="2.5"/></g>`).join('');
const LOD = (y) => `<path d="M40 8h40l-5 76H45z" fill="#effbfd"/><path d="M42 26h36l-4 58H46z" fill="#ffd34d"/><rect x="47" y="${y}" width="12" height="12" rx="2" fill="#fff" stroke="#6f929c" stroke-width="2"/><rect x="62" y="${y}" width="12" height="12" rx="2" fill="#fff" stroke="#6f929c" stroke-width="2"/><path d="M40 8h40l-5 76H45z" fill="none" stroke="#1f7a93" stroke-width="4" stroke-linejoin="round"/>`;
// k: [kwestia, dobry obrazek, obrazek Aleboba, opisy]
const LAKA = {
  cien: ['d6_cien', rys(SL(18) + CIEN(1) + DRZ), rys(SL(18) + CIEN(-1) + DRZ), ['Cień po drugiej stronie niż słońce', 'Cień od strony słońca']],
  hust: ['d6_hust', rys(HUS(1)), rys(HUS(-1)), ['Ciężki na dole', 'Lekki na dole']],
  dym: ['d6_dym', rys(DYM(1)), rys(DYM(-1)), ['Flaga i dym w jedną stronę', 'Flaga i dym w dwie strony']],
  odb: ['d6_odb', rys(LODZ(1)), rys(LODZ(-1)), ['Odbicie jak w lustrze', 'Odbicie odwrócone w bok']],
  lod: ['d6_lod', rys(LOD(20)), rys(LOD(68)), ['Lód na górze', 'Lód na dnie']],
};
const WIECZOR = { gwi: ['d6_gwi'], sop: ['d6_sop'], plom: ['d6_plom'], but: ['d6_but'] };
// Najbliższa jeszcze nieznaleziona pomyłka pod palcem.
const trafiona = (cele, p) =>
  Object.entries(cele)
    .filter(([k]) => !O.jest.includes(k))
    .map(([k, [x, y, r]]) => [k, Math.hypot(p.x - x, p.y - y) / Math.max(r, 30)])
    .filter((q) => q[1] < 1.1)
    .sort((a, b) => a[1] - b[1])[0]?.[0];

async function maluje(L, wy) {
  const { say, sleep, mina, pasek, cel, przyciski, koniec, wybor, akc } = L;
  slon ??= zwierz('elephant');
  mysz ??= zwierz('mouse');
  // w środku: obrazek z kawałków innych obrazków
  const T = { t: 0 };
  S.scena({
    r: (dt, c, W, H) => {
      S.pracownia();
      T.t += dt;
      robocik(c, W / 2, 350, 190, { m: T.t > 5 ? 'ha' : 'o', oczy: [Math.sin(T.t * 4), -0.3], l: 1.5, p: 1.5 });
      const KOL = [K.pi, K.sun, K.mi, K.sk, K.or];
      for (let i = 0; i < 18; i++) {
        const f = (T.t * 0.45 + i / 18) % 1,
          a = i * 2.4,
          r = (1 - f) * (W < 560 ? 210 : 330),
          x = W / 2 + Math.cos(a) * r,
          y = 226 + Math.sin(a) * r * 0.62;
        c.globalAlpha = Math.min(1, f * 4) * Math.min(1, (1 - f) * 5);
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(a) * 0.3);
        S.rr(-23, -17, 46, 34, 5, '#fff');
        S.rr(-19, -13, 38, 26, 3, KOL[i % 5]);
        S.el(-7, -4, 5, 5, '#fff');
        S.wiel('#0b2b3666', [-19, 13], [2, -3], [19, 13]);
        c.restore();
        c.globalAlpha = 1;
      }
    },
    oko: () => [S.szer() / 2, 200],
  });
  await say('d6_1');
  await say('d6_2');
  pasek(0.12);
  // pokaz: prawdziwy świat ma zasady
  const Z = { t: 0 };
  S.scena({
    r: (dt, c, W, H) => {
      Z.t += dt;
      S.wiel(S.gr(0, 0, 0, 260, '#7cd3ee', '#d9f4f6'), [0, 0], [W, 0], [W, H], [0, H]);
      S.rr(0, 270, W, H, 0, '#6cc07a');
      const q = Math.sin(Z.t * 0.9),
        x = W / 2 - Math.min(150, W * 0.23);
      w(c, [x + q * Math.min(130, W * 0.2), 66 - Math.cos(q) * 14, 0.7], () => slonce(c));
      w(c, [x, 292, 0.9], () => drzewko(c, Math.abs(q) < 0.05 ? -0.05 : -q));
      w(c, [W / 2 + Math.min(150, W * 0.27), 360, 1.5], () => lemoniada(c, gladko(lin(Z.t, 2.4, 3.6))));
    },
    oko: () => [S.szer() / 2, 200],
  });
  await Promise.all([say('d6_3'), sleep(5200)]);
  pasek(0.2);
  // obraz pierwszy: pięć pomyłek
  Object.assign(O, { q: {}, jest: [] });
  let trafy = 0,
    pudla = 0;
  const kropki = (n, h = '') => przyciski(`<div class="licznik" aria-label="Znalezione: ${O.jest.length}">${Array.from({ length: n }, (_, i) => `<i class="${i < O.jest.length ? 'jest' : ''}"></i>`).join('')}</div>${h}`);
  // Jedno dotknięcie obrazu albo przycisk.
  let dotyk = null;
  const czekaj = () => new Promise((ok) => { dotyk = ok; });
  const gest = (p) => { dotyk?.(p); };
  const s1 = laka(gest);
  S.scena(s1);
  mina('oczko');
  await say('d6_rob');
  mina();
  kropki(5);
  cel('d6_4');
  const szukaj = async (sc, wn) => {
    for (;;) {
      const p = await czekaj();
      if (p === 'gotowe') return p;
      const k = trafiona(sc.cele(), p);
      if (k) return k;
      pudla++;
      D.niewiem();
      S.iskry(p.x, p.y, 6, ['#fff'], 90);
      if (pudla % 4 === 0) say(wn);
    }
  };
  while (O.jest.length < 5) {
    const k = await szukaj(s1, 'd6_pudlo');
    dotyk = null;
    const [id, dobry, zly, op] = LAKA[k];
    D.dobrze();
    const [x, y] = s1.cele()[k];
    S.iskry(x, y, 14);
    const kol = Math.random() < 0.5;
    L.zadanie('d6_jak');
    przyciski((kol ? [0, 1] : [1, 0]).map((i) => `<button class="odp" data-v="${i}" aria-label="${op[i]}">${i ? zly : dobry}</button>`).join(''));
    say('d6_jak');
    let v = await wybor(),
      raz = 0;
    while (v !== '0') {
      raz++;
      D.niewiem();
      akc.querySelector('[data-v="1"]').disabled = true;
      say('d6_nie');
      v = await wybor();
    }
    if (!raz) trafy++;
    O.jest.push(k);
    D.plum();
    kropki(5);
    pasek(0.2 + O.jest.length * 0.07);
    await say(id);
    if (O.jest.length < 5) L.zadanie('d6_4');
  }
  wy.zaklad = trafy >= 3;
  S.konfetti();
  mina('zez');
  await say('d6_ok');
  mina();
  // obraz drugi: nie wiadomo, ile ich jest
  pasek(0.62);
  Object.assign(O, { q: {}, jest: [] });
  pudla = 0;
  const s2 = wieczor(gest);
  S.scena(s2);
  await say('d6_rob2');
  const GOT = '<button class="btn go" data-v="gotowe">Gotowe</button>';
  kropki(0, GOT);
  L.klik((v) => { if (v === 'gotowe') dotyk?.('gotowe'); });
  cel('d6_5');
  for (;;) {
    const k = await szukaj(s2, 'd6_pudlo');
    if (k === 'gotowe') {
      if (O.jest.length === 4) break;
      D.niewiem();
      say('d6_brak');
      continue;
    }
    dotyk = null;
    O.jest.push(k);
    D.dobrze();
    kropki(O.jest.length, GOT);
    pasek(0.62 + O.jest.length * 0.05);
    await say(WIECZOR[k][0]);
    L.zadanie('d6_5');
  }
  dotyk = null;
  L.klik(null);
  przyciski('');
  S.konfetti();
  mina('happy');
  await say('d6_tak');
  mina();
  await koniec('d6_zas', 'd6_zyc', DOM_O, false, dlonie);
}
const KART = '<rect x="22" y="8" width="76" height="70" rx="6" fill="#fff" stroke="#0b2b36" stroke-width="3"/>';
const DOM_O = [
  rys(KART + '<circle cx="42" cy="26" r="8" fill="#ffc92e"/>' + str('M34 66 52 44l12 14 10-10 14 18', '#2f9e58') + str('M106 14 84 52', '#ff7b3a')),
  rys(KART + '<path d="M44 26h32l-4 42H48z" fill="#ffd34d" stroke="#1f7a93" stroke-width="3"/><rect x="54" y="54" width="11" height="11" rx="2" fill="#fff" stroke="#6f929c" stroke-width="2"/>' + napis('?', 104, 46, 26, '#ef4444')),
  rys(KART + str('M40 58 80 30', '#8fb6c2') + '<circle cx="60" cy="42" r="20" fill="#ffffff66" stroke="#0b2b36" stroke-width="5"/>' + str('M75 57l22 22', '#ff7b3a')),
];
/* z życia: ręka z sześcioma palcami, taką namalowała kiedyś AI */
const dlonie = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      S.pracownia();
      const x = W / 2,
        n = 6;
      S.rr(x - 126, 38, 252, 300, 16, '#8a4f2a');
      S.rr(x - 112, 52, 224, 272, 8, '#f6ead2');
      S.rr(x - 36, 262, 72, 62, 6, '#f1b98c');
      S.rr(x - 54, 178, 108, 104, 30, '#ffd9b8');
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate(x + (i - (n - 1) / 2) * 19, 196);
        c.rotate((i - (n - 1) / 2) * 0.2);
        const wy = lin(t, 0.5 + i * 0.4, 0.7 + i * 0.4);
        S.rr(-9, -92, 18, 104, 9, '#ffd9b8');
        S.rr(-6, -88, 12, 15, 5, '#fff1e6');
        if (wy) pisz(c, i + 1, 0, -56, 19 * wy + 1, i === 5 ? '#ef4444' : K.ink);
        c.restore();
      }
    },
    oko: () => [S.szer() / 2, 190],
  };
};

/* ===== Historie ===== */
const was = (c, x, y, s) => {
  for (const q of [-1, 1]) fig(c, `M${x} ${y}q${q * 7 * s}-${7 * s} ${q * 17 * s} ${1 * s}q${-q * 7 * s} ${7 * s} ${-q * 17 * s} ${-1 * s}z`, '#3b2a1a', 0);
};
const HISTM = {
  linie: ['x_d3a', 'x_d3b', 'x_d3c', 'x_d3d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 3) {
      pokoj('hist-d3c', W, H, '#7a5a86');
      const u = Math.sin(t * 6) * 0.06;
      robocik(c, x, 352, 200, { czapka: 'detektyw', o: u, m: t > 2.2 ? 'o' : '', oczy: [Math.sin(t * 2.4), 0], l: 0.8, p: 2.2 });
      const sp = gladko(lin(t, 2, 2.8));
      w(c, [x + sp * 60, 246 + sp * 92, 1.8], () => was(c, 0, 0, 1), sp * 1.4);
      if (sp > 0.9) raz('was', D.buch);
      return;
    }
    if (k === 2) {
      pokoj('hist-d3b', W, H, '#6b4a35');
      ludek(c, x - 118, 350, 128, { u: '#7f1d1d', m: 'ha', oczy: [1, 0], w: 'krotkie' });
      ludek(c, x - 34, 350, 122, { u: '#334155', oczy: [-1, 0], p: 0.3, l: 1.9 });
      const wy = gladko(lin(t, 0.8, 1.6)),
        nx = x + 128 + (1 - wy) * 60;
      ludek(c, nx, 350, 130, { w: 'peruka', u: '#5b4632', oczy: [-1.3, 0], l: 1.2 });
      S.el(nx, 350 - 124, 42, 8, '#2b2118');
      S.rr(nx - 21, 350 - 154, 42, 32, 9, '#2b2118');
      was(c, nx, 350 - 91, 1);
      stol(x - 76, 296, 150);
      for (let i = 0; i < 4; i++) moneta(c, x - 116 + i * 26, 284 - (i % 2) * 7, 12, '');
      if (t > 2.4) pisz(c, 'ciii!', nx - 4, 158, 26, K.sun);
      return;
    }
    pokoj('hist-d3a', W, H, '#b7a26a');
    if (k === 0) {
      ludek(c, x - 76, 350, 168, { w: 'peruka', u: '#1e3a8a', p: 1.9 + Math.sin(t * 3) * 0.1, oczy: [1, 0.3] });
      for (let i = 0; i < 3; i++) {
        const n = Math.floor(lin(t, 0.3 + i * 0.5, 1.9 + i * 0.5) * (5 + i * 2));
        for (let j = 0; j < n; j++) {
          S.el(x + 40 + i * 54, 340 - j * 13, 25, 10, '#8a5f05');
          S.el(x + 40 + i * 54, 337 - j * 13, 23, 8, K.sun);
        }
      }
      w(c, [x + 94, 92, 1], () => {
        S.el(0, 0, 21, 20, '#ef4444');
        kreska(c, '#6d3d1f', 4, [0, -18], [5, -30]);
      });
      return;
    }
    const zla = Math.floor(t * 1.6) % 5;
    for (let i = 0; i < 5; i++) {
      const mx = x + (i - 2) * 72,
        d = i === 3 && t > 1.2,
        y = 210 + (d ? Math.sin(t * 9) * 6 : 0);
      moneta(c, mx, y, 31, '', { zla: d && t > 2.4 });
      S.el(mx - 9, y - 4, 4, 5, K.ink);
      S.el(mx + 9, y - 4, 4, 5, K.ink);
      kreska(c, K.ink, 3, [mx - 9, y + 10], [mx, y + (d ? 6 : 15)], [mx + 9, y + 10]);
      if (t < 2.4 && i === zla) pisz(c, '?', mx, 138, 42, K.or);
    }
    if (t > 2.4) raz('zla', D.zle);
  },
};
// Koń w bok: nogi to kąty czterech nóg [góra, dół].
const kon = (c, x, y, s, nogi, k = '#8a5320') =>
  w(c, [x, y, s], () => {
    nogi.forEach(([a, b], i) => {
      const nx = i < 2 ? 44 - i * 8 : -46 + (i - 2) * 8,
        kx = nx + Math.sin(a) * 30,
        ky = 12 + Math.cos(a) * 30;
      kreska(c, i % 2 ? '#6d3d1f' : k, 10, [nx, 12], [kx, ky], [kx + Math.sin(b) * 28, ky + Math.cos(b) * 28]);
    });
    S.el(0, 0, 62, 25, k);
    fig(c, 'M38-8Q62-40 72-62l22 14q10 8 4 14l-18-4Q70-14 56 8z', k, 0);
    fig(c, 'M40-14Q56-46 70-64l-10-2Q42-46 32-18z', '#3b2415', 0);
    fig(c, 'M-58-10q-30-6-40 18 22-14 42-2z', '#3b2415', 0);
    S.el(82, -47, 3, 3.5, '#111');
  });
const WYC = [[1.35, 1.35], [1.15, 1.3], [-1.3, -1.35], [-1.1, -1.3]];
const ZEB = [[0.5, -1.7], [0.1, -1.6], [-0.1, 1.5], [0.3, 1.2]];
const sztaluga = (x, y) => {
  S.wiel('#a86c42', [x - 92, y + 92], [x - 78, y + 92], [x - 8, y - 104], [x - 22, y - 104]);
  S.wiel('#a86c42', [x + 92, y + 92], [x + 78, y + 92], [x + 8, y - 104], [x + 22, y - 104]);
  S.rr(x - 112, y - 82, 224, 142, 8, '#8a4f2a');
  S.rr(x - 103, y - 73, 206, 124, 4, '#e9f5e4');
};
const HISTO = {
  linie: ['x_d6a', 'x_d6b', 'x_d6c', 'x_d6d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 1) {
      trawa('hist-d6', W, H);
      const q = t * 210,
        a = t * 13;
      const bx = ((q % (W + 260)) - 130) | 0;
      kon(c, bx, 236 - Math.abs(Math.sin(a)) * 8, 0.9, [0, 1, 2, 3].map((i) => [Math.sin(a + i * 0.9) * 0.9, Math.sin(a + i * 0.9 - 1) * 1.1]));
      const n = Math.max(5, Math.floor(W / 82));
      for (let i = 0; i < n; i++) {
        const ax = (i + 0.5) * (W / n);
        S.rr(ax - 17, 330, 34, 26, 5, '#3b4a52');
        S.el(ax, 343, 9, 9, '#8fd6ea');
        for (const o of [-10, 0, 10]) kreska(c, '#6d3d1f', 4, [ax, 356], [ax + o, 384]);
        if (Math.abs(bx + 30 - ax) < 30) {
          c.globalAlpha = 0.75;
          S.el(ax, 332, 34, 30, '#fff');
          c.globalAlpha = 1;
          raz(`p${i}-${Math.floor(q / (W + 260))}`, D.klik);
        }
      }
      return;
    }
    pokoj('hist-d6b', W, H, k === 3 ? '#8fb8d6' : '#c7b08a');
    const sx = k === 2 ? x : x + 52;
    sztaluga(sx, 206);
    if (k === 0) {
      kon(c, sx - 4, 190, 0.92 * gladko(lin(t, 0.1, 1.2)) + 0.01, WYC);
      kreska(c, '#7fb685', 5, [sx - 96, 242], [sx + 96, 242]);
      ludek(c, x - 122, 352, 142, { u: '#7c3aed', p: 1.8 + Math.sin(t * 7) * 0.15, oczy: [1, 0], w: 'krotkie' });
      return;
    }
    if (k === 2) {
      kon(c, sx - 4, 186, 0.92, t < 1.4 ? WYC : ZEB, '#4b4b52');
      kreska(c, '#8d8d94', 5, [sx - 96, 242], [sx + 96, 242]);
      if (t > 1.4) {
        raz('ok', D.dobrze);
        c.strokeStyle = K.sun;
        c.lineWidth = 5;
        c.beginPath();
        c.ellipse(sx, 216, 62, 24, 0, 0, 7);
        c.stroke();
      }
      return;
    }
    const n = lin(t, 0.4, 3);
    const KOL = [K.pi, K.sun, K.mi, K.sk, K.or];
    for (let i = 0; i < Math.floor(n * 14); i++) S.el(sx - 84 + ((i * 61) % 168), 150 + ((i * 37) % 92), 15, 12, KOL[i % 5]);
    robocik(c, x - 112, 354, 160, { m: 'ha', p: 1.9 + Math.sin(t * 9) * 0.3, o: Math.sin(t * 4) * 0.05 });
    if (Math.floor(t * 3) % 2 && n < 1) raz(`s${Math.floor(t * 3)}`, D.szur);
  },
};

// Dla tools/graj.cjs: gdzie są monety i pomyłki.
export const podglad = { monety: F, cele: (n) => [sceny1, sceny2][n].cele() };

export const DETEKTYW = [
  { id: 'd3', nazwa: 'Fałszywa moneta', poziom: 2, obraz: rys(WAG(1) + M3(7, 51) + M3(79, 33)), graj: falszywa, historia: HISTM },
  { id: 'd6', nazwa: 'Alebob maluje', poziom: 3, obraz: rys(LODZ(-1) + str('M14 14h0', '#ffc92e') + SL(18)), graj: maluje, historia: HISTO },
];
