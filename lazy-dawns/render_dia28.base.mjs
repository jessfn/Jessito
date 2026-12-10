// Lazy Dawns - DIAS 22-24: tres meses despues (vestido negro con dorado + sandalias plata, unas, cuidado de piel, mensaje anonimo, voto peinado o maquillaje, cierre 'muy pronto'). Todo 2D.
// Uso: node render_dia21.mjs preview 5 12 ...   |   node render_dia21.mjs <inicio> <fin> <salida.mp4>   |   node render_dia21.mjs audit
import { Resvg } from '@resvg/resvg-js';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defs, hand } from './lazy_lib.mjs';
import { drawLazy, LASHX, EYEX, BROWX, LIPX, NOSEDY, MOUTHX } from './rig.mjs';
import { handsToTargets } from './chars.mjs';
import { TOOLS } from './chars12.mjs';
import { drawWill } from './chars17.mjs'; import { drawSusan } from './chars18.mjs'; import './chars19.mjs'; import { drawOfficer, drawMariRun, drawMariFront, drawOwl } from './chars20.mjs'; import { mariCabina } from './mari_cabina20.mjs'; import { drawMari2 } from './chars15.mjs'; import { renderM } from './rig2d/m_character.mjs'; import { poseClip } from './rig2d/m_clips.mjs';
import { LOOK, MK, JAW, FACEK, NECK, FIT } from './rig2d/character.mjs';
import { applyFinalFace, resetFace, applyDay16Face, applyDay18Face, applyFaceD, HAIR_25 } from './face_final.mjs';
import { renderCharacter, defaultPose as defPose2, ik2, SK as SK2, ALLDEFS, NAILS, applyBody } from './rig2d/character.mjs';
import { MDEFS } from './rig2d/m_character.mjs'; import { drawDustin, drawYaz } from './chars14.mjs'; import { ICON22 } from './chars22.mjs'; import { ICON25, drawFire } from './chars25.mjs'; import { drawNuria, drawMontes } from './chars13.mjs'; import { drawVero } from './chars21.mjs'; import { SKINL, OUTLN, SHOE, skinLight } from './rig2d/character.mjs'; import { RIMK } from './rig.mjs';
import { drawDetective, drawDad, DADDEF } from './chars28.mjs';
import { makeDirector } from './director_d28.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const B = path.join(here, 'build/dia28');

const W = 1080, H = 1920, FPS = 60;
const FDIR = path.join(here, '../assets/fonts/');
const ropt = { font: { fontFiles: ['Anton-Regular.ttf', 'Bungee-Regular.ttf', 'Righteous-Regular.ttf'].map((f) => FDIR + f), loadSystemFonts: true, defaultFontFamily: 'Inter' } };
const ICON = ICON25;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const pop = (t, t0, d = 0.35) => { const x = (t - t0) / d; if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const win = (t, a, b, fi = 0.25, fo = 0.25) => clamp((t - a) / fi) * clamp((b - t) / fo);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const OUT = '#12090a'; const f = (n) => Math.round(n * 10) / 10; const f4 = (n) => (+n).toFixed(4);

const imgCache = new Map();
const obj3 = (name, u, cx, cy, w, h = w) => { const i = Math.min(OBJN[name] - 1, Math.max(0, Math.round(clamp(u) * (OBJN[name] - 1)))); const key = name + i; if (!imgCache.has(key)) imgCache.set(key, 'data:image/png;base64,' + readFileSync(path.join(here, 'plates3d/obj', OBJF[name], 'f' + String(i).padStart(3, '0') + '.png')).toString('base64')); if (name === 'title' || name === 'slate10') return `<image href="${imgCache.get(key)}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"/>`; return `<defs><radialGradient id="mk${name}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff"/><stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mm${name}" maskUnits="userSpaceOnUse" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="url(#mk${name})"/></mask></defs><image href="${imgCache.get(key)}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" mask="url(#mm${name})"/>`; };
const nm = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9]/g, '');
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// ---------------- guion con tiempos ----------------
const DATA = JSON.parse(readFileSync(path.join(B, 'lines.json'), 'utf8'));
const L = Object.fromEntries(DATA.lines.map((l) => [l.id, l]));
const w = (id, word, n = 0) => { const r = L[id].words.filter((x) => nm(x[0]) === nm(word))[n]; if (!r) throw new Error('palabra no encontrada ' + id + ' ' + word); return r[1]; };
const DUR = L.l16.end + 1.6;
const T = { slateA: L.i1.end + 0.2, l1A: L.l1.start, l2A: L.l2.start, l3A: L.l3.start, l4A: L.l4.start, l5A: L.l5.start, l6A: L.l6.start, l7A: L.l7.start, l8A: L.l8.start, l9A: L.l9.start, l10A: L.l10.start, l11A: L.l11.start, l12A: L.l12.start,
  l13A: L.l13.start, l14A: L.l14.start, l15A: L.l15.start, l16A: L.l16.start,
  uncovA: w('l2', 'fotografía') - 0.5, xA: w('l3', 'gran') - 0.05, xEnd: w('l3', 'X') + 0.2, notA: w('l3', 'sabía') - 0.1,
  danteA: w('l7', 'Dante') - 0.1, circA: w('l7', 'Dante') - 0.9, heardA: w('l4', 'reconoce') - 0.2,
  stringA: w('l8', 'aliado') - 0.2, womanA: w('l8', 'mujer') - 0.1, feetA: w('l8', 'pies') - 0.3,
  falseA: w('l6', 'cayó') - 0.2, phoneA: L.l12.end + 0.25, hotelA: w('l13', 'Estaba') - 0.1, corrA: w('l13', 'hotel'), kickA: w('l13', 'oscuras') + 0.3, revealA: w('l13', 'sucio') - 0.15,
  betrayA: w('l14', 'traicionó') - 0.1, heartA: w('l15', 'detuvo') - 0.15, askA: w('l15', 'Dirá') - 0.3,
  vote: w('l15', 'Dirá') - 0.3, optA: w('l15', 'verdad'), optB: w('l15', 'mentirá'), cta1: w('l16', 'Comenta'), cta2: w('l16', 'comparte'), cta3: w('l16', 'sígueme') };
T.slateEnd = T.slateA + 3.7; T.homeA = 9999; T.closeA = 9999; T.openA = 9999; T.walks = [[0, 0.01]];
T.scenes = [T.slateEnd, T.l2A, T.l3A, T.l4A, T.l5A, T.l6A, T.l7A, T.l8A, T.l9A, T.l10A, T.l11A, T.l12A, T.phoneA, T.l13A, T.l14A, T.l15A, T.vote];
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
const pose = makeDirector({ L, T, DUR });
const FULL = JSON.parse(JSON.stringify(LOOK));


const b64 = (buf) => 'data:image/png;base64,' + Buffer.from(buf).toString('base64');
const grainPng = b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.42"/></filter><rect width="${W}" height="${H}" filter="url(#g)" opacity="0.28"/></svg>`, ropt).render().asPng());
const FDEFS = `<defs><linearGradient id="fRed" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a00"/><stop offset="0.55" stop-color="#e01a10"/><stop offset="1" stop-color="#7a0a08" stop-opacity="0.8"/></linearGradient><linearGradient id="fOr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23a"/><stop offset="0.6" stop-color="#ff8a00"/><stop offset="1" stop-color="#ff3a10" stop-opacity="0.7"/></linearGradient><linearGradient id="fYe" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#fff2a0"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0.6"/></linearGradient><radialGradient id="fSmoke" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#2a2a32" stop-opacity="0.85"/><stop offset="1" stop-color="#2a2a32" stop-opacity="0"/></radialGradient><radialGradient id="fGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff9a30" stop-opacity="0.8"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient><filter id="fb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="fb2" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
const insLabel = (txt, col = '#ffe14d', y = 1320, fs = 78) => `<text x="540" y="${y - 118}" font-family="Anton" font-size="${fitFs(txt, 940, fs)}" text-anchor="middle" fill="${col}" stroke="${OUT}" stroke-width="14" paint-order="stroke" letter-spacing="3">${txt}</text>`;
const sparkle = (x, y, s, o = 1, c = '#fff') => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="${c}"/></g>`;
const SPK = (u, n, x0, y0, wv, hv, op = 1) => [...Array(n)].map((_, i) => sparkle(x0 + (i * 83) % wv, y0 + (i * 57) % hv, 0.5 + 0.5 * Math.sin(u * 14 + i), op * (0.5 + 0.5 * Math.sin(u * 9 + i * 2)))).join('');
const mCache = new Map();
function inkWidth(str, fs) { const key = fs.toFixed(1) + '|' + str; if (mCache.has(key)) return mCache.get(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="${Math.ceil(fs * 2)}"><text x="40" y="${fs * 1.3}" font-family="Anton" font-size="${fs}" letter-spacing="2" stroke="#000" stroke-width="16" stroke-linejoin="round" paint-order="stroke" fill="#fff">${str}</text></svg>`;
  const im = new Resvg(svg, ropt).render(), px = im.pixels, wd = im.width, ht = im.height; let lo = wd, hi = 0;
  for (let y = 0; y < ht; y += 2) for (let x = 0; x < wd; x++) if (px[(y * wd + x) * 4 + 3] > 20) { if (x < lo) lo = x; if (x > hi) hi = x; }
  const r = Math.max(0, hi - lo); mCache.set(key, r); return r; }
const SAFE_W = 920;
const fitFs = (txt, maxW, fs0) => { let fs = fs0, wd = inkWidth(esc(txt), fs); if (wd > maxW) fs = Math.max(26, Math.floor(fs * maxW / wd)); return fs; };
const SPEAK = { N: { col: '#ffe14d', name: null }, S: { col: '#ffb8d0', name: 'DOÑA SUSAN' }, Y: { col: '#7dd3fc', name: 'WILL' }, D: { col: '#ff5a6a', name: 'M' }, V: { col: '#ff9ad0', name: 'VERO' }, M: { col: '#c9b7ff', name: 'MARI' }, X: { col: '#ffd98a', name: 'DUSTIN' }, T: { col: '#9ad0ff', name: 'NOTICIAS' }, Q: { col: '#9ad0ff', name: 'BOMBERO' } };
const SUB_Y = 1580;
function captions(t) {
  const cur = DATA.lines.find((l) => t >= l.start - 0.15 && t <= l.end + 0.3); if (!cur) return '';
  const sp = SPEAK[cur.who]; const groups = []; let g = [];
  cur.words.forEach(([ww, s, e]) => { g.push({ w: ww, s, e }); if (g.length === 3 || /[.?!:]$|\.\.\.$/.test(ww)) { groups.push(g); g = []; } }); if (g.length) groups.push(g);
  const grp = groups.find((gr) => t >= gr[0].s - 0.05 && t <= gr[gr.length - 1].e + 0.25) || groups[groups.length - 1];
  const txt = grp.map((o) => esc(o.w.replace(/\.\.\./g, '').toUpperCase())).join(' ');
  let fs = 84, wdt = inkWidth(txt, fs); if (wdt > SAFE_W) { fs = Math.max(44, Math.floor(fs * SAFE_W / wdt)); wdt = inkWidth(txt, fs); }
  const spans = grp.map((o) => `<tspan fill="${t >= o.s && t < o.e + 0.05 ? sp.col : '#fff'}">${esc(o.w.replace(/\.\.\./g, '').toUpperCase())} </tspan>`).join('');
  const tag = sp.name ? `<g transform="translate(540,${SUB_Y - fs * 0.98 - 58})"><rect x="-${sp.name.length * 19 + 34}" y="-36" width="${sp.name.length * 38 + 68}" height="72" rx="36" fill="${sp.col}" stroke="${OUT}" stroke-width="7"/><text x="0" y="15" font-family="Anton" font-size="48" text-anchor="middle" fill="${OUT}" letter-spacing="2">${sp.name}</text></g>` : '';
  return `${tag}<text x="540" y="${SUB_Y}" font-family="Anton" font-size="${fs}" text-anchor="middle" stroke="${OUT}" stroke-width="16" stroke-linejoin="round" paint-order="stroke" letter-spacing="2">${spans}</text>`;
}
function talkIcon(t, who, x, y) { const l = DATA.lines.find((q) => q.who === who && t >= q.start && t <= q.end); if (!l) return '';
  const p = 0.5 + 0.5 * Math.sin(t * 14), col = SPEAK[who].col;
  return `<g transform="translate(${x},${y})"><circle r="42" fill="#fff" stroke="${OUT}" stroke-width="6"/>${[0, 1, 2].map((i) => `<path d="M${-15 + i * 15},${-13 - (i === 1 ? 4 : 0) * p} v${26 + (i === 1 ? 8 : 0) * p}" stroke="${col}" stroke-width="8" stroke-linecap="round" transform="translate(0,${-(i === 1 ? 4 : 0) * p / 2})"/>`).join('')}</g>`; }
function banner(t, n, text, a, b, col) { const k = win(t, a, b, 0.25, 0.25); if (k <= 0) return '';
  return `<g transform="translate(540,300) scale(${pop(t, a, 0.3)})" opacity="${k}"><rect x="-330" y="-50" width="660" height="100" rx="50" fill="#000" opacity="0.3" transform="translate(4,6)"/><rect x="-330" y="-50" width="660" height="100" rx="50" fill="${col}" stroke="${OUT}" stroke-width="8"/><circle cx="-272" cy="0" r="36" fill="${OUT}"/><text x="-272" y="17" font-family="Anton" font-size="50" text-anchor="middle" fill="#fff">${n}</text><text x="40" y="20" font-family="Anton" font-size="${fitFs(text, 500, 62)}" text-anchor="middle" fill="${OUT}" letter-spacing="2">${esc(text)}</text></g>`; }



const pill = (y, bg, txt, tcol, iconKey, label, k) => `<g transform="translate(540,${y}) scale(${k})"><rect x="-416" y="-72" width="840" height="150" rx="44" fill="#000" opacity="0.35"/><rect x="-420" y="-80" width="840" height="150" rx="44" fill="${bg}" stroke="${OUT}" stroke-width="8"/><rect x="-400" y="-70" width="800" height="36" rx="18" fill="#fff" opacity="0.22"/><g transform="translate(-320,-5)"><circle r="62" fill="#fff" stroke="${OUT}" stroke-width="6"/><g transform="scale(1.3)">${ICON[iconKey]}</g></g><text x="82" y="24" font-family="Anton" font-size="${fitFs(label, 620, 58)}" text-anchor="middle" fill="${tcol}">${label}</text></g>`;
const cta = (y, bg, icon, label, k) => `<g transform="translate(540,${y}) scale(${k})"><rect x="-400" y="-44" width="800" height="88" rx="44" fill="${bg}" stroke="${OUT}" stroke-width="7"/>${icon}<text x="40" y="18" font-family="Anton" font-size="${fitFs(label, 600, 50)}" text-anchor="middle" fill="${OUT}">${label}</text></g>`;
function slateIntro(t) { const END = 3.7; if (t < 0 || t > END) return ''; const ex = ease(clamp((t - 2.9) / 0.8)); const k = 1 - ex; const clap = t < 0.55 ? 1 - ease(t / 0.55) : t < 0.7 ? 0 : 0;
  const ang = t < 0.45 ? -34 * (1 - ease(t / 0.45)) - 0 : (t < 0.62 ? -34 * (1 - ease(t / 0.45)) : 0); const flash = clamp((t - 0.55) / 0.06) * (1 - clamp((t - 0.62) / 0.3));
  const rays = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283 + t * 0.15; return `<path d="M540,760 L${f(540 + Math.cos(a) * 1500)},${f(760 + Math.sin(a) * 1500)} L${f(540 + Math.cos(a + 0.11) * 1500)},${f(760 + Math.sin(a + 0.11) * 1500)}Z" fill="#ff8a3a" opacity="${(0.07 + 0.04 * Math.sin(t * 2 + i)).toFixed(3)}"/>`; }).join('');
  const emb = Array.from({ length: 60 }, (_, i) => { const age = (t * (0.12 + (i % 5) * 0.04) + rnd(i)) % 1; return `<circle cx="${f(rnd(i + 3) * W + Math.sin(t * 2 + i) * 24)}" cy="${f(H - age * (H + 100))}" r="${(1.5 + rnd(i + 9) * 3).toFixed(1)}" fill="${i % 3 ? '#ffb84a' : '#ff5a2a'}" opacity="${((1 - age) * 0.9).toFixed(2)}"/>`; }).join('');
  const tl = ['TRES MESES DESPUÉS', 'ESTA NOCHE TODO ARDE']; const fs = Math.min(...tl.map((l) => { const w0 = measure(l, 64, 400, 'Righteous'); return w0 > 590 ? Math.floor(64 * 590 / w0) : 64; }));

  const aur = [0, 1, 2].map((j) => { let top = '', bot = ''; for (let i = 0; i <= 12; i++) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); top += (i ? 'L' : 'M') + f(x) + ',' + f(y - 110 - 40 * Math.sin(t * 0.6 + i + j)); } for (let i = 12; i >= 0; i--) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); bot += 'L' + f(x) + ',' + f(y + 130 + 40 * Math.cos(t * 0.7 + i + j)); } return `<path d="${top}${bot}Z" fill="url(#au${j})" filter="url(#sl30)" opacity="${(0.6 + 0.2 * Math.sin(t + j)).toFixed(2)}"/>`; }).join('');
  const cos = Array.from({ length: 16 }, (_, i) => { const age = (t * (0.07 + (i % 4) * 0.025) + rnd(i + 21)) % 1, x = rnd(i + 4) * W + Math.sin(t * 1.2 + i) * 30, y = H + 80 - age * (H + 160), rot = f(t * 40 * (i % 2 ? 1 : -1) + i * 40), c = ['#ff7ab6', '#ffd98a', '#b07aff', '#7ae8e0'][i % 4], o = (0.5 * Math.sin(age * Math.PI)).toFixed(2);
    const g = i % 3 === 0 ? `<rect x="-9" y="0" width="18" height="40" rx="4" fill="${c}"/><path d="M-8,0 L8,0 L5,-22 L-5,-26Z" fill="#fff"/>` : i % 3 === 1 ? `<circle r="24" fill="${c}"/><circle r="14" fill="#fff" opacity="0.5"/>` : `<rect x="-4" y="-10" width="8" height="52" rx="4" fill="${c}"/><path d="M-12,-10 Q0,-48 12,-10Z" fill="#fff"/>`;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot}) scale(${f(0.9 + 0.6 * rnd(i + 8))})" opacity="${o}">${g}</g>`; }).join('');
  const bok = Array.from({ length: 22 }, (_, i) => `<circle cx="${f(rnd(i + 31) * W + Math.sin(t * 0.7 + i) * 40)}" cy="${f(rnd(i + 41) * H + Math.cos(t * 0.5 + i) * 50)}" r="${f(18 + rnd(i + 51) * 50)}" fill="${['#ffd0e8', '#d8c0ff', '#bff3ff'][i % 3]}" opacity="${(0.07 + 0.06 * Math.sin(t * 1.5 + i)).toFixed(3)}"/>`).join('');
    const STARS = Array.from({ length: 70 }, (_, i) => `<circle cx="${f(rnd(i + 3) * W)}" cy="${f(rnd(i + 8) * H * 0.75)}" r="${f(1 + rnd(i + 14) * 2.2)}" fill="#fff" opacity="${(0.25 + 0.5 * Math.abs(Math.sin(t * (0.8 + rnd(i) * 1.5) + i))).toFixed(2)}"/>`).join('');
  const CURLS = Array.from({ length: 6 }, (_, j) => { let d = ''; for (let i = 0; i < 34; i++) { const r = 4 + i * 2.7, an = i * 0.46; d += (i ? 'L' : 'M') + f(Math.cos(an) * r) + ',' + f(Math.sin(an) * r); } return `<g transform="translate(${f(rnd(j + 60) * W)},${f(300 + rnd(j + 70) * 1300 + Math.sin(t * 0.5 + j) * 50)}) rotate(${f(t * (14 + j * 4) * (j % 2 ? 1 : -1))}) scale(${f(1.1 + rnd(j + 80) * 1.2)})" opacity="${(0.25 + 0.2 * Math.sin(t + j)).toFixed(2)}"><path d="${d}" stroke="#ffcf7a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6dd" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/></g>`; }).join('');
  const FOG = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${f(((i * 210 + t * 26 * (1 + i % 3)) % 1500) - 220)}" cy="${f(1100 + (i % 5) * 150)}" rx="360" ry="80" fill="url(#fogG)" opacity="0.8"/>`).join('');
  const FLY = Array.from({ length: 26 }, (_, i) => { const x = rnd(i + 90) * W + Math.sin(t * 0.9 + i * 1.7) * 60, y = 900 + rnd(i + 99) * 900 + Math.cos(t * 0.7 + i) * 50, o = (0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.1))).toFixed(2); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + rnd(i + 5) * 3)}" fill="#e8ff9a" opacity="${o}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(16 + rnd(i + 7) * 10)}" fill="#e8ff9a" opacity="${(o * 0.2).toFixed(2)}"/>`; }).join('');
const bgNew = `<defs><linearGradient id="slBg25" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0410"/><stop offset="0.6" stop-color="#2a0a10"/><stop offset="1" stop-color="#4a1208"/></linearGradient></defs><g><rect width="${W}" height="${H}" fill="url(#slBg25)"/><ellipse cx="540" cy="${H + 60}" rx="${f(820 + 40 * Math.sin(t * 2))}" ry="620" fill="url(#glowO)" opacity="0.7"/>${fireRow(-60, W + 60, H + 30, 9, t, 520, 101, 1)}${smoke(t, 540, 1500, 10, 0.8, 1000, 1300, 41)}${embers(t, 0, W, H, 70, 1, 1800)}${[0, 1, 2].map((i) => { const ph = ((t * 0.35 + i / 3) % 1); return `<circle cx="540" cy="900" r="${f(100 + ph * 800)}" fill="none" stroke="#ff7a3a" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.3 * (1 - ph)).toFixed(2)}"/>`; }).join('')}</g>`;
  const board = `<g transform="translate(540,${f(900 + 40 * ex)}) scale(${f(1 + 0.16 * ex)})" opacity="${k.toFixed(2)}"><ellipse cx="0" cy="470" rx="400" ry="40" fill="#000" opacity="0.4" filter="url(#fb)"/><rect x="-360" y="-240" width="720" height="640" rx="22" fill="url(#slB)" stroke="${OUT}" stroke-width="10"/><path d="M-360,-80 H360 M-360,200 H360" stroke="#fff" stroke-opacity="0.7" stroke-width="5"/><text x="-330" y="-176" font-family="Bungee" font-size="${fitFs('LAZY DAWNS', 640, 50)}" fill="#fff">LAZY DAWNS</text><text x="-330" y="-112" font-family="Bungee" font-size="${fitFs('DÍAS 25 · 26 · 27', 640, 50)}" fill="#ffb84a">DÍAS 25 · 26 · 27</text>${tl.map((l, i) => `<text x="-330" y="${i * 86 + 10}" font-family="Righteous" font-size="${fs}" fill="#fff">${esc(l)}</text>`).join('')}<text x="-330" y="266" font-family="Righteous" font-size="30" fill="#9ca3af">TRES MESES EN UN SOLO VIDEO</text>
    <g transform="translate(-360,-240) rotate(${f(ang)} 0 0)"><rect x="0" y="-90" width="720" height="90" rx="14" fill="#f5f5f5" stroke="${OUT}" stroke-width="8"/>${[...Array(9)].map((_, i) => `<path d="M${i * 88 - 10},-84 l60,0 l-34,78 l-60,0Z" fill="#7a0a18"/>`).join('')}</g><circle cx="-360" cy="-240" r="14" fill="#cfd4da" stroke="${OUT}" stroke-width="5"/>
    <rect x="-360" y="-240" width="720" height="90" rx="14" fill="#f5f5f5" stroke="${OUT}" stroke-width="8" opacity="0"/></g>`;
  return `<g><defs><linearGradient id="slB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a1040"/><stop offset="1" stop-color="#14061c"/></linearGradient><radialGradient id="slBg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#7a1424"/><stop offset="0.5" stop-color="#2a0814"/><stop offset="1" stop-color="#07030a"/></radialGradient></defs>${FDEFS}${bgNew}${board}<rect width="${W}" height="${H}" fill="#fff" opacity="${(flash * 0.5).toFixed(3)}"/></g>`; }

function transitionAt(t) { for (const [t0, kind0, d] of TRANS) { const kind = kind0 === 'cut2' ? 'cut' : kind0; const zk = kind0 === 'cut2' ? 0.04 : 0.2; const a = t0 - (kind === 'cut' ? d / 2 : 0), p = (t - a) / d; if (p < 0 || p > 1) continue;
    if (kind === 'in') { const e = ease(p); return { on: true, ghost: p < 0.85, sc: 1.4 - 0.4 * e, v: (1 - e), fl: 0.35 * Math.max(0, 1 - p * 3), gx: 0 }; }
    const e = smooth(p), mid = 1 - Math.abs(e - 0.5) * 2; const sc = e < 0.5 ? 1 + e * 2 * zk : 1 + zk - (e * 2 - 1) * zk; return { on: true, ghost: true, sc, v: mid, fl: 0.5 * mid * mid, gx: (e < 0.5 ? 1 : -1) * mid * 40 }; } return { on: false }; }

function setFace(skin = 0, light = 0) {
  Object.assign(LOOK, JSON.parse(JSON.stringify(FULL))); Object.assign(EYEX, { glit: 0, side: 0, inn: null, shp: null, ip: 0, shH: null, drape: 0, blushK: null, shK: null, blushCol: null, dx: 0 });
  BROWX.style = null; LIPX.gloss = 1; LIPX.tex = 0; LIPX.shimmer = 0; FACEK.hi = 1; FACEK.glow = 1; NOSEDY.dy = 0; MOUTHX.dy = 0; NECK.w = 1; MK.lips = 1; EYEX.nomk = 0; EYEX.nomk2 = 1; JAW.fxK = 1; RIMK.k = 1; SKINL.k = skin; OUTLN.none = true;
  applyFaceD(); applyBody(BODY21); EYEX.nomk = 0; EYEX.nomk2 = 1; JAW.fxK = 1; LOOK.found = 1;
  if (light > 0.02) { LOOK.shade = 'pale'; LOOK.found = 0.45 * light; LOOK.foundCol = '#f2cfb4'; RIMK.k = 1 - light; JAW.light = 0.25 - 0.15 * light; JAW.d = 0.3 - 0.15 * light; LOOK.contour = 0.35 - 0.17 * light; LOOK.highlight = 0.25 + 0.25 * light; LOOK.cols = { ...LOOK.cols, contour: '#b9795f', blush: '#f27f86', hl: '#fff3ea' }; EYEX.blushCol = '#f27f86'; EYEX.blushK = 0; LOOK.blush = 0; }
}
const mCache2 = new Map();
function measure(str, fs, wt = 500, fam = 'Inter') { const key = fam + '|' + fs + '|' + wt + '|' + str; if (mCache2.has(key)) return mCache2.get(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${Math.ceil(fs * 2)}"><text x="10" y="${fs * 1.3}" font-family="${fam}" font-weight="${wt}" font-size="${fs}" fill="#000">${esc(str)}</text></svg>`;
  const im = new Resvg(svg, ropt).render(), px = im.pixels, wd = im.width, ht = im.height; let lo = wd, hi = 0;
  for (let y = 0; y < ht; y += 2) for (let x = 0; x < wd; x++) if (px[(y * wd + x) * 4 + 3] > 20) { if (x < lo) lo = x; if (x > hi) hi = x; }
  const r = Math.max(0, hi - lo); mCache2.set(key, r); return r; }
function wrapTxt(txt, maxW, fs, wt) { const words = txt.split(' '), lines = []; let cur = ''; for (const w2 of words) { const t2 = cur ? cur + ' ' + w2 : w2; if (measure(t2, fs, wt) <= maxW) cur = t2; else { lines.push(cur); cur = w2; } } if (cur) lines.push(cur); return lines; }
// ---------------- DIA 21: escenas y actores ----------------
const OUTL = '#12090a';
const mkLayer = (wd, hh, body) => b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${wd}" height="${hh}" viewBox="0 0 ${wd} ${hh}">${body}</svg>`, ropt).render().asPng());
const BODY21 = { legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 };
applyBody(BODY21); const LB = SK2.ankleL[1] + 127;                 // base de los pies de Lazy en su sistema local
const MS = 0.77, MFEET = 1082, LS0 = (1219 * MS) / (LB - 124);        // Lazy y Mari del MISMO tamano

// ---- calibracion: altura y base reales de Lazy y de Mari (para que midan lo mismo y los pies toquen el piso) ----
const bboxOf = (inner, tx, ty) => { const sv = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${ALLDEFS}<rect width="${W}" height="${H}" fill="#00ff00"/><g transform="translate(${tx},${ty})">${inner}</g></svg>`;
  const im = new Resvg(sv, ropt).render(), px = im.pixels; let y1 = -1, y0 = H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (px[i] > 90 || px[i + 1] < 170 || px[i + 2] > 90) { if (y > y1) y1 = y; if (y < y0) y0 = y; } } return { top: y0 - ty, bottom: y1 - ty }; };
let MARI_H = null; const LBOX = {};
const marilH = () => { if (MARI_H === null) { const b = bboxOf(drawMariFront({ mood: 'happy', t: 0, part: 'body', ph: 0, amp: 0, mouthOpen: 0, blink: 0, armL: { x: -150, y: 520 }, armR: { x: 150, y: 520 }, bob: 0, roll: 0, hands: 'none', look: 0 }), 540, 400); MARI_H = (MFEET - b.top) * MS; } return MARI_H; };
const MOUTHW = (who, t) => { const l = DATA.lines.find((q) => q.who === who && t >= q.start - 0.05 && t <= q.end + 0.1); if (!l) return 0; for (const [ww, s, e] of l.words) if (t >= s - 0.02 && t <= e + 0.04) { const k = (t - s) / Math.max(0.12, e - s); return 0.28 + 0.62 * Math.abs(Math.sin((t - s) * 21 + ww.length)) * (0.7 + 0.3 * Math.sin(k * 3.14)); } return 0.04; };
const blinkOf = (t, seed) => { const m = (t + seed) % 3.4; return m < 0.14 ? Math.sin((m / 0.14) * Math.PI) : 0; };
const DEFS25 = `<defs>
<radialGradient id="smkG"><stop offset="0" stop-color="#17171c" stop-opacity="0.92"/><stop offset="0.6" stop-color="#26262d" stop-opacity="0.5"/><stop offset="1" stop-color="#3a3a42" stop-opacity="0"/></radialGradient>
<radialGradient id="glowO"><stop offset="0" stop-color="#ffc060" stop-opacity="0.9"/><stop offset="0.45" stop-color="#ff6a1a" stop-opacity="0.38"/><stop offset="1" stop-color="#ff3a00" stop-opacity="0"/></radialGradient>
<radialGradient id="glowW"><stop offset="0" stop-color="#fff6d0" stop-opacity="0.95"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<radialGradient id="glowB"><stop offset="0" stop-color="#7ab4ff" stop-opacity="0.8"/><stop offset="1" stop-color="#2a6aff" stop-opacity="0"/></radialGradient>
<radialGradient id="glowR"><stop offset="0" stop-color="#ff4a5a" stop-opacity="0.8"/><stop offset="1" stop-color="#ff1a2a" stop-opacity="0"/></radialGradient>
<linearGradient id="foilG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="0.3" stop-color="#aab1bf"/><stop offset="0.55" stop-color="#eef0f5"/><stop offset="0.8" stop-color="#9aa1b0"/><stop offset="1" stop-color="#d8dce5"/></linearGradient>
<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c3256"/><stop offset="1" stop-color="#241c3a"/></linearGradient>
<linearGradient id="ashG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a2e"/><stop offset="1" stop-color="#0c0c10"/></linearGradient>
<linearGradient id="ambG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9ced8"/></linearGradient>
<linearGradient id="gaFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15171f"/><stop offset="1" stop-color="#07080c"/></linearGradient>
</defs>`;
const flame = (x, y, wd, h, t, i) => { const a = Math.sin(t * 6.3 + i * 2.1), b = Math.sin(t * 9.1 + i * 1.3), hh = h * (0.86 + 0.14 * b), sw = wd * 0.22 * a;
  const lay = (k, fill) => { const w2 = wd * k, h2 = hh * (0.5 + 0.5 * k); return `<path d="M${f(x - w2 / 2)},${f(y)} C${f(x - w2 * 0.62)},${f(y - h2 * 0.42)} ${f(x - w2 * 0.2 + sw * k)},${f(y - h2 * 0.62)} ${f(x + sw * 1.7 * k)},${f(y - h2)} C${f(x + w2 * 0.22 + sw * k)},${f(y - h2 * 0.58)} ${f(x + w2 * 0.64)},${f(y - h2 * 0.4)} ${f(x + w2 / 2)},${f(y)} Z" fill="${fill}"/>`; };
  return lay(1, 'url(#fRed)') + lay(0.68, 'url(#fOr)') + lay(0.36, '#fff0a0'); };
const fireRow = (x0, x1, y, n, t, hh, seed = 0, k = 1) => k <= 0.01 ? '' : Array.from({ length: n }, (_, i) => { const x = x0 + (x1 - x0) * (i + rnd(i + seed) * 0.6) / n; return flame(x, y, (90 + rnd(i + seed + 5) * 90) * (0.5 + 0.5 * k), hh * (0.6 + 0.7 * rnd(i + seed + 9)) * k, t, i + seed); }).join('');
const smoke = (t, x, y, n, k, spread = 260, up = 700, sd = 0) => k <= 0.01 ? '' : Array.from({ length: n }, (_, i) => { const age = (t * (0.1 + rnd(i + 1 + sd) * 0.07) + rnd(i + 7 + sd)) % 1, px = x + (rnd(i + 3 + sd) - 0.5) * spread + Math.sin(t * 0.8 + i) * 40 * age, py = y - age * up, r = 70 + age * 190 + rnd(i + sd) * 50; return `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r)}" ry="${f(r * 0.8)}" fill="url(#smkG)" opacity="${(k * Math.sin(Math.min(1, age * 1.15) * Math.PI) * 0.9).toFixed(2)}"/>`; }).join('');
const embers = (t, x0, x1, y, n, k, up = 900) => k <= 0.01 ? '' : Array.from({ length: n }, (_, i) => { const age = (t * (0.16 + rnd(i) * 0.2) + rnd(i + 4)) % 1; return `<circle cx="${f(x0 + (x1 - x0) * rnd(i + 2) + Math.sin(t * 3 + i) * 30 * age)}" cy="${f(y - age * up)}" r="${(2 + rnd(i + 6) * 4).toFixed(1)}" fill="${i % 3 ? '#ffb040' : '#ff6a1a'}" opacity="${(k * (1 - age)).toFixed(2)}"/>`; }).join('');
const flick = (t) => 0.82 + 0.18 * Math.sin(t * 23) * Math.sin(t * 7.3 + 1);
const NIGHT_SKY = (a) => `<rect width="${W}" height="${H}" fill="#050818" opacity="${a}"/>`;

// ---- garaje subterraneo (intro): barriles, tuberias, foco que parpadea ----
//@@NEW@@
