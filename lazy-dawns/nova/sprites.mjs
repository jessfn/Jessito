import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure, DEFS } from './rig.mjs'; import { face, lazyHairBack, lazyHairFront, mariHairBack, mariHairFront } from './head.mjs';
const POSES = { lazy: { aR1: 12, aR2: 8, aL1: 40, aL2: -52, lean: -2, tilt: 3, kneeR: 4, kneeL: -2 }, mari: { aR1: 26, aR2: 44, aL1: 14, aL2: 10, lean: 2, tilt: -3, kneeR: -2, kneeL: 3 } };
const r = (svg, w, h) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
for (const who of ['lazy', 'mari']) {
  const body = (extra = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -1040 660 1100" width="660" height="1100">${DEFS}${figure(who, { t: 1.2, mouth: 0, p: POSES[who], ...extra })}</svg>`;
  writeFileSync(`full_${who}.png`, r(body(), 1320)); writeFileSync(`bones_${who}.png`, r(body({ bones: true }), 1320));
  const head = (m, mo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -360 660 700" width="660" height="700">${DEFS}${who === 'lazy' ? lazyHairBack(1) : mariHairBack(1)}${face(who, { t: 1, mouth: mo, mood: m, look: 0.3 })}${who === 'lazy' ? lazyHairFront(1) : mariHairFront(1)}</svg>`;
  writeFileSync(`head_${who}.png`, r(head('warm', 0.2), 1320));
}
console.log('ok');
