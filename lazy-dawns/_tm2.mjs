import * as R from './render_dia30.mjs'; import './scenes_v2.mjs'; import { Resvg } from '@resvg/resvg-js';
const t=+process.argv[2]; const sc=R.SC.find(s=>t>=s.a&&t<s.b); const r=sc.fn(t,0.5); console.log(sc.name, r.cam);
const run=(n,g)=>{const s=Date.now(); new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${R.DEFS}<g transform="${r.cam}">${g}</g></svg>`,{fitTo:{mode:'width',value:540},...R.ropt}).render(); console.log(n,Date.now()-s)};
// dividir fg en hijos de primer nivel
const fg=R.noLayer(r.fg); let depth=0,cur='',parts=[]; const re=/<\/?g[^>]*>|<[^>]+\/>|<[^>]+>|[^<]+/g; let m;
const toks=fg.match(/<[^>]+>|[^<]+/g); 
for(const tk of toks){ cur+=tk; if(/^<g[ >]/.test(tk)) depth++; else if(tk==='</g>') depth--; if(depth===0 && (tk==='</g>'||/\/>$/.test(tk))){parts.push(cur);cur='';} }
console.log(parts.length); parts.forEach((p,i)=>run(i+' '+p.slice(0,60).replace(/\n/g,' '),p));
