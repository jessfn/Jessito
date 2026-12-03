import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
import { renderCharacter as rc, defaultPose as dp, ALLDEFS, FIT, applyBody, SHOE, NAILS, OUTLN, SK } from './rig2d/character.mjs'; import { applyFaceD } from './face_final.mjs'; import { defs } from './lazy_lib.mjs';
const SETS = [['A · Lentejuelas doradas', { kind: 'gownE', tex: 'sequin' }, 'glitter', 'Lentejuelas negras con filo dorado, sandalias con brillo'],
 ['B · Brocado dorado', { kind: 'gownE', tex: 'brocade' }, 'brushed', 'Brocado dorado, sandalias de plata cepillada'],
 ['C · Hilos dorados', { kind: 'gownE', tex: 'lurex' }, 'croc', 'Hilos metálicos, sandalias plata cocodrilo'],
 ['D · Destellos de oro', { kind: 'gownE', tex: 'foil' }, 'chrome', 'Lámina dorada, sandalias cromadas']];
const tiles = [];
SETS.forEach(([n, f, stex, d], i) => { applyFaceD(); FIT.on = true; FIT.kind = f.kind; FIT.pal = f.pal || null; SHOE.on = false; SHOE.sand = ['#e8ebf1', '#cfd3dc', '#8d92a3']; SHOE.tex = stex; FIT.tex = f.tex || null; applyBody({ legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 }); NAILS.on = true; NAILS.style = 'red'; Object.assign(OUTLN, { k: 1, col: null, none: true, sticker: false });
  const P = dp(); P.eyes.lookX = 0.1; P.mouth.smile = 0.5; P.mouth.open = 0.03; P.noseStyle = 'D'; P.noseK = 1.35; P.hairOv = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 }; P.hair.t = 1; P.skirt.t = 1;
  const bottom = SK.ankleL[1] + 127;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1500" viewBox="0 0 1024 1500">${defs('e3d')}${ALLDEFS}<rect width="1024" height="1500" fill="#2a1830"/>${rc(P)}</svg>`;
  writeFileSync(`/tmp/st_${i}.png`, new Resvg(svg, { fitTo: { mode: 'zoom', value: 1 }, font: { loadSystemFonts: true } }).render().asPng());
  execSync(`ffmpeg -y -loglevel error -i /tmp/st_${i}.png -vf crop=700:${bottom + 30 - 90}:162:90,scale=-1:900 /tmp/stc_${i}.png`); tiles.push([n, d, readFileSync(`/tmp/stc_${i}.png`)]);
  Object.assign(OUTLN, { none: false }); FIT.on = false; FIT.pal = null; SHOE.on = false; SHOE.sand = null; SHOE.tex = null; FIT.tex = null; applyBody({}); });
const b64 = (b) => 'data:image/png;base64,' + Buffer.from(b).toString('base64'); let body = '';
tiles.forEach(([n, d, t], i) => { const x = (i % 2) * 560 + 5, y = Math.floor(i / 2) * 1010 + 5; body += `<image href="${b64(t)}" x="${x}" y="${y}" width="550" height="900" preserveAspectRatio="xMidYMid meet"/><text x="${x + 275}" y="${y + 940}" font-family="Anton" font-size="34" text-anchor="middle" fill="#ffe14d">${n}</text><text x="${x + 275}" y="${y + 975}" font-family="Inter" font-weight="600" font-size="21" text-anchor="middle" fill="#fff">${d}</text>`; });
writeFileSync('OpcionesNegroOro23.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1130" height="2030"><rect width="1130" height="2030" fill="#1d1426"/>${body}</svg>`, { font: { loadSystemFonts: true } }).render().asPng());
