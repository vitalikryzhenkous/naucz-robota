// Sam przechodzi doświadczenia w przeglądarce i robi zrzuty ekranu. Kwestie trwają 0,7 s zamiast całego nagrania.
// node tools/graj.cjs [--rozmiar 1080x810] [--zrzuty KATALOG] [--naraz 3] [nauka-doświadczenie ...]   np. node tools/graj.cjs --rozmiar 390x780 4-1 4-6
// Bez numerów przechodzi mapę i całą półkę (samą mapę: mapa), po trzy naraz. Kod 1, gdy coś się zacięło, strona zgłosiła błąd albo wystąpiła poza ekran na szerokość.
// Nowe doświadczenie: dopisz jego przebieg w przebiegi(), klucz to nauka i numer, np. 47.
const { chromium } = require('playwright');
const http = require('node:http'),
  fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');

const KORZEN = path.resolve(__dirname, '..');
const TYPY = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const arg = (nazwa, domyslnie) => {
  const i = process.argv.indexOf(nazwa);
  return i < 0 ? domyslnie : process.argv.splice(i, 2)[1];
};
const [W, H] = arg('--rozmiar', '1080x810').split('x').map(Number);
const NARAZ = Number(arg('--naraz', '3'));
const ZRZUTY = path.resolve(arg('--zrzuty', path.join(os.tmpdir(), 'naucz-robota')));

function serwer() {
  const s = http.createServer((q, r) => {
    const plik = path.join(KORZEN, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
    if (!plik.startsWith(KORZEN) || !fs.existsSync(plik)) {
      r.writeHead(404);
      return r.end();
    }
    r.writeHead(200, { 'content-type': TYPY[path.extname(plik)] || 'application/octet-stream' });
    fs.createReadStream(plik).pipe(r);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}

// Kroki dziecka w każdym doświadczeniu, razem z błędną odpowiedzią tam, gdzie robot ma na nią reakcję.
function przebiegi(p, shot) {
  const w = (ms) => p.waitForTimeout(ms);
  const kl = async (s, t = 20000) => {
    await p.waitForSelector(s, { timeout: t });
    await p.click(s, { force: true, timeout: 4000 });
  };
  const el = (s, t = 25000) => p.waitForSelector(s, { timeout: t });
  const pkt = async (fx, y) => {
    const r = await p.locator('canvas').boundingBox(),
      LW = Math.max(400, (r.width / r.height) * 400);
    return [r.x + r.width / 2 + (fx * r.width) / LW, r.y + (y * r.width) / LW];
  };
  const lw = () =>
    p.evaluate(() => {
      const r = document.querySelector('canvas').getBoundingClientRect();
      return Math.max(400, (r.width / r.height) * 400);
    });
  const zak = async (v) => {
    await el('.odp');
    await w(300);
    await shot();
    await kl(`.odp[data-v="${v}"]`);
    await w(900);
    await shot();
  };
  const goraco = () =>
    p.evaluate(() => {
      const i = document.querySelector('.suwak input');
      i.value = 1;
      i.oninput({ target: i });
    });
  // Pochwałę poznajemy po kwestii „…_tak”. Sama mina nie wystarczy: robot robi takie same grymasy z nudów.
  const chwali = () => p.evaluate(() => /happy|szok/.test(document.querySelector('#robo').className) && /[^z]_tak\.mp3$/.test(window.__ost || ''));
  const hap = async () => {
    const f = (v) =>
      p.waitForFunction((v) => (document.querySelector('#robo').className.includes('happy') && /[^z]_tak\.mp3$/.test(window.__ost || '')) === v, v, { timeout: 20000 });
    await f(true);
    await shot();
    await f(false);
  };
  const box = () => p.locator('canvas').boundingBox();
  const G = {
    12: async () => {
      await w(1300);
      await shot();
      await w(1700);
      await shot();
      await zak(1);
      await el('[data-v=g]');
      await w(400);
      await kl('[data-v=p]');
      await w(700);
      await shot();
      await p.waitForSelector('[data-v=g]:not([disabled])', { timeout: 9000 });
      for (let i = 0; i < 3; i++) {
        await kl('[data-v=g]');
        await w(120);
      }
      await shot();
      await kl('[data-v=p]');
      await el('[data-v=k]');
      await w(500);
      await kl('[data-v=p]');
      await w(500);
      await shot();
      await p.waitForSelector('[data-v=k]:not([disabled])', { timeout: 15000 });
      await kl('[data-v=k]');
      await w(200);
      await kl('[data-v=p]');
      await w(1000);
      await shot();
    },
    13: async () => {
      await w(1200);
      await shot();
      await w(1000);
      await zak(1);
      await w(1500);
      await shot();
      for (let r = 0; r < 2; r++) {
        await el('.nr');
        await w(400);
        const [x, y] = await pkt(-75 * (r + 1), 205);
        await p.mouse.move(x - 40, y - 30);
        await p.mouse.down();
        await p.mouse.move(x + 30, y - 30, { steps: 6 });
        await p.mouse.up();
        await w(300);
        await shot();
        await kl('[data-v=z]');
        await w(700);
        await kl('[data-v=s]');
        await w(1100);
        await shot();
        for (let i = 0; i < 2 + r; i++) {
          if (await p.$(`.nr[data-v="${i}"]`)) await kl(`.nr[data-v="${i}"]`).catch(() => {});
          await w(350);
          const go = await chwali();
          if (go) break;
        }
        await w(400);
        await shot();
        await p.waitForFunction(() => !document.querySelector('#robo').className.includes('happy'), { timeout: 9000 });
      }
    },
    14: async () => {
      await w(1700);
      await shot();
      await zak(2);
      let lo = 0,
        hi = 2400;
      for (let k = 0; k < 26; k++) {
        const o = await p.waitForSelector('.trz:not([disabled]),.stol', { timeout: 20000 });
        if (await p.$('.stol')) break;
        await w(250);
        await p.evaluate(() => {
          window.__ost = '';
        });
        if (k % 2 === 0) await shot();
        const m = (lo + hi) / 2,
          r = await o.boundingBox();
        await p.mouse.move(r.x + 30, r.y + 20);
        await p.mouse.down();
        await w(m);
        await p.mouse.up();
        await w(400);
        if (k === 1) await shot();
        await p.waitForFunction(() => /r_|dom/.test(window.__ost) || document.querySelector('.trz:not([disabled])'), { timeout: 20000 });
        const u = await p.evaluate(() => window.__ost);
        if (/malo/.test(u)) lo = m;
        else if (/duzo/.test(u)) hi = m;
        else {
          lo = 0;
          hi = 2400;
        }
      }
    },
    22: async () => {
      await w(1500);
      await zak(1);
      await w(500);
      for (const [a, b] of [['zolty', 'niebieski']]) {
        for (const k of [a, b]) {
          await p.waitForSelector(`[data-v=${k}].tu`, { timeout: 20000 });
          await w(500);
          await shot();
          await kl(`[data-v=${k}]`);
        }
        await p.waitForSelector('.suwak.tu', { timeout: 9000 });
        await w(300);
        await shot();
        await goraco();
        await hap();
      }
      for (const [a, b] of [
        ['zolty', 'niebieski'],
        ['czerwony', 'zolty'],
      ]) {
        await p.waitForSelector(`[data-v=${b}]:not([disabled])`, { timeout: 20000 });
        await w(600);
        if (a !== 'zolty') await shot();
        await kl(`[data-v=${a}]`);
        await kl(`[data-v=${b}]`);
        await p.waitForSelector('.suwak.tu', { timeout: 9000 });
        await goraco();
        if (a === 'zolty') {
          await w(2500);
          await shot();
        }
      }
      await hap();
    },
    23: async () => {
      await w(2300);
      for (let i = 0; i < 9; i++) {
        await w(1100);
        await shot();
      }
      await zak(1);
      await w(500);
      for (let i = 0; i < 3; i++) {
        await el(`[data-v="${i}"].go`);
        await w(300);
        if (!i) await shot();
        if (await p.$('[data-v=soda]')) break;
        await kl(`[data-v="${i}"].go`);
        await w(1700);
        await shot();
        if (await chwali()) break;
      }
      for (const s of [
        ['cytryna', 'cytryna'],
        ['soda', 'soda'],
        ['cytryna', 'cytryna', 'cytryna'],
      ]) {
        await el('[data-v=soda]', 9000);
        await w(1000);
        await shot();
        for (const x of s) {
          await kl(`[data-v=${x}]`);
          await w(500);
        }
        await shot();
        await w(1300);
      }
    },
    24: async () => {
      await w(1500);
      await shot();
      for (let i = 0; i < 8; i++) {
        await w(1300);
        await shot();
      }
      await zak(1);
      await w(700);
      await shot();
      const gra = async (s, o) => {
        await el('[data-v=m]');
        await w(300);
        await shot();
        for (let i = 0; i < Math.max(s, o); i++) {
          if (i < s) await kl('[data-v=s]');
          if (i < o) await kl('[data-v=o]');
        }
        await w(500);
        await shot();
        await kl('[data-v=m]');
        await w((Math.min(s, o) + 3) * 650);
        await shot();
      };
      await gra(2, 2);
      await w(1500);
      await gra(1, 3);
      await w(1500);
      await gra(2, 3);
    },
    32: async () => {
      await w(1900);
      await shot();
      await w(3400);
      await shot();
      const r = [14, 18, 21];
      for (let i = 0; i < 3; i++) {
        await el('[data-v=z]');
        await w(300);
        if (!i) {
          await shot();
          const [x, y] = await pkt(-60, 200);
          await p.mouse.move(x, y);
          await p.mouse.down();
          await p.mouse.move(x + 90, y, { steps: 5 });
          await p.mouse.up();
        } else for (let k = 0; k < 4; k++) await kl('[data-v="1"]');
        await w(250);
        await shot();
        await kl('[data-v=z]');
        await el('.liczba');
        if (!i) {
          await kl('[data-v="12"]');
          await w(500);
        }
        await shot();
        await kl(`[data-v="${r[i]}"]`);
        await w(1000);
        await shot();
      }
    },
    33: async () => {
      await w(1000);
      await shot();
      await w(5400);
      await shot();
      const LW = await p.evaluate(() => {
        const r = document.querySelector('canvas').getBoundingClientRect();
        return Math.max(400, (r.width / r.height) * 400);
      });
      const kol = async (v, n) => {
        const s = Math.min(56, (LW - 70) / n);
        const [x, y] = await pkt((v - (n + 1) / 2) * s, 335);
        await p.mouse.click(x, y);
        await w(250);
      };
      for (const [n, zle, ok] of [
        [6, 24, 21],
        [10, 50, 55],
      ]) {
        await p.waitForFunction((t) => window.__ost.includes(t), n < 10 ? 'u_4' : 'u_6', { timeout: 25000 });
        await w(1600);
        await shot();
        await kol(3, n);
        await kol(2, n);
        await w(500);
        for (let a = 1; a <= n / 2; a++) {
          await kol(a, n);
          await kol(n + 1 - a, n);
          if (a === 2) await shot();
        }
        await el('.liczba');
        await w(300);
        await shot();
        await kl(`[data-v="${zle}"]`);
        await w(300);
        await kl(`[data-v="${ok}"]`);
        await w(500);
        await shot();
      }
    },
    34: async () => {
      await w(2300);
      await shot();
      await w(1200);
      await zak(1);
      await w(3500);
      await shot();
      await zak(2);
      for (let i = 0; i < 32; i++) {
        await kl('[data-v=z]');
        await w(110);
        if ([0, 4, 7, 13, 17, 22].includes(i)) {
          await w(900);
          await shot();
        }
      }
      await w(1200);
      await shot();
    },
  };
  Object.assign(G, {
    41: async () => {
      await w(1500);
      await shot();
      await w(3500);
      await shot();
      await w(5000);
      await shot();
      await zak(1);
      await w(2500);
      await shot();
      await w(6500);
      await shot();
      const LW = await lw();
      const ruch = async (i) => {
        const [x, y] = await pkt((i - 3) * 40, 250);
        await p.mouse.click(x, y);
        await w(1000);
      };
      for (const [n, ks] of [
        [0, [6, 3, 5, 6, 4, 5, 6]],
        [1, [4, 2, 5, 4, 5, 6, 4]],
      ]) {
        await p.waitForFunction(
          () => !document.querySelector('#robo').className.includes('happy') && !document.querySelector('#robo').className.includes('szok'),
        );
        await w(1500);
        await shot();
        let k = 0;
        let gotowe = false;
        await p.evaluate(() => (window.__ost = ''));
        for (let i = 0; i < 14 && !gotowe; i++) {
          if (i === 0 && !n) {
            const [x, y] = await pkt(3 * 40, 300);
            await p.mouse.click(x, y);
            await w(700);
            await shot();
            await w(1300);
          }
          for (const c of [2, 3, 4, 5, 6]) {
            const [x, y] = await pkt((c - 3) * 40, 250);
            await p.mouse.click(x, y);
            await w(260);
            if ((gotowe = await p.evaluate(() => /g1_tak|g_zas/.test(window.__ost)))) break;
          }
          if (i === 2) await shot();
        }
        await shot();
      }
    },
    51: async () => {
      await w(3200);
      await shot();
      await w(4500);
      await shot();
      await zak(1);
      const stan = () => p.evaluate(async () => { const { podglad: { monety: F } } = await import('/detektyw.js'); return { stop: F.stop, ile: F.ile, m: F.m.map((m) => ({ ...m })) }; });
      const kladz = async (plan) => {
        await el('[data-v=waz]');
        await w(700);
        for (let i = 0; i < plan.length; i++)
          for (let k = 0; k < plan[i]; k++) {
            const { m } = await stan(),
              r = await box(),
              s = r.width / (await lw());
            await p.mouse.click(r.x + m[i].x * s, r.y + m[i].y * s);
            await w(650);
          }
        await shot();
        await kl('[data-v=waz]');
        await w(1900);
        await el('.akc .odp');
        await shot();
        for (const v of [0, 1, 2]) {
          const b = await p.$(`.akc .odp[data-v="${v}"]:not([disabled])`);
          if (!b) break;
          await b.click({ force: true });
          await w(250);
          if (!(await p.$('.akc .odp'))) break;
        }
        await w(900);
      };
      await el('[data-v=waz]');
      await kl('[data-v=waz]'); // puste szalki: podpowiedź
      await kladz([1, 2, 0]);
      const dwa = async (plan, po) => {
        await p.waitForFunction(async () => { const { podglad: { monety: F } } = await import('/detektyw.js'); return F.m.length === 9 && !F.stop; }, null, { timeout: 20000 });
        await kladz(plan);
        const { m } = await stan();
        let n = 0;
        await kladz(m.map((x) => (x.out ? 0 : [1, 2, 0, 0][n++])));
        await w(po);
        await shot();
      };
      await dwa([1, 1, 1, 1, 2, 2, 2, 2, 0], 300); // zły podział: jeszcze raz
      await dwa([1, 1, 1, 2, 2, 2, 0, 0, 0], 300);
      await el('[data-v=nie]');
      await shot();
      await kl('[data-v=tak]');
      await w(3500);
      await shot();
    },
    52: async () => {
      await w(1200);
      await shot();
      await w(3000);
      await shot();
      await w(2600);
      await shot();
      const dotknij = async (n, k) => {
        const [x, y] = await p.evaluate(async ([n, k]) => (await import('/detektyw.js')).podglad.cele(n)[k], [n, k]),
          r = await box(),
          s = r.width / (await lw());
        await p.mouse.click(r.x + x * s, r.y + y * s);
      };
      await el('.licznik', 30000);
      await w(900);
      await shot();
      const r0 = await box();
      await p.mouse.click(r0.x + r0.width * 0.97, r0.y + r0.height * 0.97); // pudło
      for (const [i, k] of ['cien', 'hust', 'dym', 'odb', 'lod'].entries()) {
        await dotknij(0, k);
        await el('.odp');
        await w(500);
        await shot();
        if (!i) {
          await kl('.odp[data-v="1"]');
          await w(400);
        }
        await kl('.odp[data-v="0"]');
        await el('.licznik');
        await w(1500);
      }
      await shot();
      await el('[data-v=gotowe]', 30000);
      await w(1000);
      await shot();
      await kl('[data-v=gotowe]'); // za wcześnie
      for (const k of ['gwi', 'sop', 'plom', 'but']) {
        await dotknij(1, k);
        await w(400);
        await shot();
        await w(1500);
      }
      await shot();
      await kl('[data-v=gotowe]');
    },
    42: async () => {
      await w(1500);
      await shot();
      await w(2600);
      await shot();
      await w(1500);
      await shot();
      await zak(0);
      await w(1200);
      await shot();
      for (const n of [3, 4]) {
        await p.waitForFunction((n) => document.querySelectorAll('.akc .btn').length === n, n, { timeout: 20000 });
        await w(500);
        await shot();
        const LW = await lw(),
          o = Math.min(150, (LW - 30) / n);
        const naz = await p.$$eval('.akc .btn', (b) => b.map((x) => x.getAttribute('aria-label')));
        const T = { Gips: 2, Kalcyt: 3, Fluoryt: 4, Kwarc: 7, Rubin: 9, Diament: 10 };
        const t = naz.map((x) => T[x.split(' ').pop()]);
        const kr = t.indexOf(Math.max(...t));
        for (let i = 1; i < n; i++) {
          for (const j of [0, i]) {
            const [x, y] = await pkt((j - (n - 1) / 2) * o, 284);
            await p.mouse.click(x, y);
            await w(120);
          }
          await w(900);
          if (i === 1) await shot();
          await w(1600);
        }
        await shot();
        if (n === 3) {
          await kl(`.akc [data-v="${(kr + 1) % 3}"]`);
          await w(900);
        }
        await kl(`.akc [data-v="${kr}"]`);
        await w(500);
        await shot();
      }
    },
  });
  Object.assign(G, {
    43: async () => {
      await w(3600);
      await shot();
      await w(4200);
      await shot();
      await zak(2);
      await w(3000);
      await shot();
      for (let n = 0; n < 2; n++) {
        await p.waitForFunction((k) => document.querySelectorAll('.akc .nr').length === k, 4 + n, { timeout: 25000 });
        await w(700);
        await shot();
        const LW = await lw(),
          o = Math.min(130, (LW - 20) / (4 + n));
        for (let i = 0; i < 4 + n; i++) {
          const [x, y] = await pkt((i - (3 + n) / 2) * o, 190);
          if (!i) {
            await p.mouse.move(x, y);
            await p.mouse.down();
          }
          await p.mouse.move(x, y, { steps: 4 });
          await w(500);
          if (i === 2) await shot();
        }
        await p.mouse.up();
        for (let i = 0; i < 4 + n; i++) {
          const b = await p.$(`.nr[data-v="${i}"]`);
          if (!b) break;
          await b.click({ force: true }).catch(() => {});
          await w(250);
        }
        await w(500);
        await shot();
        if (!n) {
          await w(3500);
          await shot();
        }
      }
      await p.waitForSelector('[data-v=r]', { timeout: 20000 });
      await w(600);
      await shot();
      for (let i = 0; i < 7; i++) {
        await p.click('[data-v=r]', { force: true, timeout: 1500 }).catch(() => {});
        await w(250);
        if (i === 2) await shot();
      }
      await w(800);
      await shot();
      await w(3800);
      await shot();
    },
    44: async () => {
      await w(900);
      await shot();
      await w(1600);
      await shot();
      await zak(1);
      await w(2200);
      await shot();
      for (let i = 0; i < 4; i++) {
        await p.waitForSelector('[data-v=p]:not([disabled])', { timeout: 20000 });
        await w(300);
        if (!i) await shot();
        await kl('[data-v=p]');
        await w(1500);
        if (i < 2) await shot();
      }
      for (const [z, ok] of [
        [3, 2],
        [2, 3],
      ]) {
        await p.waitForSelector(`.liczba[data-v="${z}"]`, { timeout: 20000 });
        await w(500);
        await shot();
        await kl(`.liczba[data-v="${z}"]`);
        await w(2100);
        await shot();
        await kl(`.liczba[data-v="${ok}"]`);
        await w(2500);
      }
      await shot();
      await w(5200);
      await shot();
    },
  });
  Object.assign(G, {
    45: async () => {
      await w(2300);
      await shot();
      await w(3700);
      await shot();
      await w(4000);
      await shot();
      await w(3600);
      await shot();
      await zak(0);
      await w(2500);
      await shot();
      await w(3000);
      await shot();
      for (const [n, j] of ['ryba', 'amonit', 'dino'].entries()) {
        await p.waitForFunction(
          () => getComputedStyle(document.querySelector('canvas')).touchAction === 'none' && !document.querySelector('.akc .btn'),
          null,
          { timeout: 25000 },
        );
        await w(700);
        if (!n) await shot();
        let k = 0;
        for (let y = 75; y < 305; y += 30) {
          const [a, b] = await pkt(-150, y),
            [c2, d] = await pkt(150, y);
          await p.mouse.move(a, b);
          await p.mouse.down();
          await p.mouse.move(c2, d, { steps: 14 });
          await p.mouse.up();
          if (k++ === 2) await shot();
        }
        await p.waitForSelector(`.akc [data-v="${j}"]`, { timeout: 8000 });
        await w(700);
        await shot();
        if (!n) {
          await kl('.akc [data-v="dino"]');
          await w(600);
        }
        await kl(`.akc [data-v="${j}"]`);
        await w(900);
        if (n) await shot();
      }
    },
    46: async () => {
      await w(3300);
      await shot();
      await w(4600);
      await shot();
      await zak(1);
      await w(800);
      await shot();
      for (const n of [4, 5]) {
        await p.waitForFunction((k) => document.querySelectorAll('.akc .btn').length === k, n, { timeout: 25000 });
        await w(600);
        await shot();
        await kl(`.akc [data-v="${n - 1}"]`);
        await w(300);
        if (n === 4) await shot();
        for (let i = 0; i < n; i++) {
          await kl(`.akc [data-v="${i}"]`);
          await w(400);
          if (i === 1) await shot();
        }
        await w(200);
      }
      await p.waitForFunction(() => !document.querySelector('.akc .btn'), null, { timeout: 9000 });
      await w(1500);
      await shot();
      const Y = [388 - 24, 388 - 90, 388 - 158, 388 - 222];
      for (const i of [1, 2, 0, 3]) {
        const [x, y] = await pkt(110, Y[i]);
        await p.mouse.click(x, y);
        await w(900);
        await shot();
      }
    },
  });
  Object.assign(G, {
    11: async () => {
      await w(3200);
      await shot();
      await p.waitForSelector('.odp');
      await w(500);
      await shot();
      await kl('.odp[data-v="1"]');
      await p.waitForSelector('.stol');
      await w(1800);
      await shot();
      for (let i = 0; i < 3; i++) {
        await kl('.moneta');
        await w(150);
      }
      await p.waitForSelector('.war');
      await w(500);
      await shot();
      let r = await box(),
        cx = r.x + r.width / 2,
        cy = r.y + r.height * 0.4;
      await p.mouse.move(cx + 10, cy);
      await p.mouse.down();
      for (let i = 1; i < 7; i++) await p.mouse.move(cx + 10 + i * 40, cy);
      await p.mouse.up();
      await w(420);
      await shot();
      await w(1500);
      await shot();
      await p.waitForSelector('.war .jest');
      await w(1800);
      await kl('[data-v=p]');
      await w(900);
      await shot();
      await p.waitForSelector('.dno.jest', { timeout: 15000 });
      await w(400);
      await shot();
      await p.waitForSelector('.odp', { timeout: 20000 });
      await w(300);
      await shot();
      await kl('.odp[data-v="0"]');
      await w(700);
      await shot();
      await kl('[data-v=dalej]');
      await w(1300);
      await shot();
      await p.waitForSelector('[data-v=rzut]');
      await kl('[data-v=rzut]');
      await w(1200);
      await shot();
      await kl('[data-v=nie]');
      await w(300);
      await shot();
      await kl('[data-v=dalej]');
    },
    21: async () => {
      await w(1500);
      await shot();
      await w(1800);
      await shot();
      await p.waitForSelector('.odp', { timeout: 25000 });
      await w(300);
      await shot();
      await kl('.odp[data-v="0"]');
      await w(800);
      await shot();
      await kl('[data-v=k]');
      await w(300);
      await kl('[data-v=k]');
      await kl('[data-v=k]');
      await w(900);
      await shot();
      await kl('[data-v=lupa]');
      await w(1500);
      await shot();
      await p.waitForSelector('.stol', { timeout: 20000 });
      await w(1700);
      await shot();
      await kl('.moneta');
    },
    31: async () => {
      await w(2600);
      await shot();
      await w(1500);
      await shot();
      await p.waitForSelector('[data-v=czytaj]', { timeout: 20000 });
      for (const x of [2, 4, 8]) await p.click(`[data-n="${x}"]`, { force: true });
      await w(400);
      await shot();
      await kl('[data-v=czytaj]');
      await p.waitForSelector('[data-v=dalej]', { timeout: 20000 });
      await shot();
      await kl('[data-v=dalej]');
      await p.waitForSelector('[data-v="4"]');
      for (const s of [
        [2, 4],
        [1, 4, 8],
        [2, 8],
      ]) {
        await w(300);
        for (const x of s) {
          await kl(`[data-v="${x}"]`);
          await w(120);
        }
        await w(900);
        if (s.length === 3) await shot();
        await w(1200);
      }
      await kl('[data-v=dalej]');
    },
  });
  // Klika guzik obrotu, aż zadanie się uda (guzik znika albo zmienia się kwestia).
  const obracaj = async (ile) => {
    await p.waitForSelector('[data-v=o]:not([disabled])', { timeout: 25000 });
    await w(500);
    for (let i = 0; i < ile; i++) {
      await kl('[data-v=o]');
      await w(140);
    }
    await w(700);
    await shot();
    await p.waitForFunction(() => !document.querySelector('[data-v=o]'), null, { timeout: 9000 });
  };
  const strzel = async (sila) => {
    await p.waitForSelector('.suwak input:not([disabled])', { timeout: 25000 });
    await p.evaluate((v) => {
      const i = document.querySelector('.suwak input');
      i.value = v;
      i.oninput({ target: i });
    }, sila);
    await w(300);
    await kl('[data-v=p]');
    await w(1500);
    await shot();
  };
  Object.assign(G, {
    61: async () => {
      for (const ms of [2300, 4300, 3500]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(1500);
      await shot();
      await el('[data-v=o]');
      await w(600);
      await shot();
      // palcem po Ziemi: z nocy na dzień
      const [x0, y0] = await pkt(22 + 80, 222);
      await p.mouse.move(x0, y0);
      await p.mouse.down();
      for (let i = 1; i <= 12; i++) await p.mouse.move(...(await pkt(22 + 80 * Math.cos((-i * Math.PI) / 12), 222 + 80 * Math.sin((-i * Math.PI) / 12))));
      await p.mouse.up();
      await p.waitForFunction(() => !document.querySelector('[data-v=o]'), null, { timeout: 9000 });
      await shot();
      await el('[data-v=o]');
      await w(500);
      for (let i = 0; i < 3; i++) await kl('[data-v=o]'); // zachód: podpowiedź
      await w(2600);
      await shot();
      await obracaj(6);
      for (const v of [1, 3]) {
        await el('.nr[data-v="2"]');
        await w(500);
        await kl(`.nr[data-v="${v}"]`);
        await w(500);
        await shot();
      }
      await w(2600);
      await shot();
    },
    62: async () => {
      await w(3000);
      await shot();
      await w(4500);
      await shot();
      await zak(0);
      await w(1800);
      await shot();
      const [x, y] = await pkt(14 + 112, 218);
      await el('[data-v=o]');
      await w(500);
      await p.mouse.move(x, y);
      await p.mouse.down();
      for (let i = 1; i <= 9; i++) await p.mouse.move(...(await pkt(14 + 112 * Math.cos((i * Math.PI) / 12), 218 + 112 * Math.sin((i * Math.PI) / 12))));
      await w(200);
      await shot();
      await p.mouse.up();
      await p.waitForFunction(() => !document.querySelector('[data-v=o]'), null, { timeout: 9000 });
      await obracaj(2);
      await obracaj(12);
    },
    63: async () => {
      await w(1500);
      await shot();
      await w(2600);
      await shot();
      await zak(0);
      await w(1800);
      await shot();
      await w(5500);
      await shot();
      for (const s of [3, 9, 7]) await strzel(s);
      await p.waitForFunction(() => document.querySelector('.sila')?.textContent === '7' && !document.querySelector('.suwak input').disabled, null, { timeout: 25000 });
      for (const s of [3, 5, 4]) await strzel(s);
    },
    64: async () => {
      await w(1500);
      await shot();
      await w(2800);
      await shot();
      await zak(2);
      await w(1700);
      await shot();
      await p.waitForSelector('.suwak input', { timeout: 25000 });
      await w(500);
      await shot();
      await p.evaluate(() => {
        const i = document.querySelector('.suwak input');
        i.value = 0;
        i.oninput({ target: i });
      });
      await w(1700);
      await shot();
      await w(5500);
      await shot();
      await p.waitForSelector('[data-v=o]', { timeout: 25000 });
      for (const cel of ['lato', 'zima']) {
        await p.waitForSelector('[data-v=o]', { timeout: 25000 });
        await w(1500);
        if (cel === 'lato') await shot();
        const [x1, y1] = await pkt(-8 + (cel === 'lato' ? -138 : 138), 246);
        await p.mouse.move(x1, y1);
        await p.mouse.down();
        await w(150);
        await p.mouse.up();
        await w(300);
        await shot();
        await p.waitForFunction(() => !document.querySelector('[data-v=o]'), null, { timeout: 9000 });
      }
      await w(1500);
    },
  });
  const kwestia = (id, t = 30000) => p.waitForFunction((id) => window.__ost?.includes(`/${id}.mp3`), id, { timeout: t });
  const ciagnij = async (x0, y0, x1, y1) => {
    await p.mouse.move(...(await pkt(x0, y0)));
    await p.mouse.down();
    for (let i = 1; i <= 8; i++) await p.mouse.move(...(await pkt(x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8)));
    await p.mouse.up();
  };
  Object.assign(G, {
    71: async () => {
      for (const ms of [900, 2600, 2900]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(900);
      await shot();
      await kwestia('b1_5');
      await w(700);
      await shot();
      await ciagnij(0, 318, -110, 140); // nektar dla ptaka z haczykiem: nie da rady
      await kwestia('b1_nie');
      await shot();
      await w(1500);
      await ciagnij(0, 318, 150, 140);
      await w(2600);
      await kl('.btn[data-v="0"]');
      await w(2600);
      await shot();
      await kl('.btn[data-v="1"]');
      await kwestia('b1_6');
      await w(900);
      await shot();
      for (const v of [1, 2, 0]) {
        await kl(`.btn[data-v="${v}"]`);
        await w(1100);
        await shot();
        await w(1400);
      }
    },
    72: async () => {
      for (const ms of [500, 1700, 3200, 4000]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await kwestia('b2_5');
      await w(500);
      await shot();
      // palcem w kilka miejsc, resztę guzikiem
      for (const [x, y] of [[-138, 136], [-46, 128], [46, 138]]) await p.mouse.click(...(await pkt(x, y)));
      await w(900);
      await shot();
      for (let i = 0; i < 90 && !(await p.$('[aria-label="Ciemny las"]')); i++) {
        if (await p.$('[data-v=l]')) await p.click('[data-v=l]', { force: true, timeout: 500 }).catch(() => {});
        await w(250);
        if (i % 12 === 0) await shot();
      }
      await kl('[aria-label="Jasny las"]');
      await kwestia('b2_nie2');
      await shot();
      await kl('[aria-label="Ciemny las"]');
      await w(4600);
      await shot();
    },
    73: async () => {
      for (const ms of [900, 3000, 4000]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(2300);
      await shot();
      await kwestia('b3_5');
      await w(400);
      await shot();
      for (let i = 0; i < 6; i++) await kl('[data-v=b]'); // za szybko: podpowiedź
      await w(500);
      for (let i = 0; i < 9 && (await p.$('[data-v=b]')); i++) {
        await p.click('[data-v=b]', { force: true, timeout: 800 }).catch(() => {});
        await w(420);
        if (i === 3) await shot();
      }
      await kwestia('b3_6');
      await shot();
      await kwestia('b3_7');
      await w(1200);
      await shot();
      await kl('.nr[data-v="1"]');
      await w(700);
      await shot();
      await kl('.nr[data-v="3"]');
      await w(1500);
      await shot();
    },
    74: async () => {
      await w(800);
      await shot();
      await w(2200);
      await shot();
      await w(3200);
      await shot();
      await zak(0);
      await w(2400);
      await shot();
      await kwestia('b4_3');
      for (const v of ['kolo', 'piec', 'szesc']) {
        await kl(`.btn[data-v=${v}]`);
        await w(1100);
        await shot();
        await w(1100);
      }
      await kwestia('b4_4');
      for (const v of ['kolo', 'troj', 'piec', 'kwad', 'szesc']) {
        await kl(`.btn[data-v=${v}]`);
        await w(2300);
        await shot();
      }
      await kwestia('b4_6');
      await w(500);
      await shot();
      for (const v of ['troj', 'kwad', 'szesc']) await kl(`.btn[data-v=${v}]`);
      await kwestia('b4_7');
      await w(300);
      await shot();
      await kl('.btn[data-v=kwad]');
      await kwestia('b4_nie');
      await w(1200);
      await kl('.btn[data-v=szesc]');
      await w(500);
      await shot();
    },
  });
  // Czeka na włączony guzik i klika go.
  const guz = async (v, t = 25000) => {
    await p.waitForSelector(`.btn[data-v="${v}"]:not([disabled])`, { timeout: t });
    await kl(`.btn[data-v="${v}"]`);
  };
  Object.assign(G, {
    15: async () => {
      for (const ms of [1500, 3600, 3300, 2800]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(1900);
      await shot();
      await kwestia('f5_6');
      await w(400);
      await guz('p'); // 10 kartek: spada
      await kwestia('f5_spad');
      await shot();
      for (let i = 0; i < 3; i++) await guz('+');
      await guz('p');
      await w(1500);
      await shot();
      await kwestia('f5_7');
      for (let i = 0; i < 3; i++) await guz('+');
      await guz('p'); // 40: trzyma, ale da się mniej
      await kwestia('f5_mniej');
      await shot();
      await guz('-');
      await guz('p');
      await kwestia('f5_8');
      await w(400);
      await guz('s');
      await w(500);
      await shot();
      for (let i = 0; i < 5; i++) {
        await guz('k');
        if (i === 2) await shot();
      }
    },
    16: async () => {
      for (const ms of [900, 2200, 2600]) {
        await w(ms);
        await shot();
      }
      await zak(1);
      await w(2600);
      await shot();
      await kwestia('f6_4');
      const suwak = async (v) => {
        await p.waitForSelector('.suwak input:not([disabled])', { timeout: 25000 });
        await p.evaluate((v) => {
          const i = document.querySelector('.suwak input');
          i.value = v;
          i.oninput({ target: i });
        }, v);
        await w(300);
        await guz('w');
      };
      await suwak(0.3);
      await w(2000);
      await shot();
      await kwestia('f6_waska');
      await suwak(0.95);
      await kwestia('f6_niska');
      await shot();
      await suwak(0.6);
      await w(3200);
      await shot();
      await kwestia('f6_5');
      for (let i = 0; i < 5; i++) await guz('p');
      await w(900);
      await shot();
      await kwestia('f6_krzy');
      for (const v of ['p', 'p', 'l', 'p', 'p']) await guz(v);
      await w(1000);
      await shot();
    },
    25: async () => {
      for (const ms of [900, 2600, 3400, 3000]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(3000);
      await shot();
      await kwestia('c5_6');
      await w(400);
      await shot();
      await ciagnij(0, 150, 0, 256); // za głęboko: kropka w wodzie
      await kwestia('c5_mokra');
      await shot();
      await w(900);
      for (let i = 0; i < 5; i++) await guz('d');
      await w(3400);
      await shot();
      await kwestia('c5_7');
      await p.mouse.click(...(await pkt(-48, 250)));
      for (const v of ['b', 'c']) await guz(v);
      await w(1300);
      await shot();
      await kwestia('c5_8');
      await w(400);
      await shot();
      await guz('b');
      await kwestia('c5_nie');
      await w(1300);
      await guz('c');
    },
    26: async () => {
      for (const ms of [900, 2600, 2700, 3400]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(700);
      await shot();
      await kwestia('c6_5');
      await w(400);
      await guz('d');
      await kwestia('c6_sucho');
      await w(300);
      await guz('m');
      await p.mouse.click(...(await pkt(-60, 170)));
      await w(1200);
      await shot();
      await kwestia('c6_6');
      await w(400);
      await shot();
      await guz(0); // mydło od strony flagi: łódka ucieka w drugą stronę
      await w(1000);
      await shot();
      await kwestia('c6_zle');
      await w(900);
      await guz(180);
      await w(1300);
      await shot();
      await guz(90);
      await guz(315);
      await w(1300);
      await shot();
    },
    35: async () => {
      for (const ms of [900, 2200, 3300, 2400]) {
        await w(ms);
        await shot();
      }
      await zak(1);
      await w(2700);
      await shot();
      await kwestia('m5_5');
      await w(300);
      await guz(3);
      await w(1300);
      await shot();
      await kwestia('m5_dziu');
      await w(900);
      await guz(2);
      await kwestia('m5_6');
      await w(300);
      await guz(3);
      await w(1400);
      await shot();
      await kwestia('m5_7');
      await guz(9);
      await kwestia('m5_rowne');
      await w(900);
      await guz(11);
      await kwestia('m5_9');
      await w(300);
      await shot();
      await guz(12);
      await w(4200);
      await shot();
      await kwestia('m5_hop');
      await w(900);
      await guz(13);
      await w(5000);
      await shot();
    },
    36: async () => {
      for (const ms of [900, 2300]) {
        await w(ms);
        await shot();
      }
      await zak(1);
      await w(1100);
      await shot();
      await kwestia('m6_4');
      for (const [zle, slowo, dobra] of [
        [6, 'm6_malo', 7],
        [10, 'm6_duzo', 9],
      ]) {
        await guz(zle);
        await kwestia(slowo);
        await shot();
        await guz(dobra);
        await w(2600);
        await shot();
      }
      await kwestia('m6_6');
      await guz(20);
      await w(3000);
      await shot();
      await guz(25);
      await kwestia('m6_7');
      await w(1500);
      await shot();
      await guz(16);
      await w(3000);
      await shot();
    },
    47: async () => {
      for (const ms of [1300, 3300, 3400, 1400]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(1600);
      await shot();
      await kwestia('g7_5');
      await w(500);
      await shot();
      await ciagnij(-110, 200, -40, 200);
      await w(500);
      await shot();
      for (let i = 0; i < 12 && (await p.$('.btn[data-v=p]:not([disabled])')); i++) {
        const daleko = await p.evaluate(() => !document.querySelector('.btn[data-v=p]')?.disabled);
        if (!daleko) break;
        await p.click('.btn[data-v=p]', { force: true, timeout: 800 }).catch(() => {});
        await w(1100); // zatrzymaj się i sprawdź, czy już pasuje
      }
      await w(500);
      await shot();
      for (const [id, zle, dobre] of [
        ['g7_6', 0, 1],
        ['g7_7', 1, 0],
      ]) {
        await kwestia(id);
        await w(300);
        await guz(zle);
        await w(1200);
        await shot();
        await kwestia('g7_nie');
        await w(1900);
        await guz(dobre);
        await w(1300);
        await shot();
      }
    },
    48: async () => {
      for (const ms of [1500, 3500]) {
        await w(ms);
        await shot();
      }
      await zak(0);
      await w(2400);
      await shot();
      await kwestia('g8_4');
      await w(1500);
      await shot();
      await kwestia('g8_5');
      await w(400);
      await shot();
      await guz('t');
      await kwestia('g8_nie');
      await ciagnij(120, 330, -46, 172);
      await w(2500);
      await shot();
      await kwestia('g8_6');
      await w(300);
      await shot();
      await guz(0);
      await kwestia('g8_blisko');
      await w(900);
      await guz(1);
      await w(3000);
      await shot();
    },
  });
  const kon = async () => {
    await el('.stol', 25000);
    await w(700);
    await shot();
    await kl('.moneta');
    await el('[data-v=dalej]');
    await w(1500);
    await shot();
    await kl('[data-v=dalej]');
  };

  // Misja: 1 dobre odpowiedzi, 2 najpierw złe odpowiedzi i wszystkie pomyłki po drodze.
  const misja = async (zle) => {
    const kr = async (s) => { await el(s); await w(300); await shot(); await kl(s); };
    await w(2200);
    await shot();
    if (zle) { await kr('[data-v=ok]:not(:disabled)'); await w(900); }
    await kr('[data-v=fuj]');
    await w(2600);
    await shot();
    await el('[data-v=jest]', 30000);
    if (zle) { await kr('[data-v=nie]'); await w(1200); }
    await kr('[data-v=jest]');
    await w(900);
    await shot();
    await kr(zle ? '[data-v=tak]' : '[data-v=nie]:not(.opt)');
    await kr(`[data-v="${zle ? 3 : 2}"]`);
    await kr('[data-v=noc]');
    await w(2200);
    await shot();
    await kr('[data-v=dalej]');
    for (const x of zle ? ['czekam', 'cukier', 'woda', 'woda'] : ['woda', 'woda']) {
      await kr(`[data-v=${x}]:not(:disabled)`);
      await w(700);
      await shot();
    }
    await el('[data-v=dziadek]');
    if (zle) await kr('[data-v=robot]');
    await kr('[data-v=dziadek]');
    await w(1100);
    await shot();
    await w(2300);
    await shot();
    await kr('[data-v=dorosly]');
    await w(300);
    await shot();
    await kl('.dor [data-v=zamknij]');
    await kr('[data-v=dalej]');
  };

  return async (klucz) => {
    if (klucz < 0) return misja(klucz === -2);
    await G[klucz]();
    if (klucz % 10 !== 1 || klucz > 40) await kon();
  };
}

async function graj(b, adres, numer) {
  const p = await b.newPage({ viewport: { width: W, height: H } }),
    bledy = [];
  p.on('pageerror', (e) => bledy.push(e.stack.slice(0, 400)));
  p.on('response', (r) => r.status() > 399 && bledy.push(`${r.status()} ${r.url()}`));
  p.on('request', (r) => {
    if (!r.url().startsWith(adres) && !/^(data|blob):/.test(r.url())) bledy.push(`żądanie na zewnątrz: ${r.url()}`);
  });
  let n = 0;
  const shot = () => p.screenshot({ path: path.join(ZRZUTY, `${W}_${numer}_${String(n++).padStart(2, '0')}.png`) });
  await p.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      window.__ost = this.src;
      this._t = setTimeout(() => this.onended?.(), 700);
      Object.defineProperty(this, 'paused', { value: false, configurable: true });
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () {
      clearTimeout(this._t);
      Object.defineProperty(this, 'paused', { value: true, configurable: true });
    };
  });
  try {
    await p.goto(`${adres}/${numer === 'mapa' ? '' : numer.startsWith('misja') ? '#misja-1' : `#lab-${numer}`}`);
    await p.click('[data-v=start]', { force: true });
    if (numer === 'mapa') {
      // Każdy etap otwarty od razu, a ukończony trzeci nie zalicza pierwszego i drugiego. Dawny zapis (liczba) nadal działa.
      for (const [zapis, gotowe] of [[null, ''], ['2', '0,1'], ['[2]', '2']]) {
        for (const i of [0, 1, 2]) {
          await p.evaluate((z) => (z ? localStorage.setItem('naucz-robota-etap', z) : localStorage.removeItem('naucz-robota-etap')), zapis);
          await p.reload();
          await p.click('[data-v=start]', { force: true });
          await p.waitForSelector('.mapa', { timeout: 30000 });
          const jest = await p.$$eval('.etap', (l) => l.flatMap((x, k) => (x.classList.contains('gotowy') ? [k] : [])).join());
          if (jest !== gotowe) bledy.push(`zapis ${zapis}: gotowe etapy „${jest}”, a nie „${gotowe}”`);
          await p.waitForTimeout(300);
          if (!i) await shot();
          // force, bo podświetlony etap ciągle pulsuje; dlatego guzik ma być włączony
          await p.click(`.etap[data-v="${i}"]:not([disabled])`, { force: true, timeout: 4000 });
          await p.waitForSelector('.mapa', { state: 'detached', timeout: 5000 });
          await p.waitForSelector('#od-nowa:not([hidden])', { timeout: 5000 });
        }
      }
      await p.evaluate(() => localStorage.removeItem('naucz-robota-etap'));
      await p.reload();
      await p.click('[data-v=start]', { force: true });
      for (let i = 0; i < 7; i++) {
        await p.waitForSelector('.nauki', { timeout: 30000 });
        await p.waitForTimeout(900);
        await shot();
        const ciasne = await p.$$eval('.mapa button, .mapa h2', (l) => l.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent));
        if (ciasne.length) bledy.push(`napis nie mieści się na mapie: ${ciasne}`);
        await p.click(`[data-v=n${i}]`, { force: true });
        await p.waitForSelector('.polka');
        await p.waitForTimeout(1500);
        await shot();
        await p.click('#mapa', { force: true });
      }
    } else {
    if (numer.startsWith('misja')) {
      await przebiegi(p, shot)(numer === 'misja-1' ? -1 : -2);
      await p.waitForSelector('.nauki', { timeout: 15000 });
    } else {
    await p.waitForSelector('.pomin', { timeout: 9000 });
    await p.waitForTimeout(400);
    await p.click('.pomin', { force: true });
    await przebiegi(p, shot)(Number(numer.replace('-', '')));
    await p.waitForSelector('.polka', { timeout: 15000 });
    await p.waitForTimeout(300);
    await shot();
    }
    }
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) bledy.push('strona szersza niż ekran');
  } catch (e) {
    bledy.push(e.message.slice(0, 300));
    await shot().catch(() => {});
  }
  await p.close();
  console.log(numer, bledy.length ? 'BŁĄD\n  ' + bledy.join('\n  ') : 'OK', `zrzutów: ${n}`);
  return !bledy.length;
}

(async () => {
  const wszystkie = ['mapa'].concat([1, 2, 3].flatMap((i) => [1, 2, 3, 4, 5, 6].map((x) => `${i}-${x}`)), [1, 2, 3, 4, 5, 6, 7, 8].map((x) => `4-${x}`), ['5-1', '5-2'], [6, 7].flatMap((i) => [1, 2, 3, 4].map((x) => `${i}-${x}`)), ['misja-1', 'misja-1-zle']);
  const lista = process.argv.slice(2).length ? process.argv.slice(2) : wszystkie;
  fs.mkdirSync(ZRZUTY, { recursive: true });
  const s = await serwer(),
    adres = `http://127.0.0.1:${s.address().port}`;
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const kolejka = [...lista];
  let dobrze = 0;
  await Promise.all(
    Array.from({ length: NARAZ }, async () => {
      for (let q; (q = kolejka.shift()); ) {
        const ok = await graj(b, adres, q);
        dobrze += ok;
      }
    }),
  );
  await b.close();
  s.close();
  console.log(`${dobrze} z ${lista.length} przeszło, ${W}x${H}, zrzuty: ${ZRZUTY}`);
  process.exitCode = dobrze === lista.length ? 0 : 1;
})();
