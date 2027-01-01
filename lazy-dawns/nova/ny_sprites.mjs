import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'; import { DEFS } from './fig5.mjs'; import { OUT } from './nye.mjs'; import { mascara } from './mascara.mjs';
const jobs = JSON.parse(readFileSync('../build/ny/jobs.json')); const [off, step] = [+process.argv[2], +process.argv[3]]; const O = '../build/ny/spr/'; mkdirSync(O, { recursive: true }); const ks = Object.keys(jobs); let n = 0;
const M = { l: 'lazy', m: 'mari', s: 'sue', a: 'hanna', n: 'noni', d: 'dustin', w: 'will' };
for (let i = off; i < ks.length; i += step) { if (n >= 400) break; const key = ks[i], fn = `${O}${key}.png`; if (existsSync(fn)) continue; const { k, s } = jobs[key];
  const g = k === 'k' ? mascara(s) : OUT[M[k]](s);
  writeFileSync(fn, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1800 760 1860" width="760" height="1860">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); n++; }
console.log('done', off, n);
