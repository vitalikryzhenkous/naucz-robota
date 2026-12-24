// Rachunek lemoniady, bez rysunku: cukru nigdy nie ubywa, zmienia się tylko ilość wody albo cukru.
export const KOSTKI = 8;
const WODA_MAX = 3,
  CUKIER_MAX = 12;
// Zielone pole na skali słodyczy, od 0 (dół) do 1 (góra).
export const POLE = [0.25, 0.42];
export const slodycz = (l) => l.cukier / l.woda;
export const strzalka = (s) => Math.min(0.97, s / 11);
const wPolu = (l) => { const y = strzalka(slodycz(l)); return y >= POLE[0] && y <= POLE[1]; };
export const start = () => ({ woda: 1, cukier: KOSTKI, gotowa: false });
// co: 'woda' dolewa pół porcji, 'cukier' dodaje kostkę, 'czekam' nie zmienia niczego.
export function zmien(l, co) {
  const n = { ...l };
  if (co === 'woda') n.woda = Math.min(WODA_MAX, l.woda + 0.5);
  if (co === 'cukier') n.cukier = Math.min(CUKIER_MAX, l.cukier + 1);
  return { ...n, gotowa: wPolu(n) };
}
