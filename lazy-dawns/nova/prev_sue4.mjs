import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const R = (o) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1850 760 1910" width="760" height="1910">${DEFS}${figure5('sue', o)}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng();
[['longB', 'party3'], ['bobB', 'party1'], ['halfB', 'party2']].forEach(([h, o], i) => writeFileSync(`sueB_${i + 1}.png`, R({ t: 1, p: { aL1: 10, aL2: 4, aR1: 12, aR2: 6, tilt: 3 }, emo: 'happy', mouth: 0.0, outfit: o, hair: h })));
