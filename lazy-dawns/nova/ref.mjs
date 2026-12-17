import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs';
import { renderCharacter as rc, defaultPose as dp, ALLDEFS } from '../rig2d/character.mjs'; import { applyFaceD } from '../face_final.mjs'; import { defs } from '../lazy_lib.mjs'; import { drawMariFront } from '../chars20.mjs';
applyFaceD(); const P=dp(); P.mouth.smile=0.6;
writeFileSync('nova/ref_lazy.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1500" width="2048" height="3000">${defs('e3d')}${ALLDEFS}<rect width="1024" height="1500" fill="#d8d0e8"/>${rc(P)}</svg>`).render().asPng());
writeFileSync('nova/ref_mari.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-350 -300 700 1500" width="1400" height="3000">${defs('e3d')}<rect x="-350" y="-300" width="700" height="1500" fill="#d8d0e8"/>${drawMariFront({mood:'happy',t:0,part:'body',hands:'none'})}</svg>`).render().asPng());
