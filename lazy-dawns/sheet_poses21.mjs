import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
import { renderCharacter as rc, defaultPose as dp, ALLDEFS, FIT, applyBody, ik2, SK } from './rig2d/character.mjs'; import { applyFaceD } from './face_final.mjs'; import { defs } from './lazy_lib.mjs';
// poses: [titulo, wristL target, wristR target]  (coordenadas del esqueleto, hombros en ~ (432,482)/(592,482))
const POSES = [['Saludo', null, [560, 250]], ['Mano en la cadera', [455, 760], [569, 760]], ['Sorpresa (mano a la boca)', null, [520, 330]], ['Manos al frente', [500, 640], [524, 640]], ['Manos en el pecho', [488, 600], [536, 600]], ['Señalando', [300, 640], [760, 520]]];
const tiles = [];
POSES.forEach(([n, tl, tr], i) => { applyFaceD(); FIT.on = true; FIT.kind = 'dressA'; applyBody({ legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 });
  const P = dp(); P.eyes.lookX = 0.1; P.mouth.smile = 0.5; P.mouth.open = 0.03; P.noseStyle = 'D'; P.noseK = 1.35; P.hairOv = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 }; P.hair.t = 1; P.skirt.t = 1;
  if (tl) { const k = ik2(SK.shoulderL, SK.elbowL, SK.wristL, tl, 1); P.armL.r1 = k.r1; P.armL.r2 = k.r2; }
  if (tr) { const k = ik2(SK.shoulderR, SK.elbowR, SK.wristR, tr, -1); P.armR.r1 = k.r1; P.armR.r2 = k.r2; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1500" viewBox="0 0 1024 1500">${defs('e3d')}${ALLDEFS}<rect width="1024" height="1500" fill="#2a1830"/>${rc(P)}</svg>`;
  writeFileSync(`/tmp/pz_${i}.png`, new Resvg(svg, { fitTo: { mode: 'zoom', value: 1 }, font: { loadSystemFonts: true } }).render().asPng());
  execSync(`ffmpeg -y -loglevel error -i /tmp/pz_${i}.png -vf crop=760:900:130:60,scale=500:592 /tmp/pzc_${i}.png`); tiles.push([n, readFileSync(`/tmp/pzc_${i}.png`)]); FIT.on = false; applyBody({}); });
const b64 = (b) => 'data:image/png;base64,' + Buffer.from(b).toString('base64'); let body = '';
tiles.forEach(([n, t], i) => { const x = (i % 3) * 510 + 5, y = Math.floor(i / 3) * 660 + 5; body += `<image href="${b64(t)}" x="${x}" y="${y}" width="500" height="592"/><text x="${x + 250}" y="${y + 635}" font-family="Anton" font-size="34" text-anchor="middle" fill="#ffe14d">${n}</text>`; });
writeFileSync('PosesBrazos21.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1540" height="1330"><rect width="1540" height="1330" fill="#1d1426"/>${body}</svg>`, { font: { loadSystemFonts: true } }).render().asPng());
