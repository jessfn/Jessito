import * as R from './render_dia30.mjs'; import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'fs';
const m=R.meas('willk'); const sc=0.7;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(m.w*sc)+20}" height="${Math.ceil(m.h*sc)+20}" viewBox="${m.x-10/sc} ${m.y-10/sc} ${m.w+20/sc} ${m.h+20/sc}">${R.DEFS}${R.CAST.willk({t:0,mo:0})}</svg>`;
writeFileSync('build/dia30/spr/willk.png', new Resvg(svg,R.ropt).render().asPng()); console.log('ok',m);
