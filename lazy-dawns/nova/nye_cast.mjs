import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync } from 'node:fs'; import { DEFS } from './fig5.mjs'; import { OUT, NAMES } from './nye.mjs';
const bg = readFileSync('../build/nye/_bg.png').toString('base64'); const W = 2400, H = 1500; let g = '';
NAMES.forEach((n, i) => { const x = 190 + i * 340, sc = 0.66; g += `<ellipse cx="${x}" cy="1400" rx="120" ry="18" fill="#000" fill-opacity=".4"/><g transform="translate(${x},1400) scale(${sc})">${OUT[n]()}</g>`; });
writeFileSync('../build/nye/reparto.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><image href="data:image/png;base64,${bg}" width="${W}" height="${H}"/>${DEFS}${g}</svg>`).render().asPng());
