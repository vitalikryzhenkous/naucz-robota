// Alebob: wzrok za palcem lub myszką, miny, zaczepki i miękki ruch. Każda część ciała ma swoją sprężynę.
// Reszta gry ustawia mu tylko klasy (mina), np. „happy macha”; pozy do klas są w POZY.
const LIN = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const zebatka = (x, y, r, k) => `<g transform="translate(${x} ${y})"><g class="zeb"><circle r="${r}" fill="none" stroke="${k}" stroke-width="${r * 0.7}"/>${[0, 45, 90, 135].map((a) => `<rect x="${-r * 0.22}" y="${-r * 1.7}" width="${r * 0.44}" height="${r * 3.4}" rx="1" fill="${k}" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.6}" fill="#0b2b36"/></g></g>`;
const reka = (n) => `<g class="r${n}"><path class="ram" fill="none" stroke="#ffc92e" stroke-width="16" stroke-linecap="round"/><g class="dlon"><circle r="12" fill="#ffc92e"/><circle r="5" fill="#e8a900"/></g></g>`;
const RYS = `<svg viewBox="0 0 200 210" role="img" aria-label="Alebob"><ellipse class="cien" cx="100" cy="214" rx="46" ry="7" fill="#062c39"/>
<g class="calosc"><path class="ogien" d="M78 198q22 62 44 0z" fill="#ffc92e"/><path class="ogien" d="M88 198q12 36 24 0z" fill="#fdfcf7"/>
<rect x="58" y="146" width="84" height="54" rx="18" fill="#ff7b3a"/><g class="okienko"><circle cx="100" cy="172" r="23" fill="#0b2b36"/>${zebatka(92, 167, 6.5, '#ffc92e')}${zebatka(109, 178, 5, '#29d3ff')}</g>
<g class="klapka"><circle cx="100" cy="172" r="13" fill="#0b2b36"/><path d="M93 172h14M100 165v14" stroke="#ffc92e" stroke-width="4" stroke-linecap="round"/></g>
${reka('L')}<g class="glowa"><path class="maszt" stroke="#fdfcf7" stroke-width="7" ${LIN}/><circle class="lampka" r="10"/>
<rect x="12" y="70" width="18" height="36" rx="9" fill="#ff7b3a"/><rect x="170" y="70" width="18" height="36" rx="9" fill="#ff7b3a"/>
<rect x="24" y="32" width="152" height="112" rx="34" fill="#fdfcf7"/><rect x="40" y="48" width="120" height="80" rx="24" fill="#0b2b36"/>
<g class="twarz"><g class="rum" fill="#ff6f91"><ellipse cx="54" cy="102" rx="9" ry="6"/><ellipse cx="146" cy="102" rx="9" ry="6"/></g>
<g data-o="zwykle" fill="#29d3ff"><g class="mrug"><rect x="62" y="62" width="18" height="28" rx="9"/><rect x="120" y="62" width="18" height="28" rx="9"/></g></g>
<g data-o="szczescie" stroke="#5df2a0" stroke-width="8" ${LIN}><path d="M58 84q13-22 26 0M116 84q13-22 26 0"/></g>
<g data-o="wielkie"><circle cx="71" cy="76" r="19" fill="#fff"/><circle cx="129" cy="76" r="19" fill="#fff"/><g class="zren" fill="#0b2b36"><circle cx="71" cy="76" r="9"/><circle cx="129" cy="76" r="9"/></g></g>
<g data-o="zez"><circle cx="71" cy="76" r="19" fill="#fff"/><circle cx="129" cy="76" r="19" fill="#fff"/><circle cx="81" cy="79" r="8" fill="#0b2b36"/><circle cx="119" cy="79" r="8" fill="#0b2b36"/></g>
<g data-o="oczko" stroke="#5df2a0" stroke-width="8" ${LIN}><path d="M58 78h26"/><rect x="120" y="62" width="18" height="28" rx="9" fill="#29d3ff" stroke="none"/></g>
<g data-o="mocno" stroke="#29d3ff" stroke-width="8" ${LIN}><path d="M60 66l18 11-18 11M140 66l-18 11 18 11"/></g>
<g data-o="smutek" stroke="#ff9d7a" stroke-width="8" ${LIN}><path d="M58 82l24-12M142 82l-24-12"/></g>
<g data-o="krzyz" stroke="#ff9d7a" stroke-width="7" ${LIN}><path d="M62 68l18 18m0-18-18 18M120 68l18 18m0-18-18 18"/></g>
<g data-o="bateria"><rect x="58" y="57" width="76" height="40" rx="9" fill="none" stroke="#8fb6c2" stroke-width="6"/><rect x="137" y="69" width="7" height="16" rx="3" fill="#8fb6c2"/><g class="kreski" fill="#5df2a0"><rect x="65" y="64" width="17" height="26" rx="3"/><rect x="87" y="64" width="17" height="26" rx="3"/><rect x="109" y="64" width="17" height="26" rx="3"/></g></g>
<g data-u="jezyk"><path d="M78 103h44" stroke="#ffc92e" stroke-width="7" stroke-linecap="round"/><path d="M98 105h20v10q0 10-10 10t-10-10z" fill="#ff6f91"/><path d="M108 107v10" stroke="#c23b5e" stroke-width="2.5"/></g>
<rect data-u="kreska" x="84" y="106" width="32" height="8" rx="4" fill="#ffc92e"/><path data-u="usmiech" d="M80 102h40q-3 18-20 18t-20-18z" fill="#ffc92e"/><ellipse data-u="oo" cx="100" cy="110" rx="9" ry="11" fill="#ffc92e"/><path data-u="fala" d="M76 110q6-9 12 0t12 0 12 0 12 0" stroke="#ffc92e" stroke-width="7" ${LIN}/></g>
</g>${reka('R')}</g>
<g class="kabel"><path d="M196 88h150" stroke="#5df2a0" stroke-width="7" ${LIN}/><path d="M184 82h10M184 94h10" stroke="#fdfcf7" stroke-width="5"/><rect x="192" y="74" width="24" height="28" rx="7" fill="#5df2a0"/></g>
<g class="motyl"><g class="skrz"><path d="M0 0q-26-26-30-6t28 12q-24 4-16 16T0 8q10 26 18 14T2 6q28 8 28-12T0 0z" fill="#ff8fb1" stroke="#fdfcf7" stroke-width="2"/><circle cx="-18" cy="-5" r="4" fill="#ffc92e"/><circle cx="18" cy="-5" r="4" fill="#ffc92e"/></g><path d="M0-6v22M0-6l-6-9M0-6l6-9" stroke="#fdfcf7" stroke-width="4" ${LIN}/></g>
<g class="srubka"><path d="M-11-9h22v8h-22z" fill="#fdfcf7"/><path d="M-5-1H5v16l-5 5-5-5z" fill="#8fb6c2"/><path d="M-6 5L6 2M-6 11L6 8" stroke="#0b2b36" stroke-width="2"/></g></svg>`;

// sprężyna każdej części: [sztywność, tłumienie]
const SPR = { x: [120, 15], y: [170, 13], rot: [150, 11], sq: [320, 13], hr: [150, 11], hy: [200, 13], aL: [130, 12], aR: [130, 12], lL: [160, 15], lR: [160, 15], lx: [160, 20], ly: [160, 20], ant: [150, 5], klapka: [140, 13], kab: [120, 16] };
const RADOSC = ['szczescie', 'usmiech'];

const ogr = (v, a, b) => Math.max(a, Math.min(b, v));

// Poza do klasy: t to sekundy od jej ustawienia, P to miejsca, do których dążą sprężyny.
// G: S i V (położenia i prędkości sprężyn), raz(klucz, f) robi coś jeden raz w czasie pozy, dzwiek(nazwa), iskry().
export const POZY = {
  przylot: (t, P, G) => {
    G.raz('start', () => { G.S.y = 330; G.V.y = 0; G.dzwiek('szur'); });
    P.twarz = RADOSC; P.wolno = 34; P.ogien = ogr((1.25 - t) * 3, 0, 1);
    if (t < 1.1) { P.aL = P.aR = 42; P.sq = 0.07; } else if (t > 1.2 && t < 1.36) { P.sq = -0.2; G.raz('buch', () => G.dzwiek('buch')); }
    if (t > 1.36) { P.aR = 122 + Math.sin(t * 15) * 20; P.lR = 1.5; P.hr = -7; }
  },
  happy: (t, P, G) => {
    if (t > 0.2) G.raz('iskry', G.iskry);
    P.twarz = RADOSC; P.rum = 1;
    P.aL = P.aR = 122 + Math.sin(t * 9) * 10; P.lL = P.lR = 1.4;
    if (t < 0.2) { P.sq = -0.2; P.aL = P.aR = -8; } else if (t < 1.7) { const f = ((t - 0.2) % 0.5) / 0.5; P.twardo = 1; P.y = -30 * Math.sin(f * Math.PI); P.sq = f < 0.12 || f > 0.9 ? -0.12 : 0.06; }
  },
  macha: (t, P) => { P.twarz = RADOSC; P.rum = 1; P.aR = 122 + Math.sin(t * 15) * 22; P.lR = 1.5; P.hr = -8; P.rot = Math.sin(t * 7.5) * 2.5; },
  tanczy: (t, P) => { const s = Math.sin(t * 5.2); P.twarz = RADOSC; P.rum = 1; P.x = s * 16; P.rot = s * 11; P.y = -Math.abs(s) * 13; P.hr = -s * 13; P.aL = 70 + s * 60; P.aR = 70 - s * 60; P.lL = P.lR = 1.35; },
  sad: (t, P) => { P.twarz = ['smutek', 'kreska']; P.hr = -10; P.hy = 4; P.aL = P.aR = 4; P.sq = -0.04; P.opada = 45; },
  szok: (t, P, G) => { P.twarz = ['wielkie', 'oo']; G.raz('start', () => { G.V.y = -260; G.V.ant = 700; }); if (t < 0.7) { P.aL = P.aR = 75; } },
  zez: (t, P) => { P.twarz = ['zez', 'fala']; P.hr = Math.sin(t * 6) * 11; },
  jezyk: (t, P) => { P.twarz = ['oczko', 'jezyk']; P.hr = 9; P.aL = P.aR = 40; },
  oczko: (t, P) => { P.twarz = ['oczko', 'usmiech']; P.hr = -7; },
  // pomylił się: gaśnie, puka się w głowę i znowu działa
  naprawa: (t, P, G) => {
    if (t < 0.8) { P.twarz = ['krzyz', 'fala']; P.zgas = 1; P.hr = -13; P.hy = 5; P.sq = -0.06; P.aL = P.aR = 3; P.opada = 60; return; }
    if (t < 1.7) {
      const s = Math.sin((t - 0.8) * 15); P.twarz = ['wielkie', 'oo']; P.zgas = 1; P.aR = 158 + s * 9; P.lR = 2.3; P.hr = s > 0.6 ? -5 : 2; P.opada = 30;
      if (t > 1) G.raz('puk', () => G.dzwiek('pik'));
      if (t > 1.4) G.raz('puk2', () => G.dzwiek('pik'));
      return;
    }
    G.raz('dziala', () => { G.dzwiek('niewiem'); G.V.ant += 700; G.V.y -= 220; });
    P.twarz = RADOSC; P.rum = 1;
    if (t < 2.4) { P.aL = P.aR = 100; P.lL = P.lR = 1.3; }
  },
  mysli: (t, P) => { P.twarz = ['zwykle', 'kreska']; P.klapka = 1; P.hr = 9; P.aR = -134; P.lR = 0.8; P.lx = Math.sin(t * 3) * 9; P.ly = -8; P.miga = 1; },
};
// Odpowiedź na dotyk: czas trwania i to samo, co w pozach.
const DOTYK = {
  laskotki: [1.8, (t, P) => { P.twarz = ['mocno', 'usmiech']; P.rum = 1; P.twardo = 1; P.rot = Math.sin(t * 24) * 6; P.sq = Math.sin(t * 31) * 0.05; P.aL = P.aR = -42 + Math.sin(t * 27) * 8; P.hr = Math.sin(t * 24 + 1) * 6; }],
  antena: [1.5, (t, P, G) => { G.raz('start', () => { if (Math.abs(G.V.ant) < 50) G.V.ant = 900; }); P.twarz = t < 0.8 ? ['wielkie', 'oo'] : ['oczko', 'usmiech']; P.ly = -8; P.miga = 1; }],
  brzuszek: [2.6, (t, P) => { P.klapka = t < 2.1 ? 1 : 0; P.ly = 9; P.hy = 3; P.hr = Math.sin(t * 2) * 5; P.aL = P.aR = 62; P.twarz = t < 0.8 ? ['wielkie', 'oo'] : RADOSC; }],
};
// Zabawy w przerwie, gdy nikt nie mówi, nic się nie pokazuje i żadne pytanie nie czeka. Kończą się od razu, gdy przerwa mija.
const ZABAWY = {
  motyl: [5, (t, P, G) => {
    const g = (x) => x * x * (3 - 2 * x), a = g(ogr(t / 1.7, 0, 1)), b = g(ogr((t - 3.5) / 1.5, 0, 1)), siedzi = t > 1.7 && t < 3.5;
    const mx = 100 + G.S.x + Math.sin(G.S.ant / 57.3) * 22 - (1 - a) * 110 + b * 90, my = -14 + G.S.y + G.S.hy + Math.sin(t * 6) * 16 * (1 - a + b) - (1 - a) * 150 - b * 210;
    P.motyl = [mx, my, siedzi ? 3 : 17]; P.lx = ogr((mx - 100) / 6, -11, 11); P.ly = -9; P.hr = P.lx * 0.7;
    if (t > 1.7) G.raz('siada', () => { G.V.ant += 260; G.dzwiek('pik'); });
    P.twarz = t < 1.7 ? ['wielkie', 'oo'] : siedzi ? ['zez', 'usmiech'] : RADOSC;
    if (t > 3.7) { P.aL = 122 + Math.sin(t * 15) * 18; P.lL = 1.5; }
  }],
  kicha: [3, (t, P, G) => {
    if (t < 1.05) { P.twarz = ['mocno', 'oo']; P.sq = 0.05 + t * 0.09; P.hr = -5 - t * 8; P.aL = P.aR = 30 + t * 22; P.ly = -5; return; }
    G.raz('psik', () => { G.V.hr += 520; G.V.ant += 900; G.dzwiek('buch'); });
    const s = t - 1.05;
    P.srubka = [104 + s * 78, 112 - s * 520 + s * s * 360, s * 620];
    if (s < 0.28) { P.twarz = ['mocno', 'oo']; P.sq = -0.22; P.hr = 13; P.aL = P.aR = 95; } else { P.twarz = s < 1.2 ? ['wielkie', 'oo'] : ['oczko', 'usmiech']; P.lx = 6; P.ly = ogr(-9 + (s - 0.5) * 16, -9, 8); P.rum = s > 1.2; }
  }],
  akuku: [3.6, (t, P, G) => {
    const w = G.doBrzegu();
    if (t < 0.8) { P.x = -w - 130; P.rot = -8; } else if (t < 2.1) { P.x = -w + (t > 1.05 ? 6 : -130); P.rot = 16; P.twarz = ['wielkie', 'usmiech']; P.lx = 9; P.aR = 80; if (t > 1.05) G.raz('a', () => G.dzwiek('plum')); } else { P.twarz = RADOSC; P.aL = P.aR = 100; G.raz('kuku', () => G.dzwiek('niewiem')); }
  }],
  // długa cisza: to maszyna, więc nie śpi, tylko się ładuje
  laduje: [4.8, (t, P, G) => {
    if (t > 3.9) { P.twarz = RADOSC; P.y = t < 4.15 ? -36 : 0; P.aL = P.aR = 110; P.lL = P.lR = 1.4; G.raz('pelna', () => G.dzwiek('niewiem')); return; }
    P.kab = 0; P.sq = -0.05; P.hr = 6; P.aL = P.aR = 4; P.twarz = ['bateria', '']; P.bateria = ogr(Math.floor((t - 0.7) / 0.8) + 1, 0, 3); P.miga = t > 0.7;
    if (P.bateria) G.raz(P.bateria, () => G.dzwiek('pik'));
  }],
};
for (const m of ['jezyk', 'zez', 'szok', 'oczko']) ZABAWY[m] = [1.1, POZY[m]];
export const RUCHY = { ...DOTYK, ...ZABAWY };
const GRYMASY = ['jezyk', 'zez', 'szok', 'oczko'], FIGLE = ['motyl', 'kicha', 'akuku'];
const ZACZEPKI = [['g_nos', 'zez'], ['g_widz', 'szok'], ['g_tan', 'happy tanczy']];
const WAZNE = ['macha', 'tanczy', 'naprawa']; // z dwóch klas ta rządzi ciałem

// Ciało: samo czyta klasy z robo i rysuje klatkę po klatce. Przy „mniej ruchu” tylko zmienia pozy, bez drgania.
function cialo(robo, spokojnie, { pauza, cel, dzwiek, iskry }) {
  robo.innerHTML = RYS;
  const E = Object.fromEntries(['cien', 'calosc', 'okienko', 'klapka', 'rL', 'rR', 'glowa', 'maszt', 'lampka', 'twarz', 'rum', 'mrug', 'zren', 'kabel', 'motyl', 'skrz', 'srubka'].map((k) => [k, robo.querySelector(`.${k}`)]));
  const oczy = [...robo.querySelectorAll('[data-o]')], usta = [...robo.querySelectorAll('[data-u]')], zeby = [...robo.querySelectorAll('.zeb')], ognie = [...robo.querySelectorAll('.ogien')], kreski = [...robo.querySelector('.kreski').children], kreska = robo.querySelector('[data-u=kreska]');
  const S = Object.fromEntries(Object.keys(SPR).map((k) => [k, 0])), V = { ...S };
  Object.assign(S, { aL: 15, aR: 15, lL: 1, lR: 1, kab: 180 });
  const stan = { wzrok: [0, 0], ciagnie: null };
  let czas = 0, klasy = '', odKlas = 0, ruch = null, odRuchu = 0, mrug = 2.5, ost = 0, odCelu = null;
  const jednostka = () => robo.getBoundingClientRect().width / 200 || 1;
  const pomoc = () => { const byly = new Set(); return { S, V, dzwiek, iskry, raz: (k, f) => { if (!spokojnie && !byly.has(k)) { byly.add(k); f(); } }, doBrzegu: () => { const r = robo.getBoundingClientRect(); return (r.x + r.width / 2) / jednostka(); } }; };
  let G = pomoc();
  const minaTeraz = () => robo.className.replace(/\bmowi\b/, '').trim();
  const tr = (e, s) => e.setAttribute('transform', s), wid = (e, v) => { e.style.display = v ? '' : 'none'; };

  function cele() {
    const f = spokojnie ? 0 : 1, o = Math.sin(czas * 2.1), mowi = robo.classList.contains('mowi'), [wx, wy] = stan.wzrok;
    const P = { x: 0, y: o * 3.5 * f, rot: wx * 0.28, sq: Math.sin(czas * 2.1 + 0.5) * 0.014 * f, hr: wx * 0.55 + Math.sin(czas * 0.9) * 1.6 * f, hy: 0, aL: 15 + Math.sin(czas * 2.1 - 0.7) * 6 * f, aR: 15 + Math.sin(czas * 2.1 - 0.9) * 6 * f, lL: 1, lR: 1, lx: wx, ly: wy, klapka: 0, kab: 180, twarz: ['zwykle', 'kreska'] };
    if (mowi) { P.hr += Math.sin(czas * 6.3) * 3 * f; P.aL += (10 + Math.sin(czas * 4.1) * 12) * f; P.aR += (10 + Math.sin(czas * 5.3) * 12) * f; P.miga = 1; }
    const m = minaTeraz(), start = m !== klasy;
    // nowa mina od gry przerywa odpowiedź na dotyk, a koniec przerwy przerywa zabawę
    if (start) { klasy = m; odKlas = czas; G = pomoc(); if (ruch && ruch.mina !== m && m) ruch = null; }
    const t = spokojnie ? 5 : czas - odKlas, nazwy = m.split(' ');
    const k = nazwy.find((n) => WAZNE.includes(n)) ?? nazwy.find((n) => POZY[n]);
    if (ruch && (czas - odRuchu >= RUCHY[ruch.nazwa][0] || (ZABAWY[ruch.nazwa] && !mowi && !pauza()))) ruch = null;
    const c = ruch || k ? null : cel();
    if (!c) odCelu = null;
    if (ruch) RUCHY[ruch.nazwa][1](spokojnie ? 3 : czas - odRuchu, P, ruch.G); else if (k) POZY[k](t, P, G); else if (c) wskaz(c, P);
    if (mowi) P.twarz = [P.twarz[0], P.kab ? 'kreska' : ''];
    P.usta = mowi && !spokojnie ? 1.05 + Math.sin(czas * 14) * 0.7 : 1;
    P.ant = stan.ciagnie ?? ogr(-(V.x * 0.1 + V.hr * 0.22 + V.rot * 0.25), -60, 60) + (P.opada || 0);
    return P;
  }
  // Ręka pokazuje, co nacisnąć: trzy sekundy pokazu, cztery przerwy. Całe ciało się pochyla, bo na telefonie jest mały.
  function wskaz(c, P) {
    odCelu ??= czas;
    const t = spokojnie ? 0 : (czas - odCelu) % 7;
    if (t > 3) return;
    const r = robo.getBoundingClientRect(), b = c.getBoundingClientRect(), u = jednostka();
    const dx = (b.x + b.width / 2 - r.x) / u - 146, dy = (b.y + b.height / 2 - r.y) / u - 160, d = Math.hypot(dx, dy) || 1;
    P.cel = 1; P.twarz = ['zwykle', 'usmiech'];
    P.aR = ogr(Math.atan2(dx, dy) * 57.3, 12, 150); P.lR = Math.min(1.9, d / 60) + Math.sin(t * 9) * 0.16;
    P.lx = 11 * dx / d; P.ly = 8 * dy / d; P.x = 8 + Math.sin(t * 9) * 3; P.hr = 6; P.rot = 9; P.aL = 40;
  }
  function krok(dt) {
    czas += dt;
    const P = cele();
    if (spokojnie) for (const k in SPR) { S[k] = P[k]; V[k] = 0; }
    else for (let i = 0, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; i < n; i++) for (const k in SPR) {
      let [s, c] = SPR[k];
      if (k === 'y' && P.wolno) { s = P.wolno; c = 8; } else if (P.twardo && (k === 'y' || k === 'rot' || k === 'sq')) { s = 900; c = 45; }
      if (k === 'ant' && stan.ciagnie !== null) { s = 900; c = 50; }
      V[k] += ((P[k] - S[k]) * s - V[k] * c) * h;
      S[k] += V[k] * h;
    }
    rysuj(P);
  }
  function reke(e, x, a, l, v) {
    const r = a / 57.3, hx = x + Math.sin(r) * 40 * l, hy = 160 + Math.cos(r) * 40 * l, g = ogr(v * -0.03, -14, 14);
    e.firstChild.setAttribute('d', `M${x} 160Q${(x + hx) / 2 + Math.cos(r) * g} ${(160 + hy) / 2 - Math.sin(r) * g} ${hx} ${hy}`);
    tr(e.lastChild, `translate(${hx} ${hy})`);
  }
  function rysuj(P) {
    const sq = ogr(S.sq, -0.2, 0.2), a = ogr(S.ant, -52, 52) / 57.3, ax = 100 + Math.sin(a) * 24, ay = 36 - Math.cos(a) * 24, k = ogr(S.klapka, 0, 1.1);
    tr(E.calosc, `translate(${S.x} ${S.y}) rotate(${S.rot} 100 200) translate(100 200) scale(${1 - sq * 0.8} ${1 + sq}) translate(-100 -200)`);
    tr(E.cien, `translate(${100 + S.x} 214) scale(${S.y > 60 ? 0 : ogr(1 + S.y / 130, 0.35, 1.15)}) translate(-100 -214)`);
    reke(E.rL, 56, -S.aL, S.lL, V.aL);
    reke(E.rR, 144, S.aR, S.lR, V.aR);
    tr(E.glowa, `translate(0 ${S.hy}) rotate(${S.hr} 100 144)`);
    E.maszt.setAttribute('d', `M100 36Q100 23 ${ax} ${ay}`);
    tr(E.lampka, `translate(${ax} ${ay})`);
    E.lampka.setAttribute('fill', P.zgas ? '#5b7480' : P.miga && !spokojnie && Math.sin(czas * 10) > 0 ? '#ff5a4d' : '#29d3ff');
    tr(E.twarz, `translate(${S.lx} ${S.ly})`);
    tr(E.zren, `translate(${S.lx * 0.6} ${S.ly * 0.7})`);
    for (const e of oczy) wid(e, e.dataset.o === P.twarz[0]);
    for (const e of usta) wid(e, e.dataset.u === P.twarz[1]);
    tr(kreska, `translate(0 110) scale(1 ${P.usta}) translate(0 -110)`);
    if (czas > mrug + 0.16) mrug = czas + 0.3 + Math.random() * 4.5;
    tr(E.mrug, `translate(0 76) scale(1 ${czas > mrug && !spokojnie ? Math.max(0.1, Math.abs(czas - mrug - 0.08) / 0.08) : 1}) translate(0 -76)`);
    wid(E.rum, P.rum);
    robo.style.zIndex = P.cel ? 2 : ''; // dłoń przed sceną, a w locie robot wylatuje zza niej
    ognie.forEach((e, i) => { wid(e, P.ogien > 0); tr(e, `translate(100 198) scale(1 ${(P.ogien || 0) * (0.85 + Math.sin(czas * 50 + i) * 0.2)}) translate(-100 -198)`); });
    wid(E.kabel, S.kab < 175); tr(E.kabel, `translate(${S.kab} 0)`);
    kreski.forEach((e, i) => wid(e, (P.bateria || 0) > i));
    wid(E.motyl, P.motyl); if (P.motyl) { tr(E.motyl, `translate(${P.motyl[0]} ${P.motyl[1]}) scale(1.35)`); tr(E.skrz, `scale(${0.35 + 0.65 * Math.abs(Math.sin(czas * P.motyl[2]))} 1)`); }
    wid(E.srubka, P.srubka); if (P.srubka) tr(E.srubka, `translate(${P.srubka[0]} ${P.srubka[1]}) rotate(${P.srubka[2]}) scale(1.7)`);
    tr(E.klapka, `translate(${k * 34} ${-k * 4}) rotate(${k * 90} 100 172) translate(100 172) scale(${1 - k * 0.3}) translate(-100 -172)`);
    tr(E.okienko, `translate(100 172) scale(${k}) translate(-100 -172)`);
    zeby.forEach((e, i) => tr(e, `rotate(${czas * (i ? -195 : 150)})`));
  }
  const petla = (t) => { const dt = Math.min(0.05, (t - ost) / 1000 || 0); ost = t; if (dt > 0) krok(dt); requestAnimationFrame(petla); };
  krok(0);
  requestAnimationFrame(petla);
  return { stan, zajety: () => !!ruch, rusz: (nazwa) => { if (!spokojnie || nazwa === 'laduje') { ruch = { nazwa, mina: minaTeraz(), G: pomoc() }; odRuchu = czas; } }, lampka: E.lampka };
}

// gadka(id, mina): powiedz żart, jeśli nikt nie mówi. cisza(): true, gdy żarty przeszkadzają (pomiar).
// pauza(): true, gdy wolno się bawić bez zaproszenia. cel(): przycisk, który trzeba teraz nacisnąć, albo null.
export function ozyw(robo, { gadka, wolny, cisza, pauza = () => wolny() && !cisza(), cel = () => null, dzwiek = () => {}, iskry = () => {} }) {
  const spokojnie = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const { stan, zajety, rusz, lampka } = cialo(robo, spokojnie, { pauza, cel, dzwiek, iskry });
  let ruch = 0, zywy = performance.now(), nr = 0, brzuch = 0, zart = -1e5;
  const patrz = (x, y) => {
    const r = robo.getBoundingClientRect(), dx = x - r.x - r.width / 2, dy = y - r.y - r.height * 0.4, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
    stan.wzrok = [dx / d * k * 11, dy / d * k * 9];
  };
  // szybkie machanie w lewo i w prawo
  let ost = 0, kier = 0, zwroty = [];
  addEventListener('pointermove', (e) => {
    ruch = zywy = performance.now();
    patrz(e.clientX, e.clientY);
    const d = e.clientX - ost;
    if (Math.abs(d) < 14) return;
    ost = e.clientX;
    if (Math.sign(d) === kier || e.buttons) return;
    kier = Math.sign(d);
    zwroty = [...zwroty.filter((t) => ruch - t < 900), ruch];
    if (zwroty.length > 5 && ruch - zart > 15000 && wolny() && !cisza()) { zart = ruch; zwroty = []; gadka('g_krec', 'zez'); }
  }, { passive: true });
  addEventListener('pointerdown', (e) => { ruch = zywy = performance.now(); patrz(e.clientX, e.clientY); }, { passive: true });
  // Dotyk: antenę można pociągnąć, brzuch połaskotać albo otworzyć, a głowa odpowiada żartem.
  const laskocz = () => { if (wolny() && !cisza()) { gadka('g_las', 'jezyk'); rusz('laskotki'); } };
  let palec = null, droga = 0, naAntenie = false;
  robo.addEventListener('pointerdown', (e) => {
    const a = lampka.getBoundingClientRect();
    palec = e.clientX; droga = 0;
    naAntenie = !cisza() && Math.hypot(e.clientX - a.x - a.width / 2, e.clientY - a.y - a.height / 2) < Math.max(16, a.width);
    try { robo.setPointerCapture(e.pointerId); } catch { /* palec już puszczony */ }
  });
  robo.addEventListener('pointermove', (e) => {
    if (palec === null) return;
    droga += Math.abs(e.clientX - palec); palec = e.clientX;
    const r = robo.getBoundingClientRect();
    if (naAntenie) { if (droga > 4 && !spokojnie) stan.ciagnie = ogr((e.clientX - r.x - r.width / 2) / r.width * 260, -52, 52); } else if (droga > r.width * 0.5) { palec = null; laskocz(); }
  });
  robo.addEventListener('pointercancel', () => { palec = null; stan.ciagnie = null; });
  robo.addEventListener('pointerup', (e) => {
    if (palec === null) return;
    palec = null; stan.ciagnie = null;
    if (cisza()) return;
    if (naAntenie) { if (wolny()) dzwiek('niewiem'); rusz('antena'); return; }
    if (!wolny() || droga > 12) return;
    const r = robo.getBoundingClientRect();
    if ((e.clientY - r.y) / r.width < 0.72) gadka(...ZACZEPKI[nr++ % ZACZEPKI.length]);
    else if (brzuch++ % 2 && !spokojnie) { dzwiek('pik'); rusz('brzuszek'); } else laskocz();
  });
  // Przerwa: na zmianę mina i figiel, po długiej ciszy ładowanie, a potem spokój, aż dziecko wróci.
  let nuda = 0, kiedy = zywy + 7000, kolej = 2 * Math.floor(Math.random() * FIGLE.length);
  setInterval(() => {
    const t = performance.now();
    if (!pauza() || robo.className || zajety() || document.hidden) { kiedy = Math.max(kiedy, t + 4000); return; }
    if (nuda > zywy) return;
    if (t - zywy > 25000) { nuda = t; gadka('g_nuda', ''); rusz('laduje'); return; }
    if (t < kiedy || spokojnie) return;
    kiedy = t + 4500 + Math.random() * 4000;
    const n = kolej++;
    rusz(n % 2 ? GRYMASY[Math.floor(Math.random() * GRYMASY.length)] : FIGLE[(n / 2) % FIGLE.length]);
  }, 500);
  return { patrzNa: (x, y) => { if (performance.now() - ruch > 900) patrz(x, y); } };
}
