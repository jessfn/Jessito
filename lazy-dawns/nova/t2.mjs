import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import { figure, DEFS } from './rig2.mjs'; import { face, lazyHairBack, lazyHairFront, mariHairBack, mariHairFront } from './head2.mjs';
const hd=(w,fb,ff)=>`<g>${fb(1)}${face(w,{t:1,mouth:0.15,look:0.2})}${ff(1)}</g>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-640 -360 1280 700" width="1280" height="700">${DEFS}<rect x="-640" y="-360" width="1280" height="700" fill="#d8d0e8"/><g transform="translate(-320,0)">${hd('lazy',lazyHairBack,lazyHairFront)}</g><g transform="translate(320,0)">${hd('mari',mariHairBack,mariHairFront)}</g></svg>`;
writeFileSync('t2.png', new Resvg(svg).render().asPng());
