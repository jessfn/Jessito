import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
import { renderCharacter as rc, defaultPose as dp, ALLDEFS, FIT, applyBody, LOOK, MK, JAW, FACEK } from './rig2d/character.mjs'; import { applyDay18Face } from './face_final.mjs'; import { EYEX, LIPX, BROWX, MOUTHX } from './rig.mjs'; import { defs } from './lazy_lib.mjs';
const V = [
 ['Actual', () => {}, 'Rostro del Día 20'],
 ['A · Piel luminosa', () => { EYEX.drape = 0; EYEX.blushK = 0.8; EYEX.blushCol = '#e0806e'; LOOK.contour = 0.1; LOOK.blush = 0.5; EYEX.glit = 0; FACEK.glow = 0.9; FACEK.hi = 0.6; LOOK.highlight = 0.55; LIPX.gloss = 0.7; }, 'Piel limpia y cálida, sin manchas bajo los ojos'],
 ['B · Ojos expresivos', () => { Object.assign(EYEX, { sx: 0.95, sy: 0.78, irK: 1.02, prK: 0.52 }); BROWX.style = 'arch'; LIPX.gloss = 0.65; FACEK.hi = 0.5; }, 'Ojos más grandes y brillantes, cejas con arco'],
 ['C · Rostro suave', () => { JAW.w = 1.03; JAW.cheek = 0.15; JAW.light = 0.3; MOUTHX.k = 1.16; LIPX.gloss = 0.8; EYEX.drape = 0; EYEX.blushK = 0.9; FACEK.glow = 0.8; }, 'Mandíbula más redonda, labios más llenos'],
 ['D · Glam elegante', () => { LOOK.contour = 0.6; LOOK.highlight = 0.65; FACEK.hi = 0.65; FACEK.glow = 0.9; LIPX.gloss = 0.85; MK.lipColor = '#8f0f1c'; EYEX.shK = 1.15; EYEX.drape = 0; EYEX.blushK = 0.8; }, 'Contorno suave, brillo y labios guinda']];
const tiles = [];
V.forEach(([n, fn, d], i) => { applyDay18Face(); FIT.on = true; FIT.kind = 'dressA'; applyBody({ legLen: 0.8, legW: 1.12, armW: 1.1 }); fn();
  const P = dp(); P.eyes.lookX = 0.1; P.mouth.smile = 0.5; P.mouth.open = 0.03; P.noseStyle = 'D'; P.noseK = V[i][0].startsWith('C') ? 1.2 : 1.35; P.hairOv = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 }; P.hair.t = 1; P.skirt.t = 1;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1500" viewBox="0 0 1024 1500">${defs('e3d')}${ALLDEFS}<rect width="1024" height="1500" fill="#2a1830"/>${rc(P)}</svg>`;
  writeFileSync(`/tmp/rf_${i}.png`, new Resvg(svg, { fitTo: { mode: 'zoom', value: 2 }, font: { loadSystemFonts: true } }).render().asPng());
  execSync(`ffmpeg -y -loglevel error -i /tmp/rf_${i}.png -vf crop=1000:1000:524:120,scale=540:540 /tmp/rfc_${i}.png`); tiles.push([n, d, readFileSync(`/tmp/rfc_${i}.png`)]);
  FIT.on = false; applyBody({}); BROWX.style = null; JAW.w = 1; JAW.cheek = 0; });
const b64 = (b) => 'data:image/png;base64,' + Buffer.from(b).toString('base64'); let body = '';
tiles.forEach(([n, d, t], i) => { const x = (i % 3) * 560 + 5, y = Math.floor(i / 3) * 660 + 5; body += `<image href="${b64(t)}" x="${x}" y="${y}" width="540" height="540"/><text x="${x + 270}" y="${y + 585}" font-family="Anton" font-size="36" text-anchor="middle" fill="#ffe14d">${n}</text><text x="${x + 270}" y="${y + 620}" font-family="Inter" font-weight="600" font-size="21" text-anchor="middle" fill="#fff">${d}</text>`; });
writeFileSync('OpcionesRostro21.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1690" height="1320"><rect width="1690" height="1320" fill="#1d1426"/>${body}</svg>`, { font: { loadSystemFonts: true } }).render().asPng());
