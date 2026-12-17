import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure4, DEFS } from './fig4.mjs';
const r = (svg, w) => new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
const POSES = { lazy: { aR1: 14, aR2: 6, aL1: 40, aL2: -56, lean: -3, tilt: 4, hx: 14 }, mari: { aR1: 18, aR2: 8, aL1: 22, aL2: 10, lean: 2, tilt: -4, hx: -8 } };
for (const w of ['lazy', 'mari']) writeFileSync(`g5_${w}.png`, r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -1580 760 1640" width="760" height="1640">${DEFS}${figure4(w, { t: 1.4, p: POSES[w] })}</svg>`, 1140));
// hoja de modelo con lineas de altura
const g = (w, x) => `<g transform="translate(${x},0)">${figure4(w, { t: 1.4, p: POSES[w] })}</g>`;
const lines = [-1530, -1260, -1104, -946, -790, -400, -40].map((y, i) => `<path d="M-700,${y} L700,${y}" stroke="#ffd86b" stroke-width="2" stroke-dasharray="14 10" stroke-opacity=".7"/>`).join('');
writeFileSync('hoja_street.png', r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-700 -1450 1400 1530" width="1400" height="1530">${DEFS}<rect x="-700" y="-1450" width="1400" height="1530" fill="#262042"/>${lines}${g('lazy', -300)}${g('mari', 300)}</svg>`, 1400));
console.log('ok');
