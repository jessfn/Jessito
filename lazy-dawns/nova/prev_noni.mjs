import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure6, DEFS } from './fig7.mjs';
for (const sh of ['a','b','c']) {
  const g = figure6('noni', { t: 1, mouth: 0.25, shirt: sh, p: { aL1: 10, aL2: 4, aR1: 12, aR2: 6, tilt: 3 } });
  writeFileSync(`noni_${sh}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-400 -1850 800 1910" width="800" height="1910">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng());
  writeFileSync(`noni_${sh}_cara.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -1720 600 600" width="600" height="600">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 600 } }).render().asPng());
}
