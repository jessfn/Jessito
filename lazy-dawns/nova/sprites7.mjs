import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5 } from './fig5.mjs'; import { figure6, DEFS } from './fig6.mjs';
const r = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
const PO = { lazy: { aR1: 8, aR2: 4, aL1: 38, aL2: -58, tilt: 4 }, mari: { aR1: 9, aR2: 3, aL1: 9, aL2: 3, tilt: -3 } };
const g = (s, x) => `<g transform="translate(${x},0)">${s}</g>`;
const all = g(figure5('lazy', { t: 1.4, p: PO.lazy }), -690) + g(figure5('mari', { t: 1.4, p: PO.mari }), -230) + g(figure6('will', { t: 1.4, p: { aL1: 10, aL2: 4, aR1: 10, aR2: 4, tilt: 3 } }), 230) + g(figure6('dustin', { t: 1.4, p: { aL1: 8, aL2: 2, aR1: 34, aR2: -50, tilt: -3 } }), 690);
writeFileSync('hoja_elenco.png', r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-940 -1720 1880 1790" width="1880" height="1790">${DEFS}<defs><linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2650"/><stop offset="1" stop-color="#14102a"/></linearGradient></defs><rect x="-940" y="-1720" width="1880" height="1790" fill="url(#bgg)"/>${all}</svg>`, 1500));
console.log('ok');
