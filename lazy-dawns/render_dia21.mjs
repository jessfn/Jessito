// Lazy Dawns - DIA 21: "Ella borro el video... pero ya lo habian visto" (comentarios, taller de Vero, vestido rojo oscuro, comentario anonimo, voto zapatillas o unas). Todo 2D.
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
import { applyFinalFace, resetFace, applyDay16Face, applyDay18Face, applyFaceD } from './face_final.mjs';
import { renderCharacter, defaultPose as defPose2, ik2, SK as SK2, ALLDEFS, NAILS, applyBody } from './rig2d/character.mjs';
import { MDEFS } from './rig2d/m_character.mjs'; import { drawVero, ICON21 } from './chars21.mjs';
import { makeDirector } from './director_d21.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const B = path.join(here, 'build/dia21');

const W = 1080, H = 1920, FPS = 60;
const FDIR = path.join(here, '../assets/fonts/');
const ropt = { font: { fontFiles: ['Anton-Regular.ttf', 'Bungee-Regular.ttf', 'Righteous-Regular.ttf'].map((f) => FDIR + f), loadSystemFonts: true, defaultFontFamily: 'Inter' } };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const pop = (t, t0, d = 0.35) => { const x = (t - t0) / d; if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const win = (t, a, b, fi = 0.25, fo = 0.25) => clamp((t - a) / fi) * clamp((b - t) / fo);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const OUT = '#12090a'; const f = (n) => Math.round(n * 10) / 10;

const imgCache = new Map();
const obj3 = (name, u, cx, cy, w, h = w) => { const i = Math.min(OBJN[name] - 1, Math.max(0, Math.round(clamp(u) * (OBJN[name] - 1)))); const key = name + i; if (!imgCache.has(key)) imgCache.set(key, 'data:image/png;base64,' + readFileSync(path.join(here, 'plates3d/obj', OBJF[name], 'f' + String(i).padStart(3, '0') + '.png')).toString('base64')); if (name === 'title' || name === 'slate10') return `<image href="${imgCache.get(key)}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"/>`; return `<defs><radialGradient id="mk${name}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff"/><stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mm${name}" maskUnits="userSpaceOnUse" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="url(#mk${name})"/></mask></defs><image href="${imgCache.get(key)}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" mask="url(#mm${name})"/>`; };
const nm = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9]/g, '');
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };





// ---------------- guion con tiempos ----------------
const DATA = JSON.parse(readFileSync(path.join(B, 'lines.json'), 'utf8'));
const L = Object.fromEntries(DATA.lines.map((l) => [l.id, l]));
const DUR = DATA.total;
const w = (id, word, n = 0) => { const r = L[id].words.filter((x) => nm(x[0]) === nm(word))[n]; if (!r) throw new Error('palabra no encontrada ' + id + ' ' + word); return r[1]; };
const T = { SIGN: 1,
  slateA: L.i2.end + 0.2, hookA: L.l1.start, notifA: L.l2.start - 0.1, l3A: L.l3.start, delA: w('l4', 'borre') - 0.3, repostA: w('l4', 'visto') - 0.1, l5A: L.l5.start, l6A: L.l6.start,
  travelA: L.l6.end + 0.15, tallerA: L.l7.start - 0.5, measureA: w('l7', 'medidas') - 0.45, velvetA: w('l7', 'terciopelo') - 0.45, cutA: w('l8', 'Cortaron') - 0.45, sewA: w('l8', 'cosieron') - 0.45, beltA: w('l9', 'Cinturon') - 0.45, trimA: w('l9', 'ribete') - 0.45,
  dressA: L.l10.start - 1.15, l10A: L.l10.start, photoA: L.l11.start, anonA: w('l11', 'distinto') - 0.3, l12A: L.l12.start, willA: L.l13.start - 0.9, l14A: L.l14.start,
  vote: w('l14', 'Que') - 0.1, optA: w('l14', 'Zapatillas'), optB: w('l14', 'uñas'), cta1: w('l15', 'Comenta'), cta2: w('l15', 'comparte'), cta3: w('l15', 'sigueme'),
};
T.slateEnd = T.slateA + 3.7; T.homeA = T.hookA; T.closeA = 9999; T.openA = 9999; T.walks = [[0, 0.01]]; T.mirrorA = 9999;
T.scenes = [T.slateEnd, T.hookA, T.notifA, T.l3A, T.delA, T.l5A, T.travelA, T.measureA, T.velvetA, T.cutA, T.sewA, T.beltA, T.trimA, T.dressA, T.photoA, T.anonA, T.willA, T.vote];
const OBJN = {};
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
const pose = makeDirector({ L, T, DUR });
const FULL = JSON.parse(JSON.stringify(LOOK));

const b64 = (buf) => 'data:image/png;base64,' + Buffer.from(buf).toString('base64');
const grainPng = b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.42"/></filter><rect width="${W}" height="${H}" filter="url(#g)" opacity="0.28"/></svg>`, ropt).render().asPng());
const charDefs = defs('e3d');
const PL = (n) => b64(readFileSync(path.join(here, 'plates2d', n + '.png')));
const platePng = { home: PL('home21'), taller: PL('taller21'), roof: PL('roof21') };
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
const T_INS_RAW = [[T.measureA, 'tape21', 'TOMA DE MEDIDAS', '#ffe2a0'], [T.velvetA, 'velvet21', 'TERCIOPELO ROJO OSCURO', '#ff9ab0'], [T.cutA, 'scissors21', 'CORTE DEL PATRÓN', '#a5e4ff'], [T.sewA, 'machine21', 'COSTURA', '#ffc8e4'], [T.beltA, 'belt21', 'CINTURÓN DORADO', '#ffe2a0'], [T.trimA, 'trim21', 'RIBETE EN LAS MANGAS', '#ffe2a0']];
const T_INS = T_INS_RAW.map(([a, k, l, c], i) => { const nxt = i < T_INS_RAW.length - 1 ? T_INS_RAW[i + 1][0] - 0.05 : 1e9; return [a, Math.min(a + 1.25, nxt, T.dressA - 0.1), k, l, c]; });
const insAll = (t) => T_INS.map(([a, b, k, l, c]) => ins18(t, a, b, k, l, c)).join('');

const mCache = new Map();
function inkWidth(str, fs) { const key = fs.toFixed(1) + '|' + str; if (mCache.has(key)) return mCache.get(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="${Math.ceil(fs * 2)}"><text x="40" y="${fs * 1.3}" font-family="Anton" font-size="${fs}" letter-spacing="2" stroke="#000" stroke-width="16" stroke-linejoin="round" paint-order="stroke" fill="#fff">${str}</text></svg>`;
  const im = new Resvg(svg, ropt).render(), px = im.pixels, wd = im.width, ht = im.height; let lo = wd, hi = 0;
  for (let y = 0; y < ht; y += 2) for (let x = 0; x < wd; x++) if (px[(y * wd + x) * 4 + 3] > 20) { if (x < lo) lo = x; if (x > hi) hi = x; }
  const r = Math.max(0, hi - lo); mCache.set(key, r); return r; }
const SAFE_W = 920;
const fitFs = (txt, maxW, fs0) => { let fs = fs0, wd = inkWidth(esc(txt), fs); if (wd > maxW) fs = Math.max(26, Math.floor(fs * maxW / wd)); return fs; };
const SPEAK = { N: { col: '#ffe14d', name: null }, S: { col: '#ffb8d0', name: 'DOÑA SUSAN' }, Y: { col: '#7dd3fc', name: 'WILL' }, D: { col: '#ff5a6a', name: 'M' }, V: { col: '#ff9ad0', name: 'VERO' }, M: { col: '#c9b7ff', name: 'MARI' }, T: { col: '#9ad0ff', name: 'NOTICIAS' }, Q: { col: '#9ad0ff', name: 'POLICÍA' } };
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
function endCard(t) {
  const k = clamp((t - T.vote) / 0.6); if (k <= 0) return '';
  const bounce = Math.sin(t * 2) * 0.5;
  let s = `<defs><radialGradient id="ecg" cx="0.5" cy="0.42" r="0.8"><stop offset="0" stop-color="#1a1440"/><stop offset="1" stop-color="#05040c"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ecg)" opacity="${k}"/>${[...Array(26)].map((_, i) => `<circle cx="${f((i * 197 + 40 * Math.sin(t * 0.6 + i)) % W)}" cy="${f(((i * 311) - t * (14 + i % 5 * 5)) % H + (((i * 311) - t * (14 + i % 5 * 5)) % H < 0 ? H : 0))}" r="${1.5 + (i % 3)}" fill="#bfeaff" opacity="${((0.25 + 0.3 * Math.sin(t * 2 + i)) * k).toFixed(2)}"/>`).join('')}<path d="M0,${H} L${W},${H} L${W},1500 Q540,${f(1420 + 20 * bounce)} 0,1500Z" fill="#0a0814" opacity="${k}"/><text x="540" y="${690 - 24 * (1 - ease(k))}" font-family="Anton" font-size="74" text-anchor="middle" fill="#fff" stroke="${OUT}" stroke-width="14" paint-order="stroke" opacity="${k}">¿QUÉ ARREGLAMOS</text><text x="540" y="${776 - 24 * (1 - ease(k))}" font-family="Anton" font-size="74" text-anchor="middle" fill="#fff" stroke="${OUT}" stroke-width="14" paint-order="stroke" opacity="${k}">MAÑANA?</text>`;
  const a = pop(t, T.optA, 0.35), b = pop(t, T.optB, 0.35);
  if (a > 0) s += pill(960, '#ff4d8d', '', '#fff', 'ZAPATILLAS', 'A · ARREGLAR LAS ZAPATILLAS', a);
  if (b > 0) s += pill(1136, '#a78bfa', '', OUT, 'UNAS', 'B · ARREGLAR LAS UÑAS', b);
  const c1 = pop(t, T.cta1, 0.3), c2 = pop(t, T.cta2, 0.3), c3 = pop(t, T.cta3, 0.3);
  const chat = `<path d="M-352,-18 h60 a10,10 0 0 1 10,10 v22 a10,10 0 0 1 -10,10 h-34 l-16,14 v-14 h-10 a10,10 0 0 1 -10,-10 v-22 a10,10 0 0 1 10,-10Z" fill="#fff" stroke="${OUT}" stroke-width="5" transform="translate(0,-4)"/>`;
  const share = `<g transform="translate(-338,0)"><circle r="32" fill="#1fd0a0" stroke="${OUT}" stroke-width="5"/><circle cx="-11" cy="0" r="6.5" fill="#fff"/><circle cx="10" cy="-12" r="6.5" fill="#fff"/><circle cx="10" cy="12" r="6.5" fill="#fff"/><path d="M-11,0 L10,-12 M-11,0 L10,12" stroke="#fff" stroke-width="3.6"/></g>`;
  const fol = `<circle cx="-338" cy="0" r="30" fill="#ff4d8d" stroke="${OUT}" stroke-width="5"/><path d="M-338,-14 v28 M-352,0 h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  if (c1 > 0) s += cta(1330, '#ffe14d', chat, 'COMENTA TU ELECCIÓN', c1);
  if (c2 > 0) s += cta(1440, '#7dffcf', share, 'COMPARTE ESTE VIDEO', c2 * (1 + 0.04 * Math.sin(t * 8) * clamp((t - T.cta2) / 0.6)));
  if (c3 > 0) s += cta(1550, '#fff', fol, 'SÍGUEME PARA EL DÍA 22', c3);
  const ex = clamp((t - T.cta2) / 0.5); if (ex > 0) { const pu = 1 + 0.06 * Math.sin(t * 7);
    s += `<g opacity="${ex.toFixed(2)}">${[0, 1, 2].map((i) => { const ph = ((t * 0.7 + i / 3) % 1); return `<circle cx="540" cy="1770" r="${f(80 + ph * 150)}" fill="none" stroke="#7dffcf" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.7 * (1 - ph)).toFixed(2)}"/>`; }).join('')}
      ${Array.from({ length: 14 }, (_, i) => { const age = (t * (0.25 + (i % 4) * 0.06) + rnd(i + 3)) % 1, x = 90 + rnd(i + 9) * 900, y = 1900 - age * 420; return i % 2 ? `<path d="M0,6 C-18,-10 -10,-24 0,-12 C10,-24 18,-10 0,6Z" transform="translate(${f(x)},${f(y)}) scale(${f(1.1 + rnd(i) * 0.8)})" fill="#ff5a8a" opacity="${(0.8 * (1 - age)).toFixed(2)}"/>` : `<path d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" transform="translate(${f(x)},${f(y)}) scale(${f(0.8 + rnd(i) * 0.7)})" fill="#fff6c8" opacity="${(0.9 * (1 - age)).toFixed(2)}"/>`; }).join('')}
      <g transform="translate(540,1770) scale(${pu.toFixed(3)})"><circle r="74" fill="#1fd0a0" stroke="${OUT}" stroke-width="8"/><circle r="74" fill="#fff" opacity="0.12" cx="-12" cy="-14"/><circle cx="-26" cy="0" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="24" cy="-26" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="24" cy="26" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><path d="M-16,-4 L16,-22 M-16,4 L16,22" stroke="#fff" stroke-width="7"/></g></g>`; }
  return s;
}
const redEyes = (t) => { const o = 0.5 + 0.5 * Math.sin(t * 2.2), bl = (t % 3.1) < 0.14 ? 0.1 : 1; return [-1, 1].map((s) => `<g transform="translate(${540 + s * 130},300)"><ellipse cx="0" cy="0" rx="110" ry="${f(56 * bl)}" fill="url(#fGlow)" opacity="${(0.5 + 0.3 * o).toFixed(2)}"/><path d="M-52,0 Q0,${f(-34 * bl)} 52,0 Q0,${f(30 * bl)} -52,0Z" fill="#ff2a3a"/><ellipse cx="0" cy="0" rx="7" ry="${f(24 * bl)}" fill="#12040a"/></g>`).join(''); };
function slateIntro(t) { const END = 3.7; if (t < 0 || t > END) return ''; const ex = ease(clamp((t - 2.9) / 0.8)); const k = 1 - ex; const clap = t < 0.55 ? 1 - ease(t / 0.55) : t < 0.7 ? 0 : 0;
  const ang = t < 0.45 ? -34 * (1 - ease(t / 0.45)) - 0 : (t < 0.62 ? -34 * (1 - ease(t / 0.45)) : 0); const flash = clamp((t - 0.55) / 0.06) * (1 - clamp((t - 0.62) / 0.3));
  const rays = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283 + t * 0.15; return `<path d="M540,760 L${f(540 + Math.cos(a) * 1500)},${f(760 + Math.sin(a) * 1500)} L${f(540 + Math.cos(a + 0.11) * 1500)},${f(760 + Math.sin(a + 0.11) * 1500)}Z" fill="#ff8a3a" opacity="${(0.07 + 0.04 * Math.sin(t * 2 + i)).toFixed(3)}"/>`; }).join('');
  const emb = Array.from({ length: 60 }, (_, i) => { const age = (t * (0.12 + (i % 5) * 0.04) + rnd(i)) % 1; return `<circle cx="${f(rnd(i + 3) * W + Math.sin(t * 2 + i) * 24)}" cy="${f(H - age * (H + 100))}" r="${(1.5 + rnd(i + 9) * 3).toFixed(1)}" fill="${i % 3 ? '#ffb84a' : '#ff5a2a'}" opacity="${((1 - age) * 0.9).toFixed(2)}"/>`; }).join('');
  const tl = ['ELLA BORRÓ EL VIDEO', 'PERO YA LO HABÍAN VISTO']; const fs = Math.min(...tl.map((l) => { const w0 = measure(l, 64, 400, 'Righteous'); return w0 > 590 ? Math.floor(64 * 590 / w0) : 64; }));

  const aur = [0, 1, 2].map((j) => { let top = '', bot = ''; for (let i = 0; i <= 12; i++) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); top += (i ? 'L' : 'M') + f(x) + ',' + f(y - 110 - 40 * Math.sin(t * 0.6 + i + j)); } for (let i = 12; i >= 0; i--) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); bot += 'L' + f(x) + ',' + f(y + 130 + 40 * Math.cos(t * 0.7 + i + j)); } return `<path d="${top}${bot}Z" fill="url(#au${j})" filter="url(#sl30)" opacity="${(0.6 + 0.2 * Math.sin(t + j)).toFixed(2)}"/>`; }).join('');
  const cos = Array.from({ length: 16 }, (_, i) => { const age = (t * (0.07 + (i % 4) * 0.025) + rnd(i + 21)) % 1, x = rnd(i + 4) * W + Math.sin(t * 1.2 + i) * 30, y = H + 80 - age * (H + 160), rot = f(t * 40 * (i % 2 ? 1 : -1) + i * 40), c = ['#ff7ab6', '#ffd98a', '#b07aff', '#7ae8e0'][i % 4], o = (0.5 * Math.sin(age * Math.PI)).toFixed(2);
    const g = i % 3 === 0 ? `<rect x="-9" y="0" width="18" height="40" rx="4" fill="${c}"/><path d="M-8,0 L8,0 L5,-22 L-5,-26Z" fill="#fff"/>` : i % 3 === 1 ? `<circle r="24" fill="${c}"/><circle r="14" fill="#fff" opacity="0.5"/>` : `<rect x="-4" y="-10" width="8" height="52" rx="4" fill="${c}"/><path d="M-12,-10 Q0,-48 12,-10Z" fill="#fff"/>`;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot}) scale(${f(0.9 + 0.6 * rnd(i + 8))})" opacity="${o}">${g}</g>`; }).join('');
  const bok = Array.from({ length: 22 }, (_, i) => `<circle cx="${f(rnd(i + 31) * W + Math.sin(t * 0.7 + i) * 40)}" cy="${f(rnd(i + 41) * H + Math.cos(t * 0.5 + i) * 50)}" r="${f(18 + rnd(i + 51) * 50)}" fill="${['#ffd0e8', '#d8c0ff', '#bff3ff'][i % 3]}" opacity="${(0.07 + 0.06 * Math.sin(t * 1.5 + i)).toFixed(3)}"/>`).join('');
    const STARS = Array.from({ length: 70 }, (_, i) => `<circle cx="${f(rnd(i + 3) * W)}" cy="${f(rnd(i + 8) * H * 0.75)}" r="${f(1 + rnd(i + 14) * 2.2)}" fill="#fff" opacity="${(0.25 + 0.5 * Math.abs(Math.sin(t * (0.8 + rnd(i) * 1.5) + i))).toFixed(2)}"/>`).join('');
  const CURLS = Array.from({ length: 6 }, (_, j) => { let d = ''; for (let i = 0; i < 34; i++) { const r = 4 + i * 2.7, an = i * 0.46; d += (i ? 'L' : 'M') + f(Math.cos(an) * r) + ',' + f(Math.sin(an) * r); } return `<g transform="translate(${f(rnd(j + 60) * W)},${f(300 + rnd(j + 70) * 1300 + Math.sin(t * 0.5 + j) * 50)}) rotate(${f(t * (14 + j * 4) * (j % 2 ? 1 : -1))}) scale(${f(1.1 + rnd(j + 80) * 1.2)})" opacity="${(0.25 + 0.2 * Math.sin(t + j)).toFixed(2)}"><path d="${d}" stroke="#ffcf7a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6dd" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/></g>`; }).join('');
  const FOG = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${f(((i * 210 + t * 26 * (1 + i % 3)) % 1500) - 220)}" cy="${f(1100 + (i % 5) * 150)}" rx="360" ry="80" fill="url(#fogG)" opacity="0.8"/>`).join('');
  const FLY = Array.from({ length: 26 }, (_, i) => { const x = rnd(i + 90) * W + Math.sin(t * 0.9 + i * 1.7) * 60, y = 900 + rnd(i + 99) * 900 + Math.cos(t * 0.7 + i) * 50, o = (0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.1))).toFixed(2); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + rnd(i + 5) * 3)}" fill="#e8ff9a" opacity="${o}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(16 + rnd(i + 7) * 10)}" fill="#e8ff9a" opacity="${(o * 0.2).toFixed(2)}"/>`; }).join('');
const bgNew = `<defs><linearGradient id="slBg21" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12041c"/><stop offset="0.55" stop-color="#3a0a3c"/><stop offset="1" stop-color="#0b0614"/></linearGradient><radialGradient id="pkG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff5aa8" stop-opacity="0.55"/><stop offset="1" stop-color="#ff5aa8" stop-opacity="0"/></radialGradient></defs><g><rect width="${W}" height="${H}" fill="url(#slBg21)"/><ellipse cx="540" cy="1000" rx="700" ry="700" fill="url(#pkG)"/>
  ${[0, 1, 2, 3].map((i) => { const ph = ((t * 0.4 + i / 4) % 1); return `<circle cx="540" cy="1000" r="${f(80 + ph * 900)}" fill="none" stroke="#ff7ac0" stroke-width="${f(10 * (1 - ph) + 2)}" opacity="${(0.5 * (1 - ph)).toFixed(2)}"/>`; }).join('')}
  ${Array.from({ length: 18 }, (_, i) => { const age = (t * (0.1 + (i % 4) * 0.03) + rnd(i + 7)) % 1, x = rnd(i + 2) * W + Math.sin(t * 1.1 + i) * 40, y = H + 80 - age * (H + 200), s = 0.8 + rnd(i + 9) * 0.9, o = (0.55 * Math.sin(age * Math.PI)).toFixed(2);
    const g = i % 3 === 0 ? `<rect x="-70" y="-40" width="140" height="80" rx="24" fill="#ffd0ec" stroke="#12090a" stroke-width="5"/><path d="M-30,40 l-10,30 l34,-30Z" fill="#ffd0ec" stroke="#12090a" stroke-width="5" stroke-linejoin="round"/><path d="M-44,-14 h88 M-44,8 h60" stroke="#a02a6a" stroke-width="8" stroke-linecap="round"/>` : i % 3 === 1 ? `<path d="M0,26 C-52,-8 -34,-46 0,-22 C34,-46 52,-8 0,26Z" fill="#ff5a8a" stroke="#12090a" stroke-width="5" stroke-linejoin="round"/>` : `<circle r="40" fill="#7dd3fc" stroke="#12090a" stroke-width="5"/><path d="M-14,-22 L24,0 L-14,22Z" fill="#fff"/>`;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(Math.sin(t + i) * 14)}) scale(${f(s)})" opacity="${o}">${g}</g>`; }).join('')}
  </g>`;
  const board = `<g transform="translate(540,${f(900 + 40 * ex)}) scale(${f(1 + 0.16 * ex)})" opacity="${k.toFixed(2)}"><ellipse cx="0" cy="470" rx="400" ry="40" fill="#000" opacity="0.4" filter="url(#fb)"/><rect x="-360" y="-240" width="720" height="640" rx="22" fill="url(#slB)" stroke="${OUT}" stroke-width="10"/><path d="M-360,-80 H360 M-360,200 H360" stroke="#fff" stroke-opacity="0.7" stroke-width="5"/><text x="-330" y="-176" font-family="Bungee" font-size="${fitFs('LAZY DAWNS', 640, 50)}" fill="#fff">LAZY DAWNS</text><text x="-330" y="-112" font-family="Bungee" font-size="${fitFs('DÍA 21/30', 640, 50)}" fill="#ffb84a">DÍA 21/30</text>${tl.map((l, i) => `<text x="-330" y="${i * 86 + 10}" font-family="Righteous" font-size="${fs}" fill="#fff">${esc(l)}</text>`).join('')}<text x="-330" y="266" font-family="Righteous" font-size="30" fill="#9ca3af">TOMA 1 · ESCENA A</text>
    <g transform="translate(-360,-240) rotate(${f(ang)} 0 0)"><rect x="0" y="-90" width="720" height="90" rx="14" fill="#f5f5f5" stroke="${OUT}" stroke-width="8"/>${[...Array(9)].map((_, i) => `<path d="M${i * 88 - 10},-84 l60,0 l-34,78 l-60,0Z" fill="#7a0a18"/>`).join('')}</g><circle cx="-360" cy="-240" r="14" fill="#cfd4da" stroke="${OUT}" stroke-width="5"/>
    <rect x="-360" y="-240" width="720" height="90" rx="14" fill="#f5f5f5" stroke="${OUT}" stroke-width="8" opacity="0"/></g>`;
  return `<g><defs><linearGradient id="slB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a1040"/><stop offset="1" stop-color="#14061c"/></linearGradient><radialGradient id="slBg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#7a1424"/><stop offset="0.5" stop-color="#2a0814"/><stop offset="1" stop-color="#07030a"/></radialGradient></defs>${FDEFS}${bgNew}${board}<rect width="${W}" height="${H}" fill="#fff" opacity="${(flash * 0.5).toFixed(3)}"/></g>`; }

function transitionAt(t) { for (const [t0, kind0, d] of TRANS) { const kind = kind0 === 'cut2' ? 'cut' : kind0; const zk = kind0 === 'cut2' ? 0.04 : 0.2; const a = t0 - (kind === 'cut' ? d / 2 : 0), p = (t - a) / d; if (p < 0 || p > 1) continue;
    if (kind === 'in') { const e = ease(p); return { on: true, ghost: p < 0.85, sc: 1.4 - 0.4 * e, v: (1 - e), fl: 0.35 * Math.max(0, 1 - p * 3), gx: 0 }; }
    const e = smooth(p), mid = 1 - Math.abs(e - 0.5) * 2; const sc = e < 0.5 ? 1 + e * 2 * zk : 1 + zk - (e * 2 - 1) * zk; return { on: true, ghost: true, sc, v: mid, fl: 0.5 * mid * mid, gx: (e < 0.5 ? 1 : -1) * mid * 40 }; } return { on: false }; }


function setFace() {
  Object.assign(LOOK, JSON.parse(JSON.stringify(FULL))); Object.assign(EYEX, { glit: 0, side: 0, inn: null, shp: null, ip: 0, shH: null, drape: 0, blushK: null, shK: null, blushCol: null, dx: 0 });
  BROWX.style = null; LIPX.gloss = 1; LIPX.tex = 0; LIPX.shimmer = 0; FACEK.hi = 1; FACEK.glow = 1; NOSEDY.dy = 0; MOUTHX.dy = 0; NECK.w = 1; MK.lips = 1; EYEX.nomk = 0; EYEX.nomk2 = 1; JAW.fxK = 1;
  applyFaceD(); applyBody(BODY21); EYEX.nomk = 0; EYEX.nomk2 = 1; JAW.fxK = 1; LOOK.found = 1;
}
const mCache2 = new Map();
function measure(str, fs, wt = 500, fam = 'Inter') { const key = fam + '|' + fs + '|' + wt + '|' + str; if (mCache2.has(key)) return mCache2.get(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${Math.ceil(fs * 2)}"><text x="10" y="${fs * 1.3}" font-family="${fam}" font-weight="${wt}" font-size="${fs}" fill="#000">${esc(str)}</text></svg>`;
  const im = new Resvg(svg, ropt).render(), px = im.pixels, wd = im.width, ht = im.height; let lo = wd, hi = 0;
  for (let y = 0; y < ht; y += 2) for (let x = 0; x < wd; x++) if (px[(y * wd + x) * 4 + 3] > 20) { if (x < lo) lo = x; if (x > hi) hi = x; }
  const r = Math.max(0, hi - lo); mCache2.set(key, r); return r; }
function wrapTxt(txt, maxW, fs, wt) { const words = txt.split(' '), lines = []; let cur = ''; for (const w2 of words) { const t2 = cur ? cur + ' ' + w2 : w2; if (measure(t2, fs, wt) <= maxW) cur = t2; else { lines.push(cur); cur = w2; } } if (cur) lines.push(cur); return lines; }
const stepBanners = [];
const TRANS = [[T.travelA, 'cut2', 0.5], [T.dressA, 'cut2', 0.4], [T.willA, 'cut2', 0.3], [T.photoA, 'cut2', 0.3]];
// ---------------- DIA 21: escenas y actores ----------------
const OUTL = '#12090a';
const mkLayer = (wd, hh, body) => b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${wd}" height="${hh}" viewBox="0 0 ${wd} ${hh}">${body}</svg>`, ropt).render().asPng());
const BODY21 = { legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 };
applyBody(BODY21); const LB = SK2.ankleL[1] + 127;                 // base de los pies de Lazy en su sistema local
const MS = 0.77, MFEET = 1082, LS0 = (1219 * MS) / (LB - 124);        // Lazy y Mari del MISMO tamano
const MOUTHW = (who, t) => { const l = DATA.lines.find((q) => q.who === who && t >= q.start - 0.05 && t <= q.end + 0.1); if (!l) return 0; for (const [ww, s, e] of l.words) if (t >= s - 0.02 && t <= e + 0.04) { const k = (t - s) / Math.max(0.12, e - s); return 0.28 + 0.62 * Math.abs(Math.sin((t - s) * 21 + ww.length)) * (0.7 + 0.3 * Math.sin(k * 3.14)); } return 0.04; };
const blinkOf = (t, seed) => { const m = (t + seed) % 3.4; return m < 0.14 ? Math.sin((m / 0.14) * Math.PI) : 0; };
const hairAt = (t, sway) => ({ hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1, sway });
const sceneAt = (t) => (t < T.slateA + 2.0 ? 'roof' : t < T.travelA ? 'home' : 'taller');
const GK = (sc, t = 0) => (sc === 'taller' ? lerp(0.8, 0.72, smooth((t - (T.willA - 0.8)) / 0.4)) : 1);
// ---- inserts de celular (todas las pantallas: un solo contacto / feed de comentarios coherente) ----
const phoneBody = (t, sw, sh, inner, tremble = 0, rot = 0, sc = 1.35, cy = 880) => `<g transform="translate(540,${f(cy + tremble)}) rotate(${rot}) scale(${sc})"><rect x="${-sw / 2 - 16}" y="${-sh / 2 - 16}" width="${sw + 32}" height="${sh + 32}" rx="56" fill="#2a2a34" stroke="${OUTL}" stroke-width="7"/><defs><clipPath id="cpS"><rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" rx="42"/></clipPath></defs><g clip-path="url(#cpS)">${inner}</g><rect x="-44" y="${-sh / 2 + 10}" width="88" height="24" rx="12" fill="#05050a"/></g>`;
const SW = 340, SH = 700, ST = -SH / 2;
const AVC = ['#ff7ab6', '#7dd3fc', '#ffd98a', '#a78bfa', '#6ee7b7', '#fb923c'];
const avatar = (x, y, r, i, ch) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${AVC[i % 6]}" stroke="#000" stroke-width="2"/><text x="${x}" y="${f(y + r * 0.36)}" font-family="Inter" font-weight="800" font-size="${f(r * 1.05)}" text-anchor="middle" fill="#12090a">${ch}</text>`;
const COMMENTS = [['@maya_style', 'M', 'Entonces nunca serás modelo', 412], ['@lauraf', 'L', 'Qué mala declaración', 288], ['@diego.tv', 'D', 'Todos se burlan de ti', 905], ['@sofi_x', 'S', 'Ya lo guardé jaja', 176]];
const commentCard = (y, k, i, c, hl = false, big = 1) => { const [u, ch, txt, lk] = c; const ls = wrapTxt(txt, SW - 130, 24 * big, 700); const hgt = 54 + ls.length * 30 * big;
  return `<g transform="translate(0,${f(y)})" opacity="${k.toFixed(2)}"><rect x="${-SW / 2 + 14}" y="0" width="${SW - 28}" height="${hgt}" rx="18" fill="${hl ? '#3a0a18' : '#1a2132'}" stroke="${hl ? '#ff2a3a' : '#2a3350'}" stroke-width="${hl ? 4 : 2}"/>${avatar(-SW / 2 + 52, 34, 20, i, ch)}<text x="${-SW / 2 + 84}" y="30" font-family="Inter" font-weight="800" font-size="${20 * big}" fill="${hl ? '#ff6a7a' : '#9fb4d8'}">${esc(u)}</text>${ls.map((l, q) => `<text x="${-SW / 2 + 84}" y="${f(58 * big + q * 30 * big)}" font-family="Inter" font-weight="700" font-size="${24 * big}" fill="#fff">${esc(l)}</text>`).join('')}<text x="${SW / 2 - 30}" y="${hgt - 14}" font-family="Inter" font-weight="800" font-size="18" text-anchor="end" fill="#ff7a9a">♥ ${lk}</text></g>`; };
const notifPhone = (t) => { const a = T.notifA, b = T.l3A + 0.15, k = win(t, a, b, 0.2, 0.25); if (k <= 0) return '';
  const buzz = Math.sin(t * 58) * (t < a + 1.0 ? 3.2 : 1.0); const n = Math.min(12, Math.floor((t - a) * 6)), cnt = Math.floor(1240 * Math.pow(clamp((t - a) / 3.0), 1.5));
  const bn = Array.from({ length: 6 }, (_, i) => { const ap = clamp((t - a - i * 0.28) / 0.25); if (ap <= 0) return ''; const c = COMMENTS[i % 4]; return `<g transform="translate(0,${f(ST + 160 + i * 84 + 20 * (1 - ap))})" opacity="${ap.toFixed(2)}"><rect x="${-SW / 2 + 12}" y="0" width="${SW - 24}" height="74" rx="20" fill="#fff" fill-opacity="0.94"/>${avatar(-SW / 2 + 48, 37, 18, i, c[1])}<text x="${-SW / 2 + 78}" y="28" font-family="Inter" font-weight="800" font-size="19" fill="#12090a">${esc(c[0])}</text><text x="${-SW / 2 + 78}" y="54" font-family="Inter" font-weight="600" font-size="18" fill="#444">comentó tu video</text></g>`; }).join('');
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0e0a1c"/><defs><radialGradient id="nkg" cx="0.5" cy="0.2" r="0.8"><stop offset="0" stop-color="#4a1a5a"/><stop offset="1" stop-color="#07050c"/></radialGradient></defs><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="url(#nkg)"/><text x="0" y="${ST + 90}" font-family="Inter" font-weight="800" font-size="78" text-anchor="middle" fill="#fff">7:02</text><text x="0" y="${ST + 124}" font-family="Inter" font-weight="600" font-size="20" text-anchor="middle" fill="#fff" opacity="0.7">${cnt} notificaciones nuevas</text>${bn}`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, buzz, 0)}</g>`; };
const commentsPhone = (t) => { const a = T.l3A - 0.1, b = T.delA - 0.05, k = win(t, a, b, 0.2, 0.2); if (k <= 0) return '';
  const times = [w('l3', 'entonces') - 0.1, w('l3', 'mala') - 0.1, w('l3', 'burlan') - 0.1, w('l3', 'burlan') + 1.2]; let y = ST + 150, cards = '';
  COMMENTS.forEach((c, i) => { const ap = clamp((t - times[i]) / 0.3); if (ap <= 0) return; const hh = 54 + wrapTxt(c[2], SW - 130, 24, 700).length * 30; cards += commentCard(y + 24 * (1 - ap), ap, i, c, i === 2 && t > times[2]); y += hh + 12; });
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="86" fill="#161b26"/><text x="0" y="${ST + 56}" font-family="Inter" font-weight="800" font-size="26" text-anchor="middle" fill="#fff">Comentarios</text><text x="${SW / 2 - 24}" y="${ST + 56}" font-family="Inter" font-weight="800" font-size="22" text-anchor="end" fill="#ff7a9a">${Math.floor(2000 + 400 * Math.min(6, t - a))}</text><rect x="${-SW / 2 + 14}" y="${ST + 96}" width="${SW - 28}" height="46" rx="14" fill="#1a2132"/><text x="${-SW / 2 + 30}" y="${ST + 126}" font-family="Inter" font-weight="700" font-size="20" fill="#9fb4d8">Jamás estaría en una pasarela…</text>${cards}`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, Math.sin(t * 3) * 1.2, Math.sin(t * 1.7) * 0.8)}</g>`; };
const deletePhone = (t) => { const a = T.delA - 0.4, b = T.l5A - 0.1, k = win(t, a, b, 0.2, 0.25); if (k <= 0) return '';
  const menu = clamp((t - (T.delA - 0.3)) / 0.25), tap = clamp((t - T.delA) / 0.12), gone = clamp((t - (T.delA + 0.35)) / 0.45), shares = Math.floor(48200 * Math.pow(clamp((t - T.repostA) / 2.2), 1.3)), shots = Math.floor(9300 * Math.pow(clamp((t - T.repostA) / 2.2), 1.3));
  const vidK = 1 - gone, title = wrapTxt('Jamás estaría en una pasarela de modelo', SW - 90, 24, 800);
  const card = `<g opacity="${vidK.toFixed(2)}" transform="translate(0,${f(ST + 260)}) scale(${f(0.5 + 0.5 * vidK)})"><rect x="${-SW / 2 + 20}" y="-110" width="${SW - 40}" height="250" rx="22" fill="#1a2132"/><rect x="${-SW / 2 + 20}" y="-110" width="${SW - 40}" height="250" rx="22" fill="#2a1a40" opacity="0.8"/><path d="M-26,-30 L34,0 L-26,30Z" fill="#fff"/>${title.map((l, q) => `<text x="${-SW / 2 + 36}" y="${88 + q * 28}" font-family="Inter" font-weight="800" font-size="21" fill="#fff">${esc(l)}</text>`).join('')}</g>`;
  const mn = `<g opacity="${(menu * (1 - gone)).toFixed(2)}" transform="translate(${SW / 2 - 232},${ST + 360})"><rect width="210" height="150" rx="16" fill="#232a3c" stroke="#3a4560" stroke-width="2"/><text x="20" y="46" font-family="Inter" font-weight="700" font-size="22" fill="#fff">Compartir</text><text x="20" y="92" font-family="Inter" font-weight="700" font-size="22" fill="#fff">Editar</text><rect x="8" y="104" width="194" height="38" rx="10" fill="${tap > 0.3 ? '#ff2a3a' : '#5a1a22'}"/><text x="20" y="132" font-family="Inter" font-weight="800" font-size="22" fill="#fff">Eliminar video</text></g>`;
  const gone2 = gone > 0.8 ? `<text x="0" y="${ST + 280}" font-family="Inter" font-weight="800" font-size="26" text-anchor="middle" fill="#9fb4d8" opacity="${(gone - 0.8) * 5}">Video eliminado</text>` : '';
  const counters = `<g opacity="${clamp((t - T.repostA + 0.1) / 0.3).toFixed(2)}"><text x="0" y="${ST + 450}" font-family="Anton" font-size="34" text-anchor="middle" fill="#ff7a9a">YA LO VIERON</text>${[['COMPARTIDO', shares, '#7dffcf'], ['CAPTURAS GUARDADAS', shots, '#ffd98a']].map(([lab, v, col], i) => `<g transform="translate(0,${ST + 500 + i * 90})"><rect x="${-SW / 2 + 20}" y="0" width="${SW - 40}" height="76" rx="18" fill="#1a2132"/><text x="${-SW / 2 + 36}" y="30" font-family="Inter" font-weight="700" font-size="18" fill="#9fb4d8">${lab}</text><text x="${-SW / 2 + 36}" y="62" font-family="Anton" font-size="34" fill="${col}">${(v + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</text></g>`).join('')}</g>`;
  const rp = [...Array(8)].map((_, i) => { const ap = ((t - T.repostA) * 0.8 + i / 8) % 1; return t > T.repostA ? `<path d="M0,0 l12,-12 v8 h14 v8 h-14 v8Z" transform="translate(${f(-SW / 2 + 40 + (i * 83) % (SW - 80))},${f(ST + 420 - ap * 200)})" fill="#7dffcf" opacity="${((1 - ap) * 0.8).toFixed(2)}"/>` : ''; }).join('');
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="86" fill="#161b26"/><text x="0" y="${ST + 56}" font-family="Inter" font-weight="800" font-size="26" text-anchor="middle" fill="#fff">Mi video</text>${card}${mn}${gone2}${counters}${rp}`;
  const fx = lerp(190, SW / 2 - 60, ease(clamp((t - (T.delA - 0.45)) / 0.4))), fy = lerp(300, ST + 450, ease(clamp((t - (T.delA - 0.45)) / 0.4)));
  const finger = (t > T.delA - 0.5 && t < T.delA + 0.6) ? `<g transform="translate(${f(fx)},${f(fy + 40)}) rotate(-20)"><path d="M-26,140 L-24,6 Q-24,-26 0,-28 Q24,-26 24,6 L26,140Z" fill="#c58a5c" stroke="${OUTL}" stroke-width="6"/><ellipse cx="0" cy="-6" rx="17" ry="12" fill="#f0c8a0" opacity="0.7"/></g>` : '';
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner + finger, Math.sin(t * 2.5) * 1.0, 0)}</g>`; };
const photoPhone = (t) => { const a = T.photoA - 0.2, b = T.willA - 0.3, k = win(t, a, b, 0.25, 0.3); if (k <= 0) return '';
  const likes = Math.floor(21400 * Math.pow(clamp((t - T.photoA) / 3.5), 1.4)), anon = clamp((t - T.anonA) / 0.35), zoom = ease(clamp((t - T.l12A) / 0.5));
  const POS = [['@camii_s', 'C', 'Estás increíble', 640], ['@pau.moda', 'P', 'Eso sí es una modelo', 512]];
  let cards = '', y = ST + 362; POS.forEach((c, i) => { const ap = clamp((t - (T.photoA + 1.2 + i * 0.9)) / 0.3); if (ap > 0) { cards += commentCard(y + 20 * (1 - ap), ap * (1 - 0.7 * zoom), i + 1, c); y += 100; } });
  const an = ['@anónimo_77', 'W', 'Sé lo que hay detrás de tu video.', 0]; const anonCard = anon > 0 ? `<g transform="translate(0,${f(lerp(ST + 560, ST + 250, zoom))}) scale(${f(1 + 0.18 * zoom)})"><rect x="${-SW / 2 + 12}" y="-6" width="${SW - 24}" height="132" rx="20" fill="#3a0a18" stroke="#ff2a3a" stroke-width="${f(4 + 2 * Math.sin(t * 9))}" opacity="${anon.toFixed(2)}"/><g opacity="${anon.toFixed(2)}"><circle cx="${-SW / 2 + 56}" cy="42" r="26" fill="#1a1a22" stroke="#ff2a3a" stroke-width="3"/><g transform="translate(${-SW / 2 + 56},50) rotate(180)"><text x="0" y="0" font-family="Anton" font-size="34" text-anchor="middle" fill="#ff6a7a">W</text></g><text x="${-SW / 2 + 94}" y="34" font-family="Inter" font-weight="800" font-size="20" fill="#ff6a7a">${an[0]}</text>${wrapTxt(an[2], SW - 120, 21, 800).map((l, q) => `<text x="${-SW / 2 + 94}" y="${62 + q * 28}" font-family="Inter" font-weight="800" font-size="21" fill="#fff">${esc(l)}</text>`).join('')}</g></g>` : '';
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="70" fill="#161b26"/><text x="0" y="${ST + 46}" font-family="Inter" font-weight="800" font-size="24" text-anchor="middle" fill="#fff">Nueva publicación</text>
    <g opacity="${(1 - 0.85 * zoom).toFixed(2)}"><rect x="${-SW / 2 + 14}" y="${ST + 84}" width="${SW - 28}" height="232" rx="16" fill="#241430"/><svg x="${-SW / 2 + 14}" y="${ST + 84}" width="${SW - 28}" height="232" viewBox="0 0 ${SW - 28} 232"><image href="${PLATE_TALLER}" x="${-(540 - (SW - 28) / 2) * 0.4}" y="-340" width="${W * 0.4 * 1.8}" height="${H * 0.4 * 1.8}" opacity="0.8"/><g transform="translate(${(SW - 28) / 2 - 4},262) scale(0.22) translate(-512,-1500)"><use href="#lzSrc"/></g></svg>
    <text x="${-SW / 2 + 24}" y="${ST + 346}" font-family="Inter" font-weight="800" font-size="24" fill="#ff6a8a">♥ ${(likes + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</text></g>${cards}${anonCard}`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, Math.sin(t * 2.6) * (anon > 0 && zoom < 1 ? 2.2 : 0.8), 0)}</g>`; };
// ---- M en la azotea: silueta con capucha mirando el contador de vistas; otra silueta pequena detras ----
const roofFg = (t) => { const Pm = poseClip('idle', t), s = 0.82, ground = 1540, x = 640, sc = 1 + 0.01 * Math.sin(t);
  const views = Math.floor(1800000 + 950000 * t), vt = (views + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  const tab = `<g transform="translate(${x - 140},${ground - 520 * s - 20}) rotate(-8)"><defs><linearGradient id="tbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a2a60"/><stop offset="1" stop-color="#6a1a60"/></linearGradient><radialGradient id="tgl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9ad8ff" stop-opacity="0.5"/><stop offset="1" stop-color="#9ad8ff" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="0" rx="300" ry="240" fill="url(#tgl)" opacity="${(0.5 + 0.3 * pulse).toFixed(2)}"/><rect x="-130" y="-92" width="260" height="184" rx="14" fill="#0b0f1a" stroke="${OUTL}" stroke-width="6"/><rect x="-120" y="-82" width="240" height="164" rx="8" fill="url(#tbg)"/><path d="M-30,-40 L22,-10 L-30,20Z" fill="#fff" opacity="0.85"/><text x="0" y="62" font-family="Anton" font-size="${fitFs(vt + ' VISTAS', 220, 34)}" text-anchor="middle" fill="#fff">${vt} VISTAS</text></g>`;
  const dude = `<g opacity="0.85" transform="translate(220,${ground - 64}) scale(0.34)"><g filter="url(#mdk21)"><path d="M-110,420 Q-130,40 -40,-10 L40,-10 Q130,40 110,420Z" fill="#000"/><ellipse cx="0" cy="-60" rx="62" ry="68" fill="#000"/><path d="M-80,-64 Q0,-140 80,-64" fill="#000"/></g></g>`;
  const eyes = [[558, 392], [650, 392]].map(([ex, ey]) => `<ellipse cx="${ex - 640 + x}" cy="${ey - 30}" rx="0" ry="0" fill="none"/>`).join('');
  return `${dude}<g transform="translate(${f(x - 520 * s * sc)},${f(ground - 1420 * s * sc)}) scale(${f(s * sc)})"><g filter="url(#mdk21)">${renderM(Pm)}</g></g>${tab}${eyes}<circle cx="150" cy="${852}" r="${f(26 + 10 * pulse)}" fill="#ff2a3a" opacity="${(0.25 + 0.4 * pulse).toFixed(2)}" filter="url(#b10)"/>`; };
// ---- cierre: zapatilla / unas ----
const ICON = ICON21;
const CAM = [[0, 1.0, 540, 960], [L.i1.start, 1.12, 640, 1040], [L.i2.start - 0.2, 1.35, 640, 900], [T.slateA, 1.0, 540, 960], [T.slateA + 2.0, 1.0, 540, 960], [T.hookA, 1.06, 400, 1000], [T.notifA, 1.2, 380, 900], [T.l3A + 1.5, 1.1, 400, 980], [T.delA, 1.2, 400, 930], [T.l5A - 0.3, 1.0, 540, 980], [T.l5A + 0.8, 1.04, 560, 960], [T.l6A, 1.06, 540, 950], [T.travelA - 0.2, 1.0, 540, 960],
  [T.tallerA, 1.0, 540, 960], [T.measureA - 0.1, 1.15, 520, 960], [T.velvetA, 1.2, 560, 940], [T.cutA - 0.1, 1.1, 540, 1000], [T.sewA, 1.05, 540, 980], [T.beltA - 0.1, 1.15, 540, 1000], [T.dressA - 0.3, 1.02, 300, 1000], [T.dressA + 0.2, 1.4, 300, 880], [T.l10A, 1.3, 330, 900], [T.l10A + 3.0, 1.1, 300, 980], [T.photoA, 1.05, 540, 980], [T.l12A, 1.0, 540, 980], [T.willA - 0.2, 1.0, 540, 990], [T.willA + 0.5, 1.0, 540, 990], [T.l14A, 1.0, 540, 990], [T.vote, 1.0, 540, 980], [DUR, 1.0, 540, 980]];
function camAt(t) {
  let i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)]; const u = smooth((t - a[0]) / Math.max(1e-3, b[0] - a[0]));
  const shake = win(t, T.slateA + 0.55, T.slateA + 1.1, 0.02, 0.4) * 8 + win(t, T.dressA - 0.05, T.dressA + 0.4, 0.02, 0.3) * 8 + win(t, T.anonA, T.anonA + 0.6, 0.02, 0.4) * 6 + win(t, T.notifA, T.notifA + 1.0, 0.05, 0.4) * 3;
  return { z: lerp(a[1], b[1], u) * (1 + 0.012 * Math.sin(t * 0.7)), x: lerp(a[2], b[2], u) + Math.sin(t * 61) * shake * 0.6, y: lerp(a[3], b[3], u) + Math.cos(t * 53) * shake * 0.6 };
}
// ---- Lazy: gestos naturales con IK de los dos brazos (codos reales); L bendSign +1, R -1 ----
const gesture = (t) => {
  const HOLD = [[488, 600], [536, 600]], CLASP = [[500, 640], [524, 640]], OUTS = [[300, 520], [724, 520]], LOW = [[455, 760], [569, 760]], CHIN = [null, [548, 420]];
  if (t < T.hookA) return null;
  if (t < T.notifA - 0.2) return { L: HOLD[0], R: HOLD[1] };
  if (t < T.l5A - 0.2) return { L: HOLD[0], R: HOLD[1], bob: 1 };
  if (t < T.travelA) return { L: CLASP[0], R: CLASP[1] };
  if (t >= T.measureA - 0.2 && t < T.velvetA) return { L: OUTS[0], R: OUTS[1] };
  if (t >= T.velvetA && t < T.dressA - 0.3) return { L: CLASP[0], R: CLASP[1] };
  if (t >= T.dressA && t < T.photoA - 0.4) return { L: LOW[0], R: LOW[1] };
  if (t >= T.photoA - 0.4 && t < T.anonA) return { L: HOLD[0], R: HOLD[1] };
  if (t >= T.anonA && t < T.willA) return { L: [468, 450], R: CHIN[1] };
  return { L: CLASP[0], R: CLASP[1] };
};
const PLATE_TALLER = b64(readFileSync(path.join(here, 'plates2d', 'taller21.png')));
function frame(t) {
  const P = pose(t), cam = camAt(t), sc = sceneAt(t); CURPLATE = sc === 'taller' ? platePng.taller : platePng.home; NAILS.on = true;
  const dress = t >= T.dressA;
  const mkLazy = () => { setFace(); FIT.on = true; FIT.kind = dress ? 'dressA' : 'vest'; FIT.mud = dress ? 0 : 0.85;
    const P2 = defPose2(); const e = P2.eyes; e.blinkL = P.blink.l; e.blinkR = P.blink.r; e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
    P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.open > 0.2 ? 1 : 0.2;
    P2.head.yaw = (P.yaw || 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0); P2.hairOv = hairAt(t, P.hair.sway); P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1;
    P2.noseStyle = 'D'; P2.noseK = 1.35;
    const g = gesture(t);
    if (g) { const kk = (a, b) => (a ? smooth(clamp((t - a) / 0.35)) : 1); const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1); const sw = 6 * Math.sin(t * 1.6);
      P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = g.L && g.L[1] > 580 && g.L[1] < 620 ? [0.6, 0.6, 0.6, 0.6, 0.6] : [0.25, 0.25, 0.25, 0.25, 0.25]; }
    if (t > T.cta3 - 0.3) { const k = clamp((t - T.cta3 + 0.3) / 0.3); const kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, [800, 330], -1); P2.armR.r1 = kR.r1 * k; P2.armR.r2 = kR.r2 * k; P2.handR.spread = 1.2; }
    return renderCharacter(P2); };
  const lzInner = sc === 'roof' ? '' : mkLazy();
  const gk = GK(sc, t), ls = LS0 * gk; let lx = sc === 'home' ? 320 : 200; const ly = 1655;
  if (sc === 'taller' && t >= T.willA - 0.4) lx = lerp(200, 190, ease((t - T.willA + 0.4) / 0.5));
  const lazyG = sc !== 'roof' ? `<g transform="translate(${f(lx - 512 * ls)},${f(ly - LB * ls)}) scale(${f(ls)})"><use href="#lzSrc"/></g>` : '';
  const shadow = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="${f(22 * gk)}" fill="#000" opacity="0.32"/>`;
  const shLazy = sc !== 'roof' ? shadow(lx, ly, 300 * ls) : '';
  // Mari (mismo tamano que Lazy)
  const mariIn = t >= T.l5A - 0.9 && t < T.vote + 5; let mariG = '';
  if (mariIn) { const mx = sc === 'home' ? lerp(1400, 790, ease((t - T.l5A + 0.9) / 1.0)) : (t >= T.willA - 0.4 ? lerp(520, 410, ease((t - T.willA + 0.4) / 0.5)) : 520);
    const talkM = MOUTHW('M', t), mood = t < T.l6A + 3 ? 'worry' : t >= T.dressA ? 'happy' : 'happy';
    const arms = { L: { x: -150, y: 520 }, R: { x: 150, y: 520 } };
    const body = drawMariFront({ mood, t, part: 'body', ph: 0, amp: 0, mouthOpen: talkM, blink: blinkOf(t, 1.3), armL: arms.L, armR: arms.R, bob: Math.sin(t * 1.9) * 2, roll: 0, hands: 'none', look: 0 });
    const s = MS * gk; mariG = `${shadow(mx, ly, 230 * s / MS * 0.77)}<g transform="translate(${f(mx)},${f(ly - MFEET * s)}) scale(${f(s)})">${body}</g>`; }
  // Vero
  let veroG = ''; if (sc === 'taller') { const vx = t >= T.willA - 0.4 ? lerp(830, 630, ease((t - T.willA + 0.4) / 0.5)) : 830; const sv = 939 * gk / 911 * 0.97; const talk = MOUTHW('V', t); const mood = t >= T.beltA - 0.2 && t < T.l10A ? 'proud' : 'happy';
    const meas = t >= T.measureA - 0.3 && t < T.velvetA; const bodyV = drawVero({ mood, t, part: 'body', mouthOpen: talk, blink: blinkOf(t, 0.4), hands: 'none', armL: { x: meas ? -190 : -140, y: meas ? 420 : 560 }, armR: { x: meas ? 100 : 140, y: meas ? 480 : 540 } });
    veroG = `${shadow(vx, ly, 230 * sv * 0.8)}<g transform="translate(${f(vx)},${f(ly - 790 * sv)}) scale(${f(sv)})">${bodyV}</g>`; }
  // Will al final (protector)
  let willG = ''; if (sc === 'taller' && t >= T.willA - 0.2) { const k = ease((t - T.willA + 0.2) / 0.9), sw2 = 939 * gk / 911, wx = lerp(1350, 860, k);
    const bodyW = drawWill({ mood: t >= T.willA + 0.8 ? 'worry' : 'calm', t, part: 'body', mouthOpen: MOUTHW('Y', t), hands: 'none', blink: blinkOf(t, 0.9) });
    willG = `${shadow(wx, ly, 230 * sw2)}<g transform="translate(${f(wx)},${f(ly - 774 * sw2)}) scale(${f(sw2)})">${bodyW}</g>`; }
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const bgImg = sc === 'roof' ? platePng.roof : sc === 'home' ? platePng.home : platePng.taller;
  const bg = `<g transform="${par(0.85)}"><image href="${bgImg}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/></g>`;
  const worldInner = `${bg}<g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${sc === 'roof' ? roofFg(t) : ''}${veroG}${mariG}${shLazy}${lazyG}${willG}</g>`;
  const tr = transitionAt(t); const wrapW = (scl, dx, op) => `<g opacity="${op}" transform="translate(${540 + dx},960) scale(${scl}) translate(-540,-960)">${worldInner}</g>`;
  const world0 = tr.on ? wrapW(tr.sc, 0, 1) + `<rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const vk = sc === 'roof' ? 0.7 : 0.35;
  const vignette = `<defs><radialGradient id="vgn" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05000a" stop-opacity="${vk}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vgn)"/>`;
  // destello de la transformacion (sin espejos): halo + brillos que cruzan a Lazy
  const tk = Math.max(0, 1 - Math.abs(t - (T.dressA + 0.05)) / 0.45);
  const burst = tk > 0.01 ? `<g opacity="${tk.toFixed(2)}"><rect width="${W}" height="${H}" fill="#fff" opacity="${(0.6 * tk).toFixed(2)}"/>${SPK(t, 22, 60, 300, 960, 1300, tk)}</g>` : '';
  const flashR = Math.max(0, 1 - Math.abs(t - T.dressA) / 0.14) * 0.5 + Math.max(0, 1 - Math.abs(t - T.anonA) / 0.1) * 0.35;
  const alarm = (t >= T.anonA && t < T.willA) ? `<rect width="${W}" height="${H}" fill="#ff1a2a" opacity="${(0.05 + 0.06 * (0.5 + 0.5 * Math.sin(t * 8))).toFixed(3)}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${ALLDEFS}${MDEFS}${FDEFS}<defs><g id="lzSrc">${lzInner}</g><filter id="mdk21"><feColorMatrix values="0.14 0 0 0 0  0 0.14 0 0 0  0 0 0.2 0 0  0 0 0 1 0"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter><filter id="b6"><feGaussianBlur stdDeviation="6"/></filter></defs>${world0}${vignette}${alarm}${burst}${slateIntro(t - T.slateA)}
    ${insAll(t)}${notifPhone(t)}${commentsPhone(t)}${deletePhone(t)}${photoPhone(t)}
    ${t < T.vote ? captions(t) : ''}${endCard(t)}<rect width="${W}" height="${H}" fill="#fff" opacity="${flashR.toFixed(3)}"/>
    <image href="${grainPng}" width="${W}" height="${H}"/></svg>`;
  return new Resvg(svg, ropt).render().asPng();
}

if (process.argv[2] === 'audit') {
  let n = 0, shrunk = 0, worst = 0;
  for (const l of DATA.lines) { const groups = []; let g = []; l.words.forEach(([ww]) => { g.push(ww); if (g.length === 3 || /[.?!:]$|\.\.\.$/.test(ww)) { groups.push(g); g = []; } }); if (g.length) groups.push(g);
    for (const gr of groups) { const txt = esc(gr.map((x) => x.replace(/\.\.\./g, '').toUpperCase()).join(' ')); let fs = 84, wd = inkWidth(txt, fs); if (wd > SAFE_W) { fs = Math.max(44, Math.floor(fs * SAFE_W / wd)); wd = inkWidth(txt, fs); shrunk++; } n++; worst = Math.max(worst, wd); } }
  console.log('grupos', n, 'ajustados', shrunk, 'ancho maximo', worst, '(limite', SAFE_W + ')');
} else if (process.argv[2] === 'preview') {
  for (const s of process.argv.slice(3)) writeFileSync(path.join(B, `p_${s}.png`), frame(parseFloat(s)));
  console.log('preview ok', 'DUR', DUR.toFixed(2), 'frames', Math.round(DUR * FPS));
} else {
  const a0 = parseInt(process.argv[2] ?? '0'), total = Math.round(DUR * FPS), a1 = process.argv[3] && parseInt(process.argv[3]) >= 0 ? Math.min(parseInt(process.argv[3]), total) : total;
  const out = process.argv[4] || path.join(B, 'video_mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-g', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a0; i < a1; i++) { if (!ff.stdin.write(frame(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r)); if ((i - a0) % 60 === 0) console.log('frame', i, '/', a1); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('listo', out);
}