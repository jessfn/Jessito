import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const R = (w, o) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1750 760 1810" width="760" height="1810">${DEFS}${figure5(w, o)}</svg>`, { fitTo: { mode: 'width', value: 500 } }).render().asPng();
const pl = { side: 1, screen: '#4a6cf0' };
writeFileSync('t_a.png', R('lazy', { t: 1, p: { aL1: 10, aL2: 4, aR1: 20, aR2: -80, tilt: 3 }, phone: { ...pl, call: true }, emo: 'worried' }));
writeFileSync('t_b.png', R('sue', { t: 1, p: { aL1: 10, aL2: 4, aR1: 20, aR2: -75, tilt: 3 }, phone: pl, emo: 'happy' }));
