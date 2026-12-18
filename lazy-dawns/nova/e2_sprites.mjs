import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs'; import { figure6 } from './fig7.mjs';
const [a, b, keys] = [+process.argv[2], +process.argv[3], process.argv[4]]; const tr = JSON.parse(readFileSync('../build/e2/tracks.json'));
const W = { l: 'lazy', m: 'mari', s: 'sue' }; const O = '../build/e2/spr/'; const t0 = Date.now();
for (let f = a; f < Math.min(b, tr.length); f++) for (const k of keys) { const fn = `${O}${k}_${String(f).padStart(5, '0')}.png`; if (existsSync(fn)) continue; const s = tr[f][k];
  const g = k === 'n' ? figure6('noni', s) : figure5(W[k], s);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${g}</svg>`; writeFileSync(fn, new Resvg(svg, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); }
console.log('done', a, b, (Date.now() - t0) / 1000);
