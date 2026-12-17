import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const R = (w, o) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1750 760 1810" width="760" height="1810">${DEFS}${figure5(w, o)}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng();
writeFileSync('e_gown.png', R('lazy', { t: 1, p: { aL1: 14, aL2: 8, aR1: 14, aR2: 8, tilt: 0 }, emo: 'serious', outfit: 'gown' }));
writeFileSync('e_lazy.png', R('lazy', { t: 1, p: { aL1: 38, aL2: -58, aR1: 10, aR2: 4, tilt: 4 }, emo: 'worried', mouth: 0.1, look: 0.4 }));
writeFileSync('e_mari.png', R('mari', { t: 1, p: { aL1: 9, aL2: 3, aR1: 9, aR2: 3, tilt: -3 }, emo: 'happy', mouth: 0.4 }));
writeFileSync('e_sue.png', R('sue', { t: 1, p: { aL1: 10, aL2: 4, aR1: 34, aR2: -40, tilt: 4 }, emo: 'laugh' }));
