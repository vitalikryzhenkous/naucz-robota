// Chemia: kolor w wodzie, kapusta-detektyw, soda i ocet. Rysunek, ruch i przebieg każdego doświadczenia.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, szklo, kropla, butla, balon, plomien, sniezka } from './rysunki.js';
const { K, rnd, clamp } = S;
const PI = Math.PI;
const rgb = (k, a = 1) => `rgba(${k.map(Math.round).join(',')},${a})`;
const ku = (a, b, q) => a.map((x, i) => x + (b[i] - x) * q);
// Szklanka z grubym szkłem: tył i woda, potem przód.
const szklanka = (c, x, y, w, h, woda, poziom, srodek) => {
  S.el(x + 6, y + h + 3, w * 0.62, 9, '#7a3d1c55');
  S.rr(x - w / 2, y, w, h, [4, 4, 20, 20], '#d8f0f522');
  c.save();
  c.beginPath();
  c.roundRect(x - w / 2 + 5, y + h * (1 - poziom), w - 10, h * poziom - 6, [2, 2, 16, 16]);
  c.clip();
  c.fillStyle = woda;
  c.fillRect(x - w / 2, y, w, h);
  srodek?.();
  c.fillStyle = '#ffffff44';
  c.fillRect(x - w / 2, y + h * (1 - poziom), w, 5);
  c.restore();
  c.strokeStyle = '#effbfd';
  c.lineWidth = 4;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.lineTo(x - w / 2, y + h - 20);
  c.quadraticCurveTo(x - w / 2, y + h, x - w / 2 + 20, y + h);
  c.lineTo(x + w / 2 - 20, y + h);
  c.quadraticCurveTo(x + w / 2, y + h, x + w / 2, y + h - 20);
  c.lineTo(x + w / 2, y);
  c.stroke();
  S.rr(x - w / 2 + 10, y + 18, 6, h * 0.5, 3, '#ffffff77');
};
const kapka = (x, y, k, r = 9) => {
  S.wiel(k, [x, y - r * 1.9], [x + r * 0.86, y - r * 0.4], [x - r * 0.86, y - r * 0.4]);
  S.el(x, y, r, r, k);
  S.el(x - r * 0.35, y - r * 0.2, r * 0.25, r * 0.35, '#ffffffaa');
};

/* ===== Kolor, który chodzi: ciepłe klocki biegają szybciej ===== */
const FARBA = { zolty: [255, 201, 46], niebieski: [30, 110, 235], czerwony: [235, 52, 60], herbata: [140, 74, 24] };
const MIX = {
  zolty: [255, 214, 80],
  niebieski: [70, 140, 240],
  czerwony: [240, 80, 90],
  herbata: [165, 98, 44],
  'niebieski+zolty': [64, 190, 90],
  'czerwony+zolty': [255, 140, 40],
  'czerwony+niebieski': [140, 80, 200],
};
const F = { sz: [] };
const SY = 118,
  SH = 176,
  SW = 138;
const nalej = (cieple, xs) => {
  F.sz = cieple.map((t, i) => ({ x: xs[i], t, farby: [], krople: [], cz: Array.from({ length: 34 }, () => ({ x: rnd(-56, 56), y: rnd(30, SH - 18), a: rnd(0, 6), v: 1 })), pelne: 0, para: 0 }));
};
const kap = (s, k) => {
  s.krople.push({ k, y: SY - 70, v: 0 });
};
const krokF = (dt) => {
  for (const s of F.sz) {
    for (const k of s.krople) {
      k.v += 900 * dt;
      k.y += k.v * dt;
      if (k.y > SY + 26 && !k.ok) {
        k.ok = 1;
        D.plum();
        S.iskry(S.szer() / 2 + s.x, SY + 22, 8, [rgb(FARBA[k.k]), '#fff'], 150);
        if (!s.farby.includes(k.k)) s.farby.push(k.k);
        for (let i = 0; i < 17; i++) s.cz.push({ x: rnd(-9, 9), y: rnd(28, 44), a: rnd(0, 6), k: k.k });
      }
    }
    s.krople = s.krople.filter((k) => !k.ok);
    const v = 34 + s.t * 190;
    const pola = {};
    for (const p of s.cz) {
      if (Math.random() < dt * 4.5) p.a = rnd(0, 2 * PI);
      p.x += Math.cos(p.a) * v * dt;
      p.y += Math.sin(p.a) * v * dt;
      if (Math.abs(p.x) > 56) {
        p.x = clamp(p.x, -56, 56);
        p.a = PI - p.a;
      }
      if (p.y < 28 || p.y > SH - 16) {
        p.y = clamp(p.y, 28, SH - 16);
        p.a = -p.a;
      }
      if (p.k) pola[p.k + Math.floor((p.x + 57) / 38.1) + Math.floor((p.y - 27) / 44.6)] = 1;
    }
    const cel = s.farby.length ? Object.keys(pola).length / (9 * s.farby.length) : 0;
    s.pelne += (cel - s.pelne) * Math.min(1, dt * 2.2);
    s.gotowe = s.farby.length && s.pelne > 0.86;
  }
};
const barwa = (s) => MIX[[...s.farby].sort().join('+')] || [120, 90, 70];
const rysF = (c, s, W) => {
  const x = W / 2 + s.x,
    q = s.farby.length ? clamp((s.pelne - 0.25) / 0.62, 0, 1) : 0;
  const woda = ku([143, 224, 242], s.farby.length ? barwa(s) : [143, 224, 242], q);
  szklanka(c, x, SY, SW, SH, rgb(woda, 0.45 + 0.45 * q), 0.88, () => {
    for (const p of s.cz) if (p.k) S.el(x + p.x, SY + p.y, 25, 25, rgb(FARBA[p.k], 0.2 * (1 - q * 0.75)));
    for (const p of s.cz) {
      c.save();
      c.translate(x + p.x, SY + p.y);
      c.rotate(p.a * 0.5);
      S.rr(-5, -5, 10, 10, 2, p.k ? rgb(FARBA[p.k]) : '#ffffff88');
      c.restore();
    }
  });
  for (const k of s.krople) kapka(x, k.y, rgb(FARBA[k.k]), 10);
  // pod szklanką: ogień albo lód
  if (s.t > 0.35)
    for (let i = -1; i < 2; i++) {
      const h = (14 + 20 * s.t) * (1 + 0.16 * Math.sin(performance.now() / 90 + i * 2));
      S.el(x + i * 30, SY + SH + 30 - h * 0.5, 9, h * 0.62, K.or);
      S.el(x + i * 30, SY + SH + 34 - h * 0.35, 5, h * 0.34, K.sun);
    }
  else
    for (let i = -1; i < 2; i++) {
      S.rr(x + i * 34 - 13, SY + SH + 9, 26, 22, 5, '#d8f0f5');
      S.rr(x + i * 34 - 9, SY + SH + 12, 9, 5, 2, '#fff');
    }
  if (s.t > 0.6) {
    c.strokeStyle = '#ffffff66';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (let i = -1; i < 2; i++) {
      const f = performance.now() / 500 + i;
      c.beginPath();
      c.moveTo(x + i * 30, SY - 8);
      c.bezierCurveTo(x + i * 30 + 10 * Math.sin(f), SY - 24, x + i * 30 - 10 * Math.sin(f), SY - 36, x + i * 30 + 6 * Math.sin(f), SY - 52);
      c.stroke();
    }
  }
};
const kolorowa = () => ({
  r: (dt, c, W) => {
    S.pracownia();
    krokF(dt);
    for (const s of F.sz) rysF(c, s, W);
    if (F.cel) {
      const x = W / 2 + 142;
      S.el(x, 176, 40, 40, '#fdfcf7');
      S.el(x, 176, 32, 32, rgb(F.cel));
    }
  },
  oko: () => [S.szer() / 2 + F.sz[0].x, 200],
});
/* z życia: herbata w zimnej i gorącej wodzie */
const herbata = () => {
  nalej([0.05, 1], [-92, 92]);
  let t = 0,
    n = 0;
  const baza = kolorowa();
  return {
    ...baza,
    r: (dt, c, W, H) => {
      baza.r(dt, c, W, H);
      t += dt;
      if (t > 0.5 && n < 2) {
        n = 2;
        for (const s of F.sz) kap(s, 'herbata');
      }
      for (const s of F.sz) {
        const x = W / 2 + s.x;
        c.strokeStyle = '#fdfcf7';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x + 40, SY - 20);
        c.lineTo(x, SY + 26);
        c.stroke();
        S.rr(x + 32, SY - 34, 20, 16, 3, K.or);
        S.rr(x - 15, SY + 24, 30, 32, 5, '#c08a50');
      }
    },
  };
};
async function kolory(L, w) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, kroki, krok, palec, akc } = L;
  F.cel = null;
  nalej([0.6], [0]);
  S.scena(kolorowa());
  await sleep(500);
  kap(F.sz[0], 'niebieski');
  await say('k_1');
  await S.kiedy(() => F.sz[0].gotowe);
  await sleep(400);
  pasek(0.2);
  nalej([0, 1], [-92, 92]);
  const O = (i) => rys(szklo(14, i === 0 ? '#4a8df0' : '#d8f0f5', 14) + szklo(70, i === 1 ? '#4a8df0' : '#d8f0f5', 14) + sniezka(32, 78) + plomien(86, 66));
  const traf = await zaklad('k_q', [O(0), O(1), rys(szklo(14, '#9cc0f6', 14) + szklo(70, '#9cc0f6', 14) + sniezka(32, 78) + plomien(86, 66))], ['W zimnej', 'W gorącej', 'Tak samo'], 1);
  przyciski('');
  for (const s of F.sz) kap(s, 'niebieski');
  await S.kiedy(() => F.sz[1].gotowe);
  await werdykt(traf);
  await say('k_2');
  // Kolor na zamówienie. Pierwszy raz krok po kroku, potem dziecko samo wybiera krople.
  const ZIEL = 'niebieski+zolty',
    POM = 'czerwony+zolty';
  const NAZWA = { zolty: 'żółty', niebieski: 'niebieski', czerwony: 'czerwony' };
  const KR = (k) => rys(szklo(42, '#d8f0f5', 24) + kropla(60, 2, k));
  let cieplo = 0.1;
  const panel = () => {
    przyciski(
      `${Object.keys(NAZWA)
        .map((k) => `<button class="btn" data-v="${k}" aria-label="${NAZWA[k]}"><svg viewBox="3 2 18 20">${kropla(12, 3, rgb(FARBA[k]))}</svg></button>`)
        .join(
          '',
        )}<label class="suwak"><svg viewBox="0 0 34 34">${sniezka(17, 17)}</svg><input type="range" min="0" max="1" step="0.05" value="${cieplo}" aria-label="ciepło"><svg viewBox="0 0 34 34">${plomien(17, 2)}</svg></label>`,
    );
    akc.querySelector('input').oninput = (e) => {
      cieplo = F.sz[0].t = +e.target.value;
      if (cieplo > 0.7) ogien(false);
    };
  };
  const ogien = (v) => akc.querySelector('.suwak')?.classList.toggle('tu', v);
  // działa tylko to, co teraz potrzebne
  const tylko = (...co) => {
    akc.querySelectorAll('[data-v]').forEach((b) => {
      b.disabled = !co.includes(b.dataset.v);
    });
  };
  const s0 = () => F.sz[0];
  const brawo = async () => {
    klik(null);
    kroki(null);
    S.konfetti();
    mina('happy');
    await say('k_tak');
    mina();
  };
  // zielona: palec prowadzi
  pasek(0.45);
  F.cel = MIX[ZIEL];
  nalej([cieplo], [-40]);
  panel();
  kroki([KR(rgb(FARBA.zolty)), KR(rgb(FARBA.niebieski)), rys(szklo(42, '#40be5a', 2) + plomien(60, 62))]);
  const kolej = ['zolty', 'niebieski'];
  klik((v) => {
    if (v === kolej[s0().farby.length] && !s0().krople.length) kap(s0(), v);
  });
  for (let i = 0; i < 2; i++) {
    krok(i);
    tylko(kolej[i]);
    palec(kolej[i]);
    cel(i ? 'k_3b' : 'k_3');
    await S.kiedy(() => s0().farby.length > i);
    palec(null);
  }
  krok(2);
  tylko();
  ogien(true);
  cel('k_3c');
  await S.kiedy(() => s0().gotowe);
  await brawo();
  // pomarańczowa: dziecko wybiera krople samo
  pasek(0.65);
  F.cel = MIX[POM];
  for (;;) {
    cieplo = 0.1;
    nalej([cieplo], [-40]);
    panel();
    kroki([KR('#b8c6cc'), KR('#b8c6cc'), rys(szklo(42, '#ff8c28', 2) + plomien(60, 62))]);
    klik((v) => {
      const s = s0(),
        ile = new Set([...s.farby, ...s.krople.map((q) => q.k)]);
      if (ile.size < 2 && !ile.has(v)) kap(s, v);
    });
    cel('k_4');
    await S.kiedy(() => {
      krok(s0().farby.length);
      return s0().farby.length > 1;
    });
    tylko();
    ogien(cieplo < 0.7);
    await S.kiedy(() => s0().gotowe);
    if ([...s0().farby].sort().join('+') === POM) break;
    klik(null);
    D.niewiem();
    await say('k_zle');
  }
  await brawo();
  F.cel = null;
  await koniec(
    'c_zas',
    'k_zyc',
    [
      rys(szklo(14, '#8fe0f2', 14) + szklo(70, '#8fe0f2', 14) + sniezka(32, 78) + plomien(86, 66)),
      rys(szklo(14, '#8fe0f2', 32) + szklo(70, '#8fe0f2', 32) + kropla(32, 6, '#1e6eeb') + kropla(88, 6, '#1e6eeb')),
      rys(szklo(14, '#b9dcf2', 14) + kropla(32, 28, '#1e6eeb') + szklo(70, '#4a8df0', 14)),
    ],
    1,
    herbata,
  );
}

/* ===== Kapusta-detektyw: kolor zdradza kwas i zasadę ===== */
// n: krople cytryny minus łyżeczki sody
const SOK = { '-3': [72, 178, 120], '-2': [40, 160, 160], '-1': [58, 110, 220], 0: [128, 76, 178], 1: [226, 88, 164], 2: [240, 62, 110], 3: [236, 46, 66] };
const sokKol = (n) => SOK[clamp(n, -3, 3)];
const Z = { sz: [], sp: [] };
const naczynia = (ns, sok) => {
  const o = Math.min(140, (S.szer() - 40) / ns.length);
  Z.sz = ns.map((n, i) => ({ n, x: (i - (ns.length - 1) / 2) * o, sok, k: sok ? sokKol(n) : [205, 238, 246], b: 0 }));
  Z.sp = [];
};
const dodaj = (i, co) => Z.sp.push({ i, co, y: 40, v: 0 });
const krokZ = (dt) => {
  for (const p of Z.sp) {
    p.v += 800 * dt;
    p.y += p.v * dt;
    if (p.y < 176) continue;
    p.ok = 1;
    const s = Z.sz[p.i],
      x = S.szer() / 2 + s.x;
    D.plum();
    S.iskry(x, 176, 9, ['#fff', p.co === 'cytryna' ? K.sun : p.co === 'sok' ? '#a879d8' : '#d8f0f5'], 150);
    if (p.co === 'sok') s.sok = 1;
    else {
      // kwas spotyka sodę: powstają bąbelki gazu
      if ((p.co === 'cytryna' && s.n < 0) || (p.co === 'soda' && s.n > 0)) s.b = 1.6;
      s.n = clamp(s.n + (p.co === 'cytryna' ? 1 : -1), Z.cel === null ? -3 : -2, Z.cel === null ? 3 : 2);
    }
  }
  Z.sp = Z.sp.filter((p) => !p.ok);
  for (const s of Z.sz) {
    if (s.sok) s.k = ku(s.k, sokKol(s.n), Math.min(1, dt * 2.6));
    if (s.b > 0) {
      s.b -= dt;
      if (Math.random() < 0.6) S.iskry(S.szer() / 2 + s.x + rnd(-30, 30), 180, 1, ['#ffffffcc'], 70);
    }
  }
};
const cytryna = (c, x, y, r = 24) => {
  S.el(x, y, r * 1.15, r, '#f2b705');
  S.el(x, y, r, r * 0.84, '#fff6c2');
  c.strokeStyle = K.sun;
  c.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos((i * PI) / 3) * r * 0.75, y + Math.sin((i * PI) / 3) * r * 0.62);
    c.stroke();
  }
};
const lyzka = (x, y) => {
  S.rr(x + 14, y - 4, 58, 7, 3, '#c6d5da');
  S.el(x, y, 23, 12, '#8fa3ab');
  S.el(x, y - 5, 20, 11, '#fff');
};
const gwiazda = (c, x, y, r) => {
  c.fillStyle = K.sun;
  c.strokeStyle = K.ink;
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -PI / 2 + (i * PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fill();
  c.stroke();
};
/* Zajrzyjmy do środka: barwnik łapie kulkę i zmienia kształt, soda kulki zabiera. */
const wSrodku = (E) => {
  const B = [-125, 0, 125].map((x, i) => ({ x, y: 240 + (i % 2) * 34, r: 0, n: 0, k: [128, 76, 178] }));
  const kulki = B.map((b, i) => ({ x: b.x * 0.35, y: 60, op: 0.3 + i * 0.35 }));
  let tlo = [128, 76, 178],
    faza = 0,
    t = 0;
  const twarz = (c, x, y, usm) => {
    for (const o of [-1, 1]) {
      S.el(x + o * 13, y - 6, 7, 8, '#fff');
      S.el(x + o * 13, y - 4, 3.5, 4.5, K.ink);
    }
    c.strokeStyle = K.ink;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    if (usm) c.arc(x, y + 6, 8, 0.2, PI - 0.2);
    else c.arc(x, y + 14, 6, PI + 0.4, -0.4);
    c.stroke();
  };
  return {
    r: (dt, c, W, H) => {
      if (faza !== E.faza) {
        faza = E.faza;
        t = 0;
      }
      t += dt;
      const e = Math.min(1, dt * 4),
        ma = faza === 2 && t > 1,
        bez = faza === 3 && t > 2;
      tlo = ku(tlo, sokKol(bez ? -1 : ma || faza === 3 ? 1 : 0), e * 0.5);
      S.wiel(rgb(ku(tlo, [255, 255, 255], 0.62)), [0, 0], [W, 0], [W, H], [0, H]);
      for (let i = 0; i < 16; i++) S.el((i * 137 + Math.sin(performance.now() / 1400 + i) * 20) % W, (i * 71) % H, 18 + (i % 3) * 9, 18 + (i % 3) * 9, '#ffffff33');
      if (faza < 3) cytryna(c, W / 2, 44, 40);
      c.save();
      c.translate(W / 2, 225);
      if (W > 450) c.scale(1.2, 1.2);
      c.translate(-W / 2, -225);
      B.forEach((b, i) => {
        const x = W / 2 + b.x,
          y = b.y + Math.sin(performance.now() / 500 + i * 2) * 6,
          q = kulki[i],
          zlapal = faza > 1 && !(faza === 3 && t > 1 + i * 0.35);
        b.k = ku(b.k, sokKol(faza === 3 && t > 1.2 + i * 0.35 ? -1 : faza > 1 && t > 0.5 + i * 0.3 - (faza === 3 ? 9 : 0) ? 1 : 0), e);
        const okragly = clamp((b.k[0] - 128) / 90, 0, 1); // z kulką okrągły, bez kulki kanciasty
        // ręce: z kulką w górze, bez kulki szeroko
        c.strokeStyle = rgb(b.k);
        c.lineWidth = 9;
        c.lineCap = 'round';
        for (const o of [-1, 1]) {
          c.beginPath();
          c.moveTo(x + o * 30, y);
          c.quadraticCurveTo(x + o * 52, y - 14, x + o * (zlapal ? 16 : 50), y - (zlapal ? 50 : 36));
          c.stroke();
        }
        S.rr(x - 38, y - 34, 76, 68, 14 + 20 * okragly, rgb(b.k));
        twarz(c, x, y, zlapal || faza === 3);
        // soda przychodzi po kulkę
        if (faza === 3) {
          const w = clamp((t - i * 0.35) * 1.1, 0, 1),
            u = clamp((t - 1.5 - i * 0.35) * 0.9, 0, 1),
            sy = -40 + w * (y - 98 + 40) - u * 30;
          q.x = b.x;
          q.y = t > 1 + i * 0.35 ? sy : y - 62;
          S.rr(x - 26, sy - 24, 52, 48, 9, '#fff');
          S.rr(x - 26, sy + 14, 52, 10, 5, '#c6d5da');
          if (t <= 1 + i * 0.35) {
            for (const o of [-1, 1]) S.el(x + o * 10, sy - 6, 4, 5, K.ink);
            S.el(x, sy + 8, 9, 6, K.ink);
          } else for (const o of [-1, 1]) S.el(x + o * 16, sy - 12, 3, 3.5, K.ink);
        } else if (faza > 1) {
          q.x += (b.x - q.x) * e * 1.6;
          q.y += (y - 62 - q.y) * e * 1.6;
        } else if (faza && t > q.op) {
          q.x += (b.x * 0.55 + Math.sin(performance.now() / 400 + i * 3) * 12 - q.x) * e * 0.5;
          q.y += (138 + Math.cos(performance.now() / 500 + i * 2) * 8 - q.y) * e * 0.5;
        }
        if (faza > 1 || (faza && t > q.op)) {
          const qx = W / 2 + q.x;
          S.el(qx, q.y, 15, 15, '#fff');
          S.el(qx, q.y, 12.5, 12.5, K.sun);
          S.el(qx - 4, q.y - 4, 3.5, 3.5, '#fff');
        }
      });
      c.restore();
    },
    oko: () => [W0(), 200],
  };
};
const W0 = () => S.szer() / 2;
const kapusciana = (tryb) => ({
  r: (dt, c, W, H) => {
    if (tryb === 'basen')
      S.tlo('basen', () => {
        S.wiel('#e5f8fb', [0, 0], [W, 0], [W, H], [0, H]);
        for (let x = 0; x < W; x += 40) for (let y = 0; y < 110; y += 40) S.rr(x + 2, y + 2, 36, 36, 4, '#bdeefb');
        S.wiel(S.gr(0, 110, 0, H, '#29d3ff', '#1573a8'), [0, 110], [W, 110], [W, H], [0, H]);
        for (let i = 0; i < 14; i++) S.el((i * 151) % W, 130 + ((i * 47) % 250), 44, 3, '#ffffff66');
      });
    else S.pracownia();
    krokZ(dt);
    for (const s of Z.sz) {
      const x = W / 2 + s.x;
      szklanka(c, x, 146, 92, 144, rgb(s.k, s.sok ? 0.94 : 0.5), 0.76, () => {
        if (!s.sok) return;
        for (let i = 0; i < 4; i++) S.el(x + Math.sin(performance.now() / 700 + i * 2) * 26, 200 + i * 22, 24, 9, rgb(ku(s.k, [255, 255, 255], 0.35), 0.35));
        if (s.b > 0) for (let i = 0; i < 9; i++) S.el(x + Math.sin(i * 7) * 34, 284 - ((performance.now() / 8 + i * 37) % 104), 4, 4, '#ffffffbb');
      });
      if (Z.nr) {
        S.el(x, 122, 17, 17, K.ink);
        c.fillStyle = '#fff';
        c.font = '800 20px Nunito,sans-serif';
        c.textAlign = 'center';
        c.fillText(Z.sz.indexOf(s) + 1, x, 129);
      }
    }
    for (const p of Z.sp) {
      const x = W / 2 + Z.sz[p.i].x;
      if (p.co === 'cytryna') {
        cytryna(c, x, 40);
        kapka(x, p.y + 20, '#ffe28a');
      } else if (p.co === 'soda') {
        lyzka(x, 40);
        for (let i = 0; i < 7; i++) S.rr(x - 14 + i * 4, p.y + ((i * 13) % 22), 6, 6, 1, '#fff');
      } else kapka(x, p.y, '#804cb2', 14);
    }
    if (Z.cel !== null) {
      // drabinka kolorów: cytryna ciągnie w lewo, soda w prawo
      const px = (n) => W / 2 - n * 54,
        y = 340;
      Z.m += (Z.sz[0].n - Z.m) * Math.min(1, dt * 8);
      S.rr(W / 2 - 194, y - 30, 388, 60, 30, '#0b2b36cc');
      for (let n = -2; n < 3; n++) S.el(px(n), y, 20, 20, rgb(sokKol(n)));
      c.strokeStyle = '#fff';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(px(Z.m), y, 24, 0, 7);
      c.stroke();
      gwiazda(c, px(Z.cel), y, 13 + Math.sin(performance.now() / 220) * 2);
      cytryna(c, W / 2 - 166, y, 15);
      S.el(W / 2 + 166, y + 4, 17, 9, '#8fa3ab');
      S.el(W / 2 + 166, y, 14, 8, '#fff');
    }
  },
  oko: () => [S.szer() / 2 + (Z.sz[Z.sp[0]?.i ?? 0]?.x || 0), 200],
  d: (p) => {
    const i = Z.sz.findIndex((s) => Math.abs(S.szer() / 2 + s.x - p.x) < 50 && p.y > 110);
    if (i >= 0) Z.tap?.(i);
  },
});
const basen = () => {
  Object.assign(Z, { nr: 0, cel: null, tap: null });
  naczynia([0], 1);
  Z.sz[0].k = [205, 238, 246];
  Z.sz[0].sok = 0;
  dodaj(0, 'sok');
  return kapusciana('basen');
};
const CYT =
  '<ellipse cx="17" cy="15" rx="15" ry="12" fill="#ffc92e" stroke="#a8730a" stroke-width="2"/><path d="M17 15V6M17 15l9-4M17 15l8 6M17 15l-8 6M17 15l-9-4" stroke="#fff6c2" stroke-width="3"/>';
const SOD =
  '<path d="M16 13h17" stroke="#8fa3ab" stroke-width="4" stroke-linecap="round"/><ellipse cx="11" cy="15" rx="10" ry="6" fill="#8fa3ab"/><ellipse cx="11" cy="12" rx="8" ry="6" fill="#fff" stroke="#8fa3ab"/>';
async function kapusta(L, w) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, klik, kroki, krok, palec } = L;
  Object.assign(Z, { nr: 0, cel: null, tap: null });
  naczynia([0, 0], 1);
  S.scena(kapusciana());
  await sleep(400);
  let t = say('h_1');
  await sleep(1500);
  dodaj(0, 'cytryna');
  await t;
  await sleep(500);
  t = say('h_2');
  await sleep(300);
  dodaj(1, 'soda');
  await t;
  await sleep(700);
  pasek(0.12);
  const E = { faza: 0 };
  S.scena(wSrodku(E));
  for (const [n, id] of ['h_jak1', 'h_jak2', 'h_jak3'].entries()) {
    const f = n + 1;
    E.faza = f;
    D[f < 3 ? 'plum' : 'mniam']();
    await Promise.all([say(id), sleep(f < 3 ? 2400 : 3400)]);
    await sleep(300);
  }
  pasek(0.2);
  naczynia([1], 1);
  S.scena(kapusciana());
  const traf = await zaklad('h_q', [rys(szklo(42, '#e258a4', 16)), rys(szklo(42, '#804cb2', 16)), rys(szklo(42, '#1c9a4a', 16))], ['Zostanie różowy', 'Wróci fioletowy', 'Będzie zielony'], 1);
  przyciski('');
  dodaj(0, 'soda');
  await sleep(1900);
  await werdykt(traf);
  await say('h_3');
  // zagadka: trzy takie same szklanki
  pasek(0.42);
  const ns = [
    [1, 0, -1],
    [0, 1, -1],
    [-1, 0, 1],
    [0, -1, 1],
  ][Math.floor(Math.random() * 4)];
  naczynia(
    ns.map((n) => n * 2),
    0,
  );
  Z.nr = 1;
  let trop = 0;
  const lej = async (i) => {
    if (trop || Z.sz[i].sok || Z.sp.some((p) => p.i === i)) return;
    dodaj(i, 'sok');
    await sleep(1300);
    if (ns[i] > 0) trop = 1;
    else say('h_nie');
  };
  Z.tap = lej;
  przyciski(
    ns.map((_, i) => `<button class="btn go nr" data-v="${i}" aria-label="Wlej sok do szklanki ${i + 1}"><svg viewBox="3 2 18 20">${kropla(12, 3, '#804cb2')}</svg>${i + 1}</button>`).join(''),
  );
  kroki([rys(szklo(42, '#d8f0f5', 24) + kropla(60, 2, '#804cb2')), rys(szklo(20, '#e258a4', 20) + `<g transform="translate(70 34)">${CYT}</g>`)]);
  klik((v) => lej(+v));
  cel('h_4');
  await S.kiedy(() => {
    krok(Z.sz.some((s) => s.sok) ? 1 : 0);
    return trop;
  });
  klik(null);
  kroki(null);
  Z.tap = null;
  S.konfetti();
  mina('happy');
  await say('h_tak');
  mina();
  Z.nr = 0;
  // traf w kolor: cel jest dalej o jedną, dwie i cztery krople
  const cele = [
    [0, 2],
    [0, -2],
    [-2, 1],
  ];
  for (let n = 0; n < 3; n++) {
    pasek(0.55 + n * 0.09);
    naczynia([cele[n][0]], 1);
    Z.cel = cele[n][1];
    Z.m = cele[n][0];
    przyciski(`<button class="btn" data-v="cytryna"><svg viewBox="0 0 34 30">${CYT}</svg>Cytryna</button><button class="btn" data-v="soda"><svg viewBox="0 0 34 30">${SOD}</svg>Soda</button>`);
    klik((v) => {
      if (Z.sp.length < 2) dodaj(0, v);
    });
    if (!n) {
      cel('h_5');
      palec('cytryna');
    }
    await S.kiedy(() => !Z.sp.length && Z.sz[0].n === Z.cel && Math.abs(Z.sz[0].k[0] - sokKol(Z.cel)[0]) + Math.abs(Z.sz[0].k[2] - sokKol(Z.cel)[2]) < 12);
    klik(null);
    D.dobrze();
    S.iskry(S.szer() / 2, 200, 26, [rgb(sokKol(Z.cel)), '#fff']);
    await sleep(700);
  }
  S.konfetti();
  mina('oczko tanczy');
  await say('h_tak');
  mina();
  Z.cel = null;
  await koniec(
    'c_zas',
    'h_zyc',
    [
      rys('<circle cx="60" cy="45" r="28" fill="#804cb2"/><path d="M60 17v56M60 45 38 30M60 45l22-15M60 58 42 66M60 58l18 8" stroke="#e9d5ff" stroke-width="4" fill="none"/>'),
      rys(
        '<path d="M26 32h68v34q0 10-10 10H36q-10 0-10-10z" fill="#8fa3ab" stroke="#0b2b36" stroke-width="4"/><path d="M30 40h60v8H30z" fill="#804cb2"/>' +
          str('M44 24q-6-8 0-16M60 24q-6-8 0-16M76 24q-6-8 0-16', '#8fa3ab'),
      ),
      rys(szklo(4, '#e258a4', 20) + szklo(42, '#804cb2', 20) + szklo(80, '#3a6edc', 20)),
    ],
    1,
    basen,
  );
}

/* ===== Soda i ocet: gaz robi się z pary ===== */
const G = { so: [], oc: [] };
const BX = () => S.szer() / 2;
const wsad = (s, o) => {
  G.so = Array.from({ length: s }, () => ({ w: 0, x: 0, y: 0, n: 0 }));
  G.oc = Array.from({ length: o }, () => ({ w: 0, x: 0, y: 0, n: 0 }));
  Object.assign(G, { gaz: 0, r: 0, faza: 0, t: 0 });
};
const PX = (znak) => -138 + znak * 29; // miejsce sody i octu w parze
const PY = (i) => 302 - i * 50;
const rBal = (n) => (n <= 0 ? 0 : 27 * Math.cbrt(n));
const krokG = (dt) => {
  G.t += dt;
  // na stole rzędami: soda i ocet obok siebie, od razu widać, komu brakuje pary
  const uklad = (t, znak) =>
    t.forEach((q, i) => {
      let x, y;
      if (q.w) {
        x = znak * (13 + (i % 2) * 17);
        y = 314 - Math.floor(i / 2) * 19;
      } else {
        x = PX(znak);
        y = PY(i);
      }
      if (!q.n) {
        q.n = 1;
        q.x = x;
        q.y = q.w ? y : 40;
      }
      const e = Math.min(1, dt * 8);
      q.x += (x - q.x) * e;
      q.y += (y - q.y) * e;
    });
  uklad(G.so, -1);
  uklad(G.oc, 1);
  G.r += (rBal(G.gaz) - G.r) * Math.min(1, dt * 5);
  if (!G.faza || G.t < 0.6) return;
  G.t = 0;
  if (G.faza === 1) {
    for (const q of [...G.so, ...G.oc]) q.w = 1;
    D.plum();
    G.faza = 2;
    return;
  }
  // para łączy się i znika jako gaz; kto nie ma pary, zostaje
  if (G.so.length && G.oc.length && G.faza === 2) {
    G.so.pop();
    G.oc.pop();
    G.gaz++;
    D.mniam();
    S.iskry(BX(), 290, 16, ['#fff', '#d8f0f5'], 170);
  } else G.faza = 3;
};
const butelka = () => ({
  r: (dt, c, W) => {
    S.pracownia();
    krokG(dt);
    const x = BX(),
      yb = 174 - G.r * 1.05;
    if (G.cel) {
      c.setLineDash([9, 8]);
      c.strokeStyle = '#ffffffaa';
      c.lineWidth = 3;
      const q = rBal(G.cel);
      c.beginPath();
      c.ellipse(x, 174 - q * 1.05, q, q * 1.05, 0, 0, 2 * PI);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#fff';
      c.font = '800 34px Nunito,sans-serif';
      c.textAlign = 'center';
      c.fillText(G.cel, x + rBal(4) + 34, 100);
      S.el(x + rBal(4) + 34, 120, 13, 14, '#ef4444');
    }
    if (G.r > 4) {
      S.el(x, yb, G.r, G.r * 1.05, '#ef4444ee');
      S.el(x - G.r * 0.35, yb - G.r * 0.4, G.r * 0.16, G.r * 0.26, '#ffffffaa', 0.4);
      for (let i = 0; i < G.gaz; i++) {
        const a = i * 2.4 + performance.now() / 1500,
          d = G.gaz > 1 ? G.r * 0.45 : 0;
        S.el(x + Math.cos(a) * d, yb + Math.sin(a) * d, 11, 11, '#ffffffcc');
        S.el(x + Math.cos(a) * d - 3, yb + Math.sin(a) * d - 3, 3, 3, '#fff');
      }
    } else S.rr(x - 9, 158, 18, 18, 7, '#ef4444');
    // puste miejsca w parach: czego jeszcze brakuje
    if (!G.faza) {
      const rzedy = Math.max(G.so.length, G.oc.length, G.miejsca || 0);
      for (let i = 0; i < rzedy; i++) {
        S.rr(x + PX(0) - 58, PY(i) - 23, 116, 46, 23, G.so[i] && G.oc[i] ? '#5df2a055' : '#0b2b3655');
        c.strokeStyle = '#fff';
        c.lineWidth = 2.5;
        c.setLineDash([5, 4]);
        c.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 250);
        c.beginPath();
        if (!G.so[i]) c.roundRect(x + PX(-1) - 14, PY(i) - 14, 28, 28, 6);
        c.stroke();
        c.beginPath();
        if (!G.oc[i]) c.arc(x + PX(1), PY(i), 14, 0, 7);
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
      }
    }
    // butelka
    S.el(x + 6, 330, 62, 10, '#7a3d1c66');
    const ksztalt = () => {
      c.beginPath();
      c.moveTo(x - 13, 174);
      c.lineTo(x - 13, 206);
      c.quadraticCurveTo(x - 52, 224, x - 52, 258);
      c.lineTo(x - 52, 314);
      c.quadraticCurveTo(x - 52, 328, x - 38, 328);
      c.lineTo(x + 38, 328);
      c.quadraticCurveTo(x + 52, 328, x + 52, 314);
      c.lineTo(x + 52, 258);
      c.quadraticCurveTo(x + 52, 224, x + 13, 206);
      c.lineTo(x + 13, 174);
      c.closePath();
    };
    ksztalt();
    c.fillStyle = '#d8f0f544';
    c.fill();
    // na stole duże, w butelce mniejsze
    for (const q of G.so) {
      const r = q.w ? 9 : 14;
      S.rr(x + q.x - r, q.y - r, r * 2, r * 2, r * 0.45, '#fff');
      S.rr(x + q.x - r, q.y + r * 0.45, r * 2, r * 0.55, 3, '#c6d5da');
    }
    for (const q of G.oc) kapka(x + q.x, q.y + (q.w ? 0 : 4), K.sun, q.w ? 9 : 13);
    if (G.faza >= 2 && G.so.length && G.oc.length) for (let i = 0; i < 8; i++) S.el(x + Math.sin(i * 5) * 36, 318 - ((performance.now() / 6 + i * 31) % 90), 4, 4, '#ffffffcc');
    ksztalt();
    c.strokeStyle = '#effbfd';
    c.lineWidth = 4;
    c.stroke();
    S.rr(x - 42, 252, 7, 50, 3, '#ffffff77');
    if (G.faza === 3)
      for (const [t, k] of [
        [G.so, '#ef4444'],
        [G.oc, '#ef4444'],
      ])
        for (const q of t) {
          c.strokeStyle = k;
          c.lineWidth = 3;
          c.beginPath();
          c.arc(x + q.x, q.y, 15 + Math.sin(performance.now() / 150) * 2, 0, 7);
          c.stroke();
        }
  },
  oko: () => [BX(), G.r > 5 ? 120 : 290],
});
/* Zajrzyjmy do środka: te same klocki łączą się inaczej, a biały odlatuje jako gaz. */
const przegrupuj = (E) => {
  const P = [-120, 0, 120];
  let faza = 0,
    t = 0,
    wyp = 0;
  const klocek = (c, x, y, k, oczy) => {
    S.rr(x - 21, y - 21, 42, 42, 9, k);
    S.rr(x - 15, y - 16, 16, 6, 3, '#ffffff88');
    if (!oczy) return;
    for (const o of [-1, 1]) S.el(x + o * 8, y - 1, 4, 5, K.ink);
    c.strokeStyle = K.ink;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, y + 5, 6, 0.2, PI - 0.2);
    c.stroke();
  };
  return {
    r: (dt, c, W, H) => {
      if (faza !== E.faza) {
        faza = E.faza;
        t = 0;
      }
      t += dt;
      S.wiel(S.gr(0, 0, 0, H, '#ffe9ec', '#d8f0f5'), [0, 0], [W, 0], [W, H], [0, H]);
      const razem = faza > 1 ? 1 : clamp((t - 0.5) * 0.9, 0, 1),
        nowe = faza > 1 ? 1 : clamp((t - 2) * 1.1, 0, 1),
        lot = faza > 1 ? clamp(t * 0.7, 0, 1) : 0;
      wyp += ((faza > 1 && t > 1.2 ? 1 : 0) - wyp) * Math.min(1, dt * 2);
      // skórka balonu: gaz wypycha ją w górę
      const g = 112 - 70 * wyp;
      c.fillStyle = '#ef4444';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(W, 0);
      c.lineTo(W, 116);
      c.quadraticCurveTo(W / 2, g - (116 - g), 0, 116);
      c.closePath();
      c.fill();
      c.strokeStyle = '#b91c1c';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(0, 116);
      c.quadraticCurveTo(W / 2, g - (116 - g), W, 116);
      c.stroke();
      P.forEach((p, i) => {
        const x = W / 2 + p,
          y = 292,
          d = 46 * (1 - razem),
          drz = razem === 1 && nowe < 1 ? Math.sin(t * 40 + i) * 3 : 0,
          m = performance.now() / 260 + i * 2.1;
        // soda: niebieski z białym, ocet: żółty z pomarańczowym
        klocek(c, x - 23 + drz, y - 22 - d, '#7fb8f5');
        klocek(c, x - 23 + 23 * nowe - drz, y + 22 + d - 0, K.sun);
        klocek(c, x + 23 + drz, y + 22 + d - 44 * nowe, K.or);
        const gx = x + 23 + Math.sin(m) * 26 * lot,
          gy = y - 22 - d - 56 * nowe - lot * (y - 78 - 150 + Math.abs(Math.cos(m)) * 34 * wyp + 26 * wyp);
        if (lot) S.el(gx, gy, 32, 32, '#ffffff99');
        klocek(c, gx, gy, '#fff', nowe > 0.6);
      });
      if (wyp > 0.3) for (const p of [-90, 0, 90]) S.strz(W / 2 + p, 96, 0, -30, '#fff');
    },
    oko: () => [BX(), faza > 1 ? 110 : 280],
  };
};
const reakcja = async () => {
  Object.assign(G, { faza: 1, t: 0 });
  await S.kiedy(() => G.faza === 3);
};
/* z życia: ciasto rośnie */
const ciasto = () => {
  let t = 0;
  const b = Array.from({ length: 16 }, (_, i) => [Math.sin(i * 4.1) * 0.75, -Math.abs(Math.cos(i * 2.7)) * 0.85, 3 + (i % 4) * 2]);
  return {
    r: (dt, c, W) => {
      S.pracownia();
      t += dt;
      const x = W / 2,
        q = clamp((t % 6) / 4, 0, 1),
        h = 30 + 88 * q;
      S.el(x + 6, 330, 110, 12, '#7a3d1c66');
      c.fillStyle = '#ffe2b0';
      c.beginPath();
      c.ellipse(x, 232, 92 + q * 8, h, 0, PI, 0);
      c.fill();
      for (const [a, d, r] of b) S.el(x + a * 84, 230 + d * h * 0.92, r * (0.3 + q), r * (0.3 + q), '#fff8ea');
      c.fillStyle = K.sk;
      c.beginPath();
      c.moveTo(x - 106, 230);
      c.quadraticCurveTo(x - 90, 328, x - 40, 328);
      c.lineTo(x + 40, 328);
      c.quadraticCurveTo(x + 90, 328, x + 106, 230);
      c.closePath();
      c.fill();
      S.rr(x - 112, 224, 224, 14, 7, '#0e7490');
      S.rr(x - 78, 254, 8, 42, 4, '#ffffff66');
      if (q < 1) for (const a of [-50, 0, 50]) S.strz(x + a, 218 - h, 0, -26, K.or);
    },
    oko: () => [S.szer() / 2, 180],
  };
};
const BO = (r, n) => rys(butla(52, 42) + (r ? balon(60, 34 - r * 0.4, r) : '<rect x="55" y="34" width="10" height="9" rx="3" fill="#ef4444"/>') + (n || ''));
async function balonGaz(L, w) {
  const { say, sleep, mina, pasek, cel, zaklad, werdykt, przyciski, koniec, wybor, kroki, krok, palec } = L;
  Object.assign(G, { cel: 0, miejsca: 0 });
  wsad(1, 1);
  S.scena(butelka());
  const t = say('s_1');
  await sleep(1500);
  await reakcja();
  await t;
  await sleep(700);
  pasek(0.12);
  const E = { faza: 0 };
  S.scena(przegrupuj(E));
  for (const [n, id] of ['s_jak1', 's_jak2'].entries()) {
    const f = n + 1;
    E.faza = f;
    D[f < 2 ? 'szur' : 'mniam']();
    await Promise.all([say(id), sleep(3600)]);
    await sleep(300);
  }
  pasek(0.2);
  wsad(2, 1);
  S.scena(butelka());
  const traf = await zaklad('s_q', [BO(0), BO(13), BO(21)], ['Nie urośnie', 'Taki sam', 'Większy'], 1);
  przyciski('');
  await reakcja();
  await werdykt(traf);
  await say('s_2');
  const PARA = `<g transform="translate(16 32)">${SOD}</g>`;
  // najpierw miejsca na pary widać od razu, potem jedna soda szuka pary sama
  for (const [n, id, ile, juz] of [
    [0, 's_3', 2, 0],
    [1, 's_4', 3, 1],
  ]) {
    pasek(0.45 + n * 0.2);
    G.cel = ile;
    G.miejsca = n ? 0 : ile;
    for (;;) {
      wsad(juz, 0);
      const guz = () => {
        const s = G.so.length,
          o = G.oc.length;
        przyciski(
          `<button class="btn" data-v="s" ${s > 3 ? 'disabled' : ''}><svg viewBox="0 0 34 30">${SOD}</svg>Soda</button><button class="btn" data-v="o" ${o > 3 ? 'disabled' : ''}><svg viewBox="3 2 18 20">${kropla(12, 3, K.sun)}</svg>Ocet</button><button class="btn go" data-v="c" aria-label="Zabierz" ${s + o > juz ? '' : 'disabled'}><img src="img/counterclockwise-arrows-button.svg" alt=""></button><button class="btn ow" data-v="m" ${s && o ? '' : 'disabled'}>Połącz!</button>`,
        );
        const pelno = s >= ile && o >= ile;
        krok(pelno ? 1 : 0);
        if (!n) palec(pelno ? 'm' : s <= o ? 's' : 'o');
      };
      kroki([
        rys(PARA + kropla(86, 34, K.sun)),
        rys(butla(52, 42) + kropla(74, 10, K.sun) + '<rect x="38" y="14" width="16" height="16" rx="4" fill="#fff" stroke="#8fa3ab" stroke-width="3"/>'),
        BO(20),
      ]);
      cel(id);
      for (;;) {
        guz();
        const v = await wybor();
        if (v === 'm') break;
        if (v === 's') G.so.push({ w: 0, n: 0 });
        if (v === 'o') G.oc.push({ w: 0, n: 0 });
        if (v === 'c') wsad(juz, 0);
      }
      przyciski('');
      krok(2);
      await reakcja();
      await sleep(500);
      const reszta = G.so.length + G.oc.length;
      if (G.gaz === ile && !reszta) break;
      mina('sad');
      D.niewiem();
      await say(reszta ? 's_reszta' : G.gaz < ile ? 's_malo' : 's_duzo');
      mina();
    }
    kroki(null);
    S.konfetti();
    mina(n ? 'szok tanczy' : 'happy');
    await say('s_tak');
    mina();
  }
  await koniec(
    'c_zas',
    's_zyc',
    [
      rys(butla(52, 34, '#ffe9a0') + kropla(60, 8, '#ffc92e')),
      rys(butla(24, 34) + `<g transform="translate(74 22)">${SOD}</g>` + str('M74 60h26m-26 0', '#8fa3ab') + '<path d="M78 48q10 26 20 0z" fill="#ef4444"/>'),
      BO(22),
    ],
    1,
    ciasto,
  );
}

export const CHEMIA = [
  { id: 'c2', nazwa: 'Kolory', poziom: 1, obraz: rys(szklo(42, '#4bbe5a', 34) + kropla(48, 8, '#ffc92e') + kropla(72, 8, '#1e6eeb')), graj: kolory },
  { id: 'c3', nazwa: 'Kapusta', poziom: 2, obraz: rys(szklo(4, '#e258a4', 20) + szklo(42, '#804cb2', 20) + szklo(80, '#3a6edc', 20)), graj: kapusta },
  { id: 'c4', nazwa: 'Balon', poziom: 3, obraz: BO(20), graj: balonGaz },
];
