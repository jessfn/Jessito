import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure, DEFS } from './rig2.mjs'; import { face, lazyHairBack, lazyHairFront, mariHairBack, mariHairFront } from './head2.mjs';
const POSES = { lazy: { aR1: 12, aR2: 8, aL1: 40, aL2: -52, lean: -2, tilt: 3, kneeR: 4, kneeL: -2 }, mari: { aR1: 26, aR2: 44, aL1: 14, aL2: 10, lean: 2, tilt: -3, kneeR: -2, kneeL: 3 } };
const r = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
for (const who of ['lazy', 'mari']) {
  writeFileSync(`s3_full_${who}.png`, r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -1040 660 1100" width="660" height="1100">${DEFS}${figure(who, { t: 1.2, p: POSES[who] })}</svg>`, 1320));
  const FR = [{ t: 0, mouth: 0, look: 0 }, { t: 0.6, mouth: 0, blink: 1, look: 0 }, { t: 1.2, mouth: 0.75, look: 0.6 }, { t: 1.8, mouth: 0.12, mood: 'sad', look: -0.4 }];
  FR.forEach((f, i) => writeFileSync(`s3_head_${who}_${i}.png`, r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -360 660 700" width="660" height="700">${DEFS}${who === 'lazy' ? lazyHairBack(f.t) : mariHairBack(f.t)}${face(who, f)}${who === 'lazy' ? lazyHairFront(f.t) : mariHairFront(f.t)}</svg>`, 660)));
  writeFileSync(`s3_headbig_${who}.png`, r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -360 660 700" width="660" height="700">${DEFS}${who === 'lazy' ? lazyHairBack(1) : mariHairBack(1)}${face(who, { t: 1, mouth: 0.2, look: 0.3 })}${who === 'lazy' ? lazyHairFront(1) : mariHairFront(1)}</svg>`, 1320));
}
console.log('ok');
