import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { DEFS } from './fig5.mjs'; import { OUT } from './xmas.mjs';
const jobs = JSON.parse(readFileSync('../build/xmas/jobs.json')); const [off, step] = [+process.argv[2], +process.argv[3]]; const O = '../build/xmas/spr/'; const ks = Object.keys(jobs); let n = 0;
const NM = { l: 'lazy', m: 'mari', s: 'sue', n: 'noni', w: 'will', x: 'dustin', a: 'hanna' };
for (let i = off; i < ks.length; i += step) { const key = ks[i], fn = `${O}${key}.png`; if (existsSync(fn)) continue; if (n >= 500) break; const { k, s } = jobs[key];
  const g = OUT[NM[k]](s);
  writeFileSync(fn, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1850 760 1910" width="760" height="1910">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); n++; }
console.log('done', off, n);
