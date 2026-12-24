// Reguły zagadki z monetami, bez rysunku. Moneta: { g: 0 stół, 1 lewa szalka, 2 prawa szalka, out: skreślona }.
// Fałszywa nie jest wybrana z góry: po ważeniu zostaje tam, gdzie podejrzanych jest najwięcej.
// Dlatego szczęśliwy traf nie wystarcza, a dobry podział na trzy równe kupki wygrywa zawsze.
export const grupy = (m) => [0, 1, 2].map((g) => m.filter((x) => x.g === g && !x.out).length);
export const rowno = (m) => {
  const [l, p] = [1, 2].map((g) => m.filter((x) => x.g === g).length);
  return l > 0 && l === p;
};
// Gdzie jest fałszywa: 1 lewa w górze, 2 prawa w górze, 0 waga stoi równo.
export function zwaz(m, los = Math.random) {
  const ile = grupy(m),
    naj = Math.max(...ile),
    kto = [0, 1, 2].filter((g) => ile[g] === naj);
  return kto[Math.floor(los() * kto.length)];
}
export const skresl = (m, g) => m.forEach((x) => { if (x.g !== g) x.out = 1; });
