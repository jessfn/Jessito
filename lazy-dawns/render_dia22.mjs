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
import { applyFinalFace, resetFace, applyDay16Face, applyDay18Face, applyFaceD } from './face_final.mjs';
import { renderCharacter, defaultPose as defPose2, ik2, SK as SK2, ALLDEFS, NAILS, applyBody } from './rig2d/character.mjs';
import { MDEFS } from './rig2d/m_character.mjs'; import { drawDustin, drawYaz } from './chars14.mjs'; import { ICON22 } from './chars22.mjs'; import { drawVero } from './chars21.mjs'; import { SKINL, OUTLN, SHOE, skinLight } from './rig2d/character.mjs'; import { RIMK } from './rig.mjs';
import { makeDirector } from './director_d22.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const B = path.join(here, 'build/dia22');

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
const OUT = '#12090a'; const f = (n) => Math.round(n * 10) / 10; const f4 = (n) => (+n).toFixed(4);

const imgCache = new Map();
const obj3 = (name, u, cx, cy, w, h = w) => { const i = Math.min(OBJN[name] - 1, Math.max(0, Math.round(clamp(u) * (OBJN[name] - 1)))); const key = name + i; if (!imgCache.has(key)) imgCache.set(key, 'data:image/png;base64,' + readFileSync(path.join(here, 'plates3d/obj', OBJF[name], 'f' + String(i).padStart(3, '0') + '.png')).toString('base64')); if (name === 'title' || name === 'slate10') return `<image href="${imgCache.get(key)}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"/>`; return `<defs><radialGradient id="mk${name}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff"/><stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mm${name}" maskUnits="userSpaceOnUse" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="url(#mk${name})"/></mask></defs><image href="${imgCache.get(key)}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" mask="url(#mm${name})"/>`; };
const nm = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9]/g, '');
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };





// ---------------- guion con tiempos ----------------
const DATA = JSON.parse(readFileSync(path.join(B, 'lines.json'), 'utf8'));
const L = Object.fromEntries(DATA.lines.map((l) => [l.id, l]));
const DUR = DATA.total;
const w = (id, word, n = 0) => { const r = L[id].words.filter((x) => nm(x[0]) === nm(word))[n]; if (!r) throw new Error('palabra no encontrada ' + id + ' ' + word); return r[1]; };
const lw = (id, word, n = 0) => w(id, word, n);
const T = { SIGN: 1,
  slateA: L.i1.end + 0.2, hookA: L.l1.start, l2A: L.l2.start, m1A: L.l3.start - 0.35, dressA: w('l3', 'vestido') - 0.2, sandA: w('l3', 'sandalias') - 0.35, willA: L.l4.start - 0.8, l4A: L.l4.start, l5A: L.l5.start,
  m2A: L.l6.start - 0.35, fileA: w('l6', 'manos') - 0.3, polishA: w('l6', 'unas') - 0.3, lampA: w('l6', 'perfectas') - 0.35, l7A: L.l7.start, l8A: L.l8.start, dustinA: L.l9.start - 0.9, l9A: L.l9.start, l10A: L.l10.start,
  m3A: L.l11.start - 0.35, cleanA: w('l11', 'Limpieza') - 0.3, sunA: w('l11', 'protector') - 0.3, waterA: w('l11', 'agua') - 0.3, l12A: L.l12.start, creamA: L.l12.start + 0.1, glowA: w('l12', 'luminoso') - 0.3, will2A: L.l13.start - 0.9, l13A: L.l13.start,
  anonA: L.l14.start, msgA: w('l14', 'anonimo') - 0.2, finalA: w('l14', 'Falta') - 0.1,
  vote: w('l15', 'Que') - 0.1, optA: w('l15', 'Peinado'), optB: w('l15', 'maquillaje'), cta1: w('l16', 'Comenta'), cta2: w('l16', 'comparte'), cta3: w('l16', 'sigueme'),
  outroA: L.l16.end + 0.5, outroTitle: L.o1.start - 0.5, outroEnd: L.o1.end + 0.25,
};
T.slateEnd = T.slateA + 3.7; T.homeA = T.hookA; T.closeA = 9999; T.openA = 9999; T.walks = [[0, 0.01]]; T.mirrorA = 9999;
T.scenes = [T.slateEnd, T.hookA, T.l2A, T.m1A, T.dressA, T.willA, T.l5A, T.m2A, T.fileA, T.polishA, T.lampA, T.l7A, T.dustinA, T.l10A, T.m3A, T.cleanA, T.sunA, T.waterA, T.glowA, T.will2A, T.anonA, T.msgA, T.vote];
const OBJN = {};
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
const pose = makeDirector({ L, T, DUR });
const FULL = JSON.parse(JSON.stringify(LOOK));

const b64 = (buf) => 'data:image/png;base64,' + Buffer.from(buf).toString('base64');
const grainPng = b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.42"/></filter><rect width="${W}" height="${H}" filter="url(#g)" opacity="0.28"/></svg>`, ropt).render().asPng());
const charDefs = defs('e3d');
const PL = (n) => b64(readFileSync(path.join(here, 'plates2d', n + '.png')));
const platePng = { home: PL('home21'), station: PL('station22'), boutique: PL('boutique22'), salon: PL('salon22'), spa: PL('spa22') };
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
const T_INS_RAW = [[T.hookA + 0.35, 'calendar22', 'TRES MESES DESPUÉS', '#ffe2a0'], [T.l2A + 1.4, 'wanted22', 'SE BUSCA A M', '#ff9ab0'], [T.sandA, 'sandals22', 'SANDALIAS DE PLATA', '#e8ebf1'],
  [T.fileA, 'file22', 'LIMAR', '#ffc8e4'], [T.polishA, 'polish22', 'ESMALTE ROJO', '#ff9ab0'], [T.lampA, 'lamp22', 'LÁMPARA UV', '#d6c0ff'],
  [T.cleanA, 'cleanser22', 'LIMPIEZA', '#a5e4ff'], [T.sunA, 'sunscreen22', 'PROTECTOR SOLAR', '#ffe2a0'], [T.waterA, 'water22', 'MUCHA AGUA', '#a5e4ff'], [T.creamA, 'cream22', 'CREMA HIDRATANTE', '#ffc8e4']];
const T_INS = T_INS_RAW.map(([a, k, l, c], i) => { const nxt = i < T_INS_RAW.length - 1 ? T_INS_RAW[i + 1][0] - 0.05 : 1e9; return [a, Math.min(a + 1.3, nxt), k, l, c]; });
const insAll = (t) => T_INS.map(([a, b, k, l, c]) => ins18(t, a, b, k, l, c)).join('');

const mCache = new Map();
function inkWidth(str, fs) { const key = fs.toFixed(1) + '|' + str; if (mCache.has(key)) return mCache.get(key);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="${Math.ceil(fs * 2)}"><text x="40" y="${fs * 1.3}" font-family="Anton" font-size="${fs}" letter-spacing="2" stroke="#000" stroke-width="16" stroke-linejoin="round" paint-order="stroke" fill="#fff">${str}</text></svg>`;
  const im = new Resvg(svg, ropt).render(), px = im.pixels, wd = im.width, ht = im.height; let lo = wd, hi = 0;
  for (let y = 0; y < ht; y += 2) for (let x = 0; x < wd; x++) if (px[(y * wd + x) * 4 + 3] > 20) { if (x < lo) lo = x; if (x > hi) hi = x; }
  const r = Math.max(0, hi - lo); mCache.set(key, r); return r; }
const SAFE_W = 920;
const fitFs = (txt, maxW, fs0) => { let fs = fs0, wd = inkWidth(esc(txt), fs); if (wd > maxW) fs = Math.max(26, Math.floor(fs * maxW / wd)); return fs; };
const SPEAK = { N: { col: '#ffe14d', name: null }, S: { col: '#ffb8d0', name: 'DOÑA SUSAN' }, Y: { col: '#7dd3fc', name: 'WILL' }, D: { col: '#ff5a6a', name: 'M' }, V: { col: '#ff9ad0', name: 'VERO' }, M: { col: '#c9b7ff', name: 'MARI' }, X: { col: '#ffd98a', name: 'DUSTIN' }, T: { col: '#9ad0ff', name: 'NOTICIAS' }, Q: { col: '#9ad0ff', name: 'POLICÍA' } };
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
  if (a > 0) s += pill(960, '#ff4d8d', '', '#fff', 'PEINADO', 'A · ARREGLAR EL PEINADO', a);
  if (b > 0) s += pill(1136, '#a78bfa', '', OUT, 'MAQUILLAJE', 'B · EL MAQUILLAJE', b);
  const c1 = pop(t, T.cta1, 0.3), c2 = pop(t, T.cta2, 0.3), c3 = pop(t, T.cta3, 0.3);
  const chat = `<path d="M-352,-18 h60 a10,10 0 0 1 10,10 v22 a10,10 0 0 1 -10,10 h-34 l-16,14 v-14 h-10 a10,10 0 0 1 -10,-10 v-22 a10,10 0 0 1 10,-10Z" fill="#fff" stroke="${OUT}" stroke-width="5" transform="translate(0,-4)"/>`;
  const share = `<g transform="translate(-338,0)"><circle r="32" fill="#1fd0a0" stroke="${OUT}" stroke-width="5"/><circle cx="-11" cy="0" r="6.5" fill="#fff"/><circle cx="10" cy="-12" r="6.5" fill="#fff"/><circle cx="10" cy="12" r="6.5" fill="#fff"/><path d="M-11,0 L10,-12 M-11,0 L10,12" stroke="#fff" stroke-width="3.6"/></g>`;
  const fol = `<circle cx="-338" cy="0" r="30" fill="#ff4d8d" stroke="${OUT}" stroke-width="5"/><path d="M-338,-14 v28 M-352,0 h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  if (c1 > 0) s += cta(1330, '#ffe14d', chat, 'COMENTA TU ELECCIÓN', c1);
  if (c2 > 0) s += cta(1440, '#7dffcf', share, 'COMPARTE ESTE VIDEO', c2 * (1 + 0.04 * Math.sin(t * 8) * clamp((t - T.cta2) / 0.6)));
  if (c3 > 0) s += cta(1550, '#fff', fol, 'SÍGUEME PARA EL DÍA 25', c3);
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
  const tl = ['PASARON TRES MESES', 'PERO M SIGUE AHÍ']; const fs = Math.min(...tl.map((l) => { const w0 = measure(l, 64, 400, 'Righteous'); return w0 > 590 ? Math.floor(64 * 590 / w0) : 64; }));

  const aur = [0, 1, 2].map((j) => { let top = '', bot = ''; for (let i = 0; i <= 12; i++) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); top += (i ? 'L' : 'M') + f(x) + ',' + f(y - 110 - 40 * Math.sin(t * 0.6 + i + j)); } for (let i = 12; i >= 0; i--) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); bot += 'L' + f(x) + ',' + f(y + 130 + 40 * Math.cos(t * 0.7 + i + j)); } return `<path d="${top}${bot}Z" fill="url(#au${j})" filter="url(#sl30)" opacity="${(0.6 + 0.2 * Math.sin(t + j)).toFixed(2)}"/>`; }).join('');
  const cos = Array.from({ length: 16 }, (_, i) => { const age = (t * (0.07 + (i % 4) * 0.025) + rnd(i + 21)) % 1, x = rnd(i + 4) * W + Math.sin(t * 1.2 + i) * 30, y = H + 80 - age * (H + 160), rot = f(t * 40 * (i % 2 ? 1 : -1) + i * 40), c = ['#ff7ab6', '#ffd98a', '#b07aff', '#7ae8e0'][i % 4], o = (0.5 * Math.sin(age * Math.PI)).toFixed(2);
    const g = i % 3 === 0 ? `<rect x="-9" y="0" width="18" height="40" rx="4" fill="${c}"/><path d="M-8,0 L8,0 L5,-22 L-5,-26Z" fill="#fff"/>` : i % 3 === 1 ? `<circle r="24" fill="${c}"/><circle r="14" fill="#fff" opacity="0.5"/>` : `<rect x="-4" y="-10" width="8" height="52" rx="4" fill="${c}"/><path d="M-12,-10 Q0,-48 12,-10Z" fill="#fff"/>`;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot}) scale(${f(0.9 + 0.6 * rnd(i + 8))})" opacity="${o}">${g}</g>`; }).join('');
  const bok = Array.from({ length: 22 }, (_, i) => `<circle cx="${f(rnd(i + 31) * W + Math.sin(t * 0.7 + i) * 40)}" cy="${f(rnd(i + 41) * H + Math.cos(t * 0.5 + i) * 50)}" r="${f(18 + rnd(i + 51) * 50)}" fill="${['#ffd0e8', '#d8c0ff', '#bff3ff'][i % 3]}" opacity="${(0.07 + 0.06 * Math.sin(t * 1.5 + i)).toFixed(3)}"/>`).join('');
    const STARS = Array.from({ length: 70 }, (_, i) => `<circle cx="${f(rnd(i + 3) * W)}" cy="${f(rnd(i + 8) * H * 0.75)}" r="${f(1 + rnd(i + 14) * 2.2)}" fill="#fff" opacity="${(0.25 + 0.5 * Math.abs(Math.sin(t * (0.8 + rnd(i) * 1.5) + i))).toFixed(2)}"/>`).join('');
  const CURLS = Array.from({ length: 6 }, (_, j) => { let d = ''; for (let i = 0; i < 34; i++) { const r = 4 + i * 2.7, an = i * 0.46; d += (i ? 'L' : 'M') + f(Math.cos(an) * r) + ',' + f(Math.sin(an) * r); } return `<g transform="translate(${f(rnd(j + 60) * W)},${f(300 + rnd(j + 70) * 1300 + Math.sin(t * 0.5 + j) * 50)}) rotate(${f(t * (14 + j * 4) * (j % 2 ? 1 : -1))}) scale(${f(1.1 + rnd(j + 80) * 1.2)})" opacity="${(0.25 + 0.2 * Math.sin(t + j)).toFixed(2)}"><path d="${d}" stroke="#ffcf7a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6dd" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/></g>`; }).join('');
  const FOG = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${f(((i * 210 + t * 26 * (1 + i % 3)) % 1500) - 220)}" cy="${f(1100 + (i % 5) * 150)}" rx="360" ry="80" fill="url(#fogG)" opacity="0.8"/>`).join('');
  const FLY = Array.from({ length: 26 }, (_, i) => { const x = rnd(i + 90) * W + Math.sin(t * 0.9 + i * 1.7) * 60, y = 900 + rnd(i + 99) * 900 + Math.cos(t * 0.7 + i) * 50, o = (0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.1))).toFixed(2); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + rnd(i + 5) * 3)}" fill="#e8ff9a" opacity="${o}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(16 + rnd(i + 7) * 10)}" fill="#e8ff9a" opacity="${(o * 0.2).toFixed(2)}"/>`; }).join('');
const bgNew = `<defs><linearGradient id="slBg22" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a1e"/><stop offset="0.55" stop-color="#14123a"/><stop offset="1" stop-color="#07040f"/></linearGradient><radialGradient id="mnG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff3d0" stop-opacity="0.8"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></radialGradient></defs><g><rect width="${W}" height="${H}" fill="url(#slBg22)"/>${STARS}
  ${[[250, 330, 90], [800, 620, 120], [300, 1380, 150]].map(([x, y, r], j) => { const ph = (t * 0.25 + j * 0.33) % 1; return `<g transform="translate(${x},${f(y + 20 * Math.sin(t * 0.6 + j))})"><circle r="${r * 2.6}" fill="url(#mnG)" opacity="${(0.35 + 0.15 * Math.sin(t + j)).toFixed(2)}"/><circle r="${r}" fill="#fff3d0"/><circle cx="${r * 0.35}" cy="${-r * 0.1}" r="${r * 0.88}" fill="#14123a" opacity="${(0.15 + 0.7 * Math.abs(Math.sin(ph * 3.14))).toFixed(2)}"/></g>`; }).join('')}
  ${Array.from({ length: 14 }, (_, i) => { const age = (t * (0.07 + (i % 4) * 0.02) + rnd(i + 5)) % 1, x = rnd(i + 2) * W + Math.sin(t + i) * 50, y = -120 + age * (H + 240), n = 1 + Math.floor(rnd(i + 8) * 30); return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(Math.sin(t * 0.8 + i) * 40 + i * 20)}) scale(${f(0.7 + rnd(i + 3) * 0.7)})" opacity="${(0.55 * Math.sin(age * Math.PI)).toFixed(2)}"><rect x="-44" y="-52" width="88" height="104" rx="8" fill="#f6efe6" stroke="#12090a" stroke-width="4"/><rect x="-44" y="-52" width="88" height="28" rx="8" fill="#d0102a"/><text x="0" y="30" font-family="Anton" font-size="46" text-anchor="middle" fill="#12090a">${n}</text></g>`; }).join('')}
  ${Array.from({ length: 16 }, (_, i) => { const age = (t * (0.09 + (i % 4) * 0.03) + rnd(i + 17)) % 1, x = rnd(i + 12) * W + Math.sin(t * 1.1 + i) * 40, y = H + 60 - age * (H + 160); return `<path d="M0,16 C-30,-6 -20,-30 0,-14 C20,-30 30,-6 0,16Z" transform="translate(${f(x)},${f(y)}) scale(${f(0.8 + rnd(i + 4) * 0.8)})" fill="#ff5a8a" opacity="${(0.5 * Math.sin(age * Math.PI)).toFixed(2)}"/>`; }).join('')}
  ${[0, 1, 2].map((i) => { const ph = ((t * 0.35 + i / 3) % 1); return `<circle cx="540" cy="1000" r="${f(100 + ph * 800)}" fill="none" stroke="#9ad0ff" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.4 * (1 - ph)).toFixed(2)}"/>`; }).join('')}
  </g>`;
  const board = `<g transform="translate(540,${f(900 + 40 * ex)}) scale(${f(1 + 0.16 * ex)})" opacity="${k.toFixed(2)}"><ellipse cx="0" cy="470" rx="400" ry="40" fill="#000" opacity="0.4" filter="url(#fb)"/><rect x="-360" y="-240" width="720" height="640" rx="22" fill="url(#slB)" stroke="${OUT}" stroke-width="10"/><path d="M-360,-80 H360 M-360,200 H360" stroke="#fff" stroke-opacity="0.7" stroke-width="5"/><text x="-330" y="-176" font-family="Bungee" font-size="${fitFs('LAZY DAWNS', 640, 50)}" fill="#fff">LAZY DAWNS</text><text x="-330" y="-112" font-family="Bungee" font-size="${fitFs('DÍA 21/30', 640, 50)}" fill="#ffb84a">DÍAS 22 · 23 · 24</text>${tl.map((l, i) => `<text x="-330" y="${i * 86 + 10}" font-family="Righteous" font-size="${fs}" fill="#fff">${esc(l)}</text>`).join('')}<text x="-330" y="266" font-family="Righteous" font-size="30" fill="#9ca3af">TRES MESES EN UN SOLO VIDEO</text>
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
const stepBanners = [];
const TRANS = [[T.m1A, 'cut2', 0.5], [T.m2A, 'cut2', 0.5], [T.m3A, 'cut2', 0.5], [T.anonA, 'cut2', 0.3]];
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
const hairAt = (t, sway) => ({ hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1, sway });
const sceneAt = (t) => (t < T.slateA + 2.0 ? 'station' : t < T.m1A ? 'home' : t < T.m2A ? 'boutique' : t < T.m3A ? 'salon' : t < T.anonA ? 'spa' : 'home');
const GK = (sc, t = 0) => (sc === 'home' ? 1 : 0.88);
// ---- inserts de celular (todas las pantallas: un solo contacto / feed de comentarios coherente) ----
const phoneBody = (t, sw, sh, inner, tremble = 0, rot = 0, sc = 1.35, cy = 880) => `<g transform="translate(540,${f(cy + tremble)}) rotate(${rot}) scale(${sc})"><rect x="${-sw / 2 - 16}" y="${-sh / 2 - 16}" width="${sw + 32}" height="${sh + 32}" rx="56" fill="#2a2a34" stroke="${OUTL}" stroke-width="7"/><defs><clipPath id="cpS"><rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" rx="42"/></clipPath></defs><g clip-path="url(#cpS)">${inner}</g><rect x="-44" y="${-sh / 2 + 10}" width="88" height="24" rx="12" fill="#05050a"/></g>`;
const SW = 340, SH = 700, ST = -SH / 2;
const AVC = ['#ff7ab6', '#7dd3fc', '#ffd98a', '#a78bfa', '#6ee7b7', '#fb923c'];
const avatar = (x, y, r, i, ch) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${AVC[i % 6]}" stroke="#000" stroke-width="2"/><text x="${x}" y="${f(y + r * 0.36)}" font-family="Inter" font-weight="800" font-size="${f(r * 1.05)}" text-anchor="middle" fill="#12090a">${ch}</text>`;
const COMMENTS = [['@maya_style', 'M', 'Entonces nunca serás modelo', 412], ['@lauraf', 'L', 'Qué mala declaración', 288], ['@diego.tv', 'D', 'Todos se burlan de ti', 905], ['@sofi_x', 'S', 'Ya lo guardé jaja', 176]];
const commentCard = (y, k, i, c, hl = false, big = 1) => { const [u, ch, txt, lk] = c; const ls = wrapTxt(txt, SW - 130, 24 * big, 700); const hgt = 54 + ls.length * 30 * big;
  return `<g transform="translate(0,${f(y)})" opacity="${k.toFixed(2)}"><rect x="${-SW / 2 + 14}" y="0" width="${SW - 28}" height="${hgt}" rx="18" fill="${hl ? '#3a0a18' : '#1a2132'}" stroke="${hl ? '#ff2a3a' : '#2a3350'}" stroke-width="${hl ? 4 : 2}"/>${avatar(-SW / 2 + 52, 34, 20, i, ch)}<text x="${-SW / 2 + 84}" y="30" font-family="Inter" font-weight="800" font-size="${20 * big}" fill="${hl ? '#ff6a7a' : '#9fb4d8'}">${esc(u)}</text>${ls.map((l, q) => `<text x="${-SW / 2 + 84}" y="${f(58 * big + q * 30 * big)}" font-family="Inter" font-weight="700" font-size="${24 * big}" fill="#fff">${esc(l)}</text>`).join('')}<text x="${SW / 2 - 30}" y="${hgt - 14}" font-family="Inter" font-weight="800" font-size="18" text-anchor="end" fill="#ff7a9a">♥ ${lk}</text></g>`; };
const MSG = 'Falta poco, Lazy. Muy poco para tu gran final. Disfruta lo que te queda.';
const msgPhone = (t) => { const a = T.msgA, b = T.vote - 0.2, k = win(t, a, b, 0.2, 0.3); if (k <= 0) return '';
  const buzz = Math.sin(t * 58) * (t < a + 1.0 ? 3.4 : 0.9), banner = clamp((t - a) / 0.25) * (1 - clamp((t - (a + 1.3)) / 0.3)), chat = clamp((t - (a + 1.1)) / 0.3), msgIn = clamp((t - (T.finalA - 0.05)) / 0.35);
  const ls = wrapTxt(MSG, SW - 120, 25, 700), bh = 44 + ls.length * 32;
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/>
    <g opacity="${banner.toFixed(2)}"><defs><radialGradient id="mg" cx="0.5" cy="0.2" r="0.9"><stop offset="0" stop-color="#3a0a18"/><stop offset="1" stop-color="#07050c"/></radialGradient></defs><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="url(#mg)"/><text x="0" y="${ST + 130}" font-family="Inter" font-weight="800" font-size="74" text-anchor="middle" fill="#fff">23:07</text><g transform="translate(0,${f(ST + 200 + 14 * (1 - banner))})"><rect x="${-SW / 2 + 12}" y="0" width="${SW - 24}" height="92" rx="22" fill="#fff" fill-opacity="0.94"/><circle cx="${-SW / 2 + 52}" cy="46" r="24" fill="#1a1a22" stroke="#ff2a3a" stroke-width="3"/><text x="${-SW / 2 + 52}" y="56" font-family="Anton" font-size="30" text-anchor="middle" fill="#ff6a7a">?</text><text x="${-SW / 2 + 90}" y="38" font-family="Inter" font-weight="800" font-size="20" fill="#12090a">Anónimo</text><text x="${-SW / 2 + 90}" y="66" font-family="Inter" font-weight="600" font-size="18" fill="#444">Mensaje nuevo · ahora</text></g></g>
    <g opacity="${chat.toFixed(2)}"><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="86" fill="#161b26"/><circle cx="${-SW / 2 + 48}" cy="${ST + 44}" r="24" fill="#1a1a22" stroke="#ff2a3a" stroke-width="3"/><text x="${-SW / 2 + 48}" y="${ST + 54}" font-family="Anton" font-size="30" text-anchor="middle" fill="#ff6a7a">?</text><text x="${-SW / 2 + 90}" y="${ST + 52}" font-family="Inter" font-weight="800" font-size="24" fill="#fff">Anónimo</text>
      <g transform="translate(0,${f(ST + 140 + 20 * (1 - msgIn))})" opacity="${msgIn.toFixed(2)}"><rect x="${-SW / 2 + 16}" y="0" width="${SW - 60}" height="${bh}" rx="22" fill="#2a1a2e" stroke="#ff2a3a" stroke-width="${f(3 + 2 * Math.sin(t * 8))}"/>${ls.map((l, q) => `<text x="${-SW / 2 + 36}" y="${f(44 + q * 32)}" font-family="Inter" font-weight="700" font-size="25" fill="#fff">${esc(l)}</text>`).join('')}</g></g>`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, buzz, Math.sin(t * 1.5) * 0.7)}</g>`; };
// ---- M en la estacion abandonada: silueta con capucha mirando el reloj detenido; otra silueta detras ----
const stationFg = (t) => { const Pm = poseClip('idle', t), s = 0.82, ground = 1540, x = 640, sc = 1 + 0.01 * Math.sin(t); const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  const dude = `<g opacity="0.85" transform="translate(190,${ground - 64}) scale(0.4)"><g filter="url(#mdk21)"><path d="M-110,420 Q-130,40 -40,-10 L40,-10 Q130,40 110,420Z" fill="#000"/><ellipse cx="0" cy="-60" rx="62" ry="68" fill="#000"/><path d="M-80,-64 Q0,-140 80,-64" fill="#000"/></g></g>`;
  const beacon = `<ellipse cx="140" cy="1180" rx="300" ry="160" fill="${Math.sin(t * 5) > 0 ? '#ff2a3a' : '#2a6aff'}" opacity="${(0.12 + 0.1 * pulse).toFixed(2)}" filter="url(#b10)"/>`;
  return `${beacon}${dude}<g transform="translate(${f(x - 520 * s * sc)},${f(ground - 1420 * s * sc)}) scale(${f(s * sc)})"><g filter="url(#mdk21)">${renderM(Pm)}</g></g><circle cx="150" cy="852" r="${f(26 + 10 * pulse)}" fill="#ff2a3a" opacity="${(0.25 + 0.4 * pulse).toFixed(2)}" filter="url(#b10)"/>`; };
// ---- cierre: zapatilla / unas ----
const ICON = ICON22;
const CAM = [[0, 1.0, 540, 960], [L.i1.start, 1.12, 640, 1040], [L.i1.end - 0.6, 1.35, 640, 900], [T.slateA, 1.0, 540, 960], [T.slateA + 2.0, 1.0, 540, 960], [T.hookA, 1.05, 400, 1000], [T.l2A, 1.1, 420, 980], [T.m1A - 0.1, 1.0, 540, 960],
  [T.m1A + 0.6, 1.04, 330, 980], [T.dressA - 0.2, 1.05, 300, 1000], [T.dressA + 0.3, 1.4, 300, 880], [T.sandA, 1.5, 280, 1380], [T.sandA + 1.4, 1.05, 330, 1000], [T.willA, 1.0, 540, 990], [T.l4A + 1.0, 1.08, 560, 980], [T.l5A, 1.14, 580, 960], [T.m2A - 0.1, 1.0, 540, 960],
  [T.m2A + 0.6, 1.1, 400, 1040], [T.fileA, 1.4, 360, 1120], [T.polishA, 1.4, 380, 1120], [T.lampA, 1.3, 400, 1100], [T.l7A, 1.04, 460, 990], [T.l8A, 1.1, 480, 980], [T.dustinA, 1.0, 540, 990], [T.l9A, 1.0, 540, 960], [T.l10A, 1.5, 700, 760], [T.m3A - 0.1, 1.0, 540, 960],
  [T.m3A + 0.6, 1.06, 340, 980], [T.cleanA, 1.25, 330, 900], [T.sunA, 1.25, 340, 900], [T.waterA, 1.25, 340, 900], [T.glowA, 1.4, 330, 850], [T.will2A, 1.02, 540, 990], [T.l13A, 1.1, 600, 960], [T.anonA, 1.0, 400, 980], [T.finalA, 1.2, 400, 900], [T.vote, 1.0, 540, 980], [DUR, 1.0, 540, 980]];
function camAt(t) {
  let i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)]; const u = smooth((t - a[0]) / Math.max(1e-3, b[0] - a[0]));
  const shake = win(t, T.slateA + 0.55, T.slateA + 1.1, 0.02, 0.4) * 8 + win(t, T.dressA - 0.05, T.dressA + 0.4, 0.02, 0.3) * 8 + win(t, T.msgA, T.msgA + 0.6, 0.02, 0.4) * 6 + win(t, T.dustinA + 0.6, T.dustinA + 1.0, 0.02, 0.3) * 3;
  return { z: lerp(a[1], b[1], u) * (1 + 0.012 * Math.sin(t * 0.7)), x: lerp(a[2], b[2], u) + Math.sin(t * 61) * shake * 0.6, y: lerp(a[3], b[3], u) + Math.cos(t * 53) * shake * 0.6 };
}
const gesture = (t) => {
  const HOLD = [[488, 600], [536, 600]], CLASP = [[500, 640], [524, 640]], OUTS = [[320, 560], [704, 560]], LOW = [[455, 760], [569, 760]], FRONT = [[466, 660], [558, 660]], MOUTH = [[488, 560], [536, 560]];
  if (t < T.hookA) return null;
  if (t < T.dressA - 0.3) return { L: CLASP[0], R: CLASP[1] };
  if (t < T.dressA + 1.6) return { L: OUTS[0], R: OUTS[1] };
  if (t < T.willA) return { L: LOW[0], R: LOW[1] };
  if (t < T.m2A) return { L: HOLD[0], R: HOLD[1] };
  if (t < T.l7A) return { L: FRONT[0], R: FRONT[1] };
  if (t < T.l7A + 1.6) return { L: MOUTH[0], R: MOUTH[1] };
  if (t < T.m3A) return { L: CLASP[0], R: CLASP[1] };
  if (t >= T.cleanA && t < T.waterA) return { L: LOW[0], R: [546, 420] };
  if (t >= T.waterA && t < T.will2A) return { L: CLASP[0], R: CLASP[1] };
  if (t >= T.will2A && t < T.anonA) return { L: HOLD[0], R: HOLD[1] };
  if (t >= T.anonA && t < T.vote) return { L: [468, 540], R: [556, 540] };
  return { L: CLASP[0], R: CLASP[1] };
};
const monthStamp = (t, a, label, sub, col) => { const k = win(t, a, a + 2.4, 0.2, 0.3); if (k <= 0) return ''; const p = pop(t, a, 0.35);
  return `<g transform="translate(540,330) rotate(${f(-3 + 2 * Math.sin(t * 1.4))}) scale(${f(p)})" opacity="${k.toFixed(2)}"><rect x="-300" y="-84" width="600" height="168" rx="30" fill="#000" opacity="0.4" transform="translate(6,8)"/><rect x="-300" y="-84" width="600" height="168" rx="30" fill="${col}" stroke="${OUT}" stroke-width="9"/><rect x="-280" y="-72" width="560" height="42" rx="20" fill="#fff" opacity="0.25"/><text x="0" y="22" font-family="Anton" font-size="104" text-anchor="middle" fill="${OUT}">${label}</text><text x="0" y="62" font-family="Anton" font-size="34" text-anchor="middle" fill="${OUT}" letter-spacing="3">${sub}</text></g>`; };
const outroCard = (t) => { const a = T.outroA; if (t < a) return ''; const u = t - a, k = clamp(u / 0.6), tk = clamp((t - T.outroTitle) / 0.5), cut = t >= T.outroEnd; if (cut) return `<rect width="${W}" height="${H}" fill="#000"/>`;
  const beat = (t * 1.2) % 1, hb = Math.exp(-beat * 9) + 0.6 * Math.exp(-Math.max(0, beat - 0.28) * 11) * (beat > 0.28 ? 1 : 0), zoom = 1 + 0.03 * ((t - a) / (T.outroEnd - a));
  return `<defs><radialGradient id="otg" cx="0.5" cy="0.5" r="0.8"><stop offset="0" stop-color="#2a0610"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="${W}" height="${H}" fill="#000" opacity="${k.toFixed(2)}"/><rect width="${W}" height="${H}" fill="url(#otg)" opacity="${(k * (0.5 + 0.5 * hb)).toFixed(2)}"/>
   <g transform="translate(540,960) scale(${f(zoom)}) translate(-540,-960)">${[0, 1, 2].map((i) => { const ph = ((t * 0.55 + i / 3) % 1); return `<circle cx="540" cy="960" r="${f(60 + ph * 640)}" fill="none" stroke="#ff2a3a" stroke-width="${f(5 * (1 - ph) + 1)}" opacity="${(0.4 * (1 - ph) * k).toFixed(2)}"/>`; }).join('')}
   <rect x="120" y="800" width="840" height="4" fill="#ff2a3a" opacity="${(tk * 0.9).toFixed(2)}"/><rect x="120" y="1230" width="840" height="4" fill="#ff2a3a" opacity="${(tk * 0.9).toFixed(2)}"/>
   <text x="540" y="990" font-family="Anton" font-size="${fitFs('MUY PRONTO', 840, 150)}" text-anchor="middle" fill="#fff" letter-spacing="10" opacity="${tk.toFixed(2)}" transform="translate(${f((1 - tk) * -40)},0)">MUY PRONTO</text>
   <text x="540" y="1166" font-family="Anton" font-size="${fitFs('EL GRAN FINAL', 840, 96)}" text-anchor="middle" fill="#ff2a3a" letter-spacing="14" opacity="${clamp((t - T.outroTitle - 0.5) / 0.5).toFixed(2)}">EL GRAN FINAL</text></g>
   <rect width="${W}" height="${H}" fill="#fff" opacity="${(Math.max(0, 1 - Math.abs(t - T.outroTitle) / 0.06) * 0.35).toFixed(3)}"/>`; };
const PLATE_BY = { station: platePng.station, home: platePng.home, boutique: platePng.boutique, salon: platePng.salon, spa: platePng.spa };
// ---- estado de Lazy en el tiempo (look del Dia 21 -> vestido negro con dorado + sandalias plata -> piel clara) ----
const lazyLook = (t) => { const gown = t >= T.dressA;
  const skinRamp = clamp((t - (T.m3A + 0.8)) / (T.glowA + 0.9 - (T.m3A + 0.8))); const skin = 0.46 * smooth(skinRamp), light = t >= T.glowA ? clamp((t - T.glowA) / 0.5) : 0;
  return { gown, skin, light }; };
function frame(t) {
  const P = pose(t), cam = camAt(t), sc = sceneAt(t); CURPLATE = PLATE_BY[sc]; NAILS.on = true; NAILS.style = 'red';
  const mkLazy = () => { const lk = lazyLook(t); setFace(lk.skin, lk.light); FIT.on = true; FIT.tex = lk.gown ? 'foil' : null; FIT.kind = lk.gown ? 'gownE' : 'dressA'; FIT.mud = 0; SHOE.on = false; SHOE.sand = lk.gown ? ['#e8ebf1', '#cfd3dc', '#8d92a3'] : null; SHOE.tex = lk.gown ? 'chrome' : null;
    const P2 = defPose2(); const e = P2.eyes; e.blinkL = P.blink.l; e.blinkR = P.blink.r; e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
    P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.open > 0.2 ? 1 : 0.2;
    P2.head.yaw = (P.yaw || 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0); P2.hairOv = hairAt(t, P.hair.sway); P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1;
    P2.noseStyle = 'D'; P2.noseK = 1.35;
    const g = gesture(t);
    if (g) { const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1);
      P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = g.L && g.L[1] > 580 && g.L[1] < 620 ? [0.6, 0.6, 0.6, 0.6, 0.6] : [0.25, 0.25, 0.25, 0.25, 0.25]; }
    if (t > T.cta3 - 0.3) { const k = clamp((t - T.cta3 + 0.3) / 0.3); const kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, [800, 330], -1); P2.armR.r1 = kR.r1 * k; P2.armR.r2 = kR.r2 * k; P2.handR.spread = 1.2; }
    const svgL = renderCharacter(P2); return lk.skin > 0.005 ? skinLight(svgL) : svgL; };
  const lzInner = sc === 'station' ? '' : mkLazy();
  const gk = GK(sc, t); const lkk = lazyLook(t); const bk = lkk.gown ? 'g' : 'd'; if (sc !== 'station' && !LBOX[bk]) LBOX[bk] = bboxOf(lzInner, 0, 0); const bb = LBOX[bk] || { top: 124, bottom: LB }; const ls = sc === 'station' ? LS0 * gk : (marilH() * gk) / (bb.bottom - bb.top); const LBx = bb.bottom; if (process.env.DBGB) console.error('bb', JSON.stringify(bb), 'MARI_H', MARI_H, 'ls', ls, 'LB', LB); const lx = sc === 'home' ? 320 : sc === 'boutique' ? 250 : sc === 'salon' ? 220 : 290; const ly = 1655;
  const lazyG = sc !== 'station' ? `<g transform="translate(${f(lx - 512 * ls)},${f(ly - LBx * ls)}) scale(${f4(ls)})"><use href="#lzSrc"/></g>` : '';
  const shadow = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="${f(22 * gk)}" fill="#000" opacity="0.32"/>`;
  const shLazy = sc !== 'station' ? shadow(lx, ly, 300 * ls) : '';
  const s2 = 939 * gk / 911; let others = '';
  // Will: entra en la boutique (mes 1) y en el cuarto de cuidado (mes 3)
  const willIn = (sc === 'boutique' && t >= T.willA - 0.2) || (sc === 'spa' && t >= T.will2A - 0.2);
  if (willIn) { const t0 = sc === 'boutique' ? T.willA : T.will2A, k = ease((t - t0 + 0.2) / 0.9), wx = lerp(1350, sc === 'boutique' ? 700 : 760, k); const talk = MOUTHW('Y', t);
    const bodyW = drawWill({ mood: talk > 0.1 ? 'calm' : 'worry', t, part: 'body', mouthOpen: talk, hands: 'none', blink: blinkOf(t, 0.9) }); others += `${shadow(wx, ly, 230 * s2)}<g transform="translate(${f(wx)},${f(ly - 774 * s2)}) scale(${f4(s2)})">${bodyW}</g>`; }
  // Yaz (manicurista) y Mari + Dustin en el salon
  if (sc === 'salon') {
    const yIn = t < T.l7A + 0.3 ? 1 : 1 - ease((t - T.l7A - 0.3) / 0.6); if (yIn > 0.02) { const yx = lerp(1350, 820, ease((t - T.m2A) / 0.8)) + (1 - yIn) * 600;
      const bodyY = drawYaz({ mood: 'happy', t, part: 'body', mouthOpen: 0.05, blink: blinkOf(t, 0.4), hands: 'none' }); const sy = 0.96 * gk; others += `${shadow(yx, ly, 230 * sy)}<g transform="translate(${f(yx)},${f(ly - 710 * sy)}) scale(${f4(sy)})">${bodyY}</g>`; }
    if (t >= T.l7A - 0.8) { const mx = lerp(1400, 520, ease((t - T.l7A + 0.8) / 1.0)); const talkM = MOUTHW('M', t);
      const bodyM = drawMariFront({ mood: 'happy', t, part: 'body', ph: 0, amp: 0, mouthOpen: talkM, blink: blinkOf(t, 1.3), armL: { x: -150, y: 520 }, armR: { x: 150, y: 520 }, bob: Math.sin(t * 1.9) * 2, roll: 0, hands: 'none', look: 0 });
      const sm = MS * gk; others += `${shadow(mx, ly, 230 * sm / MS * 0.77)}<g transform="translate(${f(mx)},${f(ly - MFEET * sm)}) scale(${f4(sm)})">${bodyM}</g>`; }
    if (t >= T.dustinA) { const dx = lerp(1400, 810, ease((t - T.dustinA) / 1.0)); const talkD = MOUTHW('X', t);
      const bodyD = drawDustin({ mood: t >= T.l10A ? 'calm' : 'happy', t, part: 'body', mouthOpen: talkD, hands: 'none', blink: blinkOf(t, 0.7) }); others += `${shadow(dx, ly, 230 * s2)}<g transform="translate(${f(dx)},${f(ly - 790 * s2)}) scale(${f4(s2)})">${bodyD}</g>`; }
  }
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const bgImg = PLATE_BY[sc];
  const bg = `<g transform="${par(0.85)}"><image href="${bgImg}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/></g>`;
  const dim = sc === 'home' && t >= T.anonA ? `<rect width="${W}" height="${H}" fill="#06030c" opacity="0.55"/>` : '';
  const worldInner = `${bg}${dim}<g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${sc === 'station' ? stationFg(t) : ''}${shLazy}${lazyG}${others}</g>`;
  const tr = transitionAt(t); const wrapW = (scl, dx, op) => `<g opacity="${op}" transform="translate(${540 + dx},960) scale(${scl}) translate(-540,-960)">${worldInner}</g>`;
  const world0 = tr.on ? wrapW(tr.sc, 0, 1) + `<rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const vk = sc === 'station' ? 0.7 : 0.3;
  const vignette = `<defs><radialGradient id="vgn" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05000a" stop-opacity="${vk}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vgn)"/>`;
  const tk = Math.max(0, 1 - Math.abs(t - (T.dressA + 0.05)) / 0.45), tg = Math.max(0, 1 - Math.abs(t - (T.glowA + 0.25)) / 0.5);
  const burst = (tk > 0.01 || tg > 0.01) ? `<g opacity="${Math.max(tk, tg).toFixed(2)}"><rect width="${W}" height="${H}" fill="#fff" opacity="${(0.5 * Math.max(tk, tg)).toFixed(2)}"/>${SPK(t, 22, 60, 300, 960, 1300, Math.max(tk, tg))}</g>` : '';
  const flashR = Math.max(0, 1 - Math.abs(t - T.dressA) / 0.14) * 0.5 + Math.max(0, 1 - Math.abs(t - T.msgA) / 0.1) * 0.35;
  const alarm = (t >= T.msgA && t < T.vote) ? `<rect width="${W}" height="${H}" fill="#ff1a2a" opacity="${(0.05 + 0.06 * (0.5 + 0.5 * Math.sin(t * 8))).toFixed(3)}"/>` : '';
  const stamps = monthStamp(t, T.m1A + 0.35, 'MES 1', 'VESTIDO Y SANDALIAS', '#ffe14d') + monthStamp(t, T.m2A + 0.35, 'MES 2', 'UÑAS', '#ff9ac8') + monthStamp(t, T.m3A + 0.35, 'MES 3', 'CUIDADO DE LA PIEL', '#9ae8c8');
  SKINL.k = lazyLook(t).skin; const DEFS_L = (SKINL.k > 0.005 && sc !== 'station') ? skinLight(ALLDEFS) : ALLDEFS;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${DEFS_L}${MDEFS}${FDEFS}<defs><g id="lzSrc">${lzInner}</g><filter id="mdk21"><feColorMatrix values="0.14 0 0 0 0  0 0.14 0 0 0  0 0 0.2 0 0  0 0 0 1 0"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter><filter id="b6"><feGaussianBlur stdDeviation="6"/></filter></defs>${world0}${vignette}${alarm}${burst}${slateIntro(t - T.slateA)}
    ${stamps}${insAll(t)}${msgPhone(t)}
    ${t < T.vote || t >= T.outroA ? '' : ''}${t < T.vote ? captions(t) : ''}${t >= T.vote && t < T.outroA ? endCard(t) : ''}<rect width="${W}" height="${H}" fill="#fff" opacity="${flashR.toFixed(3)}"/>${outroCard(t)}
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