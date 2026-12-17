import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure3, DEFS } from './fig3.mjs';
let g=''; ['mermaid','ball','couture'].forEach((k,i)=>{ g+=`<g transform="translate(${i*760+380},1560)">${figure3(k,{t:1.2})}</g>`; });
writeFileSync('t3.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2280 1700" width="1140" height="850">${DEFS}<rect width="2280" height="1700" fill="#cfc6e4"/>${g}</svg>`).render().asPng());
