// Hoja de personajes NIÑOS (Dia 30, flashback de la escuela) + Will adulto de referencia.
import { Resvg } from '@resvg/resvg-js'; import { writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { SK, renderCharacter as rc, defaultPose as dp, ALLDEFS, FIT, applyBody, SHOE, NAILS, OUTLN, LOOK, MK, JAW, FACEK } from './rig2d/character.mjs'; import { resetFace } from './face_final.mjs'; import { EYEX } from './rig.mjs'; import { defs } from './lazy_lib.mjs';
import { drawWill } from './chars17.mjs'; import { drawDustin } from './chars14.mjs'; import { drawMariFront } from './chars20.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)); const FD = path.join(here, '../assets/fonts/');
const ropt = { font: { fontFiles: ['Anton-Regular.ttf', 'Bungee-Regular.ttf', 'Righteous-Regular.ttf'].map((f) => FD + f), loadSystemFonts: true, defaultFontFamily: 'Inter' } };
let CID = 0;
// Proporciones de nino: cabeza grande (escala 1) y cuerpo reducido (s) cortado en el cuello
const kid = (inner, cut, bottom, target = 430) => { const s = target / (bottom - cut), id = ++CID; return `<defs><clipPath id="kh${id}"><rect x="-700" y="-700" width="1400" height="${700 + cut}"/></clipPath><clipPath id="kb${id}"><rect x="-700" y="${cut}" width="1400" height="2400"/></clipPath></defs><g clip-path="url(#kh${id})">${inner}</g><g clip-path="url(#kb${id})"><g transform="translate(0,${cut}) scale(${s}) translate(0,${-cut})">${inner}</g></g>`; };
const sub = (svg, pairs) => pairs.reduce((a, [x, y]) => a.split(x).join(y), svg);
const tileOld = (inner, cut, bottom, opts = {}) => `<g transform="translate(260,${opts.y || 205}) scale(${opts.k || 0.92})">${opts.adult ? inner : kid(inner, cut, bottom)}</g>`;
const bgT = (c0, c1) => `<defs><linearGradient id="tb${c0.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><rect width="520" height="780" fill="url(#tb${c0.slice(1)})"/>`;
const classroom = `<rect x="0" y="560" width="520" height="220" fill="#3a2a1e"/><rect x="40" y="90" width="150" height="110" rx="6" fill="#16341f" stroke="#7a5a36" stroke-width="6"/><path d="M60,130 h100 M60,160 h70" stroke="#fff" stroke-width="3" opacity="0.5"/><rect x="330" y="80" width="130" height="150" fill="#aee0ff" opacity="0.5"/><path d="M395,80 V230 M330,155 H460" stroke="#7a5a36" stroke-width="6"/>`;
const ground = (y = 738) => `<ellipse cx="260" cy="${y}" rx="150" ry="16" fill="#000" opacity="0.4"/>`;
const tiles = [];
// 1) Lazy nina (rig2d): estilo dia 1, vestido escolar azul, cuerpo reducido
{ resetFace(); applyBody({ legLen: 0.6, legW: 1.5, armW: 1.45, armLen: 0.72, tw: 1.3, hipW: 1.7 }); JAW.w = 1.25; JAW.cheek = 1.5; JAW.noLines = true; JAW.light = 0.3; FIT.on = true; FIT.kind = 'dressA'; FIT.pal = ['#ffd23f', '#f5a31a', '#c76a0a']; SHOE.on = true; SHOE.kind = 'sneaker'; SHOE.pal = ['#ff7ab8', '#e0488e', '#a82468']; NAILS.on = false; OUTLN.none = true;
  const LK0 = JSON.parse(JSON.stringify(LOOK)), MK0 = { ...MK }, EY0 = { sx: EYEX.sx, sy: EYEX.sy };
  Object.assign(LOOK, { found: 0, contour: 0, highlight: 0, blush: 0, shadow: 0, swL: 0, swR: 0, liner: 0, linerL: 0, linerR: 0, lsL: 0.15, lsR: 0.15, lash: 0.2, wing: 0, glitter: 0, sparkle: 0, mole: 0 }); MK.lips = 0; MK.lipColor = '#c98a7a'; EYEX.sx = 1.12; EYEX.sy = 1.2;
  const P = dp(); P.eyes.lookX = 0.1; P.eyes.wide = 0.35; P.mouth.smile = 0.6; P.mouth.open = 0.05; P.hair.t = 1; P.skirt.t = 1; P.hairOv = { lacio: 'C2', len: 0.18, shine: 1, cp: 1, grow: 1 };
  const bottom = SK.ankleL[1] + 118, cut = 470, s = 0.72, H = cut + (bottom - cut) * s;
  const lz = `<g transform="translate(512,${cut}) scale(${s}) translate(-512,${-cut})">${rc(P)}</g>`; const head = rc(P);
  const id = ++CID; const k = 600 / 600; const body = `<defs><clipPath id="kh${id}"><rect x="0" y="0" width="1024" height="${cut}"/></clipPath><clipPath id="kb${id}"><rect x="0" y="${cut}" width="1024" height="1400"/></clipPath></defs><g clip-path="url(#kh${id})">${head}</g><g clip-path="url(#kb${id})">${lz}</g>`;
  const vbH = H + 60, vbW = vbH * 520 / 780; tiles.push(['LAZY NIÑA', 'Llenita, sin maquillaje, pelo corto', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${512 - vbW / 2} 0 ${vbW} ${vbH}" width="520" height="780">${defs('e3d')}${ALLDEFS}${bgT('#2a2036', '#4a3a2e').replace(/width="520" height="780"/, `x="0" y="0" width="1024" height="${vbH + 100}"`)}<ellipse cx="512" cy="${H + 10}" rx="${vbW * 0.3}" ry="18" fill="#000" opacity="0.4"/>${body}</svg>`]);
  FIT.on = false; FIT.pal = null; SHOE.on = false; OUTLN.none = false; applyBody({}); Object.assign(LOOK, LK0); Object.assign(MK, MK0); EYEX.sx = EY0.sx; EYEX.sy = EY0.sy; JAW.w = 1; JAW.cheek = 0; JAW.noLines = false; JAW.light = 0; }
const sheetTile = (name, d, inner, bg, extra = '') => tiles.push([name, d, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 780" width="520" height="780">${defs('e3d')}${bg}${extra}${inner}</svg>`]);
// 2) Mari nina
{ const raw = drawMariFront({ mood: 'happy', t: 0, part: 'body', hands: 'none' }); const sc = sub(raw.replace(/<path[^>]*stroke="#a98655"[^>]*\/>/g, ''), [['#22d3ee', '#ff7a59'], ['#3b4cca', '#2fa39a'], ['#ff4d8d', '#ffd23f']]);
  const pig = (x) => `<g><path d="M${x*0.78},-60 Q${x*1.3},-40 ${x*1.2},40 Q${x*1.1},95 ${x*0.92},80 Q${x*0.88},10 ${x*0.78},-60Z" fill="#6a2f98" stroke="#12090a" stroke-width="6"/><ellipse cx="${x*0.86}" cy="-62" rx="20" ry="14" fill="#ffd23f" stroke="#12090a" stroke-width="5"/></g>`;
  sheetTile('MARI NIÑA', 'Coletas con moños, blusa coral', ground() + tileOld(sc + pig(-120) + pig(120), 118, 1091), bgT('#2a2036', '#4a3a2e')); }
// 3) Dustin nino
{ const raw = drawDustin({ mood: 'calm', t: 0, part: 'body', hands: 'none' }); const sc = sub(raw, [['#6f7a3c', '#f2a900'], ['#26324a', '#3b78c4'], ['#e8e6dc', '#7ad3c8']]);
  const spk = `<path d="M-98,-84 Q-100,-128 -66,-124 Q-56,-146 -34,-130 Q-14,-152 10,-132 Q34,-150 52,-130 Q84,-136 92,-100 L96,-84 Q0,-120 -98,-84Z" fill="#6b4326" stroke="#12090a" stroke-width="6" stroke-linejoin="round"/>`;
  sheetTile('DUSTIN NIÑO', 'Pelo revuelto, chaleco mostaza', ground() + tileOld(sc + spk, 118, 790), bgT('#2a2036', '#4a3a2e')); }
// 4) Chico popular (variante de Will con otro look)
{ const raw = drawWill({ mood: 'happy', t: 0, part: 'body', hands: 'none' }); const sc = sub(raw, [['#6a4430', '#f0c8a8'], ['#52331f', '#e0aa88'], ['#0e0a08', '#d9a441'], ['#3b6ea5', '#1fa89a']]);
  const quiff = `<path d="M-92,-80 Q-96,-150 -20,-150 Q70,-170 100,-96 Q60,-132 10,-112 Q-40,-96 -92,-80Z" fill="#d9a441" stroke="#12090a" stroke-width="6" stroke-linejoin="round"/>`;
  sheetTile('CHICO POPULAR', 'Chamarra verde, rubio de lado', ground() + tileOld(sc + quiff, 118, 774), bgT('#2a2036', '#4a3a2e')); }
// 5) Will nino (frente), 6) espalda, 7) silueta
const willRaw = drawWill({ mood: 'worry', t: 0, part: 'body', hands: 'none' }); const willKid = sub(willRaw, [['#3b6ea5', '#5c5c66']]);
sheetTile('WILL NIÑO · FRENTE', 'Serio, sudadera gris apagada', ground() + tileOld(willKid, 118, 774), bgT('#241c34', '#3a2c30'));
{ const back = willKid + `<ellipse cx="0" cy="-8" rx="88" ry="122" fill="#0e0a08" stroke="#12090a" stroke-width="7"/><path d="M-40,-60 Q0,-92 40,-60" stroke="#3a2e28" stroke-width="6" fill="none" opacity="0.7"/><path d="M-70,-20 Q0,30 70,-20" stroke="#1a1410" stroke-width="5" fill="none" opacity="0.6"/>`;
  sheetTile('WILL NIÑO · ESPALDA', 'Así se verá: de espaldas, sin rostro', ground() + tileOld(back, 118, 774), bgT('#241c34', '#3a2c30')); }
{ const sil = `<defs><filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 0.03  0 0 0 0 0.03  0 0 0 0 0.05  0 0 0 1 0"/></filter></defs><g filter="url(#sil)">${tileOld(willKid, 118, 774)}</g>`;
  sheetTile('WILL NIÑO · SILUETA', 'A contraluz en el patio, sin rostro', ground() + sil, bgT('#ffcf8a', '#f08a4a')); }
// 8) Will adulto referencia (traje de M sin mascara)
{ const adult = drawWill({ mood: 'worry', t: 0, part: 'body', hands: 'none' }); const sc = sub(adult, [['#3b6ea5', '#14141c'], ['#f6f6fa', '#1c1c26'], ['#f2f2f6', '#1c1c26'], ['#2a2f3c', '#0c0c12']]);
  const cape = `<path d="M-150,160 Q-170,520 -130,780 L130,780 Q170,520 150,160 Q60,200 0,196 Q-60,200 -150,160Z" fill="#0b0b12" stroke="#12090a" stroke-width="7"/><path d="M-120,300 Q-60,520 -30,770 M120,300 Q60,520 30,770" stroke="#2a2a3a" stroke-width="5" fill="none" opacity="0.6"/>`;
  const hat = `<ellipse cx="0" cy="-118" rx="130" ry="20" fill="#0b0b12" stroke="#12090a" stroke-width="7"/><path d="M-68,-122 Q0,-228 68,-122Z" fill="#0b0b12" stroke="#12090a" stroke-width="7"/>`;
  sheetTile('WILL ADULTO · M SIN MÁSCARA', 'Referencia: traje de M, hat y su rostro real', ground() + `<g transform="translate(260,190) scale(0.7)">${sc}${cape}${sc.includes('x') ? '' : ''}${hat}</g>`, bgT('#14101e', '#2a1a24')); }
const b64 = (s) => 'data:image/png;base64,' + Buffer.from(new Resvg(s, { fitTo: { mode: 'width', value: 420 }, ...ropt }).render().asPng()).toString('base64');
let body = ''; tiles.forEach(([n, d, svg], i) => { const x = (i % 4) * 440 + 10, y = Math.floor(i / 4) * 760 + 10; body += `<image href="${b64(svg)}" x="${x}" y="${y}" width="420" height="630"/><text x="${x + 210}" y="${y + 670}" font-family="Anton" font-size="29" text-anchor="middle" fill="#ffe14d">${n}</text><text x="${x + 210}" y="${y + 704}" font-family="Inter" font-weight="600" font-size="16" text-anchor="middle" fill="#ffffff">${d}</text>`; });
writeFileSync('build/sheets30/Ninos_Dia30.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1780" height="1540"><rect width="1780" height="1540" fill="#150d1c"/>${body}</svg>`, ropt).render().asPng()); console.log('ok');
