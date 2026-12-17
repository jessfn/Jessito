import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const P = { lazy: { aL1: 38, aL2: -58, aR1: 10, aR2: 4, tilt: 6 }, mari: { aL1: 9, aL2: 3, aR1: 9, aR2: 3, tilt: -6 } };
const S = { lazy: { emo: 'worried', mouth: 0.12, look: 0.4 }, mari: { emo: 'surprise', mouth: 0.6, look: -0.3 } };
for (const w of ['lazy', 'mari']) writeFileSync(`cover_${w}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -1700 600 760" width="600" height="760">${DEFS}${figure5(w, { t: 1.2, p: P[w], ...S[w], blink: 0 })}</svg>`, { fitTo: { mode: 'width', value: 1300 } }).render().asPng());
