import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const g = figure5('lazy', { t: 0, mouth: 0, wide: 0.5, emo: 'worried', bag: false, p: { aL1: 4, aL2: -4, aR1: 4, aR2: -4, tilt: -4 } });
writeFileSync('../build/e5/lazy_tied.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng());
