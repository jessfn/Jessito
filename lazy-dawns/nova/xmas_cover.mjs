import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { DEFS } from './fig5.mjs'; import { OUT } from './xmas.mjs';
const P = (t) => ({ aL1: 84, aL2: -8, aR1: 84, aR2: -8, tilt: t });
for (const [n, tilt] of [['lazy', 0], ['mari', 3], ['sue', -3], ['noni', 4], ['dustin', -4], ['will', 5], ['hanna', -5]]) {
  const g = OUT[n]({ t: 1.3, mouth: 0.18, emo: 'happy', p: P(tilt) });
  writeFileSync(`../build/xmas/cover_${n}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1850 760 1910" width="760" height="1910">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 700 } }).render().asPng()); }
