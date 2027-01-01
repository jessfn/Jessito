import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, mkdirSync } from 'node:fs'; import { DEFS } from './fig5.mjs'; import { OUT, NAMES } from './nye.mjs';
mkdirSync('../build/nye/spr', { recursive: true });
for (const n of NAMES) writeFileSync(`../build/nye/spr/${n}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -1800 660 1860" width="660" height="1860">${DEFS}${OUT[n]()}</svg>`).render().asPng());
