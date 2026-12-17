import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const r = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
const PO = { lazy: { aR1: 8, aR2: 4, aL1: 38, aL2: -58, tilt: 4 }, mari: { aR1: 9, aR2: 3, aL1: 9, aL2: 3, tilt: -3 } };
const g = (w, x) => `<g transform="translate(${x},0)">${figure5(w, { t: 1.4, p: PO[w] })}</g>`;
for (const w of ['lazy', 'mari']) writeFileSync(`g6_${w}.png`, r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1700 760 1760" width="760" height="1760">${DEFS}${figure5(w, { t: 1.4, p: PO[w] })}</svg>`, 1000));
writeFileSync('hoja_real.png', r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-640 -1720 1280 1790" width="1280" height="1790">${DEFS}<defs><linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2650"/><stop offset="1" stop-color="#14102a"/></linearGradient></defs><rect x="-640" y="-1720" width="1280" height="1790" fill="url(#bgg)"/>${g('lazy', -290)}${g('mari', 290)}</svg>`, 1280));
console.log('ok');
