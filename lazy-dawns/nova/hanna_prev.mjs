import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { hanna, DEFS } from './hanna.mjs';
for (const o of ['A','B','C','D']) { const g = hanna(o, { t: 1, mouth: 0.1, p: { aL1: 14, aL2: -50, aR1: 10, aR2: 4, tilt: 2 } });
  writeFileSync(`../build/cast/hanna_${o}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 760 } }).render().asPng());
  writeFileSync(`../build/cast/hanna_${o}_cara.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -1600 600 600" width="600" height="600">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 600 } }).render().asPng()); }
