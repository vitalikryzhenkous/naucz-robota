// Robo uczy się naprawdę: szuka najbardziej podobnej karty wśród pokazanych.
// Tło (woda albo niebo) liczy się najmocniej, dlatego Robo myli pingwina z rybą.
const WAGI = { woda: 3, dziob: 1, pletwy: 1 };

export const KARTY = {
  kos:     { img: 'blackbird',     nazwa: 'kos',            prawda: 'ptak', woda: 0, dziob: 1, pletwy: 0 },
  sowa:    { img: 'owl',           nazwa: 'sowa',           prawda: 'ptak', woda: 0, dziob: 1, pletwy: 0 },
  papuga:  { img: 'parrot',        nazwa: 'papuga',         prawda: 'ptak', woda: 0, dziob: 1, pletwy: 0 },
  ryba:    { img: 'fish',          nazwa: 'ryba',           prawda: 'ryba', woda: 1, dziob: 0, pletwy: 1 },
  tropik:  { img: 'tropical-fish', nazwa: 'kolorowa ryba',  prawda: 'ryba', woda: 1, dziob: 0, pletwy: 1 },
  rozdymka:{ img: 'blowfish',      nazwa: 'okrągła ryba',   prawda: 'ryba', woda: 1, dziob: 0, pletwy: 1 },
  pingwin: { img: 'penguin',       nazwa: 'pingwin',        prawda: 'ptak', woda: 1, dziob: 1, pletwy: 1 },
  kaczka:  { img: 'duck',          nazwa: 'kaczka',         prawda: 'ptak', woda: 1, dziob: 1, pletwy: 0 },
  delfin:  { img: 'dolphin',       nazwa: 'delfin',         prawda: 'inne', woda: 1, dziob: 0, pletwy: 1 },
  rekin:   { img: 'shark',         nazwa: 'rekin',          prawda: 'ryba', woda: 1, dziob: 0, pletwy: 1 },
};

export function odleglosc(a, b) {
  return Object.keys(WAGI).reduce((s, k) => s + WAGI[k] * Math.abs(KARTY[a][k] - KARTY[b][k]), 0);
}

export class Robot {
  constructor() { this.pamiec = []; }
  naucz(karta, pudelko) {
    this.pamiec = this.pamiec.filter((p) => p.karta !== karta);
    this.pamiec.push({ karta, pudelko });
  }
  // Zwraca najbliższą kartę. Gdy równie podobne karty leżą w różnych pudełkach: "nie wiem".
  zgadnij(karta) {
    if (!this.pamiec.length) return { odp: 'niewiem', wzor: null };
    const min = Math.min(...this.pamiec.map((p) => odleglosc(p.karta, karta)));
    const naj = this.pamiec.filter((p) => odleglosc(p.karta, karta) === min);
    const odp = new Set(naj.map((p) => p.pudelko)).size === 1 ? naj[0].pudelko : 'niewiem';
    return { odp, wzor: naj[0].karta };
  }
}
