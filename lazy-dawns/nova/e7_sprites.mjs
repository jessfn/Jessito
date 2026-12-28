import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs'; import { hanna } from './hanna.mjs'; import { mascara } from './mascara.mjs';
const jobs = JSON.parse(readFileSync('../build/e7/jobs.json')); const [off, step] = [+process.argv[2], +process.argv[3]]; const O = '../build/e7/spr/'; mkdirSync(O, { recursive: true }); const ks = Object.keys(jobs); let n = 0;
for (let i = off; i < ks.length; i += step) { if (n >= 400) break; const key = ks[i], fn = `${O}${key}.png`; if (existsSync(fn)) continue; const { k, s } = jobs[key];
  const g = k === 'l' ? figure5('lazy', s) : k === 'a' ? hanna('C', s) : mascara(s);
  writeFileSync(fn, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); n++; }
console.log('done', off, n);
