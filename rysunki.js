// Małe rysunki SVG zamiast słów: odpowiedzi, kroki, kafelki.
export const rys = (s, w = 120, h = 90) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
export const szkl = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0h40l-5 44H5z" fill="#8fd6ea55" stroke="#1f7a93" stroke-width="4" stroke-linejoin="round"/></g>`;
export const mon = (x, y, r = 11) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.45}" fill="#ffc92e" stroke="#8a5f05" stroke-width="2.5"/>`;
export const kar = (x, y) => `<rect x="${x}" y="${y}" width="56" height="7" rx="2" fill="#ff7b3a"/>`;
export const str = (d, k = '#0b2b36') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
export const bus = (x, s) =>
  `<rect x="10" y="16" width="96" height="50" rx="10" fill="#ffc92e"/><rect x="18" y="24" width="80" height="34" rx="6" fill="#0e4a5c"/><circle cx="32" cy="68" r="9" fill="#0b2b36"/><circle cx="84" cy="68" r="9" fill="#0b2b36"/><circle cx="${x}" cy="49" r="8" fill="#ff7b3a" stroke="#fff" stroke-width="2"/>${s}`;
export const ekr = (t, s) =>
  `<rect x="14" y="26" width="92" height="44" rx="12" fill="#0b2b36"/><text x="60" y="58" text-anchor="middle" font-size="27" font-weight="800" fill="#5df2a0" font-family="Nunito,sans-serif">${t}</text>${s}`;
export const kost = (x, y, s = 14) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="2" fill="#fff" stroke="#6f929c" stroke-width="2"/>`;
export const wodaz = (x, y, w = 48, h = 42) =>
  `<path d="M${x} ${y}v${h}q0 5 5 5h${w - 10}q5 0 5-5v-${h}" fill="none" stroke="#1f7a93" stroke-width="4"/><path d="M${x + 3} ${y + 12}h${w - 6}v${h - 12}q0 2-2 2h-${w - 10}q-2 0-2-2z" fill="#29b6dd"/>`;
export const wag = (y = 74) => `<rect x="14" y="${y}" width="92" height="12" rx="5" fill="#0b2b36"/><rect x="48" y="${y + 3}" width="24" height="6" rx="2" fill="#5df2a0"/>`;
const T = 'text-anchor="middle" font-weight="800" font-family="Nunito,sans-serif"';
export const napis = (t, x, y, r = 30, k = '#0b2b36') => `<text x="${x}" y="${y}" font-size="${r}" fill="${k}" ${T}>${t}</text>`;
export const jajo = (x, y, k = '#ffe9d2', o = 0) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="22" fill="${k}" stroke="#0b2b36" stroke-width="3" transform="rotate(${o} ${x} ${y})"/>`;
export const balon = (x, y, r, k = '#ef4444') =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.1}" fill="${k}"/><path d="M${x - 5} ${y + r * 1.1 + 7}l5-8 5 8z" fill="${k}"/><ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.18}" ry="${r * 0.28}" fill="#fff9"/>`;
export const rakieta = (x, y, r) => `<g transform="rotate(90 ${x} ${y})">${balon(x, y, r)}</g>`;
export const szklo = (x, k, y = 26) => `<path d="M${x} ${y}h36l-4 50H${x + 4}z" fill="${k}" stroke="#1f7a93" stroke-width="4" stroke-linejoin="round"/>`;
export const kropla = (x, y, k) => `<path d="M${x} ${y}q9 12 0 17q-9-5 0-17z" fill="${k}" stroke="#0b2b36" stroke-width="2"/>`;
export const butla = (x, y, k = '#ffe9a0') =>
  `<path d="M${x} ${y}h16v14q12 6 12 18v20h-40v-20q0-12 12-18z" fill="#d8f0f5" stroke="#1f7a93" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 10} ${y + 38}h36v12h-36z" fill="${k}"/>`;
export const ksiazka = (x, y) => `<rect x="${x}" y="${y}" width="46" height="12" rx="3" fill="#ff7b3a" stroke="#0b2b36" stroke-width="3"/>`;
export const papier = (x, y, w = 40) => `<rect x="${x}" y="${y}" width="${w}" height="5" fill="#fff" stroke="#0b2b36" stroke-width="2.5"/>`;
export const plomien = (x, y) => `<path d="M${x} ${y}q12 12 8 22q-3 8-8 8t-8-8q-2-6 3-10q3 4 5 0q2-5 0-12z" fill="#ff7b3a"/>`;
export const sniezka = (x, y) => `<path d="M${x} ${y - 11}v22M${x - 10} ${y - 6}l20 12M${x + 10} ${y - 6}l-20 12" stroke="#29a6d8" stroke-width="4" stroke-linecap="round"/>`;
