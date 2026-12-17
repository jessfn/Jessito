import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure, DEFS } from './rig.mjs';
const pL={aR1:10,aR2:6,aL1:34,aL2:-40,lean:-2,tilt:3}, pM={aR1:38,aR2:60,aL1:12,aL2:8,lean:2,tilt:-3};
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -1000 1000 1100" width="1000" height="1100">${DEFS}<rect x="-500" y="-1000" width="1000" height="1100" fill="#2a2440"/><g transform="translate(-190,0)">${figure('lazy',{t:1,mouth:0,p:pL})}</g><g transform="translate(250,0) scale(0.92)">${figure('mari',{t:2,mouth:0,p:pM})}</g></svg>`;
writeFileSync('test.png', new Resvg(svg).render().asPng()); console.log('ok');
