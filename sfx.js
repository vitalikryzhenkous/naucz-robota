// Krótkie dźwięki z syntezatora przeglądarki, bez plików.
let ctx;
export const wlacz = () => { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { /* bez dźwięków */ } };
function ton(f, start, dl, typ = 'triangle', gl = 0.12, doF = f) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = typ;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(doF, t + dl);
  g.gain.setValueAtTime(gl, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dl);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dl);
}
export const sfx = {
  klik: () => ton(520, 0, 0.07, 'square', 0.05, 700),
  dobrze: () => [660, 880, 1175].forEach((f, i) => ton(f, i * 0.07, 0.18)),
  zle: () => ton(260, 0, 0.32, 'sawtooth', 0.06, 110),
  niewiem: () => { ton(420, 0, 0.14); ton(520, 0.15, 0.2, 'triangle', 0.12, 640); },
  skan: () => ton(300, 0, 0.35, 'sine', 0.07, 1200),
  mniam: () => ton(500, 0, 0.14, 'square', 0.05, 200),
  wygrana: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, i * 0.09, 0.3)),
};
