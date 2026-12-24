// Matma, dwa kolejne doświadczenia: liczby, które nie dają się ułożyć w równe rzędy (cykady), i kwadrat z rogów. Rysunek, przebieg i historia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str } from './rysunki.js';
import { lin, gladko, kreska, ludek, robocik, pokoj, trawa } from './historie.js';
import { linia, zaokr } from './zycie.js';
import { pisz, ile } from './matma.js';
const { K } = S;
const PI = Math.PI;

/* ===== Cykady ===== */
// Uparta liczba: nie układa się w równe rzędy (dwa albo więcej, w każdym przynajmniej dwa).
export const rownoWRzedach = (n) => Array.from({ length: n }, (_, i) => i).filter((r) => r > 1 && r < n && n % r === 0);
// Czy ptak, który przylatuje co s lat, trafi w rok n.
export const ptakTrafia = (n) => [2, 3, 4].filter((s) => n % s === 0);
const zoladz = (c, x, y, r) => {
  S.el(x, y + r * 0.2, r * 0.78, r, '#c98a4a');
  S.el(x - r * 0.25, y + r * 0.1, r * 0.16, r * 0.4, '#ffffff55');
  S.el(x, y - r * 0.5, r * 0.92, r * 0.5, '#6b4423');
  kreska(c, '#6b4423', r * 0.22, [x, y - r * 0.8], [x + r * 0.12, y - r * 1.25]);
};
const RZ = { n: 6, r: 1, poz: [], pok: 0, t: 0 };
const ulozRzedy = (n, r) => {
  Object.assign(RZ, { n, r, t: 0 });
  D.szur();
};
const uklad = () => {
  const k = Math.ceil(RZ.n / RZ.r),
    s = Math.min(58, 368 / k, 250 / RZ.r);
  return { k, s, f: (kol, rz) => [S.szer() / 2 + (kol - (k - 1) / 2) * s, 196 + (rz - (RZ.r - 1) / 2) * s] };
};
const rzedy = () => ({
  r: (dt, c, W, H) => {
    S.tlo('rzedy', () => {
      S.wiel(S.gr(0, 0, 0, H, '#3a7d58', '#255b40'), [0, 0], [W, 0], [W, H], [0, H]);
      for (let i = 0; i < 40; i++) S.el((i * 97) % W, (i * 61) % H, 14, 6, '#ffffff0d', i);
    });
    RZ.t += dt;
    const { k, s, f } = uklad(),
      reszta = RZ.n % RZ.r;
    for (let j = 0; j < RZ.r; j++) {
      const [a, y] = f(0, j),
        pelny = !reszta || j < reszta;
      if (RZ.r > 1 && RZ.t > 0.6) S.rr(a - s / 2 + 2, y - s / 2 + 3, k * s - 4, s - 6, s * 0.3, pelny ? '#ffffff22' : '#ef444440');
    }
    for (let i = 0; i < RZ.n; i++) {
      const [x, y] = f(Math.floor(i / RZ.r), i % RZ.r),
        p = (RZ.poz[i] ??= { x, y: -40 - i * 18 });
      p.x += (x - p.x) * Math.min(1, dt * 7);
      p.y += (y - p.y) * Math.min(1, dt * 7);
      zoladz(c, p.x, p.y, Math.min(20, s * 0.36));
    }
    RZ.poz.length = RZ.n;
    if (reszta && RZ.t > 0.7)
      for (let j = reszta; j < RZ.r; j++) {
        const [x, y] = f(k - 1, j),
          q = 1 + 0.08 * Math.sin(RZ.t * 6);
        linia(c, '#ffd0cc', 4, () => c.arc(x, y, Math.min(20, s * 0.34) * q, 0, 2 * PI), [6, 6]);
      }
    pisz(c, String(RZ.n), W / 2, 34, 44, K.sun);
    if (RZ.r > 1 && RZ.t > 0.8) {
      const y = 366;
      if (!reszta) pisz(c, `${RZ.n} = ${RZ.r} × ${k}`, W / 2, y, 34, K.mi);
      else pisz(c, '?', W / 2, y, 38, '#ffb3a8');
    }
  },
  oko: () => [S.szer() / 2, 196],
});
// Oś lat: trzy ptaki skaczą co 2, 3 i 4 lata, cykady czekają w wybranym roku.
const SK = { rok: null, t: 0, traf: 0 };
const PT = [
  [2, '#ef6a5a'],
  [3, '#5b8bd6'],
  [4, '#9b6bd6'],
];
const cykada = (c, x, y, s, o = 0, lot = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  for (const e of [-1, 1]) {
    c.save();
    c.rotate(e * (0.35 + lot * (0.4 + 0.3 * Math.sin(performance.now() / 40))));
    zaokr(c, '#ffe3b0cc', 2, () => c.ellipse(e * 9, 18, 9, 27, 0, 0, 2 * PI));
    c.restore();
  }
  zaokr(c, '#2c2f33', 2.5, () => c.ellipse(0, 10, 11, 22, 0, 0, 2 * PI));
  for (const q of [8, 16, 24]) kreska(c, '#d98a2b', 2.5, [-7, q], [7, q]);
  zaokr(c, '#2c2f33', 2.5, () => c.ellipse(0, -12, 14, 9, 0, 0, 2 * PI));
  for (const e of [-1, 1]) S.el(e * 12, -14, 5, 5, '#ef4444');
  c.restore();
};
const cykadaSvg = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})" stroke="#0b2b36" stroke-width="2.500"><ellipse cx="-11" cy="18" rx="9" ry="26" fill="#ffe3b0" transform="rotate(18)"/><ellipse cx="11" cy="18" rx="9" ry="26" fill="#ffe3b0" transform="rotate(-18)"/><ellipse cy="10" rx="11" ry="22" fill="#2c2f33"/><ellipse cy="-12" rx="14" ry="9" fill="#2c2f33"/><circle cx="-12" cy="-14" r="5" fill="#ef4444"/><circle cx="12" cy="-14" r="5" fill="#ef4444"/></g>`;
const ptaszek = (c, x, y, k, m) => {
  c.save();
  c.translate(x, y);
  S.wiel(k, [-12, 2], [-27, -5], [-24, 9]);
  zaokr(c, k, 2.5, () => c.ellipse(0, 0, 16, 13, 0, 0, 2 * PI));
  S.wiel(K.sun, [12, -5], [27, m ? -7 : -1], [12, 5]);
  S.el(5, -4, 4, 5, '#fff');
  S.el(6, -4, 2, 2.6, K.ink);
  c.restore();
};
const osLat = () => ({
  r: (dt, c, W, H) => {
    S.tlo('oslat', () => {
      S.wiel(S.gr(0, 0, 0, 300, '#8adff5', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
      S.wiel('#7a4a2b', [0, 306], [W, 306], [W, H], [0, H]);
      S.rr(0, 298, W, 14, 0, '#3fae7b');
    });
    const kr = 23.5,
      X = (r) => W / 2 + (r - 8) * kr;
    for (let r = 1; r <= 15; r++) {
      const ja = r === SK.rok;
      S.el(X(r), 332, ja ? 14 : 9, ja ? 14 : 9, ja ? K.sun : '#ffffff33');
      pisz(c, String(r), X(r), ja ? 366 : 356, ja ? 26 : 16, ja ? K.sun : '#fff');
    }
    PT.forEach(([s, k], i) => {
      const y = 88 + i * 76,
        kon = SK.rok ? Math.floor(SK.rok / s) * s : 0;
      kreska(c, '#ffffffaa', 4, [X(0.4), y + 14], [X(15.6), y + 14]);
      const n = Math.max(0, (SK.t - 0.4) * 2.7 * (2 / s) ** 0.5),
        ile = SK.rok ? Math.min(n, Math.floor(15 / s)) : 0,
        cel = SK.rok && SK.rok % s === 0 ? SK.rok / s : 99,
        sk = Math.min(ile, cel),
        a = Math.floor(sk),
        q = sk - a;
      for (let j = 1; j <= a; j++) S.el(X(j * s), y + 14, 6, 6, k);
      if (a > (SK[`s${s}`] ?? 0)) {
        SK[`s${s}`] = a;
        D.pik();
      }
      ptaszek(c, X((a + q) * s || 0.1), y - Math.sin(q * PI) * 24, k, 0);
      pisz(c, `+${s}`, Math.max(24, X(0.4) - 30), y - 30, 24, k);
      if (SK.rok && kon === SK.rok && a === cel && !SK[`m${s}`]) {
        SK[`m${s}`] = 1;
        SK.traf++;
        D.mniam();
        S.iskry(X(SK.rok), y, 14, [k, '#fff'], 180);
      }
    });
    if (SK.rok) {
      SK.t += dt;
      const x = X(SK.rok);
      linia(c, SK.traf ? '#ef4444' : '#0b2b3666', 3, () => { c.moveTo(x, 60); c.lineTo(x, 318); }, [5, 8]);
      if (!SK.traf) cykada(c, x, 292 - Math.min(26, SK.t * 40), 0.72, 0, SK.t > 4 ? 1 : 0);
      else pisz(c, 'Mniam!', S.clamp(x, 70, W - 70), 36, 34, K.or);
    } else for (let i = 0; i < 3; i++) cykada(c, W / 2 - 80 + i * 80, 288, 0.7);
  },
  oko: () => [S.szer() / 2, 200],
});
const jajka = () => {
  let t = 0;
  const jajo = (c, x, y, k = '#ffe9d2') => zaokr(c, k, 3, () => c.ellipse(x, y, 15, 19, 0, 0, 2 * PI));
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      pokoj('jajka', W, H, '#d9875a', () => {
        S.rr(x - 196, 300, 392, 14, 4, '#d9824a');
      });
      for (const [a, w, kol, od] of [
        [-98, 3, '#8fa3ab', 0.4],
        [94, 5, '#7fb38a', 1.4],
      ]) {
        const sz = w * 34 + 14;
        S.rr(x + a - sz / 2, 206, sz, 92, 12, kol);
        for (let i = 0; i < w * 2; i++) {
          const q = gladko(lin(t, od + i * 0.09, od + i * 0.09 + 0.4)),
            ex = x + a + ((i % w) - (w - 1) / 2) * 34,
            ey = 232 + Math.floor(i / w) * 38;
          S.el(ex, ey + 8, 14, 9, '#0b2b3644');
          if (q) jajo(c, ex, ey - (1 - q) * 160);
        }
        pisz(c, String(w * 2), x + a, 176, 40, K.sun);
      }
      if (t > 3) {
        const q = gladko(lin(t, 3, 3.6));
        c.save();
        c.translate(x - 16, 350 - (1 - q) * 300);
        c.rotate(Math.sin(t * 3) * 0.3);
        jajo(c, 0, 0, '#ffd1dc');
        for (const e of [-5, 5]) S.el(e, -4, 2.4, 3.4, K.ink);
        linia(c, K.ink, 2.2, () => c.arc(0, 10, 5, PI + 0.4, -0.4));
        c.restore();
        pisz(c, '7?', x + 34, 352, 34);
      }
    },
    oko: () => [S.szer() / 2, 240],
  };
};
const KULKI = (n, r, x0 = 60, y0 = 45, s = 20, k = '#c98a4a') => {
  const kol = Math.ceil(n / r);
  return Array.from({ length: n }, (_, i) => `<circle cx="${x0 + (Math.floor(i / r) - (kol - 1) / 2) * s}" cy="${y0 + ((i % r) - (r - 1) / 2) * s}" r="${s * 0.4}" fill="${k}" stroke="#0b2b36" stroke-width="2.500"/>`).join('');
};
const liczby = (t, cl = '') => t.map((n) => `<button class="btn liczba ${cl} wybor" data-v="${n}">${n}</button>`).join('');
async function cykady(L) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, palec, zamroz } = L;
  Object.assign(RZ, { n: 6, r: 1, poz: [], t: 0 });
  S.scena(rzedy());
  let m = say('m5_1');
  await sleep(1300);
  ulozRzedy(6, 2);
  await Promise.all([m, sleep(2300)]);
  m = say('m5_2');
  ulozRzedy(7, 1);
  await sleep(1100);
  ulozRzedy(7, 2);
  await sleep(2100);
  ulozRzedy(7, 3);
  await Promise.all([m, sleep(2100)]);
  ulozRzedy(7, 1);
  await Promise.all([say('m5_3'), sleep(1600)]);
  pasek(0.2);
  const traf = await zaklad('m5_q', [rys(KULKI(9, 3, 60, 45, 24)), rys(KULKI(9, 2, 60, 45, 20) + '<circle cx="100" cy="55" r="8" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="4 4"/>')], ['Równe rzędy', 'Uparta liczba'], 0);
  przyciski('');
  ulozRzedy(9, 2);
  await sleep(1700);
  ulozRzedy(9, 3);
  await sleep(1900);
  await werdykt(traf);
  await say('m5_4');
  // ile rzędów
  for (const [i, [n, id]] of [
    [10, 'm5_5'],
    [15, 'm5_6'],
  ].entries()) {
    pasek(0.36 + i * 0.1);
    ulozRzedy(n, 1);
    przyciski([2, 3, 4].map((r) => `<button class="btn wybor" data-v="${r}" aria-label="Rzędy: ${r}">${rys(Array.from({ length: r }, (_, j) => `<rect x="14" y="${45 - r * 10 + j * 20 + 2}" width="92" height="15" rx="7" fill="#c98a4a" stroke="#0b2b36" stroke-width="3"/>`).join(''))}<b>${r}</b></button>`).join(''));
    let wyb = 0;
    klik((v) => {
      if (wyb) return;
      wyb = +v;
      ulozRzedy(n, wyb);
    });
    cel(id);
    for (;;) {
      await S.kiedy(() => wyb && RZ.t > 1.6);
      if (n % wyb === 0) break;
      D.niewiem();
      await say('m5_dziu');
      wyb = 0;
    }
    klik(null);
    zamroz();
    S.konfetti();
    await sleep(1300);
  }
  // uparta liczba
  pasek(0.58);
  const zle = [];
  ulozRzedy(8, 1);
  const guziki = () => {
    przyciski(liczby([8, 9, 11, 12]));
    for (const n of zle) L.akc.querySelector(`[data-v="${n}"]`).disabled = true;
  };
  guziki();
  let zajete = 0,
    jest = 0;
  klik(async (v) => {
    if (zajete) return;
    zajete = 1;
    const n = +v,
      dz = rownoWRzedach(n);
    ulozRzedy(n, 1);
    await sleep(700);
    for (const r of dz.length ? [dz[0]] : [2, 3, 4]) {
      ulozRzedy(n, r);
      await sleep(1700);
    }
    if (dz.length) {
      zle.push(n);
      await say('m5_rowne');
      guziki();
      zajete = 0;
    } else {
      ulozRzedy(n, 1);
      jest = 1;
    }
  });
  cel('m5_7');
  await S.kiedy(() => jest);
  klik(null);
  zamroz();
  S.konfetti();
  mina('happy');
  await sleep(1500);
  mina();
  // cykady i ptaki
  pasek(0.74);
  const nowyRok = (rok) => {
    for (const k of Object.keys(SK)) delete SK[k];
    Object.assign(SK, { rok, t: 0, traf: 0 });
  };
  nowyRok(null);
  S.scena(osLat());
  przyciski('');
  await say('m5_8');
  const lata = [12, 13, 15];
  const daj = () => przyciski(liczby(lata));
  daj();
  klik((v) => {
    if (SK.rok) return;
    nowyRok(+v);
    zamroz();
  });
  cel('m5_9');
  for (let raz = 0; ; raz++) {
    await S.kiedy(() => SK.rok && SK.t > 5.2);
    if (!ptakTrafia(SK.rok).length) break;
    D.niewiem();
    await say('m5_hop');
    nowyRok(null);
    daj();
    if (raz) palec(13);
  }
  klik(null);
  S.konfetti();
  mina('happy tanczy');
  await say('m5_10');
  await say('m5_tak');
  mina();
  await say('m5_dom');
  await koniec('m_zas', 'm5_zyc', [rys(KULKI(6, 1, 60, 45, 18, '#f472b6')), rys(KULKI(6, 2, 60, 45, 26, '#f472b6')), rys(KULKI(7, 2, 54, 45, 24, '#29d3ff') + '<circle cx="90" cy="57" r="9" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="4 4"/>')], 0, jajka);
}

/* ===== Kwadrat z rogów ===== */
export const rog = (n) => 2 * n - 1; // ile klocków ma n-ty róg
const KOL = [K.sun, K.or, K.mi, K.sk, K.pi];
// p = pełne rogi, d = ile klocków dołożono do następnego, zd = zdejmowany róg, rz = podświetlone rzędy
const KW = { p: 1, d: 0, t: 0, zd: 0, rz: 0, b: 60, pok: 1 };
// Pola n-tego rogu po kolei: w dół prawą krawędzią, potem w lewo dolną.
const polaRogu = (n) => [...Array.from({ length: n }, (_, i) => [n - 1, i]), ...Array.from({ length: n - 1 }, (_, i) => [n - 2 - i, n - 1])];
const klocuszek = (c, x, y, b, k) => {
  S.rr(x + 1.5, y + 1.5, b - 3, b - 3, b * 0.18, K.ink);
  S.rr(x + 4, y + 4, b - 8, b - 8, b * 0.13, k);
  S.el(x + b * 0.34, y + b * 0.3, b * 0.12, b * 0.08, '#ffffff99');
};
const plansza = () => ({
  r: (dt, c, W, H) => {
    S.tlo('plansza', () => {
      S.wiel(S.gr(0, 0, 0, H, '#17657d', '#0e4a5c'), [0, 0], [W, 0], [W, H], [0, H]);
      for (let x = (W / 2) % 34; x < W; x += 34) S.rr(x, 0, 1, H, 0, '#ffffff12');
      for (let y = 16; y < H; y += 34) S.rr(0, y, W, 1, 0, '#ffffff12');
    });
    KW.t += dt;
    const n = KW.p + (KW.d ? 1 : 0),
      cel = Math.min(66, 270 / Math.max(n, 3));
    KW.b += (cel - KW.b) * Math.min(1, dt * 6);
    const b = KW.b,
      x0 = W / 2 - (n * b) / 2,
      y0 = 176 - (n * b) / 2 + 14;
    for (let r = 1; r <= KW.p; r++) {
      const zd = r === KW.p ? KW.zd : 0;
      if (zd) KW.zd = Math.min(1, zd + dt * 0.9);
      if (zd >= 1) continue;
      for (const [k, w] of polaRogu(r)) klocuszek(c, x0 + k * b + zd * W * 0.7, y0 + w * b + zd * zd * 120, b, KOL[(r - 1) % 5]);
    }
    if (KW.d) {
      const pola = polaRogu(n);
      pola.forEach(([k, w], i) => {
        const x = x0 + k * b,
          y = y0 + w * b,
          q = i < KW.d ? gladko(lin(KW.t, i * 0.13, i * 0.13 + 0.3)) : 0;
        if (q) klocuszek(c, x, y - (1 - q) * 160, b, KOL[(n - 1) % 5]);
        else if (i >= KW.d) {
          c.globalAlpha = 0.6 + 0.4 * Math.sin(KW.t * 6);
          linia(c, '#ff8a7a', 4, () => c.roundRect(x + 5, y + 5, b - 10, b - 10, 7), [6, 6]);
          c.globalAlpha = 1;
        }
      });
      // za dużo: nadmiar spada
      for (let i = pola.length; i < KW.d; i++) {
        const q = Math.max(0, KW.t - i * 0.13);
        if (q) klocuszek(c, x0 + n * b + 44 + (i - pola.length) * (b + 6), Math.min(H - b - 6, y0 + n * b - b + Math.max(0, q - 0.5) ** 2 * 900), b, KOL[(n - 1) % 5]);
      }
    }
    if (KW.rz) {
      KW.rz += dt;
      const m = KW.zd ? KW.p - 1 : KW.p;
      for (let i = 0; i < m; i++) if (KW.rz > 1 + i * 0.7) {
        linia(c, '#fff', 5, () => c.roundRect(x0 + 1, y0 + i * b + 1, m * b - 2, b - 2, 9));
        pisz(c, String((i + 1) * m), x0 - 30, y0 + (i + 0.5) * b, 28, K.sun);
      }
    }
    if (KW.pok) {
      const t = Array.from({ length: KW.p + (KW.d ? 1 : 0) }, (_, i) => (i < KW.p ? rog(i + 1) : KW.d)),
        s = Math.min(46, 360 / t.length);
      t.forEach((q, i) => {
        if (KW.zd && i === KW.p - 1) return;
        const x = W / 2 + (i - (t.length - 1) / 2) * s * 1.35;
        pisz(c, String(q), x, 372, 32, KOL[i % 5]);
        if (i < t.length - 1 - (KW.zd ? 1 : 0)) pisz(c, '+', x + s * 0.68, 372, 24);
      });
    }
  },
  oko: () => [S.szer() / 2, 190],
});
const kocyk = () => {
  let t = 0;
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2,
        n = Math.min(5, 1 + Math.floor(t / 0.9));
      pokoj('kocyk', W, H, '#5b7f8c', () => {});
      const b = 46,
        x0 = x - 70,
        y0 = 92;
      for (let r = 1; r <= n; r++) for (const [k, w] of polaRogu(r)) {
        const q = r === n ? gladko(lin(t - (r - 1) * 0.9, 0, 0.45)) : 1,
          a = x0 + k * b + (1 - q) * 90,
          y = y0 + w * b + (1 - q) * 90;
        S.rr(a, y, b, b, 3, KOL[(r - 1) % 5]);
        S.el(a + b / 2, y + b / 2, 8, 8, '#ffffff77');
        linia(c, '#ffffffcc', 2, () => c.rect(a + 4, y + 4, b - 8, b - 8), [5, 4]);
      }
      if (Math.floor(t / 0.9) !== Math.floor((t - dt) / 0.9) && t < 4.6) D.szur();
      ludek(c, x - 140, 376, 170, { w: 'dziecko', u: '#d62839', m: 'ha', p: 1.8, oczy: [1, 0] });
    },
    oko: () => [S.szer() / 2 + 30, 200],
  };
};
const KWAD = (n, x, y, b, dziury = 0) =>
  Array.from({ length: n }, (_, i) => i + 1)
    .flatMap((r) => polaRogu(r).map(([k, w], i) => (r === n && i >= 2 * n - 1 - dziury ? `<rect x="${x + k * b + 2}" y="${y + w * b + 2}" width="${b - 4}" height="${b - 4}" rx="3" fill="none" stroke="#ef4444" stroke-width="2.500" stroke-dasharray="4 4"/>` : `<rect x="${x + k * b + 1}" y="${y + w * b + 1}" width="${b - 2}" height="${b - 2}" rx="3" fill="${KOL[(r - 1) % 5]}" stroke="#0b2b36" stroke-width="2"/>`)))
    .join('');
async function kwadrat(L) {
  const { say, sleep, mina, pasek, zaklad, werdykt, przyciski, koniec, zamroz } = L;
  const doloz = async (d) => {
    Object.assign(KW, { d, t: 0 });
    for (let i = 0; i < d; i++) {
      D.klik();
      await sleep(130);
    }
    await sleep(900);
  };
  const pelny = () => {
    KW.p++;
    KW.d = 0;
  };
  Object.assign(KW, { p: 1, d: 0, t: 0, zd: 0, rz: 0, b: 66, pok: 1 });
  S.scena(plansza());
  await Promise.all([say('m6_1'), sleep(1600)]);
  await Promise.all([say('m6_2'), doloz(3)]);
  pelny();
  await sleep(900);
  pasek(0.18);
  const traf = await zaklad('m6_q', [rys(KWAD(3, 27, 12, 22)), rys(KWAD(3, 27, 12, 22, 2)), rys(Array.from({ length: 9 }, (_, i) => `<rect x="${7 + i * 12}" y="39" width="11" height="11" rx="2" fill="${i < 1 ? KOL[0] : i < 4 ? KOL[1] : KOL[2]}" stroke="#0b2b36" stroke-width="2"/>`).join(''))], ['Kwadrat', 'Kwadrat z dziurami', 'Długi rząd'], 0);
  przyciski('');
  await doloz(5);
  pelny();
  await werdykt(traf);
  await say('m6_3');
  // następny róg: 7, potem 9
  for (const [i, [id, opcje]] of [
    ['m6_4', [6, 7, 8]],
    ['m6_5', [8, 9, 10]],
  ].entries()) {
    pasek(0.36 + i * 0.14);
    const dobra = rog(KW.p + 1);
    L.zadanie(id);
    przyciski(liczby(opcje));
    let v = +(await L.ask(id));
    for (;;) {
      zamroz();
      await doloz(v);
      if (v === dobra) break;
      D.niewiem();
      await say(v < dobra ? 'm6_malo' : 'm6_duzo');
      await sleep(400);
      KW.d = 0;
      przyciski(liczby(opcje));
      L.akc.querySelector(`[data-v="${v}"]`).disabled = true;
      v = +(await L.wybor());
    }
    pelny();
    S.konfetti();
    mina('happy');
    await sleep(1100);
    mina();
  }
  // ile razem i odejmowanie rogu
  pasek(0.66);
  await ile(L, 'm6_6', [20, 25, 30], 25, () => {
    KW.rz = 0.01;
    say('m6_rzad');
  });
  zamroz();
  KW.rz ||= 0.01;
  await sleep(4600);
  S.konfetti();
  await sleep(700);
  pasek(0.78);
  Object.assign(KW, { rz: 0, zd: 0.01 });
  D.szur();
  await ile(L, 'm6_7', [14, 16, 18], 16, () => {
    KW.rz = 0.01;
    say('m6_rzad4');
  });
  zamroz();
  KW.rz ||= 0.01;
  await sleep(3900);
  S.konfetti();
  mina('happy tanczy');
  await say('m6_tak');
  mina();
  await koniec('m_zas', 'm6_zyc', [rys(KWAD(1, 49, 34, 22)), rys(KWAD(2, 38, 23, 22)), rys(KWAD(3, 27, 12, 22))], 0, kocyk);
}

/* ===== Historie ===== */
const HIST5 = {
  linie: ['x_m5a', 'x_m5b', 'x_m5c', 'x_m5d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    if (k === 1) {
      S.tlo('hist-m5z', () => {
        S.wiel('#8adff5', [0, 0], [W, 0], [W, 92], [0, 92]);
        S.wiel(S.gr(0, 90, 0, H, '#8a5a34', '#4a2d18'), [0, 90], [W, 90], [W, H], [0, H]);
        S.rr(0, 84, W, 14, 0, '#3fae7b');
        S.rr(x + 120, 0, 40, 92, 0, '#7a4a2b');
      });
      const rok = Math.min(17, 1 + Math.floor(t * 4));
      for (let i = 0; i < 5; i++) {
        const a = x - 150 + i * 74,
          y = 220 + (i % 2) * 70;
        S.el(a, y + 6, 34, 26, '#3a2210');
        cykada(c, a, y - 2 + Math.sin(t * 2 + i) * 2, 0.8, 0.2 * (i % 2 ? 1 : -1));
        const z = (t * 0.6 + i * 0.2) % 1;
        pisz(c, 'z', a + 24 + z * 10, y - 26 - z * 22, 16 + z * 10, `rgba(255,255,255,${1 - z})`);
      }
      pisz(c, String(rok), x, 134, 58, K.sun);
      raz(`r${rok}`, D.pik);
      return;
    }
    trawa(`hist-m5${k}`, W, H, () => S.drzewo(W * 0.82, 330, 3));
    if (!k) {
      robocik(c, x - 110, 366, 170, { czapka: 'detektyw', p: 1.8, m: 'o', oczy: [1, 0.2] });
      cykada(c, x + 66, 222 + Math.sin(t * 2) * 4, 2.6, 0.2);
      return;
    }
    if (k === 2) {
      for (let i = 0; i < 16; i++) {
        const q = lin(t, (i % 8) * 0.18, (i % 8) * 0.18 + 1.2);
        cykada(c, x - 184 + ((i * 83) % 368) + Math.sin(t * 5 + i) * 6 * q, 330 - q * (60 + ((i * 47) % 210)), 0.8, Math.sin(t * 3 + i) * 0.4, q);
      }
      robocik(c, x, 372, 130, { m: 'zawrot', l: 2.5, p: 2.5 });
      raz(`h${Math.floor(t * 2)}`, D.pisk);
      return;
    }
    cykada(c, x - 104, 204, 1.7, -0.1);
    cykada(c, x + 104, 204, 1.7, 0.1);
    pisz(c, '13', x - 104, 324, 74, K.sun);
    pisz(c, '12', x + 104, 324, 74, '#fff');
    if (t > 0.8) kreska(c, '#ef4444', 10, [x + 58, 350], [x + 150, 298]);
  },
};
const HIST6 = {
  linie: ['x_m6a', 'x_m6b', 'x_m6c', 'x_m6d'],
  r: ({ k, t, raz }, c, W, H) => {
    const x = W / 2;
    S.tlo('hist-m6', () => {
      S.wiel(S.gr(0, 0, 0, 200, '#6fd6f2', '#e5f8fb'), [0, 0], [W, 0], [W, H], [0, H]);
      S.el(W * 0.14, 56, 26, 26, K.sun);
      S.wiel('#1f9ccb', [0, 172], [W, 172], [W, 230], [0, 230]);
      S.wiel('#ecd296', [0, 206], [W, 196], [W, H], [0, H]);
      for (const a of [W - 96, W - 46]) {
        S.rr(a, 84, 26, 130, 3, '#fdf0d8');
        S.rr(a - 6, 76, 38, 12, 3, '#fdf0d8');
      }
    });
    const kam = (a, b, kol = '#7d8b94') => {
      S.el(a, b + 4, 13, 9, '#0b2b3633');
      S.el(a, b, 13, 10, kol);
      S.el(a - 4, b - 3, 4, 2.5, '#ffffff88');
    };
    if (k < 3) ludek(c, x - 132, 374, 176, { w: 'turban', u: '#fdfcf7', p: 1.4 + Math.sin(t * 4) * 0.2, m: k === 2 ? 'ha' : '', oczy: [1, 0.7] });
    if (k < 2) {
      const n = Math.min(12, Math.floor(t * 4));
      for (let i = 0; i < n; i++) kam(x - 40 + ((i * 53) % 210), 250 + ((i * 37) % 110));
      if (n) raz(`k${n}`, D.klik);
      if (k === 1) for (const [a, b] of [[20, 120], [90, 96], [150, 132]]) pisz(c, '?', x + a, b + Math.sin(t * 3 + a) * 5, 38, K.sun);
      return;
    }
    if (k === 2) {
      const q = gladko(lin(t, 0.2, 1.2));
      let i = 0;
      for (let r = 0; r < 3; r++) for (let j = 0; j <= r; j++, i++) {
        const cx = x - 4 + (j - r / 2) * 32,
          cy = 262 + r * 30;
        kam(x - 40 + ((i * 53) % 210) * (1 - q) + (cx - x + 40) * q, 250 + ((i * 37) % 110) * (1 - q) + (cy - 250) * q, K.or);
      }
      for (let j = 0; j < 9; j++) {
        const cx = x + 90 + (j % 3) * 32,
          cy = 262 + Math.floor(j / 3) * 30;
        kam(x + 40 + ((j * 67) % 130) * (1 - q) + (cx - x - 40) * q, 250 + ((j * 41) % 110) * (1 - q) + (cy - 250) * q, '#2b8cff');
      }
      if (q === 1) raz('fig', D.dobrze);
      return;
    }
    robocik(c, x - 118, 370, 160, { m: 'ha', p: 1.8, l: 1.8, czapka: 'kucharz' });
    S.el(x + 74, 300, 82, 56, '#d99b4a');
    S.el(x + 74, 298, 70, 46, '#f2b84b');
    for (let i = 0; i < 11; i++) kam(x + 74 + Math.cos(i * 2.4) * (14 + i * 4.4), 298 + Math.sin(i * 2.4) * (8 + i * 2.8), '#d62839');
  },
};

export const MATMA2 = [
  { id: 'm5', nazwa: 'Cykady', poziom: 2, obraz: rys(cykadaSvg(60, 36, 1.25)), graj: cykady, historia: HIST5 },
  { id: 'm6', nazwa: 'Kwadrat z rogów', poziom: 3, obraz: rys(KWAD(4, 24, 9, 18)), graj: kwadrat, historia: HIST6 },
];
