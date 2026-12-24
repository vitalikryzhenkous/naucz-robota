// Misje: dziecko pomaga człowiekowi. Doświadczenie daje zasadę, misja uczy jej używać.
// Kroki: zauważ, przypomnij, zgadnij, sprawdź, popraw, przekaż. Adres: #misja-1, bez wejścia z mapy.
// Uczucia mają tylko ludzie. Alebob podaje pewny, ale zły plan i nie wie, czy smakuje.
import * as S from './sceny.js';
import { sfx as D } from './sfx.js';
import { rys, str, kost, kropla } from './rysunki.js';
import { lin, gladko, kreska, pokoj, stol, robocik } from './historie.js';
import { KOSTKI, start, zmien, slodycz, strzalka, POLE } from './lemoniada.js';
const { K } = S;
const PI = Math.PI;

/* ---------- rysunek ---------- */
const w = (c, [x, y, s = 1], f, o = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(o);
  c.scale(s, s);
  f();
  c.restore();
};
const pelne = (c, d, k) => {
  c.fillStyle = k;
  c.fill(new Path2D(d));
};
const linia = (c, d, k, g = 5) => {
  c.strokeStyle = k;
  c.lineWidth = g;
  c.lineCap = c.lineJoin = 'round';
  c.stroke(new Path2D(d));
};
const pisz = (c, t, x, y, r, k = '#fff') => {
  c.fillStyle = k;
  c.font = `800 ${r}px Nunito,ui-rounded,"Trebuchet MS",sans-serif`;
  c.textAlign = 'center';
  c.fillText(t, x, y);
};
// Ludzie: środek na dole tułowia, mina: '', 'fuj' albo 'ok'.
const dziadek = (c, m = '', t = 0) => {
  pelne(c, 'M-62 0q0-72 62-72t62 72z', '#5b7f95');
  S.el(0, -124, 52, 52, '#f6cfa8');
  linia(c, 'M-50-134q-6-20 10-34M50-134q6-20-10-34', '#e9eef0', 16);
  const br = m === 'fuj' ? 4 : 0;
  linia(c, `M-28 ${-146 - br / 2}l18 ${2 + br * 1.5}M28 ${-146 - br / 2}l-18 ${2 + br * 1.5}`, '#dfe6e8', 8);
  if (m === 'fuj') linia(c, 'M-28-130l16 7-16 6M28-130l-16 7 16 6', K.ink);
  else if (m === 'ok') linia(c, 'M-28-122q8-10 16 0M12-122q8-10 16 0', K.ink);
  else for (const q of [-19, 19]) S.el(q, -124, 4.5, t % 3.4 > 3.25 ? 0.8 : 6, K.ink);
  pelne(c, 'M-28-106q14-12 28 0 14-12 28 0-14 10-28 2-14 8-28-2z', '#e9eef0');
  if (m === 'fuj') linia(c, 'M-16-90q5-6 10 0t10 0 10 0', K.ink);
  else if (m === 'ok') linia(c, 'M-15-94q15 15 30 0', K.ink);
  else linia(c, 'M-8-91h16', K.ink);
};
const ola = (c, m = 'ok') => {
  pelne(c, 'M-46 0q0-52 46-52t46 52z', K.or);
  linia(c, 'M-46-102q-22 20-16 58M46-102q22 20 16 58', '#7a4a2b', 17);
  S.el(0, -102, 46, 46, '#f8d9b8');
  pelne(c, 'M-46-106q4-46 46-46t46 46q-22-22-46-22t-46 22z', '#7a4a2b');
  linia(c, 'M-24-100q7-9 14 0M10-100q7-9 14 0', K.ink);
  linia(c, m === 'ok' ? 'M-16-84q16 16 32 0' : 'M-10-80h20', K.ink);
};
const dymek = (c, x, y, sz, t) => {
  S.rr(x - sz / 2, y, sz, 44, 16, '#fff');
  S.wiel('#fff', [x - sz / 2 + 14, y + 36], [x - sz / 2 + 44, y + 40], [x - sz / 2 + 6, y + 62]);
  pisz(c, t, x, y + 30, 21, K.ink);
};
const KOLOR = (v) => ['#ffd64d', '#ffe27a', '#ffeb9c', '#fff0b3', '#fff5cc'][Math.min(4, Math.max(0, Math.round((v - 1) * 2)))];
// Dzbanek: środek dna w (0,0), 230 wysoki, 70 na każdą porcję wody. Kostki to cukier, którego naprawdę nie widać.
const dzbanek = (c, { v = 1, n = KOSTKI, t = 0, kostki = true, pod = [] }) => {
  const h = 70 * v,
    sz = (y) => 72 + y * 0.09;
  linia(c, 'M-88-190q-40 6-36 62t46 62', '#d8f0f5', 10);
  S.wiel(KOLOR(v), [-sz(h), -h], [sz(h), -h], [sz(0), -4], [-sz(0), -4]);
  S.el(0, -h, sz(h), 5, '#ffffff88');
  if (kostki) {
    const rz = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) {
      const p = (pod[i] ??= { x: 0, y: -h });
      const ile = Math.min(4, n - Math.floor(i / 4) * 4),
        cx = (((i % 4) + 0.5) / ile - 0.5) * 124,
        cy = -((Math.floor(i / 4) + 0.5) / rz) * (h - 8) - 4;
      p.x += (cx - p.x) * 0.06;
      p.y += (cy - p.y) * 0.06;
      const r = S.spok ? 0 : 3;
      S.rr(p.x - 9 + Math.sin(t * 1.1 + i * 2) * r * 1.6, p.y - 9 + Math.cos(t * 1.4 + i * 3) * r, 18, 18, 4, K.ink);
      S.rr(p.x - 7 + Math.sin(t * 1.1 + i * 2) * r * 1.6, p.y - 7 + Math.cos(t * 1.4 + i * 3) * r, 14, 14, 3, '#fff');
    }
  }
  linia(c, 'M-94-230L-74-6q1 6 8 6H66q7 0 8-6L94-230', '#effbfd', 6);
  S.rr(-78, -196, 7, 120, 3, '#ffffff66');
};
// Skala słodyczy: góra bardzo słodko, zielone pole mniej słodko. Czy smakuje, wie tylko dziadek.
const skala = (c, s, podpis = '', pole = true) => {
  S.rr(-15, -190, 30, 180, 15, K.ink);
  if (pole) S.rr(-15, -10 - 180 * POLE[1], 30, 180 * (POLE[1] - POLE[0]), 4, '#27b36a');
  const y = -10 - 180 * strzalka(s);
  S.wiel(K.sun, [-42, y - 14], [-18, y], [-42, y + 14]);
  kostkaMala(c, 0, -206);
  if (podpis) pisz(c, podpis, 0, 16, 19);
};
const kostkaMala = (c, x, y) => {
  for (const q of [-9, 9]) S.rr(x + q - 7, y - 7, 14, 14, 3, '#fff');
  S.rr(x - 7, y - 21, 14, 14, 3, '#fff');
};
const szklaneczka = (c, v) => {
  S.wiel(KOLOR(v), [-25, -58], [25, -58], [21, -3], [-21, -3]);
  linia(c, 'M-29-78L-23 0H23L29-78', '#effbfd', 4.5);
};
const ksiezyc = (x, y, r, k) => {
  S.el(x, y, r, r, '#fdf3c4');
  S.el(x + r * 0.45, y - r * 0.2, r * 0.85, r * 0.85, k);
};

/* ---------- sceny ---------- */
// Stół z ludźmi: st.f to chwila, od której dziadek pije; st.po to mina po łyku.
const przyStole = (st) => ({
  r: (dt, c, W, H) => {
    st.t += dt;
    st.f += dt;
    const x = W / 2,
      m = Math.min(1.25, W / 400),
      dx = 112 * m;
    pokoj(`mi-stol${W | 0}`, W, H, '#7fb7ae', () => {
      S.rr(x - 52, 26, 104, 92, 8, '#fdfcf7');
      S.rr(x - 44, 34, 88, 76, 4, '#a9e2f3');
      S.rr(x - 2, 34, 4, 76, 0, '#fdfcf7');
    });
    const lyk = st.pije ? gladko(lin(st.f, 0.3, 1.1)) * (1 - gladko(lin(st.f, 2.1, 2.9))) : 0,
      mina = st.pije && st.f > 1.9 ? st.po : st.m;
    w(c, [x - dx, 312, 1.22], () => dziadek(c, mina, st.t), mina === 'fuj' && !S.spok ? Math.sin(Math.min(st.f, 4) * 22) * 0.012 : 0);
    w(c, [x + dx, 312, 1.22], () => ola(c));
    stol(x, 306, Math.min(W - 16, 660));
    // osiem kostek wpada do dzbanka
    if (st.wsyp !== undefined) {
      st.wsyp += dt;
      for (let i = 0; i < KOSTKI; i++) {
        const q = lin(st.wsyp, 0.8 + i * 0.34, 1.3 + i * 0.34);
        if (q > 0 && q < 1) S.kostka(x + 62 * m - q * 50 * m, 150 - Math.sin(q * PI) * 46 + q * 100, 7);
        if (q >= 1 && !st.byly.has(i)) {
          st.byly.add(i);
          D.plum();
        }
      }
    }
    w(c, [x + 14, 306, 0.44], () => dzbanek(c, { v: st.v, kostki: false }));
    w(c, [x - 56 - lyk * (dx - 62), 306 - lyk * 78, 0.8], () => szklaneczka(c, st.v), lyk * -0.75);
    if (st.mowi) dymek(c, x + 6, 44, 212, st.mowi);
  },
  oko: () => [S.szer() / 2 - 110, 160],
});
const stolik = (dane) => ({ t: 0, f: 0, m: '', v: 1, po: 'fuj', byly: new Set(), ...dane });

// Plan Aleboba w dymku: kostki, noc, pusty dzbanek.
const plan = () => {
  let t = 0;
  const pod = [];
  return {
    r: (dt, c, W, H) => {
      t += dt;
      const x = W / 2;
      pokoj(`mi-plan${W | 0}`, W, H, '#5c86a8');
      S.rr(x - 188, 24, 376, 176, 30, '#fff');
      S.el(x + 6, 216, 13, 10, '#fff');
      S.el(x + 2, 236, 7, 6, '#fff');
      const j = lin(t, 0.3, 0.8), n = lin(t, 1.4, 1.9), p = lin(t, 2.5, 3);
      S.rr(x - 176, 40, 104, 144, 18, '#1b7690');
      S.rr(x - 52, 40, 104, 144, 18, K.ink);
      S.rr(x + 72, 40, 104, 144, 18, '#1b7690');
      if (j) w(c, [x - 119, 172, 0.42 * j + 0.01], () => dzbanek(c, { v: 2, t, pod }));
      if (n) {
        ksiezyc(x, 104, 26 * n, K.ink);
        for (const [a, b] of [[-32, 66], [34, 76], [-28, 156], [30, 150]]) S.el(x + a, b, 2.5 * n, 2.5 * n, '#fff');
      }
      if (p) {
        w(c, [x + 129, 172, 0.42 * p + 0.01], () => dzbanek(c, { v: 2, n: 0 }));
      }
      robocik(c, x, 372, 120, { m: 'ha', p: 1.9 + Math.sin(t * 6) * 0.2, l: 0.9, o: Math.sin(t * 3) * 0.04 });
    },
    oko: () => [S.szer() / 2, 110],
  };
};

// Noc w kuchni: n.q od 0 do 1. Potem wczoraj i dziś stoją obok siebie.
const noc = (n) => ({
  r: (dt, c, W, H) => {
    n.t += dt;
    if (n.idzie) n.q = Math.min(1, n.q + dt / 4.2);
    const x = W / 2,
      ciemno = Math.sin(n.q * PI),
      niebo = (a) => S.wiel(a, [x - 170, 22], [x + 170, 22], [x + 170, 118], [x - 170, 118]);
    pokoj(`mi-noc${W | 0}`, W, H, '#7fb7ae');
    S.rr(x - 180, 12, 360, 116, 10, '#fdfcf7');
    niebo('#a9e2f3');
    c.save();
    c.beginPath();
    c.rect(x - 170, 22, 340, 96);
    c.clip();
    if (n.q < 0.3) S.el(x + 60 + n.q * 340, 56 + n.q * 260, 19, 19, K.sun);
    if (n.q > 0.75) S.el(x - 170 + (n.q - 0.75) * 340, 128 - (n.q - 0.75) * 260, 19, 19, K.sun);
    c.globalAlpha = Math.min(1, ciemno * 1.6);
    niebo('#14264a');
    for (let i = 0; i < 14; i++) S.el(x - 158 + ((i * 83) % 318), 30 + ((i * i * 23) % 80), 1.8, 1.8, '#fff');
    ksiezyc(x - 210 + n.q * 420, 96 - ciemno * 40, 17, '#14264a');
    c.restore();
    stol(x, 352, Math.min(W - 16, 660));
    if (n.obok) {
      const d = Math.min(190, W * 0.25), e = 0.72;
      for (const [q, nap, pod] of [[-1, 'wczoraj: 8', n.p1], [1, 'dziś: 8', n.p2]]) {
        w(c, [x + q * d - 10, 352, e], () => dzbanek(c, { t: n.t, v: 1, pod }));
        w(c, [x + q * d + 84, 346, e], () => skala(c, KOSTKI, '', false));
        S.rr(x + q * d - 72, 360, 144, 34, 12, K.ink);
        pisz(c, nap, x + q * d, 384, 22, K.mi);
      }
    } else {
      w(c, [x - 34, 352, 0.92], () => dzbanek(c, { t: n.t, v: 1, pod: n.p1 }));
      w(c, [x + 118, 346, 0.92], () => skala(c, KOSTKI, '', false));
      c.globalAlpha = ciemno * 0.42;
      S.rr(0, 0, W, H, 0, '#0a1830');
      c.globalAlpha = 1;
    }
  },
  oko: () => [S.szer() / 2, n.idzie && n.q < 1 ? 70 : 280],
});

// Poprawianie: strzałka i woda dochodzą płynnie do nowego stanu.
const kuchnia = (k) => ({
  r: (dt, c, W, H) => {
    k.t += dt;
    const x = W / 2,
      z = Math.min(1, dt * 3);
    k.v += (k.l.woda - k.v) * z;
    k.s += (slodycz(k.l) - k.s) * z;
    pokoj(`mi-kuch${W | 0}`, W, H, '#7fb7ae');
    stol(x, 366, Math.min(W - 16, 660));
    if (k.leje > 0) {
      k.leje -= dt;
      S.rr(x - 60, 30, 13, 366 - 70 * k.v * 1.3 - 34, 6, '#8fe0f2');
      w(c, [x - 98, 40, 1], () => {
        S.rr(-34, -30, 62, 44, 8, '#3fa9cf');
        S.wiel('#3fa9cf', [24, -26], [50, -14], [46, -4], [24, 6]);
      }, 0.18);
    }
    w(c, [x - 36, 366, 1.3], () => dzbanek(c, { t: k.t, v: k.v, n: k.l.cukier, pod: k.pod }));
    w(c, [x + 156, 356, 1.3], () => skala(c, k.s));
    if (k.czeka > 0) {
      k.czeka -= dt;
      c.globalAlpha = Math.sin(lin(k.czeka, 0, 2) * PI) * 0.6;
      S.rr(0, 0, W, H, 0, '#0a1830');
      c.globalAlpha = Math.min(1, Math.sin(lin(k.czeka, 0, 2) * PI) * 2);
      ksiezyc(x + 20 - k.czeka * 60, 60, 24, '#33475a');
      c.globalAlpha = 1;
    }
  },
  oko: () => [S.szer() / 2 - 40, 280],
});

/* ---------- przyciski ---------- */
const buzia = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffc92e" stroke="#0b2b36" stroke-width="2"/><path d="${d}" fill="none" stroke="#0b2b36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SMACZNE = buzia('M11 16q3-4 6 0M23 16q3-4 6 0M12 24q8 9 16 0'),
  FUJ = buzia('M10 13l6 4-6 3M30 13l-6 4 6 3M11 29q3-4 6 0t6 0 6 0');
const kropki = (n) => `<svg class="pew" viewBox="0 0 58 20" aria-hidden="true">${[0, 1, 2].map((i) => `<circle cx="${10 + i * 19}" cy="10" r="7.5" fill="${i < n ? '#0b2b36' : 'none'}" stroke="#0b2b36" stroke-width="2.5"/>`).join('')}</svg>`;
const KSIEZYC = rys('<path d="M74 14a32 32 0 1 0 14 52 28 28 0 0 1-14-52z" fill="#ffc92e" stroke="#0b2b36" stroke-width="4" stroke-linejoin="round"/>');
const WODA = rys(`<g transform="translate(60 8) scale(3.6)">${kropla(0, 0, '#29b6dd')}</g>`),
  CUKIER = rys(kost(34, 46, 26) + kost(62, 46, 26) + kost(48, 18, 26));
const DZIADEK = rys('<circle cx="60" cy="48" r="36" fill="#f6cfa8"/>' + str('M26 42q-4-14 7-24M94 42q4-14-7-24', '#b9c6cb') + '<circle cx="47" cy="46" r="4" fill="#0b2b36"/><circle cx="73" cy="46" r="4" fill="#0b2b36"/><path d="M40 63q10-9 20 0 10-9 20 0-10 8-20 2-10 6-20-2z" fill="#b9c6cb"/>');
const PEWNOSC = ['Zgaduję', 'Tak mi się wydaje', 'Wiem na pewno'];
const KROKI = ['Zauważ', 'Przypomnij', 'Zgadnij', 'Sprawdź', 'Popraw', 'Przekaż'];
// Karta dla dorosłego jest po rosyjsku, tak jak rodzic.html.
const DOROSLY = `<div class="dor" lang="ru" hidden><h2>Взрослому: пять минут разговора</h2><ol><li>По чему было видно, что дедушке невкусно?</li><li>Как сказать Оле правду и не обидеть?</li><li>Бывало у тебя, что кажется точно, а проверка показала другое?</li></ol><p>Слушайте, не поправляйте сразу. Дома хватит холодной воды, сахара и ложки. Лимон режет взрослый.</p><button class="btn" data-v="zamknij">Закрыть</button></div>`;

/* ---------- misja 1: lemoniada dla dziadka ---------- */
async function lemoniada(L, wy) {
  const { stage, say, sleep, mina, sfx, pasek, zadanie, pole, przyciski, wybor, ask, palec, DALEJ } = L;
  pole.insertAdjacentHTML('beforebegin', `<ol class="misja" aria-label="Kroki misji">${KROKI.map((k) => `<li>${k}</li>`).join('')}</ol>`);
  const krok = (n) => {
    pasek(n / 6);
    stage.querySelectorAll('.misja li').forEach((li, i) => { li.className = i < n ? 'jest' : i === n ? 'teraz' : ''; });
  };
  const odpowiedzi = (lista) => przyciski(`<div class="odpm wybor">${lista.map(([v, ob, t]) => `<button class="opt" data-v="${v}">${ob}<span>${t}</span></button>`).join('')}</div>`);
  // Pytanie do skutku: zła odpowiedź gaśnie, a podpowiedź mówi, na co popatrzeć.
  const pytaj = async (id, lista, dobra, nie) => {
    zadanie(id);
    odpowiedzi(lista);
    let v = await ask(id);
    while (v !== dobra) {
      L.akc.querySelector(`[data-v="${v}"]`).disabled = true;
      sfx.niewiem();
      v = await nie();
    }
    sfx.dobrze();
    L.akc.querySelectorAll('button').forEach((b) => { b.disabled = b.dataset.v !== dobra; });
    L.akc.querySelector(`[data-v="${dobra}"]`).classList.add('sel');
  };

  // 1. zauważ: słowa mówią jedno, twarz drugie
  krok(0);
  let st = stolik({ wsyp: 0 });
  S.scena(przyStole(st));
  await Promise.all([say('mi1_1'), S.kiedy(() => st.wsyp > 4.3)]);
  Object.assign(st, { pije: 1, f: 0 });
  await S.kiedy(() => st.f > 2.9);
  st.mowi = 'Dziękuję, pyszna!';
  await say('mi1_2');
  await pytaj('mi1_q1', [['ok', SMACZNE, 'Smakuje mu'], ['fuj', FUJ, 'Za słodko, ale nie chce zrobić Oli przykrości']], 'fuj', () => ask('mi1_q1n'));
  await say('mi1_q1t');
  przyciski('');
  await say('mi1_cel');

  // 2. przypomnij: ta sama waga co w doświadczeniu z cukrem
  krok(1);
  const { C } = S;
  S.chNowa();
  C.zak = 0;
  S.scena(S.waga());
  await say('mi1_p1');
  for (const q of [...C.ko].reverse()) {
    q.x = S.zlewka().x + S.rnd(-34, 34);
    q.y = 150;
    S.wrzuc(q);
    await sleep(350);
  }
  await S.kiedy(() => C.ko.every((q) => q.s === 'nic'));
  await say('mi1_p2');
  await sleep(1200);
  const lupa = async () => {
    if (C.lu) return;
    Object.assign(C, { lu: 1, lx: S.szer() / 2 + 118, ly: 130 });
    const x = C.lx, y = C.ly;
    for (let n = 1; n <= 20; n++) {
      await sleep(30);
      C.lx = x + (S.zlewka().x - x) * n / 20;
      C.ly = y + (205 - y) * n / 20;
    }
  };
  await pytaj('mi1_q2', [['nie', '', 'Cukier zniknął'], ['jest', '', 'Cukier jest w wodzie, tylko go nie widać']], 'jest', () => { lupa(); return ask('mi1_q2n'); });
  await Promise.all([lupa(), say('mi1_q2t')]);
  await sleep(500);

  // 3. zgadnij: plan Aleboba i własna pewność, zanim cokolwiek wiadomo
  krok(2);
  przyciski('');
  S.scena(plan());
  mina('oczko');
  await Promise.all([say('mi1_rob'), sleep(3400)]);
  mina();
  zadanie('mi1_q3');
  przyciski('<button class="btn" data-v="tak"><img src="img/check-mark-button.svg" alt="">Tak</button><button class="btn" data-v="nie"><img src="img/cross-mark.svg" alt="">Nie</button>');
  const typ = await ask('mi1_q3');
  zadanie('mi1_pew');
  odpowiedzi(PEWNOSC.map((t, i) => [i + 1, kropki(i + 1), t]));
  const pewnosc = +await ask('mi1_pew');
  wy.zaklad = typ === 'nie';
  wy.pewnosc = pewnosc;

  // 4. sprawdź: mija noc, a kostek jest tyle samo
  krok(3);
  const n = { t: 0, q: 0, p1: [], p2: [] };
  S.scena(noc(n));
  zadanie('mi1_spr');
  przyciski(`<button class="btn ow" data-v="noc">${KSIEZYC}Czekamy do jutra</button>`);
  palec('noc');
  await ask('mi1_spr');
  przyciski('');
  n.idzie = 1;
  await S.kiedy(() => n.q >= 1);
  await sleep(500);
  n.obok = 1;
  mina('szok');
  await say('mi1_noc');
  mina();
  await say('mi1_osiem');
  await say(typ === 'nie' ? (pewnosc === 3 ? 'mi1_tpew' : 'mi1_tzg') : pewnosc === 3 ? 'mi1_npew' : 'mi1_nzg');
  przyciski(DALEJ);
  await wybor();

  // 5. popraw: po jednej zmianie, ile razy trzeba
  krok(4);
  const k = { t: 0, l: start(), v: 1, s: KOSTKI, pod: [], leje: 0, czeka: 0 };
  S.scena(kuchnia(k));
  const GUZ = `<button class="btn" data-v="woda">${WODA}Dolej wody</button><button class="btn" data-v="cukier">${CUKIER}Dodaj cukru</button><button class="btn" data-v="czekam">${KSIEZYC}Poczekaj</button>`;
  const zmiany = [];
  zadanie('mi1_pop');
  przyciski(GUZ);
  let v = await ask('mi1_pop');
  for (;;) {
    zmiany.push(v);
    L.zamroz();
    k.l = zmien(k.l, v);
    if (v === 'woda') { k.leje = 1; sfx.szur(); }
    if (v === 'cukier') sfx.plum();
    if (v === 'czekam') k.czeka = 2;
    await sleep(1500);
    if (k.l.gotowa) break;
    przyciski(GUZ);
    v = await ask({ woda: 'mi1_woda', cukier: 'mi1_cukier', czekam: 'mi1_czek' }[v]);
  }
  wy.zmiany = zmiany;
  await sleep(700);
  sfx.dobrze();
  await say('mi1_zie');
  zadanie('mi1_kto');
  przyciski(`<button class="btn wybor" data-v="dziadek">${DZIADEK}Dziadek</button><button class="btn" data-v="robot"><img src="img/robot.svg" alt="">Alebob</button>`);
  v = await ask('mi1_kto');
  while (v !== 'dziadek') {
    L.akc.querySelector('[data-v=robot]').disabled = true;
    mina('zez');
    v = await ask('mi1_ktor');
    mina();
  }
  przyciski('');
  st = stolik({ v: k.l.woda, pije: 1, po: 'ok' });
  S.scena(przyStole(st));
  await S.kiedy(() => st.f > 2.9);
  st.mowi = 'Teraz w sam raz!';
  await say('mi1_dz');
  await sleep(600);

  // 6. przekaż: opowiedz dorosłemu, pomóż komuś w domu
  krok(5);
  st.pije = 0;
  st.m = 'ok';
  st.mowi = '';
  mina('oczko');
  await say(zmiany.includes('cukier') ? 'mi1_kon2' : 'mi1_kon');
  mina();
  pole.insertAdjacentHTML('beforeend', `<div class="przekaz"><section><h2>Powiedz dorosłemu</h2><p>Dlaczego czekanie nie pomogło?</p></section><section class="dom"><h2>Misja w domu</h2><ol><li>Zapytaj: słodkie czy mniej?</li><li>Zrób napój.</li><li>Daj spróbować i zapytaj.</li><li>Popraw.</li></ol></section><p class="droga"><span>Moja droga:</span>${kropki(pewnosc)}<span>${PEWNOSC[pewnosc - 1]}</span><b>→ sprawdzone</b></p>${DOROSLY}</div>`);
  zadanie('mi1_pow');
  await say('mi1_pow');
  await say('mi1_dom');
  przyciski(`<button class="btn" data-v="dorosly">Dla dorosłego</button>${DALEJ}`);
  const karta = pole.querySelector('.dor');
  while ((v = await wybor()) !== 'dalej') karta.hidden = v === 'zamknij' || !karta.hidden;
}

export const MISJE = [{ id: 'mi1', nazwa: 'Lemoniada dla dziadka', graj: lemoniada }];
