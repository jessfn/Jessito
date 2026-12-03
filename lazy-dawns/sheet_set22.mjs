import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
import { renderCharacter as rc, defaultPose as dp, ALLDEFS, FIT, applyBody, SHOE, NAILS, OUTLN, SK } from './rig2d/character.mjs'; import { applyFaceD } from './face_final.mjs'; import { defs } from './lazy_lib.mjs';
const SETS = [['A · Gala negra con abertura', { kind: 'gownA' }, { kind: 'stiletto', pal: ['#2c2c34', '#14141a', '#07070a'] }, 'Escote corazón, sirena y tacones negros'],
 ['B · Sirena champán de un hombro', { kind: 'gownB' }, { kind: 'stiletto', pal: ['#f8e6a8', '#d8a944', '#8a6a18'] }, 'Un hombro, brillo dorado y tacones a juego'],
 ['C · Columna blanca de pasarela', { kind: 'gownC' }, { kind: 'stiletto', pal: ['#ffffff', '#ececf2', '#c0c0cc'] }, 'Cuello alto, corte recto y tacones blancos'],
 ['D · Vestido de gala azul medianoche', { kind: 'gownD' }, { kind: 'stiletto', pal: ['#d8dce8', '#a9afc4', '#6a708c'] }, 'Falda de vuelo y tacones plateados']];
const tiles = [];
SETS.forEach(([n, f, sh, d], i) => { applyFaceD(); FIT.on = true; FIT.kind = f.kind; FIT.pal = f.pal || null; SHOE.on = true; SHOE.kind = sh.kind; SHOE.pal = sh.pal || null; applyBody({ legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 }); NAILS.on = true; NAILS.style = 'red'; Object.assign(OUTLN, { k: 1, col: null, none: true, sticker: false });
  const P = dp(); P.eyes.lookX = 0.1; P.mouth.smile = 0.5; P.mouth.open = 0.03; P.noseStyle = 'D'; P.noseK = 1.35; P.hairOv = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 }; P.hair.t = 1; P.skirt.t = 1;
  const bottom = SK.ankleL[1] + 127;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1500" viewBox="0 0 1024 1500">${defs('e3d')}${ALLDEFS}<rect width="1024" height="1500" fill="#2a1830"/>${rc(P)}</svg>`;
  writeFileSync(`/tmp/st_${i}.png`, new Resvg(svg, { fitTo: { mode: 'zoom', value: 1 }, font: { loadSystemFonts: true } }).render().asPng());
  execSync(`ffmpeg -y -loglevel error -i /tmp/st_${i}.png -vf crop=700:${bottom + 30 - 90}:162:90,scale=-1:900 /tmp/stc_${i}.png`); tiles.push([n, d, readFileSync(`/tmp/stc_${i}.png`)]);
  Object.assign(OUTLN, { none: false }); FIT.on = false; FIT.pal = null; SHOE.on = false; SHOE.pal = null; applyBody({}); });
const b64 = (b) => 'data:image/png;base64,' + Buffer.from(b).toString('base64'); let body = '';
tiles.forEach(([n, d, t], i) => { const x = (i % 2) * 560 + 5, y = Math.floor(i / 2) * 1010 + 5; body += `<image href="${b64(t)}" x="${x}" y="${y}" width="550" height="900" preserveAspectRatio="xMidYMid meet"/><text x="${x + 275}" y="${y + 940}" font-family="Anton" font-size="34" text-anchor="middle" fill="#ffe14d">${n}</text><text x="${x + 275}" y="${y + 975}" font-family="Inter" font-weight="600" font-size="21" text-anchor="middle" fill="#fff">${d}</text>`; });
writeFileSync('OpcionesPasarela23.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1130" height="2030"><rect width="1130" height="2030" fill="#1d1426"/>${body}</svg>`, { font: { loadSystemFonts: true } }).render().asPng());
