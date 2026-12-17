import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const [a, b, step] = [+process.argv[2], +process.argv[3], +(process.argv[4] || 1)]; const tr = JSON.parse(readFileSync('../build/t2intro/tracks.json'));
const O = '../build/t2intro/spr/'; const t0 = Date.now();
import { existsSync } from 'node:fs';
for (let f = a; f < b; f += step) { if (existsSync(O + 'm_' + String(f).padStart(5, '0') + '.png') && existsSync(O + 'l_' + String(f).padStart(5, '0') + '.png')) continue; for (const [k, who] of [['l', 'lazy'], ['m', 'mari']]) { const s = tr[f][k]; const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${figure5(who, s)}</svg>`; writeFileSync(`${O}${k}_${String(f).padStart(5, '0')}.png`, new Resvg(svg, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); } }
console.log('done', a, b, (Date.now() - t0) / 1000);
