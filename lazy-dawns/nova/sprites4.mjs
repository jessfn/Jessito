import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure3, DEFS } from './fig3.mjs'; import { face, lazyHairBack, lazyHairFront } from './head2.mjs';
const r = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
for (const k of ['mermaid', 'ball', 'couture']) writeFileSync(`g4_${k}.png`, r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-480 -1580 1040 1640" width="1040" height="1640">${DEFS}${figure3(k, { t: 1.2, mouth: 0.0 })}</svg>`, 1560));
writeFileSync('g4_face.png', r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -300 660 560" width="660" height="560">${DEFS}${lazyHairBack(1)}${face('lazy', { t: 1, mouth: 0, look: 0.1 })}${lazyHairFront(1)}</svg>`, 1320));
console.log('ok');
