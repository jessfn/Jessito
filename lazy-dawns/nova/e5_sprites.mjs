import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs'; import { figure6 } from './fig7.mjs'; import { hanna } from './hanna.mjs';
const jobs = JSON.parse(readFileSync('../build/e5/jobs.json')); const [off, step] = [+process.argv[2], +process.argv[3]]; const O = '../build/e5/spr/'; const ks = Object.keys(jobs); let n = 0;
for (let i = off; i < ks.length; i += step) { const key = ks[i], fn = `${O}${key}.png`; if (existsSync(fn)) continue; const { k, s } = jobs[key];
  const g = k === 'l' ? figure5('lazy', s) : k === 'm' ? figure5('mari', s) : k === 'a' ? hanna('C', s) : figure6({ w: 'will', x: 'dustin', h: 'suit' }[k], s);
  writeFileSync(fn, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); n++; }
console.log('done', off, n);
