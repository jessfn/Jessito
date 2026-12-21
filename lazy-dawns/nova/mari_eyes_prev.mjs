import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs'; import { MARI_EYE } from './head2.mjs';
for (const v of ['orig','R9','R10','R11','R12']) { MARI_EYE.v = v; const g = figure5('mari', { t: 1, mouth: 0.1, emo: 'happy' });
  writeFileSync(`../build/cast/mari_eye_${v}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-250 -1620 500 520" width="500" height="520">${DEFS}${g}</svg>`, { fitTo: { mode: 'width', value: 500 } }).render().asPng()); }
