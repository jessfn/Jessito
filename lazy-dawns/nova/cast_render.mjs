import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs'; import { figure6 } from './fig7.mjs';
const C = [
 ['lazy', () => figure5('lazy', { t: 1, outfit: 'gown', mouth: 0.1, emo: 'happy', p: { aL1: 30, aL2: -70, aR1: 10, aR2: -10, tilt: 5 } })],
 ['mari', () => figure5('mari', { t: 1, mouth: 0.1, emo: 'happy', p: { aL1: 10, aL2: -8, aR1: 34, aR2: -120, tilt: -5 } })],
 ['sue', () => figure5('sue', { t: 1, outfit: 'party1', hair: 'bobB', mouth: 0.1, emo: 'happy', p: { aL1: 14, aL2: -60, aR1: 24, aR2: -100, tilt: -3 } })],
 ['noni', () => figure6('noni', { t: 1, shirt: 'e', mouth: 0.15, p: { aL1: 12, aL2: 4, aR1: 30, aR2: -40, tilt: 3 } })],
 ['dustin', () => figure6('dustin', { t: 1, mouth: 0.05, p: { aL1: 8, aL2: 3, aR1: 34, aR2: -110, tilt: 2 } })],
 ['will', () => figure6('will', { t: 1, mouth: 0.05, p: { aL1: 20, aL2: -80, aR1: 8, aR2: 3, tilt: -2 } })],
];
for (const [n, f] of C) writeFileSync(`../build/cast/${n}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-480 -1700 960 1760" width="960" height="1760">${DEFS}${f()}</svg>`, { fitTo: { mode: 'width', value: 960 } }).render().asPng());
