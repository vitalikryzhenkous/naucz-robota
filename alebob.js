// Twarz Aleboba: wzrok za palcem lub myszką, miny i zaczepki.
const NS = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const SVG = `<svg viewBox="0 0 200 210" role="img" aria-label="Alebob">
  <g class="cialo"><rect x="58" y="146" width="84" height="54" rx="18" fill="#ff7b3a"/><circle cx="100" cy="172" r="13" fill="#0b2b36"/><path d="M93 172h14M100 165v14" stroke="#ffc92e" stroke-width="4" stroke-linecap="round"/></g>
  <rect class="reka" x="34" y="150" width="18" height="44" rx="9" fill="#ffc92e"/><rect class="reka" x="148" y="150" width="18" height="44" rx="9" fill="#ffc92e"/>
  <g class="glowa"><path d="M100 34V14" stroke="#fdfcf7" stroke-width="7"/><circle class="lampka" cx="100" cy="12" r="10" fill="#29d3ff"/>
  <rect x="12" y="70" width="18" height="36" rx="9" fill="#ff7b3a"/><rect x="170" y="70" width="18" height="36" rx="9" fill="#ff7b3a"/>
  <rect x="24" y="32" width="152" height="112" rx="34" fill="#fdfcf7"/><rect x="40" y="48" width="120" height="80" rx="24" fill="#0b2b36"/>
  <g class="twarz">
    <g class="o o-zwykle"><g class="on" fill="#29d3ff"><rect x="62" y="62" width="18" height="28" rx="9"/><rect x="120" y="62" width="18" height="28" rx="9"/></g></g>
    <g class="o o-szczescie" stroke="#5df2a0" stroke-width="8" ${NS}><path d="M58 84q13-22 26 0M116 84q13-22 26 0"/></g>
    <g class="o o-smutek" stroke="#ff9d7a" stroke-width="8" ${NS}><path d="M58 82l24-12M142 82l-24-12"/></g>
    <g class="o o-wielkie"><circle cx="71" cy="76" r="19" fill="#fff"/><circle cx="129" cy="76" r="19" fill="#fff"/><g class="zrenice" fill="#0b2b36"><circle cx="71" cy="76" r="9"/><circle cx="129" cy="76" r="9"/></g></g>
    <g class="o o-zez"><circle cx="71" cy="76" r="19" fill="#fff"/><circle cx="129" cy="76" r="19" fill="#fff"/><circle cx="81" cy="79" r="8" fill="#0b2b36"/><circle cx="119" cy="79" r="8" fill="#0b2b36"/></g>
    <g class="o o-oczko" stroke="#5df2a0" stroke-width="8" ${NS}><path d="M58 78h26"/><rect x="120" y="62" width="18" height="28" rx="9" fill="#29d3ff" stroke="none"/></g>
    <g class="o o-sen" stroke="#8fb6c2" stroke-width="7" ${NS}><path d="M58 78q13 12 26 0M116 78q13 12 26 0"/></g>
    <rect class="u usta" x="84" y="106" width="32" height="8" rx="4" fill="#ffc92e"/>
    <path class="u u-usmiech" d="M80 102h40q-3 18-20 18t-20-18z" fill="#ffc92e"/>
    <ellipse class="u u-oo" cx="100" cy="110" rx="9" ry="11" fill="#ffc92e"/>
    <g class="u u-jezyk"><path d="M78 103h44" stroke="#ffc92e" stroke-width="7" stroke-linecap="round"/><path d="M98 105h20v10q0 10-10 10t-10-10z" fill="#ff6f91"/><path d="M108 107v10" stroke="#c23b5e" stroke-width="2.5"/></g>
    <path class="u u-fala" d="M76 110q6-9 12 0t12 0 12 0 12 0" stroke="#ffc92e" stroke-width="7" ${NS}/>
  </g></g>
  <g class="zet" fill="#d8f0f5" font-family="Nunito,sans-serif" font-weight="800"><text x="168" y="34" font-size="26">z</text><text x="184" y="14" font-size="18">z</text></g></svg>`;

const GRYMASY = ['jezyk', 'zez', 'szok', 'oczko', 'happy'];
const ZACZEPKI = [['g_las', 'jezyk'], ['g_nos', 'zez'], ['g_widz', 'szok'], ['g_tan', 'happy tanczy']];
const spokojnie = matchMedia('(prefers-reduced-motion:reduce)').matches;

// gadka(id, mina): powiedz żart, jeśli nikt nie mówi. cisza(): true, gdy żarty przeszkadzają (pomiar).
export function ozyw(robo, { gadka, wolny, cisza }) {
  robo.innerHTML = SVG;
  const twarz = robo.querySelector('.twarz'), zren = robo.querySelector('.zrenice'), glowa = robo.querySelector('.glowa');
  let ruch = 0, zywy = performance.now(), nr = 0, zart = -1e5;
  const patrz = (x, y) => {
    const r = robo.getBoundingClientRect(), dx = x - r.x - r.width / 2, dy = y - r.y - r.height * 0.4, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
    twarz.style.transform = `translate(${dx / d * k * 11}px,${dy / d * k * 9}px)`;
    zren.style.transform = `translate(${dx / d * k * 7}px,${dy / d * k * 7}px)`;
    glowa.style.setProperty('--prz', `${dx / d * k * 5}deg`);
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
  robo.addEventListener('click', () => { if (wolny() && !cisza()) gadka(...ZACZEPKI[nr++ % ZACZEPKI.length]); });
  // gdy nic się nie dzieje: mina, a po długiej ciszy drzemka
  let nuda = 0, kiedy = zywy + 7000;
  setInterval(() => {
    const t = performance.now();
    if (cisza() || !wolny() || robo.className || document.hidden) { kiedy = Math.max(kiedy, t + 4000); return; }
    if (t - zywy > 25000 && zywy > nuda) { nuda = t; gadka('g_nuda', 'spi'); return; }
    if (t < kiedy || spokojnie) return;
    kiedy = t + 7000 + Math.random() * 6000;
    const m = GRYMASY[Math.floor(Math.random() * GRYMASY.length)];
    robo.className = m;
    setTimeout(() => { if (robo.className === m) robo.className = ''; }, 1100);
  }, 500);
  return { patrzNa: (x, y) => { if (performance.now() - ruch > 900) patrz(x, y); } };
}
