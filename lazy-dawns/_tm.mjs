import * as R from './render_dia30.mjs'; import { Resvg } from '@resvg/resvg-js';
const tm=(n,g)=>{const s=Date.now(); new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${R.DEFS}<g transform="translate(-200,-300) scale(1.5)">${g}</g></svg>`,{fitTo:{mode:'width',value:540},...R.ropt}).render(); console.log(n,Date.now()-s)};
const t=111;
tm('teach',R.who('teach',160,1400,760,{t}));
['popu','dustk','mari'].forEach(k=>tm(k,R.who(k,500,1560,500,{t,still:1})));
tm('lazyk',R.spr('k_lazy.png',880,1600,520,{}));
tm('willk',R.who('willk',560,1330,540,{t}));
