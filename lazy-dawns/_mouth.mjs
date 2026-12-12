import * as R from './render_dia30.mjs'; import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'fs';
const kinds=['mom','rose','teach','judge','psy','dante','det','off','dust','marA','will','dad','mari','dustk','popu'];
let g=`<rect width="${kinds.length*300}" height="1000" fill="#556"/>`;
kinds.forEach((k,i)=>{ [0,1].forEach(mo=>{ g+=`<g transform="translate(${i*300+150},${mo*480+40})"><svg x="-150" y="0" width="300" height="470" viewBox="-250 -170 500 780" overflow="hidden">${R.CAST[k]({t:0,mo,mood:'calm'})}</svg></g>`;}); g+=`<text x="${i*300+10}" y="990" font-size="30" fill="#fff">${k}</text>`;});
writeFileSync('/tmp/claude-0/s/915962965382/scratchpad/mouth.png',new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${kinds.length*300}" height="1000">${R.DEFS}${g}</svg>`,{fitTo:{mode:'width',value:2250},...R.ropt}).render().asPng());
