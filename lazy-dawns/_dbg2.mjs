import * as R from './render_dia30.mjs';
import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'fs';
const {DEFS,ropt,who}=R;
let g=`<rect width="1080" height="1920" fill="#334"/>`;
for(let y=0;y<1920;y+=100) g+=`<path d="M0,${y}H1080" stroke="#fff" opacity=".3"/><text x="4" y="${y-4}" fill="#fff" font-size="26">${y}</text>`;
g+=who('judge',200,1600,760,{t:1,still:1})+who('dustJ',540,1600,760,{t:1,still:1})+who('psy',860,1600,760,{t:1,still:1});
writeFileSync('/tmp/claude-0/s/915962965382/scratchpad/dbg.png',new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${DEFS}${g}</svg>`,{fitTo:{mode:'width',value:540},...ropt}).render().asPng());
