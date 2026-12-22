// Robo uczy się naprawdę: zapamiętuje przykłady jako liczby i szuka najbliższego.
export const CECHY = ['skrzydla', 'piora', 'ciezar', 'plywa'];
const z = (img, nazwa, skrzydla, piora, ciezar, plywa, lata) => ({ img, nazwa, skrzydla, piora, ciezar, plywa, lata: !!lata });
// ciężar: 0 jak mysz, 1 jak kot, 2 jak dziecko, 3 jak słoń
export const Z = {
  sowa: z('owl', 'sowa', 1, 1, 1, 0, 1), papuga: z('parrot', 'papuga', 1, 1, 1, 0, 1), orzel: z('eagle', 'orzeł', 1, 1, 1, 0, 1),
  kaczka: z('duck', 'kaczka', 1, 1, 1, 1, 1), nietoperz: z('bat', 'nietoperz', 1, 0, 0, 0, 1), pszczola: z('honeybee', 'pszczoła', 1, 0, 0, 0, 1),
  pingwin: z('penguin', 'pingwin', 1, 1, 2, 1, 0), mrowka: z('ant', 'mrówka', 0, 0, 0, 0, 0), mysz: z('mouse', 'mysz', 0, 0, 0, 0, 0),
  kot: z('cat', 'kot', 0, 0, 1, 0, 0), ryba: z('fish', 'ryba', 0, 0, 0, 1, 0), slon: z('elephant', 'słoń', 0, 0, 3, 0, 0),
  motyl: z('butterfly', 'motyl', 1, 0, 0, 0, 1), flaming: z('flamingo', 'flaming', 1, 1, 1, 0, 1), dodo: z('dodo', 'dodo', 1, 1, 2, 0, 0),
  golab: z('dove', 'gołąb', 1, 1, 0, 0, 1), biedronka: z('lady-beetle', 'biedronka', 1, 0, 0, 0, 1), zaba: z('frog', 'żaba', 0, 0, 0, 1, 0),
  pies: z('dog', 'pies', 0, 0, 2, 0, 0), slimak: z('snail', 'ślimak', 0, 0, 0, 0, 0),
};
export const TRENING = ['sowa', 'pingwin', 'mysz', 'pszczola', 'kot', 'papuga', 'slon', 'kaczka', 'ryba', 'nietoperz', 'mrowka', 'orzel'];
export const TEST = ['motyl', 'dodo', 'zaba', 'flaming', 'slimak', 'golab', 'pies', 'biedronka'];
export const DO_REGULY = ['sowa', 'nietoperz', 'pingwin', 'mysz', 'kaczka', 'dodo', 'pszczola', 'slon'];

export const WARUNKI = {
  skrzydla: { nazwa: 'ma skrzydła', test: (a) => a.skrzydla === 1 },
  piora: { nazwa: 'ma pióra', test: (a) => a.piora === 1 },
  lekkie: { nazwa: 'jest lekkie', test: (a) => a.ciezar < 2 },
  nieplywa: { nazwa: 'nie pływa', test: (a) => a.plywa === 0 },
};
export const regula = (warunki, k) => warunki.every((w) => WARUNKI[w].test(Z[k]));

export class Robot {
  constructor() { this.pamiec = []; }
  naucz(k, lata) { this.pamiec = [...this.pamiec.filter((p) => p.k !== k), { k, lata }]; }
  odleglosc(a, b) { return CECHY.reduce((s, c) => s + Math.abs(Z[a][c] - Z[b][c]), 0); }
  // lata: true, false albo null ("nie wiem": równie bliskie przykłady mówią co innego)
  zgadnij(k) {
    if (!this.pamiec.length) return { lata: null, wzor: null };
    const d = this.pamiec.map((p) => this.odleglosc(p.k, k)), min = Math.min(...d);
    const naj = this.pamiec.filter((_, i) => d[i] === min);
    return { lata: new Set(naj.map((p) => p.lata)).size === 1 ? naj[0].lata : null, wzor: naj[0].k };
  }
}
