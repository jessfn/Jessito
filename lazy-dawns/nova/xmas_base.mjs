import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs'; import { figure6 } from './fig7.mjs'; import { hanna } from './hanna.mjs';
const P0 = { aL1: 10, aL2: 4, aR1: 10, aR2: 4, tilt: 0 };
const C = [
 ['lazy', () => figure5('lazy', { t: 1, mouth: 0.1, emo: 'happy', p: P0 })],
 ['mari', () => figure5('mari', { t: 1, mouth: 0.1, emo: 'happy', p: P0 })],
 ['sue', () => figure5('sue', { t: 1, outfit: 'party1', hair: 'bobB', mouth: 0.1, emo: 'happy', p: P0 })],
 ['noni', () => figure6('noni', { t: 1, shirt: 'e', mouth: 0.15, p: P0 })],
 ['dustin', () => figure6('dustin', { t: 1, mouth: 0.05, p: P0 })],
 ['will', () => figure6('will', { t: 1, mouth: 0.05, p: P0 })],
 ['hanna', () => hanna('C', { t: 1, mouth: 0.1, p: P0 })],
];
const grid = Array.from({ length: 18 }, (_, i) => `<line x1="-480" x2="480" y1="${-1700 + i * 100}" y2="${-1700 + i * 100}" stroke="#0af" stroke-width="2" opacity=".4"/><text x="-470" y="${-1700 + i * 100 - 4}" font-size="30" fill="#06c">${-1700 + i * 100}</text>`).join('');
for (const [n, f] of C) writeFileSync(`../build/xmas/${n}_base.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-480 -1700 960 1760" width="480" height="880"><rect x="-480" y="-1700" width="960" height="1760" fill="#fff"/>${DEFS}${f()}${grid}</svg>`).render().asPng());
