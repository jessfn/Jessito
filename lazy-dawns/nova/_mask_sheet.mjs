import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { mascara, DEFS } from './mascara.mjs';
const r = (s, w, vb) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="760" height="1760">${DEFS}${s}</svg>`, { fitTo: { mode: 'width', value: w } }).render().asPng();
for (const [n, t, mo] of [['a', 0.0, 0], ['b', 0.8, 0.6], ['c', 1.7, 0.2]]) writeFileSync(`../build/mask_${n}.png`, r(mascara({ t, mouth: mo, p: { aL1: 10, aL2: 4, aR1: 10, aR2: 4, tilt: 2 } }), 560, '-380 -1700 760 1760'));
