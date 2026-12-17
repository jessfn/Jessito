import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure5, DEFS } from './fig5.mjs';
const emos=[['neutral',0,.5],['happy',0,.5],['laugh',0,.5],['surprise',0,.5],['serious',0,.5],['neutral',.7,.9],['neutral',.5,.1],['worried',0,.5]];
let out='';emos.forEach((e,i)=>{ for (const [w,dy] of [['lazy',0],['mari',1]]) { out+=`<svg x="${i*300}" y="${dy*330}" width="300" height="330" viewBox="-190 -1690 380 420">${figure5(w,{t:.3,emo:e[0],mouth:e[1],wide:e[2]})}</svg>`; }});
writeFileSync('emo_test.png',new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="660">${DEFS}<rect width="2400" height="660" fill="#444"/>${out}</svg>`).render().asPng());
