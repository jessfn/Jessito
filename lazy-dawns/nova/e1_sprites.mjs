import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const [a, b, keys] = [+process.argv[2], +process.argv[3], process.argv[4]]; const tr = JSON.parse(readFileSync('../build/e1/tracks.json'));
const W = { g: 'lazy', l: 'lazy', m: 'mari', s: 'sue' }; const O = '../build/e1/spr/'; const t0 = Date.now();
for (let f = a; f < b; f++) for (const k of keys) { const fn = `${O}${k}_${String(f).padStart(5, '0')}.png`; if (existsSync(fn)) continue; const s = tr[f][k];
  const vb = k === 'g' ? '-380 -1750 760 1810' : '-380 -1700 760 1760'; const h = k === 'g' ? 1810 : 1760;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="760" height="${h}">${DEFS}${figure5(W[k], s)}</svg>`; writeFileSync(fn, new Resvg(svg, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); }
console.log('done', a, b, (Date.now() - t0) / 1000);
