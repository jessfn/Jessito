import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const P = { aL1: 10, aL2: 4, aR1: 10, aR2: 4, tilt: 2 };
writeFileSync('d_sue.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1750 760 1810" width="760" height="1810">${DEFS}${figure5('sue', { t: 1, p: { ...P, aL1: 38, aL2: -58 }, emo: 'happy' })}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng());
writeFileSync('d_gown.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1750 760 1810" width="760" height="1810">${DEFS}${figure5('lazy', { t: 1, p: { aL1: 14, aL2: 8, aR1: 14, aR2: 8, tilt: 0 }, emo: 'serious', outfit: 'gown' })}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng());
