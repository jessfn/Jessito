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
import { makeDirector } from './director_d25.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const B = path.join(here, 'build/dia25');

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
const T = { slateA: L.i1.end + 0.2, hookA: L.l1.start, l2A: L.l2.start, l3A: L.l3.start, l4A: L.l4.start,
  hairA: w('l2', 'rizos') - 0.3, makeA: w('l3', 'ahumado') - 0.35, collarA: w('l4', 'collar') - 0.3,
  mes1: w('l1', 'veinticinco'), mes2: w('l1', 'veintiséis'), mes3: w('l1', 'veintisiete'), calA: w('l1', 'Pasaron') - 0.15, boardA: w('l1', 'policía') - 0.25,
  l5A: L.l5.start, willA: w('l5', 'Will') - 0.35, l6A: L.l6.start, l7A: L.l7.start, airA: w('l7', 'viaje') - 0.3,
  nightA: L.l8.start, bedA: w('l8', 'dormí') - 0.7, intrA: w('l8', 'alguien') - 0.6, flameA: L.l8.end + 0.7, l9A: L.l9.start, bigA: w('l9', 'fuego') - 0.3,
  l10A: L.l10.start, l11A: L.l11.start, doorA: L.l11.start - 0.8, l12A: L.l12.start, ashA: w('l12', 'casa') - 0.4,
  ambA: L.l13.start - 0.3, explA: w('l13', 'explosión') - 0.2, mA: L.l14.start - 1.6, mBigA: w('l14', 'enorme'),
  vote: L.l15.start - 0.2, optA: w('l15', 'pista'), optB: w('l15', 'porqué'), cta1: w('l16', 'Comenta'), cta2: w('l16', 'comparte'), cta3: w('l16', 'sígueme'),
  outroA: 9999, outroEnd: 9999 };
T.slateEnd = T.slateA + 3.7; T.homeA = T.hookA; T.closeA = T.bedA; T.openA = T.flameA + 1.4; T.walks = [[0, 0.01]]; T.mirrorA = 9999;
T.m1A = T.hookA; T.m2A = T.l5A; T.m3A = T.l7A; T.dressA = T.collarA; T.fileA = T.l5A; T.glowA = T.hairA; T.dustinA = T.l5A; T.will2A = T.willA; T.l8A = T.nightA; T.anonA = T.l9A; T.msgA = T.explA;
T.scenes = [T.slateEnd, T.hookA, T.l2A, T.l3A, T.l4A, T.l5A, T.willA, T.l7A, T.nightA, T.bedA, T.l9A, T.l11A, T.l12A, T.ashA, T.ambA, T.mA, T.vote];
const OBJN = {};
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
const pose = makeDirector({ L, T, DUR });
const FULL = JSON.parse(JSON.stringify(LOOK));

const b64 = (buf) => 'data:image/png;base64,' + Buffer.from(buf).toString('base64');
const grainPng = b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.42"/></filter><rect width="${W}" height="${H}" filter="url(#g)" opacity="0.28"/></svg>`, ropt).render().asPng());
const charDefs = defs('e3d');
const PL = (n) => b64(readFileSync(path.join(here, 'plates2d', n + '.png')));
const platePng = { home: PL('home21'), roof: PL('roof21'), street: PL('street17'), dark: b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><radialGradient id="d" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stop-color="#2a1830"/><stop offset="1" stop-color="#05030a"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#d)"/></svg>`, ropt).render().asPng()) };
const FDEFS = `<defs><linearGradient id="fRed" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a00"/><stop offset="0.55" stop-color="#e01a10"/><stop offset="1" stop-color="#7a0a08" stop-opacity="0.8"/></linearGradient><linearGradient id="fOr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23a"/><stop offset="0.6" stop-color="#ff8a00"/><stop offset="1" stop-color="#ff3a10" stop-opacity="0.7"/></linearGradient><linearGradient id="fYe" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#fff2a0"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0.6"/></linearGradient><radialGradient id="fSmoke" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#2a2a32" stop-opacity="0.85"/><stop offset="1" stop-color="#2a2a32" stop-opacity="0"/></radialGradient><radialGradient id="fGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff9a30" stop-opacity="0.8"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient><filter id="fb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="fb2" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
let CURPLATE = null;
function wrapIns(t, a, b, inner, tint = '#1a0e24') { const k = win(t, a, b, 0.3, 0.3); if (k <= 0) return ''; const u = clamp((t - a) / (b - a)), s = 1 + 0.12 * u, id = Math.round(a * 10); const e = smooth(k); const entering = u < 0.5;
  const xe = lerp(-120, W + 720, e);
  const pts = entering ? `-400,0 ${xe},0 ${xe - 420},${H} -400,${H}` : `${W + 400},0 ${W - xe},0 ${W - xe - 420},${H} ${W + 400},${H}`;
  const edge = entering ? `M${xe},0 L${xe - 420},${H}` : `M${W - xe},0 L${W - xe - 420},${H}`;
  return `<clipPath id="ic${id}"><polygon points="${pts}"/></clipPath><g clip-path="url(#ic${id})"><image href="${CURPLATE}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="xMidYMid slice"/><rect width="${W}" height="${H}" fill="#06040c" opacity="0.5"/><radialGradient id="ig${id}" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient><rect width="${W}" height="${H}" fill="url(#ig${id})"/><g transform="translate(540,900) scale(${0.9 + 0.1 * e}) translate(-540,-900)"><g transform="translate(0,80)"><g transform="translate(540,880) scale(${s}) translate(-540,-880)">${inner(u)}</g></g></g></g>${k < 1 ? `<path d="${edge}" stroke="#fff" stroke-width="${26 * (1 - k)}" opacity="0.85"/><path d="${edge}" stroke="#7dd3fc" stroke-width="${60 * (1 - k)}" opacity="0.25"/>` : ''}`; }
const insLabel = (txt, col = '#ffe14d', y = 1320, fs = 78) => `<text x="540" y="${y - 118}" font-family="Anton" font-size="${fitFs(txt, 940, fs)}" text-anchor="middle" fill="${col}" stroke="${OUT}" stroke-width="14" paint-order="stroke" letter-spacing="3">${txt}</text>`;
const sparkle = (x, y, s, o = 1, c = '#fff') => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="${c}"/></g>`;
const SPK = (u, n, x0, y0, wv, hv, op = 1) => [...Array(n)].map((_, i) => sparkle(x0 + (i * 83) % wv, y0 + (i * 57) % hv, 0.5 + 0.5 * Math.sin(u * 14 + i), op * (0.5 + 0.5 * Math.sin(u * 9 + i * 2)))).join('');

const insObj = (kind, label, col, extra = '') => (u) => `<ellipse cx="540" cy="780" rx="380" ry="380" fill="url(#fGlow)" opacity="0.55"/><g transform="translate(540,780) rotate(${f(-14 + 6 * Math.sin(u * 6))}) scale(${f(3.6 + 0.2 * Math.sin(u * 5))})">${TOOLS[kind](u)}</g>${extra}<ellipse cx="540" cy="1130" rx="300" ry="30" fill="#000" opacity="0.28" filter="url(#b10)"/>${SPK(u, 12, 150, 220, 780, 640, 0.8)}${insLabel(label, col, 1330)}`;
const ins18 = (t, a, b, kind, label, col, extra) => wrapIns(t, a, b, insObj(kind, label, col, extra));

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

// ---------------- Dias 25-27: efectos (fuego, humo, brasas) y escenas dibujadas en 2D ----------------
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
const barrel = (x, y, s, col, rot = 0) => `<g transform="translate(${x},${y}) scale(${s}) rotate(${rot})"><ellipse cx="0" cy="132" rx="74" ry="18" fill="#000" opacity="0.5"/><path d="M-62,-128 C-76,-60 -76,60 -62,128 C-30,142 30,142 62,128 C76,60 76,-60 62,-128 C30,-142 -30,-142 -62,-128Z" fill="${col}" stroke="#05060a" stroke-width="6"/><path d="M-66,-60 C-30,-48 30,-48 66,-60 M-70,0 C-30,14 30,14 70,0 M-66,62 C-30,74 30,74 66,62" fill="none" stroke="#05060a" stroke-width="7" opacity="0.8"/><path d="M-46,-110 C-52,-30 -52,40 -46,112" fill="none" stroke="#fff" stroke-width="8" opacity="0.1" stroke-linecap="round"/><ellipse cx="0" cy="-128" rx="62" ry="15" fill="#0b0c12" stroke="#05060a" stroke-width="5"/></g>`;
const garageBg = (t) => { const fl = (Math.sin(t * 29) > 0.93 || (t > 2.0 && t < 2.12)) ? 0.55 : 1, lamp = 0.5 * fl;
  const pillars = [90, 540, 990].map((x, i) => `<path d="M${x - 70},1380 L${x - 62},300 C${x - 20},280 ${x + 20},280 ${x + 62},300 L${x + 70},1380Z" fill="#171922" stroke="#07080c" stroke-width="6"/><path d="M${x - 40},1380 L${x - 36},320" stroke="#262a36" stroke-width="10" opacity="0.5" fill="none"/>`).join('');
  const pipes = [0, 1].map((j) => `<path d="M-20,${230 + j * 70} C250,${210 + j * 70} 420,${270 + j * 70} 640,${240 + j * 70} S960,${230 + j * 70} 1100,${260 + j * 70}" fill="none" stroke="#0b0c12" stroke-width="${30 - j * 8}" stroke-linecap="round"/><path d="M-20,${222 + j * 70} C250,${202 + j * 70} 420,${262 + j * 70} 640,${232 + j * 70} S960,${222 + j * 70} 1100,${252 + j * 70}" fill="none" stroke="#2a2e3a" stroke-width="5" opacity="0.7" stroke-linecap="round"/>`).join('');
  return `<rect width="${W}" height="${H}" fill="#0a0b10"/><rect y="260" width="${W}" height="1130" fill="#10121a"/>${pillars}${pipes}
  <path d="M0,1380 L${W},1380 L${W},${H} L0,${H}Z" fill="url(#gaFloor)"/><path d="M-20,1500 C300,1470 700,1470 1100,1500 M-20,1680 C300,1640 700,1640 1100,1680" stroke="#1d2029" stroke-width="5" fill="none" opacity="0.7"/>
  ${barrel(210, 1330, 1.15, '#2b2f3c')}${barrel(330, 1360, 0.95, '#2d2a24')}${barrel(870, 1340, 1.1, '#262c36')}${barrel(760, 1365, 0.9, '#2f2a2a', 4)}
  <path d="M560,1190 L720,1190 L720,1330 L560,1330Z M580,1090 L700,1090 L700,1190 L580,1190Z" fill="#1c1a16" stroke="#07080c" stroke-width="5" opacity="0.9"/>
  <g transform="translate(540,300)"><path d="M0,0 L0,-40" stroke="#05060a" stroke-width="6"/><ellipse cx="0" cy="12" rx="38" ry="16" fill="#2a2d38" stroke="#05060a" stroke-width="5"/><ellipse cx="0" cy="22" rx="24" ry="8" fill="#e8f0ff" opacity="${(0.9 * fl).toFixed(2)}"/><path d="M-30,26 L-330,1380 L330,1380 L30,26Z" fill="#cfe0ff" opacity="${(0.07 * fl).toFixed(3)}"/><ellipse cx="0" cy="30" rx="260" ry="120" fill="url(#glowW)" opacity="${(lamp * 0.35).toFixed(2)}"/></g>
  <rect width="${W}" height="${H}" fill="#02030a" opacity="0.38"/>`; };
const handSvg = (x, y, r, rot, glow) => `<g transform="translate(${x},${y}) rotate(${rot})"><path d="M-46,40 C-62,-4 -48,-52 -14,-62 C14,-70 40,-48 46,-8 C50,22 40,44 22,52Z" fill="#6a3d28" stroke="#1a0c06" stroke-width="5"/><path d="M-30,-40 C-34,-62 -16,-72 -4,-60 M6,-48 C6,-72 26,-78 34,-60 M24,-30 C40,-48 56,-36 50,-18" fill="#6a3d28" stroke="#1a0c06" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="-10" rx="40" ry="50" fill="url(#glowO)" opacity="${(glow * 0.9).toFixed(2)}"/></g>`;
const garageFg = (t) => { const lt = 1.15, lit = clamp((t - lt) / 0.12), grow = clamp((t - (L.i1.end - 2.0)) / 2.2), fk = lit * (0.85 + 0.15 * Math.sin(t * 24)); const fy = 1330, fx = 560;
  const sil = `<g transform="translate(540,1700) scale(1.15)"><path d="M-340,420 C-340,100 -330,-120 -200,-230 C-120,-290 120,-290 200,-230 C330,-120 340,100 340,420Z" fill="#020204" stroke="#2a2d40" stroke-width="5"/><path d="M-130,-290 C-170,-420 -120,-640 0,-668 C120,-640 170,-420 130,-290 C60,-262 -60,-262 -130,-290Z" fill="#020204" stroke="#2a2d40" stroke-width="5"/><path d="M-120,-330 C-150,-450 -100,-630 0,-654" fill="none" stroke="#ffb060" stroke-width="5" opacity="${(0.08 + 0.55 * fk).toFixed(2)}" stroke-linecap="round"/><ellipse cx="0" cy="-440" rx="74" ry="104" fill="#000" stroke="#161824" stroke-width="6"/><path d="M-90,-440 C-86,-600 86,-600 90,-440" fill="none" stroke="#ffb060" stroke-width="4" opacity="${(0.05 + 0.3 * fk).toFixed(2)}"/></g>`;
  const arms = `<path d="M230,2000 C220,1780 320,1620 470,1500 L566,1520 C500,1650 440,1780 450,2000Z M850,2000 C860,1780 770,1620 620,1500 L552,1524 C590,1650 650,1780 650,2000Z" fill="#050508"/>`;
  const glow = `<ellipse cx="${fx}" cy="${fy - 40}" rx="${f(420 + grow * 560)}" ry="${f(420 + grow * 560)}" fill="url(#glowO)" opacity="${(fk * (0.55 + 0.4 * grow)).toFixed(2)}"/>`;
  const lighter = `<g transform="translate(${fx},${fy + 30}) rotate(${f(-6 + Math.sin(t * 5) * 2)})"><path d="M-26,0 C-26,-12 26,-12 26,0 L28,86 C28,100 -28,100 -28,86Z" fill="#b8bcc8" stroke="#1a1c24" stroke-width="5"/><rect x="-22" y="-26" width="44" height="22" rx="8" fill="#6a6f80" stroke="#1a1c24" stroke-width="4"/>${lit < 0.05 ? '' : `<g transform="translate(0,-26) scale(${f(0.35 + grow * 1.5)})" opacity="${lit.toFixed(2)}">${flame(0, 0, 64, 180, t, 3)}</g>`}</g>`;
  const sparkI = (t > lt - 0.15 && t < lt + 0.1) ? `<circle cx="${fx}" cy="${fy}" r="22" fill="#fff" opacity="0.8"/>` : '';
  return `${glow}${sil}${arms}${handSvg(fx - 70, fy + 70, 1, -16, fk)}${handSvg(fx + 74, fy + 74, 1, 14, fk)}${lighter}${sparkI}`; };

// ---- calle de noche con la casa de Lazy (izquierda) y el edificio de al lado (derecha, del plano) ----
// estado de la casa: 0 intacta, 1 ardiendo (fk 0..1), 2 cenizas
const houseSvg = (t, st, fk) => {
  const body = `<path d="M24,1215 L24,830 C24,820 30,814 40,814 L520,814 C530,814 536,820 536,830 L536,1215Z" fill="url(#wallG)" stroke="#0a0814" stroke-width="7"/><path d="M-10,830 L280,640 L570,830 C540,846 -10,846 -10,830Z" fill="#241a38" stroke="#0a0814" stroke-width="7" stroke-linejoin="round"/><rect x="420" y="660" width="56" height="110" rx="6" fill="#2a2040" stroke="#0a0814" stroke-width="6"/>
    <path d="M70,900 h170 v140 h-170Z" fill="${fk > 0.05 ? '#ff7a20' : '#1a2040'}" stroke="#0a0814" stroke-width="7"/><path d="M155,900 v140 M70,970 h170" stroke="#0a0814" stroke-width="6"/>
    <path d="M330,980 h120 v235 h-120Z" fill="${fk > 0.05 ? '#d86a18' : '#2a1e3a'}" stroke="#0a0814" stroke-width="7"/><circle cx="428" cy="1100" r="8" fill="#e2b23a"/>
    <path d="M300,880 h190 v90 h-190Z" fill="#161030" stroke="#0a0814" stroke-width="6" opacity="0.85"/><path d="M24,1215 C200,1236 400,1236 536,1215" fill="none" stroke="#0a0814" stroke-width="6"/>`;
  if (st === 0) return body;
  if (st === 1) { const k = fk; return body + `<g opacity="${clamp(k * 1.4).toFixed(2)}"><ellipse cx="280" cy="1000" rx="460" ry="420" fill="url(#glowO)" opacity="${(0.7 * flick(t)).toFixed(2)}"/></g>${smoke(t, 270, 700, 9, k, 360, 900, 3)}<g>${fireRow(50, 300, 1040, 4, t, 340, 11, k)}${fireRow(300, 520, 1215, 4, t, 380, 21, k)}${k > 0.5 ? fireRow(60, 500, 840, 6, t, 300, 31, k - 0.35) : ''}${k > 0.7 ? fireRow(150, 420, 700, 4, t, 280, 41, k - 0.45) : ''}</g>${embers(t, 40, 540, 1000, 26, k, 1200)}`; }
  // cenizas: muros quebrados, vigas negras, brasas
  const k = 1; const wallsR = `<path d="M24,1215 L24,1010 L70,1030 L96,960 L150,1000 L190,1090 L232,1050 L260,1130 L300,1100 L340,1170 L380,1090 L430,1150 L470,1060 L536,1100 L536,1215Z" fill="url(#ashG)" stroke="#050508" stroke-width="7" stroke-linejoin="round"/>`;
  const beams = [[110, 1150, -24, 190], [260, 1170, 16, 220], [400, 1160, -52, 170], [190, 1100, 62, 140]].map(([x, y, r, l]) => `<g transform="translate(${x},${y}) rotate(${r})"><rect x="${-l / 2}" y="-12" width="${l}" height="24" rx="8" fill="#0a0a0e" stroke="#2a1608" stroke-width="3"/><path d="M${-l / 2 + 12},-4 C-20,-8 20,2 ${l / 2 - 12},-4" stroke="#ff5a1a" stroke-width="3" fill="none" opacity="${(0.5 + 0.4 * Math.sin(t * 3 + x)).toFixed(2)}"/></g>`).join('');
  const hot = [[120, 1190], [240, 1200], [350, 1195], [450, 1190]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="60" ry="14" fill="url(#glowO)" opacity="${(0.55 + 0.3 * Math.sin(t * 2.2 + i * 1.7)).toFixed(2)}"/>`).join('');
  return `<g>${wallsR}${beams}${hot}${fireRow(70, 480, 1200, 3, t, 120, 51, 0.5)}${smoke(t, 280, 1100, 8, 0.55, 380, 1000, 9)}${embers(t, 60, 520, 1180, 16, 0.8, 800)}</g>`; };
const streetBase = (t, hs, hfk, o = {}) => `<image href="${platePng.street}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/>${NIGHT_SKY(0.18)}${houseSvg(t, hs, hfk)}`;

// ---- edificio de al lado: explosion y M en llamas (fachada del plano, x 560-1080) ----
const bigM = (t, k) => { const pts = 'M0,300 L0,-300 L110,-300 L250,60 L390,-300 L500,-300 L500,300 L390,300 L390,-60 L290,300 L210,300 L110,-60 L110,300Z';
  const flk = 0.85 + 0.15 * Math.sin(t * 13);
  return `<g transform="translate(-250,0)"><path d="${pts}" fill="url(#fRed)" stroke="#ffd23a" stroke-width="${f(14 + 8 * flk)}" stroke-linejoin="round" opacity="${k.toFixed(2)}"/><path d="${pts}" fill="none" stroke="#fff0a0" stroke-width="4" stroke-linejoin="round" opacity="${(k * 0.9).toFixed(2)}"/>${k > 0.3 ? fireRow(0, 500, -290, 5, t, 230, 61, k) : ''}</g>`; };
const buildingSvg = (t, ex, mk) => { // ex: tiempo desde la explosion (<0 sin explosion)
  const boom = ex >= 0; const win2 = [[620, 820], [770, 820], [920, 820], [620, 960], [770, 960], [920, 960], [620, 1100], [770, 1100], [920, 1100]];
  let s = ''; if (boom) { const e = clamp(ex / 0.9), blast = Math.exp(-ex * 1.6);
    s += win2.map(([x, y], i) => `<path d="M${x - 50},${y - 50} h100 v100 h-100Z" fill="#1a0806" stroke="#0a0408" stroke-width="5"/><ellipse cx="${x}" cy="${y + 10}" rx="70" ry="70" fill="url(#glowO)" opacity="${(0.55 * flick(t + i)).toFixed(2)}"/>${flame(x, y + 50, 90, 150 * (0.6 + 0.4 * rnd(i)), t, i + 70)}`).join('');
    s += `<g opacity="${blast.toFixed(2)}"><circle cx="830" cy="900" r="${f(80 + 620 * e)}" fill="url(#glowW)"/><circle cx="830" cy="900" r="${f(60 + 760 * e)}" fill="none" stroke="#fff" stroke-width="${f(30 * (1 - e) + 2)}" opacity="0.6"/></g>`;
    s += ex > 2.4 ? '' : Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283 + rnd(i) , d = ex * (360 + rnd(i + 4) * 420), x = 830 + Math.cos(a) * d, y = 900 + Math.sin(a) * d + 380 * Math.min(ex, 2.4) ** 2; if (Math.abs(x) > 3000 || y > 3600) return ''; return `<rect x="${f(x)}" y="${f(y)}" width="${f(14 + rnd(i + 2) * 22)}" height="${f(10 + rnd(i + 8) * 16)}" rx="3" fill="${i % 3 ? '#2a1a14' : '#ffb040'}" opacity="${clamp(1.3 - ex * 0.5).toFixed(2)}" transform="rotate(${f(ex * 400 * (i % 2 ? 1 : -1))} ${f(x)} ${f(y)})"/>`; }).join('');
    s += smoke(t, 830, 760, 10, clamp(ex / 1.2) * 0.9, 420, 1000, 13) + `<ellipse cx="830" cy="860" rx="520" ry="620" fill="url(#glowO)" opacity="${(0.4 * clamp(ex / 0.8) * flick(t)).toFixed(2)}"/>`; }
  if (mk > 0) s += `<g transform="translate(830,800) scale(${f(0.8 * (0.7 + 0.3 * smooth(mk)))})">${bigM(t, smooth(mk))}</g>`;
  return s; };

// ---- ambulancia (vista lateral) con luces ----
const ambulanceSvg = (t) => { const fl = Math.sin(t * 9) > 0;
  return `<g transform="translate(400,1210)"><ellipse cx="300" cy="420" rx="360" ry="26" fill="#000" opacity="0.4"/><path d="M0,380 L0,130 C0,100 20,84 50,84 L400,84 C440,84 470,100 490,140 L560,230 C580,250 586,270 586,300 L586,380Z" fill="url(#ambG)" stroke="#12090a" stroke-width="8" stroke-linejoin="round"/><path d="M420,110 L480,110 C486,110 492,114 496,120 L548,210 L420,210Z" fill="#7ab4e8" stroke="#12090a" stroke-width="6" stroke-linejoin="round"/><path d="M0,300 L586,300 L586,330 L0,330Z" fill="#d0182a" stroke="#12090a" stroke-width="5"/><g transform="translate(200,200)"><path d="M-14,-52 h28 v38 h38 v28 h-38 v38 h-28 v-38 h-38 v-28 h38Z" fill="#d0182a" stroke="#12090a" stroke-width="5" stroke-linejoin="round"/></g><circle cx="130" cy="390" r="52" fill="#16161c" stroke="#05050a" stroke-width="7"/><circle cx="130" cy="390" r="24" fill="#9aa1b0"/><circle cx="470" cy="390" r="52" fill="#16161c" stroke="#05050a" stroke-width="7"/><circle cx="470" cy="390" r="24" fill="#9aa1b0"/>
  <path d="M300,84 h120 v-26 h-120Z" fill="#cfd4de" stroke="#12090a" stroke-width="5"/><ellipse cx="330" cy="58" rx="26" ry="18" fill="${fl ? '#ff2a3a' : '#5a1018'}"/><ellipse cx="392" cy="58" rx="26" ry="18" fill="${fl ? '#1a2a5a' : '#2a6aff'}"/>
  <ellipse cx="${fl ? 330 : 392}" cy="40" rx="280" ry="220" fill="url(#${fl ? 'glowR' : 'glowB'})" opacity="0.7"/></g>`; };

// ---- cuarto de noche (plano home21 oscurecido) + cama, puerta, fuego y humo ----
const fireLevel = (t) => (t < T.flameA ? 0 : t < T.l9A ? 0.18 + 0.12 * clamp((t - T.flameA) / 2) : t < T.bigA ? 0.35 + 0.15 * clamp((t - T.l9A) / 2) : Math.min(1, 0.55 + 0.45 * clamp((t - T.bigA) / 2.2)));
const smokeLevel = (t) => clamp((t - (T.flameA + 0.4)) / 3.2) * (t > T.bigA ? 1 : 0.7) + (t > T.l10A ? 0.2 : 0);
const doorX = 790;
const bedBg = (t) => { const fk = fireLevel(t), sk = clamp(smokeLevel(t)), glow = (0.4 + 0.6 * fk) * flick(t);
  const door = `<g><path d="M${doorX},620 L${doorX},1560 L1100,1560 L1100,620Z" fill="#0b0814" stroke="#05030a" stroke-width="8"/><path d="M${doorX + 18},640 L${doorX + 18},1560 L1100,1560 L1100,640Z" fill="${t > T.flameA ? '#4a1a0c' : '#120c20'}" opacity="${t > T.intrA - 0.2 && t < T.flameA ? 0.9 : 0.8}"/><ellipse cx="${doorX + 150}" cy="1300" rx="360" ry="520" fill="url(#glowO)" opacity="${(fk * 1.1 * flick(t)).toFixed(2)}"/></g>`;
  const frame = `<path d="M${doorX - 16},610 L1100,610 L1100,640 L${doorX - 16},640Z M${doorX - 16},610 L${doorX},1570 L${doorX - 18},1570Z" fill="#3a2a4a" stroke="#05030a" stroke-width="5"/>`;
  const hallLight = (t > T.intrA - 0.3 && t < T.flameA + 0.5) ? `<path d="M${doorX},640 L${doorX},1560 L${doorX - 560},1700 L${doorX - 700},1380Z" fill="#9ab0ff" opacity="0.13"/>` : '';
  const bed = `<g><ellipse cx="540" cy="1650" rx="500" ry="40" fill="#000" opacity="0.4"/><path d="M60,1380 C60,1360 80,1350 100,1350 L1000,1350 C1020,1350 1040,1360 1040,1380 L1040,1600 L60,1600Z" fill="#2a2048" stroke="#0a0614" stroke-width="7"/><path d="M80,1560 C300,1590 780,1590 1020,1560 L1020,1620 L80,1620Z" fill="#1a1230" stroke="#0a0614" stroke-width="6"/><path d="M40,1250 C40,1230 60,1220 80,1220 L140,1220 L140,1620 L40,1620Z" fill="#3a2a5a" stroke="#0a0614" stroke-width="7"/><path d="M110,1380 C90,1340 150,1320 260,1330 C340,1340 350,1380 330,1400 C250,1420 150,1420 110,1380Z" fill="#cfc4ec" stroke="#0a0614" stroke-width="6"/></g>`;
  return `<image href="${platePng.home}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/><rect width="${W}" height="${H}" fill="#070a24" opacity="0.72"/><circle cx="130" cy="560" r="130" fill="url(#glowB)" opacity="0.18"/>${door}${frame}${hallLight}${bed}`; };
const bedFx = (t) => { const fk = fireLevel(t), sk = clamp(smokeLevel(t));
  const floorFire = fk > 0.01 ? `<g>${fireRow(doorX - 140, doorX + 300, 1600, 4, t, 300, 3, fk)}${fk > 0.4 ? fireRow(doorX - 420, doorX - 60, 1620, 3, t, 240, 13, fk - 0.2) : ''}${fk > 0.6 ? fireRow(120, 560, 1640, 4, t, 200, 23, fk - 0.4) : ''}${fk > 0.55 ? fireRow(doorX, 1060, 960, 3, t, 280, 33, fk - 0.2) : ''}</g>` : '';
  const ceiling = sk > 0.01 ? `<rect y="0" width="${W}" height="${f(200 + 700 * sk)}" fill="#0b0b10" opacity="${(0.15 + 0.3 * sk).toFixed(2)}"/>${smoke(t, 540, 900, 12, sk, 900, 700, 5)}${smoke(t, doorX + 100, 1500, 8, sk * 0.9, 400, 900, 15)}` : '';
  const warm = fk > 0.01 ? `<rect width="${W}" height="${H}" fill="#ff5a1a" opacity="${(0.08 + 0.16 * fk * flick(t)).toFixed(3)}"/>` : '';
  return `${floorFire}${embers(t, doorX - 200, 1060, 1500, 16, fk, 900)}${ceiling}${warm}`; };
const hoodSil = (x, y, s, t, o = 1) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M-38,0 L-34,-260 L-4,-260 L-6,0Z M38,0 L34,-260 L4,-260 L6,0Z" fill="#020204"/><path d="M-98,-250 C-104,-380 -92,-470 -52,-520 L52,-520 C92,-470 104,-380 98,-250 C40,-226 -40,-226 -98,-250Z" fill="#020204"/><path d="M-66,-496 C-80,-610 -56,-704 0,-710 C56,-704 80,-610 66,-496 C30,-474 -30,-474 -66,-496Z" fill="#020204"/><path d="M-60,-500 C-72,-610 -50,-692 0,-702" fill="none" stroke="#7a8cff" stroke-width="4" opacity="0.35" stroke-linecap="round"/><path d="M92,-450 C140,-400 128,-330 84,-318" fill="none" stroke="#020204" stroke-width="34" stroke-linecap="round"/><path d="M-92,-440 C-130,-380 -112,-300 -88,-270" fill="none" stroke="#020204" stroke-width="34" stroke-linecap="round"/></g>`;
// intruso: aparece en la puerta (contraluz), se asoma, enciende el encendedor y se va
const intruder = (t) => { const a = T.intrA, b = T.flameA; if (t < a || t > b + 0.9) return ''; const inn = smooth((t - a) / 0.9), out = smooth((t - (b + 0.1)) / 0.7);
  const x = lerp(doorX + 330, doorX + 130, inn) + out * 260, o = (1 - out) * clamp((t - a) / 0.4);
  const spark = (t > b - 0.35 && t < b + 0.1) ? `<g transform="translate(${f(x - 120)},1180)"><circle r="46" fill="url(#glowO)"/>${flame(0, 10, 30, 70, t, 2)}</g>` : '';
  return hoodSil(x, 1560, 1.2, t, o) + spark; };
const alarmDet = (t, k) => `<g transform="translate(540,260)" opacity="${k.toFixed(2)}"><ellipse cx="0" cy="0" rx="${f(150 + 40 * Math.abs(Math.sin(t * 14)))}" ry="${f(150 + 40 * Math.abs(Math.sin(t * 14)))}" fill="url(#glowR)" opacity="${(0.35 + 0.4 * Math.abs(Math.sin(t * 14))).toFixed(2)}"/><ellipse cx="0" cy="8" rx="96" ry="34" fill="#cfd4de" stroke="#12090a" stroke-width="7"/><ellipse cx="0" cy="-6" rx="86" ry="30" fill="#f4f6fa" stroke="#12090a" stroke-width="6"/><circle cx="0" cy="-6" r="12" fill="${Math.sin(t * 14) > 0 ? '#ff2a3a' : '#6a1018'}"/></g>`;
const smokeAlarmIns = (u) => `<ellipse cx="540" cy="760" rx="420" ry="420" fill="url(#glowR)" opacity="0.4"/><g transform="translate(540,780) scale(2.6)"><ellipse cx="0" cy="26" rx="100" ry="26" fill="#000" opacity="0.4"/><path d="M-96,10 C-96,-50 96,-50 96,10 C96,40 -96,40 -96,10Z" fill="#eef0f5" stroke="${OUT}" stroke-width="7"/><path d="M-70,6 C-40,-14 40,-14 70,6" fill="none" stroke="#b8bfcc" stroke-width="5"/><circle cx="0" cy="-8" r="${f(11 + 3 * Math.sin(u * 60))}" fill="${Math.sin(u * 60) > 0 ? '#ff2a3a' : '#7a1018'}" stroke="${OUT}" stroke-width="4"/>${[0, 1, 2].map((i) => `<path d="M${-60 + i * 8},${-50 - i * 22} Q0,${-80 - i * 22} ${60 - i * 8},${-50 - i * 22}" fill="none" stroke="#ff4a5a" stroke-width="5" stroke-linecap="round" opacity="${(0.8 - i * 0.2) * (0.5 + 0.5 * Math.sin(u * 40 - i))}"/>`).join('')}</g>${insLabel('ALARMA DE HUMO', '#ff9ab0', 1330)}`;
// tablero de investigacion + patrulla
const boardIns = (u) => `<g transform="translate(540,800) rotate(${f(Math.sin(u * 3) * 1.2)})"><rect x="-400" y="-440" width="800" height="780" rx="22" fill="#a8763e" stroke="${OUT}" stroke-width="10"/><rect x="-376" y="-416" width="752" height="732" rx="12" fill="#c89a5e"/>
  ${[[-250, -280, -5, 'ROPA'], [-30, -300, 4, '¿?'], [230, -270, -3, 'PISTA'], [-240, -40, 3, ''], [250, -20, -4, '']].map(([x, y, r, tx], i) => `<g transform="translate(${x},${y}) rotate(${r})"><rect x="-90" y="-100" width="180" height="200" rx="8" fill="#f6efe6" stroke="${OUT}" stroke-width="6"/><rect x="-74" y="-84" width="148" height="130" fill="${i === 1 ? '#15161c' : '#6a5a50'}"/>${i === 1 ? `<path d="M-40,40 C-50,-30 -20,-64 0,-64 C20,-64 50,-30 40,40Z" fill="#000"/><text x="0" y="-10" font-family="Anton" font-size="64" text-anchor="middle" fill="#ff2a3a">M</text>` : ''}<circle cx="0" cy="-104" r="9" fill="#d0182a" stroke="${OUT}" stroke-width="3"/></g>`).join('')}
  <path d="M-250,-380 C-120,-320 -80,-250 -30,-300 M-30,-390 C60,-340 150,-300 230,-370 M-250,-140 C-140,-200 -80,-260 -30,-300 M230,-370 C210,-260 240,-150 250,-120" fill="none" stroke="#d0182a" stroke-width="6" stroke-linecap="round"/>
  <g transform="translate(0,230)"><rect x="-260" y="-26" width="520" height="12" fill="#12090a" opacity="0"/><g transform="translate(${f(lerp(-340, 340, (u * 1.4) % 1))},0)"><ellipse cx="0" cy="64" rx="150" ry="14" fill="#000" opacity="0.3"/><path d="M-130,50 L-130,0 C-130,-20 -110,-30 -90,-30 L-60,-30 L-30,-64 L50,-64 L84,-30 L124,-30 C140,-30 140,-10 140,0 L140,50Z" fill="#f4f6fa" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M-130,10 L140,10 L140,36 L-130,36Z" fill="#1a2a6a"/><circle cx="-80" cy="56" r="20" fill="#16161c" stroke="${OUT}" stroke-width="5"/><circle cx="84" cy="56" r="20" fill="#16161c" stroke="${OUT}" stroke-width="5"/><ellipse cx="-20" cy="-70" rx="24" ry="12" fill="${Math.sin(u * 30) > 0 ? '#ff2a3a' : '#3a0a10'}"/><ellipse cx="24" cy="-70" rx="24" ry="12" fill="${Math.sin(u * 30) > 0 ? '#1a2a5a' : '#2a6aff'}"/></g></g></g>${insLabel('LA POLICÍA SE ACERCA', '#9ad0ff', 1330)}`;
const airportIns = (u) => `<g transform="translate(540,800)"><rect x="-400" y="-440" width="800" height="760" rx="26" fill="#16203a" stroke="${OUT}" stroke-width="10"/><rect x="-376" y="-416" width="752" height="400" rx="14" fill="#1b2a52"/><circle cx="260" cy="-300" r="44" fill="#ffe9a8" opacity="0.9"/><g transform="translate(${f(lerp(-260, 300, clamp(u * 1.2)))},${f(lerp(-120, -330, clamp(u * 1.2)))}) rotate(-22)"><path d="M-110,0 C-100,-24 60,-26 120,-6 C132,0 132,10 120,14 C60,28 -100,24 -110,0Z" fill="#f4f6fa" stroke="${OUT}" stroke-width="6"/><path d="M-10,-4 L-60,-60 L-30,-60 L50,-4Z M-10,8 L-70,64 L-40,64 L50,8Z" fill="#d8dce5" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/></g>
  <rect x="-376" y="-20" width="752" height="336" rx="12" fill="#222c44"/>${[0, 1].map((i) => { const x = -170 + i * 230 + Math.sin(u * 4) * 3 * 0 + (u * 40 % 20); return `<g transform="translate(${f(-170 + i * 240 + u * 36)},260)"><ellipse cx="0" cy="38" rx="70" ry="12" fill="#000" opacity="0.4"/><path d="M-30,38 C-34,-90 -20,-150 0,-150 C20,-150 34,-90 30,38Z" fill="#0a0a10"/><circle cx="0" cy="-172" r="26" fill="#0a0a10"/><rect x="50" y="-20" width="64" height="58" rx="10" fill="${i ? '#c8283f' : '#2a6ac8'}" stroke="${OUT}" stroke-width="6"/><path d="M82,-20 v-34" stroke="${OUT}" stroke-width="6"/></g>`; }).join('')}</g>${insLabel('SUS PAPÁS SE VAN DE VIAJE', '#ffe14d', 1330, 64)}`;
// calendario con tres meses
const monthStamp25 = (t, a, label, sub, col) => { const k = win(t, a, a + 0.85, 0.1, 0.18); if (k <= 0) return ''; const p = pop(t, a, 0.3);
  return `<g transform="translate(540,330) rotate(${f(-3 + 2 * Math.sin(t * 1.4))}) scale(${f(p)})" opacity="${k.toFixed(2)}"><rect x="-300" y="-84" width="600" height="168" rx="30" fill="#000" opacity="0.4" transform="translate(6,8)"/><rect x="-300" y="-84" width="600" height="168" rx="30" fill="${col}" stroke="${OUT}" stroke-width="9"/><rect x="-282" y="-72" width="564" height="42" rx="20" fill="#fff" opacity="0.22"/><text x="0" y="14" font-family="Anton" font-size="${fitFs(label, 520, 96)}" text-anchor="middle" fill="${OUT}">${label}</text><text x="0" y="60" font-family="Anton" font-size="${fitFs(sub, 520, 40)}" text-anchor="middle" fill="${OUT}" opacity="0.8" letter-spacing="2">${sub}</text></g>`; };
// ---- fondo animado de la tarjeta final (brasas + resplandor de fuego) ----
const endBg = (t, k) => `<defs><radialGradient id="ecg2" cx="0.5" cy="0.4" r="0.85"><stop offset="0" stop-color="#3a0c14"/><stop offset="0.6" stop-color="#14060c"/><stop offset="1" stop-color="#05030a"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ecg2)" opacity="${k}"/><ellipse cx="540" cy="${f(H + 40)}" rx="${f(760 + 40 * Math.sin(t * 2))}" ry="560" fill="url(#glowO)" opacity="${(0.55 * k * flick(t)).toFixed(2)}"/><g opacity="${k}">${fireRow(-40, W + 40, H + 20, 9, t, 330, 91, 0.9)}</g>${embers(t, 0, W, H, 40, k, 1600)}${[0, 1, 2].map((i) => { const ph = (t * 0.3 + i / 3) % 1; return `<circle cx="540" cy="760" r="${f(120 + ph * 700)}" fill="none" stroke="#ff5a1a" stroke-width="${f(6 * (1 - ph) + 1)}" opacity="${(0.28 * (1 - ph) * k).toFixed(2)}"/>`; }).join('')}`;
function endCard(t) {
  const k = clamp((t - T.vote) / 0.6); if (k <= 0) return '';
  let s = endBg(t, k);
  const hd = (txt, y, fs, col) => `<text x="540" y="${y - 24 * (1 - ease(k))}" font-family="Anton" font-size="${fitFs(txt, 900, fs)}" text-anchor="middle" fill="${col}" stroke="${OUT}" stroke-width="14" paint-order="stroke" opacity="${k}" letter-spacing="2">${txt}</text>`;
  s += hd('¿QUÉ QUIERES VER', 600, 78, '#fff') + hd('EN EL DÍA 28?', 690, 86, '#ffb040');
  const a = pop(t, T.optA, 0.35), b = pop(t, T.optB, 0.35);
  if (a > 0) s += pill(960, '#ff6a1a', '', OUT, 'PISTA', 'A · UNA PISTA DE QUIÉN ES M', a);
  if (b > 0) s += pill(1136, '#a78bfa', '', OUT, 'PORQUE', 'B · EL PORQUÉ LO HACE', b);
  const c1 = pop(t, T.cta1, 0.3), c2 = pop(t, T.cta2, 0.3), c3 = pop(t, T.cta3, 0.3);
  const chat = `<path d="M-352,-18 h60 a10,10 0 0 1 10,10 v22 a10,10 0 0 1 -10,10 h-34 l-16,14 v-14 h-10 a10,10 0 0 1 -10,-10 v-22 a10,10 0 0 1 10,-10Z" fill="#fff" stroke="${OUT}" stroke-width="5" transform="translate(0,-4)"/>`;
  const share = `<g transform="translate(-338,0)"><circle r="32" fill="#1fd0a0" stroke="${OUT}" stroke-width="5"/><circle cx="-11" cy="0" r="6.5" fill="#fff"/><circle cx="10" cy="-12" r="6.5" fill="#fff"/><circle cx="10" cy="12" r="6.5" fill="#fff"/><path d="M-11,0 L10,-12 M-11,0 L10,12" stroke="#fff" stroke-width="3.6"/></g>`;
  const fol = `<circle cx="-338" cy="0" r="30" fill="#ff4d8d" stroke="${OUT}" stroke-width="5"/><path d="M-338,-14 v28 M-352,0 h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  if (c1 > 0) s += cta(1330, '#ffe14d', chat, 'COMENTA TU ELECCIÓN', c1);
  if (c2 > 0) s += cta(1440, '#7dffcf', share, 'COMPARTE ESTE VIDEO', c2 * (1 + 0.04 * Math.sin(t * 8) * clamp((t - T.cta2) / 0.6)));
  if (c3 > 0) s += cta(1550, '#fff', fol, 'SÍGUEME PARA EL DÍA 28', c3);
  const ex = clamp((t - T.cta2) / 0.5); if (ex > 0) { const pu = 1 + 0.06 * Math.sin(t * 7);
    s += `<g opacity="${ex.toFixed(2)}">${[0, 1, 2].map((i) => { const ph = ((t * 0.7 + i / 3) % 1); return `<circle cx="540" cy="1770" r="${f(80 + ph * 150)}" fill="none" stroke="#7dffcf" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.7 * (1 - ph)).toFixed(2)}"/>`; }).join('')}<g transform="translate(540,1770) scale(${pu.toFixed(3)})"><circle r="74" fill="#1fd0a0" stroke="${OUT}" stroke-width="8"/><circle r="74" fill="#fff" opacity="0.12" cx="-12" cy="-14"/><circle cx="-26" cy="0" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="24" cy="-26" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="24" cy="26" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><path d="M-26,0 L24,-26 M-26,0 L24,26" stroke="#fff" stroke-width="6"/></g></g>`; }
  return s;
}

// ---------------- Dias 25-27: Lazy (looks), personajes y composicion ----------------
const gem = (x, y, r, c = '#9fe0ff') => `<path d="M${x},${y - r} l${r * 0.8},${r * 0.8} l${-r * 0.8},${r * 1.2} l${-r * 0.8},${-r * 1.2}Z" fill="${c}"/><path d="M${x},${y - r} l${r * 0.3},${r * 0.7} l${-r * 0.3},${r * 0.3}Z" fill="#fff" opacity="0.7"/>`;
const GOLD = 'url(#acG)';
const ACCDEF = `<defs><linearGradient id="acG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.5" stop-color="#e2b23a"/><stop offset="1" stop-color="#8a5e10"/></linearGradient></defs>`;
const COLLAR = `<g><path d="M440,478 Q512,540 584,478" stroke="${GOLD}" stroke-width="5" fill="none"/>${Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 446 + t * 132, y = 478 + Math.sin(t * Math.PI) * 52; return gem(x, y + 6, 7 + Math.sin(t * Math.PI) * 4, i % 2 ? '#ffd6e8' : '#bfe8ff'); }).join('')}${gem(512, 548, 16, '#ff8fb8')}<path d="M512,512 L512,534" stroke="${GOLD}" stroke-width="3"/></g>`;
const HAIR_OLD = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 };
const GC0 = JSON.parse(JSON.stringify(EYEX.glitCol ?? null)), SC0 = JSON.parse(JSON.stringify(EYEX.sideCol ?? null));
const applyMakeup = () => { LOOK.cols = { ...LOOK.cols, shadow: ['#3a2208', '#b8862e', '#f6e2a2'], liner: '#140a02' }; MK.lipColor = '#7a1830'; EYEX.glitCol = ['#fff0b8', '#ffd86a', '#ffffff']; EYEX.sideCol = ['#ffffff', '#ffe08a', '#d4a02a']; LOOK.thick = 5; };
const applyBare = () => { LOOK.shadow = 0.12; LOOK.liner = 0.3; LOOK.lash = 0.55; LOOK.blush = 0.15; MK.lipColor = '#c98a84'; EYEX.glit = 0; EYEX.side = 0; };
const PJST = { zBlk: '<stop offset="0" stop-color="#efe6ff"/><stop offset="0.5" stop-color="#c9b8f2"/><stop offset="1" stop-color="#9984d4"/>', zBlk2: '<stop offset="0" stop-color="#cdbcf2"/><stop offset="0.5" stop-color="#b4a0e6"/><stop offset="1" stop-color="#8f7acc"/>', zRib: '<stop offset="0" stop-color="#b4a0e6"/><stop offset="1" stop-color="#8f7acc"/>' };
const PJ_PAL = ['#e9e0ff', '#c4b2f2', '#8e78c8'];
const lookAt = (t) => ({ newHair: t >= T.hairA, makeup: t >= T.makeA && t < T.nightA, collar: t >= T.collarA && t < T.nightA, night: t >= T.nightA, bare: t >= T.nightA });
const dMark = {};
function lazySvg(t, ov = {}) {
  const st = lookAt(t), P = pose(t);
  setFace(0.46, 1); MK.lipColor = null; if (GC0) EYEX.glitCol = GC0; if (SC0) EYEX.sideCol = SC0;
  if (st.makeup) applyMakeup(); else if (st.bare) applyBare();
  FIT.on = true; FIT.mud = 0; NAILS.on = true; NAILS.style = 'red'; OUTLN.none = true; SHOE.on = false;
  if (st.night) { FIT.kind = 'hoodie'; FIT.pal = null; FIT.tex = null; SHOE.sand = null; SHOE.tex = null; } else { FIT.kind = 'gownE'; FIT.pal = null; FIT.tex = 'foil'; SHOE.sand = ['#e8ebf1', '#cfd3dc', '#8d92a3']; SHOE.tex = 'chrome'; }
  const P2 = defPose2(); const e = P2.eyes; const sleep = ov.sleep ? 1 : 0;
  e.blinkL = Math.max(P.blink.l, sleep); e.blinkR = Math.max(P.blink.r, sleep); e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
  if (ov.weak) { e.blinkL = e.blinkR = Math.max(e.blinkL, 0.55 + 0.25 * Math.sin(t * 1.3)); }
  P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.teeth ? 0.3 : 0;
  P2.head.yaw = (ov.yaw ?? P.yaw ?? 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0);
  const handsUp = (t >= T.collarA && t < T.collarA + 1.6);
  P2.hairOv = st.newHair ? { ...HAIR_25, over: !handsUp, sway: P.hair.sway } : { ...HAIR_OLD, sway: P.hair.sway };
  P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1; P2.noseStyle = 'D'; P2.noseK = 1.35;
  const g = ov.gest || gestureAt(t);
  if (g) { const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1);
    P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = [0.3, 0.3, 0.3, 0.3, 0.3]; }
  let svgL = renderCharacter(P2); svgL = skinLight(svgL); 
  return svgL + ACCDEF + (st.collar ? COLLAR : '');
}
const HOLD = [[488, 600], [536, 600]], CLASP = [[500, 640], [524, 640]], LOW = [[455, 760], [569, 760]], MOUTH = [[488, 560], [536, 560]], FRONT = [[466, 660], [558, 660]];
function gestureAt(t) {
  if (t >= T.collarA && t < T.collarA + 1.6) return { L: CLASP[0], R: [560, 505] };
  if (t >= T.bedA && t < T.doorA) return { L: LOW[0], R: LOW[1] };
  if (t >= T.l10A && t < T.l11A) return { L: LOW[0], R: [560, 600] };
  if (t >= T.ambA && t < T.mA) return { L: HOLD[0], R: HOLD[1] };
  if (t >= T.mA) return { L: MOUTH[0], R: MOUTH[1] };
  if (t >= T.willA && t < T.l7A) return { L: HOLD[0], R: HOLD[1] };
  return { L: CLASP[0], R: CLASP[1] };
}
// calibracion (una sola vez): escala de Lazy para medir igual que Mari
const LCAL = (() => { const sv = lazySvg(T.collarA + 3); return bboxOf(sv, 0, 0); })();
const LS = marilH() / (LCAL.bottom - LCAL.top), LBX = LCAL.bottom, LTOP = LCAL.top, LY = 1655;
const FACEY = (lyy = LY) => lyy - (LBX - 330) * LS;       // centro de la cara (aprox.)
const standT = (lx, k = 1, ly = LY) => `translate(${f(lx - 512 * LS * k)},${f(ly - LBX * LS * k)}) scale(${f4(LS * k)})`;
const MOUTHN = (t) => 0;
const paramedic = (p) => drawNuria(p);

const sceneAt = (t) => (t < T.slateA ? 'garage' : t < T.slateEnd ? 'slate' : t < T.l5A ? 'room' : t < T.willA ? 'date' : t < T.l7A ? 'room' : t < T.nightA ? 'date'
  : t < T.bedA ? 'street0' : t < T.l12A ? 'bed' : t < T.ashA ? 'street1' : t < T.ambA ? 'ash' : 'amb');
const TRANS = [[T.l5A, 'cut2', 0.3], [T.willA, 'cut2', 0.3], [T.l7A, 'cut2', 0.3], [T.nightA, 'cut2', 0.5], [T.bedA, 'cut2', 0.3], [T.l12A, 'cut2', 0.25], [T.ashA, 'cut2', 0.25], [T.ambA, 'cut2', 0.4], [T.vote, 'cut2', 0.2]];
// camara (z, cx, cy)
const FC = (z, lx = 540, dy = 0) => [z, lx, FACEY() + dy];
const CAMK = [[0, 1.0, 540, 960], [T.slateA - 0.4, 1.38, 540, 1160],
  [T.slateEnd, 1.0, 540, 960], [T.hookA, 1.0, 540, 1000], [T.l2A - 0.3, 1.12, 540, 1030], [T.l2A, ...FC(1.5)], [T.hairA + 0.4, ...FC(2.0, 540, -30)], [T.l3A - 0.2, ...FC(1.45)], [T.makeA - 0.1, ...FC(2.5, 540, -10)], [T.l4A - 0.2, ...FC(1.5)],
  [T.collarA - 0.2, ...FC(1.9, 540, 150)], [T.collarA + 1.8, 1.0, 540, 1000], [T.l5A, 1.0, 540, 980], [T.l5A + 2.2, 1.12, 540, 960], [T.willA, 1.0, 540, 980], [T.l6A, 1.12, 520, 960], [T.l7A, 1.0, 540, 980], [T.l7A + 3.5, 1.15, 420, 940],
  [T.nightA, 1.0, 540, 960], [T.bedA - 0.3, 1.45, 280, 1020], [T.bedA, 1.0, 540, 1250], [T.intrA - 0.3, 1.25, 700, 1300], [T.flameA, 1.5, 840, 1400], [T.l9A, 1.25, 540, 1380], [T.l10A, 1.55, 300, 1380], [T.doorA, 1.1, 640, 1300], [T.l11A, 1.3, 620, 1360],
  [T.l12A, 1.0, 400, 1100], [T.l12A + 2.2, 1.15, 560, 1300], [T.ashA, 1.55, 300, 1120], [T.ambA, 1.0, 540, 1100], [T.explA - 0.4, 1.05, 640, 1000], [T.explA + 0.6, 1.2, 760, 900], [T.mA, 1.1, 800, 820], [w('l14', 'regresado') - 0.9, 1.25, 820, 800], [w('l14', 'había') - 0.1, ...FC(1.6, 190)], [T.vote - 0.2, ...FC(1.9, 190)], [DUR, 1.0, 540, 960]];
function camAt(t) {
  let i = 0; while (i < CAMK.length - 1 && CAMK[i + 1][0] <= t) i++; const a = CAMK[i], b = CAMK[Math.min(i + 1, CAMK.length - 1)]; const u = smooth((t - a[0]) / Math.max(1e-3, b[0] - a[0]));
  const shake = win(t, T.explA - 0.02, T.explA + 1.6, 0.02, 0.8) * 22 + win(t, T.flameA, T.vote, 0.5, 0.5) * 1.6 + win(t, T.bigA, T.l12A, 0.3, 0.4) * 5 + win(t, T.slateA + 0.55, T.slateA + 1.1, 0.02, 0.4) * 8 + win(t, T.mBigA - 0.1, T.mBigA + 0.6, 0.02, 0.3) * 8;
  return { z: lerp(a[1], b[1], u) * (1 + 0.01 * Math.sin(t * 0.7)), x: lerp(a[2], b[2], u) + Math.sin(t * 61) * shake * 0.6, y: lerp(a[3], b[3], u) + Math.cos(t * 53) * shake * 0.6 };
}
const T_INS2 = [[T.calA, T.calA + 1.5, (u) => `<ellipse cx="540" cy="780" rx="380" ry="380" fill="url(#fGlow)" opacity="0.55"/><g transform="translate(540,740) rotate(${f(-14 + 6 * Math.sin(u * 6))}) scale(2.9)">${TOOLS.calendar22(u)}</g>${insLabel('TRES MESES DESPUÉS', '#ffe2a0', 1450)}`],
  [T.boardA, T.l2A - 0.1, boardIns], [T.airA, T.airA + 2.6, airportIns], [T.l10A + 0.0, T.l10A + 1.9, smokeAlarmIns]];
const insAll2 = (t) => T_INS2.map(([a, b, fn]) => wrapIns(t, a, b, fn)).join('');

const flash25 = (t) => Math.max(0, 1 - Math.abs(t - T.explA) / 0.16) * 0.95 + Math.max(0, 1 - Math.abs(t - (T.slateA + 0.55)) / 0.12) * 0.0 + Math.max(0, 1 - Math.abs(t - T.mBigA) / 0.1) * 0.22;
const exploT = (t) => (t >= T.explA ? t - T.explA : -1);
const mK = (t) => clamp((t - T.mA) / 1.8);

function frame(t) {
  const cam = camAt(t), sc = sceneAt(t); CURPLATE = platePng.dark;
  const lazyLx = { room: 540, date: 0, street0: 0, bed: 540, street1: 0, ash: 0, amb: 190 }[sc];
  const showLazy = sc === 'room' || sc === 'bed' || sc === 'street1' || sc === 'amb';
  const sleepNow = sc === 'bed' && t < T.l9A + 0.4;
  const weak = sc === 'bed' && t >= T.l9A + 0.4 || (sc === 'amb' && t < T.mA);
  const scaredYaw = (sc === 'amb' && t >= T.mA - 0.5 && t < w('l14', 'había') - 0.3) ? -0.5 : null;
  let lzInner = showLazy ? lazySvg(t, { sleep: sleepNow, weak: weak && sc === 'bed', yaw: (sc === 'amb' && t >= T.explA && t < w('l14', 'había')) ? -0.5 : undefined }) : '';
  const shadow = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="22" fill="#000" opacity="0.32"/>`;
  const s2 = 939 / 911; let fg = '', bg = '';
  // ---------- escenas ----------
  if (sc === 'garage') { bg = garageBg(t); fg = garageFg(t); }
  else if (sc === 'slate') { bg = '<rect width="1080" height="1920" fill="#000"/>'; }
  else if (sc === 'room' || sc === 'date') {
    bg = `<image href="${sc === 'room' ? platePng.home : platePng.roof}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/>`;
    if (t >= T.hookA && t < T.l2A) { const pl = 0.5 + 0.5 * Math.sin(t * 7), pk = clamp((t - T.boardA) / 0.8) * 0.18; bg += `<rect width="${W}" height="${H}" fill="${Math.sin(t * 7) > 0 ? '#ff2a3a' : '#2a6aff'}" opacity="${(pk * pl).toFixed(3)}"/>`; }
    if (sc === 'room') {
      const lx = (t >= T.willA && t < T.l7A) ? 330 : 540; const ls = LS;
      fg += shadow(lx, LY, 300 * ls);
      if (t >= T.willA && t < T.l7A) { const a = clamp((t - T.willA) / 1.0); fg += `<ellipse cx="${lx}" cy="1200" rx="${f(520 * a)}" ry="${f(560 * a)}" fill="url(#glowW)" opacity="${(0.28 * smooth(clamp((t - T.l6A) / 0.8)) * a).toFixed(2)}"/>`; }
      fg += `<g transform="${standT(lx)}"><use href="#lzSrc"/></g>`;
      if (t >= T.willA) { const k = ease((t - T.willA) / 0.9), wx = lerp(1350, 730, k), talk = MOUTHW('Y', t); const bodyW = drawWill({ mood: talk > 0.1 ? 'calm' : 'worry', t, part: 'body', mouthOpen: talk, hands: 'none', blink: blinkOf(t, 0.9) }); fg += `${shadow(wx, LY, 230 * s2)}<g transform="translate(${f(wx)},${f(LY - 774 * s2)}) scale(${f4(s2)})">${bodyW}</g>`; }
    } else {
      const sm = MS, mx = 330, dx = 745; const talkM = MOUTHW('M', t);
      const bodyM = drawMariFront({ mood: 'happy', t, part: 'body', ph: 0, amp: 0, mouthOpen: talkM, blink: blinkOf(t, 1.3), armL: { x: -150, y: 520 }, armR: { x: 150, y: 520 }, bob: Math.sin(t * 1.9) * 2, roll: 0, hands: 'none', look: 0 });
      const bodyD = drawDustin({ mood: 'happy', t, part: 'body', mouthOpen: 0, hands: 'none', blink: blinkOf(t, 0.7) });
      fg += `${shadow(mx, LY, 190)}<g transform="translate(${f(mx)},${f(LY - MFEET * sm)}) scale(${f4(sm)})">${bodyM}</g>${shadow(dx, LY, 230)}<g transform="translate(${f(dx)},${f(LY - 790 * s2)}) scale(${f4(s2)})">${bodyD}</g>`;
      const hk = clamp((t - T.l5A - 0.2) / 0.5); fg += Array.from({ length: 7 }, (_, i) => { const age = (t * 0.35 + i / 7) % 1; return `<path d="M0,16 C-30,-6 -20,-30 0,-14 C20,-30 30,-6 0,16Z" transform="translate(${f(550 + Math.sin(t * 1.5 + i * 2) * 60 + (i - 3) * 14)},${f(900 - age * 420)}) scale(${f(0.9 + rnd(i) * 0.9)})" fill="#ff5a8a" opacity="${(0.8 * Math.sin(age * Math.PI) * hk).toFixed(2)}"/>`; }).join('');
    }
  } else if (sc === 'street0' || sc === 'street1' || sc === 'ash' || sc === 'amb') {
    const hs = sc === 'street0' ? 0 : sc === 'street1' ? 1 : 2; const hfk = sc === 'street1' ? clamp(0.55 + 0.45 * clamp((t - T.l12A) / 1.5)) : 1;
    const ex = exploT(t); const mk = sc === 'amb' ? mK(t) : 0;
    bg = streetBase(t, hs, sc === 'street0' ? 0 : hfk) + (sc === 'amb' ? buildingSvg(t, ex, mk) : '');
    if (sc === 'street0') bg += `<ellipse cx="280" cy="1010" rx="260" ry="120" fill="#ffd98a" opacity="${t > T.nightA + 3 ? 0.0 : 0.12}"/>`;
    if (sc === 'amb') {
      bg += ambulanceSvg(t) + `<rect width="${W}" height="${H}" fill="${Math.sin(t * 9) > 0 ? '#ff2a3a' : '#2a6aff'}" opacity="0.07"/>`;
      fg += shadow(190, LY, 300 * LS) + `<g transform="${standT(190)}"><use href="#lzSrc"/></g>`;
      const bl = `<g transform="${standT(190)}"><path d="M470,468 C430,480 360,500 336,560 C316,660 330,820 316,930 C350,960 400,940 440,960 C490,985 540,945 580,962 C630,975 680,945 712,930 C700,820 712,660 690,560 C664,500 596,480 556,468 C530,500 496,500 470,468Z" fill="url(#foilG)" stroke="#6a7080" stroke-width="5" stroke-linejoin="round"/><path d="M360,560 C380,700 372,820 380,930 M440,520 C450,700 440,840 450,950 M600,520 C590,700 600,840 590,955 M670,560 C650,700 660,820 650,925" stroke="#7a8090" stroke-width="4" fill="none" opacity="0.5"/></g>`;
      fg += bl;
      const talkP = 0; if (t < w('l14', 'había') - 0.3) { const bodyP = paramedic({ mood: 'calm', t, part: 'body', mouthOpen: talkP, hands: 'none', blink: blinkOf(t, 0.5) }); fg += `${shadow(420, LY, 220)}<g transform="translate(420,${f(LY - 790 * s2)}) scale(${f4(s2 * 0.96)})">${bodyP}</g>`; }
    }
    if (sc === 'street1') {
      // el bombero sale por la puerta de la casa cargando a Lazy
      const k = smooth((t - T.l12A) / 3.0), fx = lerp(390, 640, k), fy = LY;
      const bodyF = drawFire({ mood: 'serious', t, part: 'body', mouthOpen: 0, hands: 'none', blink: blinkOf(t, 0.3) });
      fg += `${shadow(fx, fy, 230)}<g transform="translate(${f(fx)},${f(fy - 790 * s2)}) scale(${f4(s2)})">${bodyF}</g>`;
      fg += `<g transform="translate(${f(fx - 20)},${f(fy - 560)}) rotate(-78) scale(${f4(LS * 0.9)}) translate(-512,${-f((LTOP + LBX) / 2)})"><use href="#lzSrc"/></g>`;
      fg += `<path d="M${f(fx - 150)},${f(fy - 480)} C${f(fx - 60)},${f(fy - 430)} ${f(fx + 80)},${f(fy - 430)} ${f(fx + 150)},${f(fy - 500)} L${f(fx + 140)},${f(fy - 440)} C${f(fx + 60)},${f(fy - 380)} ${f(fx - 70)},${f(fy - 380)} ${f(fx - 150)},${f(fy - 430)}Z" fill="#d2a424" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>`;
      fg += smoke(t, fx - 60, fy - 200, 5, 0.5, 300, 500, 21);
    }
    if (sc === 'ash') { fg += `<ellipse cx="560" cy="1400" rx="600" ry="260" fill="url(#glowO)" opacity="${(0.12 + 0.05 * Math.sin(t * 3)).toFixed(2)}"/>`; }
  } else if (sc === 'bed') {
    bg = bedBg(t);
    const bx = 560, by = 1478, lsb = LS * 0.86; const hurt = t >= T.l9A + 2.2;
    const doorEnter = clamp((t - T.doorA) / 1.4), lift = clamp((t - (T.l11A + 1.6)) / 0.9);
    const ffx = lerp(doorX + 260, 520, smooth(doorEnter)) + lift * 200;
    fg += `<g transform="translate(${bx},${by - lift * 0}) rotate(-90) scale(${f4(lsb)}) translate(-512,${-f((LTOP + LBX) / 2)})" ${lift > 0.5 ? 'visibility="hidden" opacity="0"' : ''}><use href="#lzSrc"/></g>`;
    fg += `<path d="M430,1430 C520,1400 760,1400 1000,1430 L1010,1590 C800,1620 520,1620 420,1590 C390,1540 390,1470 430,1430Z" fill="#6a4a98" stroke="#0a0614" stroke-width="7" stroke-linejoin="round" opacity="1"/><path d="M520,1430 C500,1500 520,1560 540,1600 M700,1420 C690,1500 700,1570 720,1610 M860,1424 C850,1500 860,1570 880,1610" stroke="#3a2a60" stroke-width="5" fill="none" opacity="${0.6}"/>`;
    fg += intruder(t);
    if (t >= T.doorA) { const bodyF = drawFire({ mood: t >= T.l11A ? 'serious' : 'worry', t, part: 'body', mouthOpen: MOUTHW('Q', t), hands: 'none', blink: blinkOf(t, 0.3) });
      fg += `${shadow(ffx, LY, 230)}<g transform="translate(${f(ffx)},${f(LY - 790 * s2)}) scale(${f4(s2)})">${bodyF}</g>`;
      if (lift > 0.5) fg += `<g transform="translate(${f(ffx - 40)},${f(LY - 560)}) rotate(-78) scale(${f4(LS * 0.9)}) translate(-512,${-f((LTOP + LBX) / 2)})" ><use href="#lzSrc"/></g><path d="M${f(ffx - 150)},${f(LY - 480)} C${f(ffx - 60)},${f(LY - 430)} ${f(ffx + 80)},${f(LY - 430)} ${f(ffx + 150)},${f(LY - 500)} L${f(ffx + 140)},${f(LY - 440)} C${f(ffx + 60)},${f(LY - 380)} ${f(ffx - 70)},${f(LY - 380)} ${f(ffx - 150)},${f(LY - 430)}Z" fill="#d2a424" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>`; }
    fg += bedFx(t);
  }
  // ---------- ensamblar ----------
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const bgG = `<g transform="${par(0.85)}">${bg}</g>`;
  const worldInner = `${bgG}<g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${fg}</g>`;
  const tr = transitionAt(t); const world0 = tr.on ? `<g opacity="1" transform="translate(540,960) scale(${tr.sc}) translate(-540,-960)">${worldInner}</g><rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const dark = sc === 'garage' || sc === 'bed' || sc === 'street0' || sc === 'amb' || sc === 'ash';
  const vk = dark ? 0.7 : 0.3;
  const vignette = `<defs><radialGradient id="vgn" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05000a" stop-opacity="${vk}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vgn)"/>`;
  const stamps = monthStamp25(t, T.mes1, 'MES 1', 'LA POLICÍA INVESTIGA', '#ffe14d') + monthStamp25(t, T.mes2, 'MES 2', 'EL CERCO SE CIERRA', '#ff9ac8') + monthStamp25(t, T.mes3, 'MES 3', 'M SIGUE SIN APARECER', '#9ae8c8');
  const burst = (t >= T.hairA - 0.1 && t < T.hairA + 0.8) ? SPK(t, 18, 150, 300, 780, 700, 1 - (t - T.hairA) / 0.9) : (t >= T.makeA - 0.1 && t < T.makeA + 0.8) ? SPK(t, 18, 200, 400, 680, 500, 1 - (t - T.makeA) / 0.9) : (t >= T.collarA - 0.1 && t < T.collarA + 0.8) ? SPK(t, 18, 200, 500, 680, 500, 1 - (t - T.collarA) / 0.9) : '';
  const fl = flash25(t);
  const alarm = (t >= T.l10A && t < T.l11A - 0.6 && !(t >= T.l10A && t < T.l10A + 1.9)) ? alarmDet(t, 1) : '';
  const redWash = (sc === 'bed' && t > T.bigA) ? `<rect width="${W}" height="${H}" fill="#ff2a0a" opacity="${(0.08 * Math.abs(Math.sin(t * 5))).toFixed(3)}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${(lookAt(t).night ? skinLight(ALLDEFS).replace(/(<linearGradient id="(zBlk|zBlk2|zRib)"[^>]*>)(.*?)(<\/linearGradient>)/gs, (m, a, id, b, c) => a + PJST[id] + c) : skinLight(ALLDEFS))}${MDEFS}${FDEFS}${DEFS25}<defs><g id="lzSrc">${lzInner}</g></defs>
    ${t >= T.slateA && t < T.slateEnd ? slateIntro(t - T.slateA) : world0}${vignette}${redWash}${alarm}${burst}
    ${stamps}${insAll2(t)}${t < T.vote ? captions(t) : ''}${t >= T.vote ? endCard(t) : ''}<rect width="${W}" height="${H}" fill="#fff" opacity="${fl.toFixed(3)}"/>
    <image href="${grainPng}" width="${W}" height="${H}"/></svg>`;
  return new Resvg(svg, ropt).render().asPng();
}
if (process.argv[2] === 'preview') {
  for (const s of process.argv.slice(3)) writeFileSync(path.join(B, `p_${s}.png`), frame(parseFloat(s)));
  console.log('preview ok', 'DUR', DUR.toFixed(2), 'frames', Math.round(DUR * FPS));
} else {
  const a0 = parseInt(process.argv[2] ?? '0'), total = Math.round(DUR * FPS), a1 = process.argv[3] && parseInt(process.argv[3]) >= 0 ? Math.min(parseInt(process.argv[3]), total) : total;
  const out = process.argv[4] || path.join(B, 'video_mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-g', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a0; i < a1; i++) { if (!ff.stdin.write(frame(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r)); if ((i - a0) % 60 === 0) console.log('frame', i, '/', a1); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('listo', out);
}
