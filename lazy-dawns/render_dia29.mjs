// Lazy Dawns - DIAS 22-24: tres meses despues (vestido negro con dorado + sandalias plata, unas, cuidado de piel, mensaje anonimo, voto peinado o maquillaje, cierre 'muy pronto'). Todo 2D.
// Uso: node render_dia21.mjs preview 5 12 ...   |   node render_dia21.mjs <inicio> <fin> <salida.mp4>   |   node render_dia21.mjs audit
import { Resvg } from '@resvg/resvg-js';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defs, hand } from './lazy_lib.mjs';
import { drawLazy, LASHX, EYEX, BROWX, LIPX, NOSEDY, MOUTHX } from './rig.mjs';
import { handsToTargets, drawDante } from './chars.mjs';
import { TOOLS } from './chars12.mjs';
import { drawWill } from './chars17.mjs'; import { drawSusan } from './chars18.mjs'; import './chars19.mjs'; import { drawOfficer, drawMariRun, drawMariFront, drawOwl } from './chars20.mjs'; import { mariCabina } from './mari_cabina20.mjs'; import { drawMari2 } from './chars15.mjs'; import { renderM } from './rig2d/m_character.mjs'; import { poseClip } from './rig2d/m_clips.mjs';
import { LOOK, MK, JAW, FACEK, NECK, FIT } from './rig2d/character.mjs';
import { applyFinalFace, resetFace, applyDay16Face, applyDay18Face, applyFaceD, HAIR_25 } from './face_final.mjs';
import { renderCharacter, defaultPose as defPose2, ik2, SK as SK2, ALLDEFS, NAILS, applyBody } from './rig2d/character.mjs';
import { MDEFS } from './rig2d/m_character.mjs'; import { drawDustin, drawYaz } from './chars14.mjs'; import { ICON22 } from './chars22.mjs'; import { ICON25, drawFire } from './chars25.mjs'; import { drawNuria, drawMontes } from './chars13.mjs'; import { drawVero } from './chars21.mjs'; import { SKINL, OUTLN, SHOE, skinLight } from './rig2d/character.mjs'; import { RIMK } from './rig.mjs';
import { drawDetective, drawDad, DADDEF } from './chars28.mjs';
import { makeDirector } from './director_d29.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const B = path.join(here, 'build/dia29');

const W = 1080, H = 1920, FPS = 60;
const FDIR = path.join(here, '../assets/fonts/');
const ropt = { font: { fontFiles: ['Anton-Regular.ttf', 'Bungee-Regular.ttf', 'Righteous-Regular.ttf'].map((f) => FDIR + f), loadSystemFonts: true, defaultFontFamily: 'Inter' } };
const ICON = { ...ICON25 };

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
const T = Object.fromEntries(Object.keys(L).map((k) => [k + 'A', L[k].start]));
Object.assign(T, { slateA: L.i1.end + 0.15 });
T.slateEnd = T.slateA + 3.7; T.homeA = 9999; T.closeA = 9999; T.openA = 9999; T.walks = [[0, 0.01]];
T.crashA = w('e4', 'estruendo') - 0.12; T.g0 = L.f0.end - 0.6; T.g1 = L.f0.end + 1.0; T.glitchA = T.g0 + 0.9; T.vote = L.f0.end + 1.9;
T.cta1 = T.vote + 3.4; T.cta2 = T.vote + 4.8; T.cta3 = T.vote + 6.2;
const DUR = T.vote + 10.5;
T.scenes = [T.slateEnd, T.a2A, T.a3A, T.a4A, T.a5A, T.a6A, T.a7A, T.a8A, T.a9A, T.a10A, T.a11A, T.a12A, T.c1A, T.c2A, T.c3A, T.c4A, T.c5A, T.c6A, T.c7A, T.c8A, T.c9A, T.b1A, T.b2A, T.b3A, T.c10A, T.c11A, T.d1A, T.d2A, T.d3A, T.d4A, T.d5A, T.d6A, T.d7A, T.e1A, T.e3A, T.e4A, T.e5A, T.f0A];
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
const pose = makeDirector({ L, T, DUR });
const FULL = JSON.parse(JSON.stringify(LOOK));


const b64 = (buf) => 'data:image/png;base64,' + Buffer.from(buf).toString('base64');
const grainPng = b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.42"/></filter><rect width="${W}" height="${H}" filter="url(#g)" opacity="0.28"/></svg>`, ropt).render().asPng());
const FDEFS = `<defs><linearGradient id="fRed" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a00"/><stop offset="0.55" stop-color="#e01a10"/><stop offset="1" stop-color="#7a0a08" stop-opacity="0.8"/></linearGradient><linearGradient id="fOr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23a"/><stop offset="0.6" stop-color="#ff8a00"/><stop offset="1" stop-color="#ff3a10" stop-opacity="0.7"/></linearGradient><linearGradient id="fYe" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#fff2a0"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0.6"/></linearGradient><radialGradient id="fSmoke" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#2a2a32" stop-opacity="0.85"/><stop offset="1" stop-color="#2a2a32" stop-opacity="0"/></radialGradient><radialGradient id="fGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff9a30" stop-opacity="0.8"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient><filter id="fb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="fb2" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
const insLabel = (txt, col = '#ffe14d', y = 1320, fs = 78) => `<text x="540" y="${y - 118}" font-family="Anton" font-size="${fitFs(txt, 940, fs)}" text-anchor="middle" fill="${col}" stroke="${OUT}" stroke-width="14" paint-order="stroke" letter-spacing="3">${txt}</text>`;
const sparkle = (x, y, s, o = 1, c = '#fff') => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="${c}"/></g>`;
const SPK = (u, n, x0, y0, wv, hv, op = 1) => [...Array(n)].map((_, i) => sparkle(x0 + (i * 83) % wv, y0 + (i * 57) % hv, 0.5 + 0.5 * Math.sin(u * 14 + i), op * (0.5 + 0.5 * Math.sin(u * 9 + i * 2)))).join('');
const charDefs = defs('e3d');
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
  if (process.env.NOCAP) return "";
  const cur = DATA.lines.find((l) => t >= l.start - 0.15 && t <= l.end + 0.3); if (!cur) return '';
  const sp = SPEAK[cur.who]; const groups = []; let g = [];
  cur.words.forEach(([ww, s, e]) => { g.push({ w: ww, s, e }); if (g.length === 3 || /[.?!:]$|\.\.\.$/.test(ww)) { groups.push(g); g = []; } }); if (g.length) groups.push(g);
  const grp = groups.find((gr) => t >= gr[0].s - 0.05 && t <= gr[gr.length - 1].e + 0.25) || (groups.filter((gr) => gr[0].s <= t).pop() || groups[0]);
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
  const tl = ['LA AZOTEA', 'BAJO LA TORMENTA']; const fs = Math.min(...tl.map((l) => { const w0 = measure(l, 64, 400, 'Righteous'); return w0 > 590 ? Math.floor(64 * 590 / w0) : 64; }));

  const aur = [0, 1, 2].map((j) => { let top = '', bot = ''; for (let i = 0; i <= 12; i++) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); top += (i ? 'L' : 'M') + f(x) + ',' + f(y - 110 - 40 * Math.sin(t * 0.6 + i + j)); } for (let i = 12; i >= 0; i--) { const x = i * W / 12, y = 520 + j * 280 + 120 * Math.sin(t * 0.9 + i * 0.7 + j * 2); bot += 'L' + f(x) + ',' + f(y + 130 + 40 * Math.cos(t * 0.7 + i + j)); } return `<path d="${top}${bot}Z" fill="url(#au${j})" filter="url(#sl30)" opacity="${(0.6 + 0.2 * Math.sin(t + j)).toFixed(2)}"/>`; }).join('');
  const cos = Array.from({ length: 16 }, (_, i) => { const age = (t * (0.07 + (i % 4) * 0.025) + rnd(i + 21)) % 1, x = rnd(i + 4) * W + Math.sin(t * 1.2 + i) * 30, y = H + 80 - age * (H + 160), rot = f(t * 40 * (i % 2 ? 1 : -1) + i * 40), c = ['#ff7ab6', '#ffd98a', '#b07aff', '#7ae8e0'][i % 4], o = (0.5 * Math.sin(age * Math.PI)).toFixed(2);
    const g = i % 3 === 0 ? `<rect x="-9" y="0" width="18" height="40" rx="4" fill="${c}"/><path d="M-8,0 L8,0 L5,-22 L-5,-26Z" fill="#fff"/>` : i % 3 === 1 ? `<circle r="24" fill="${c}"/><circle r="14" fill="#fff" opacity="0.5"/>` : `<rect x="-4" y="-10" width="8" height="52" rx="4" fill="${c}"/><path d="M-12,-10 Q0,-48 12,-10Z" fill="#fff"/>`;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot}) scale(${f(0.9 + 0.6 * rnd(i + 8))})" opacity="${o}">${g}</g>`; }).join('');
  const bok = Array.from({ length: 22 }, (_, i) => `<circle cx="${f(rnd(i + 31) * W + Math.sin(t * 0.7 + i) * 40)}" cy="${f(rnd(i + 41) * H + Math.cos(t * 0.5 + i) * 50)}" r="${f(18 + rnd(i + 51) * 50)}" fill="${['#ffd0e8', '#d8c0ff', '#bff3ff'][i % 3]}" opacity="${(0.07 + 0.06 * Math.sin(t * 1.5 + i)).toFixed(3)}"/>`).join('');
    const STARS = Array.from({ length: 70 }, (_, i) => `<circle cx="${f(rnd(i + 3) * W)}" cy="${f(rnd(i + 8) * H * 0.75)}" r="${f(1 + rnd(i + 14) * 2.2)}" fill="#fff" opacity="${(0.25 + 0.5 * Math.abs(Math.sin(t * (0.8 + rnd(i) * 1.5) + i))).toFixed(2)}"/>`).join('');
  const CURLS = Array.from({ length: 6 }, (_, j) => { let d = ''; for (let i = 0; i < 34; i++) { const r = 4 + i * 2.7, an = i * 0.46; d += (i ? 'L' : 'M') + f(Math.cos(an) * r) + ',' + f(Math.sin(an) * r); } return `<g transform="translate(${f(rnd(j + 60) * W)},${f(300 + rnd(j + 70) * 1300 + Math.sin(t * 0.5 + j) * 50)}) rotate(${f(t * (14 + j * 4) * (j % 2 ? 1 : -1))}) scale(${f(1.1 + rnd(j + 80) * 1.2)})" opacity="${(0.25 + 0.2 * Math.sin(t + j)).toFixed(2)}"><path d="${d}" stroke="#ffcf7a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6dd" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/></g>`; }).join('');
  const FOG = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${f(((i * 210 + t * 26 * (1 + i % 3)) % 1500) - 220)}" cy="${f(1100 + (i % 5) * 150)}" rx="360" ry="80" fill="url(#fogG)" opacity="0.8"/>`).join('');
  const FLY = Array.from({ length: 26 }, (_, i) => { const x = rnd(i + 90) * W + Math.sin(t * 0.9 + i * 1.7) * 60, y = 900 + rnd(i + 99) * 900 + Math.cos(t * 0.7 + i) * 50, o = (0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.1))).toFixed(2); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + rnd(i + 5) * 3)}" fill="#e8ff9a" opacity="${o}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(16 + rnd(i + 7) * 10)}" fill="#e8ff9a" opacity="${(o * 0.2).toFixed(2)}"/>`; }).join('');
const bgNew = `<defs><linearGradient id="slBg29" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03040b"/><stop offset="0.6" stop-color="#0a1226"/><stop offset="1" stop-color="#150d1a"/></linearGradient></defs><g><rect width="${W}" height="${H}" fill="url(#slBg29)"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${f(((i * 330 + t * 40) % 1500) - 200)}" cy="${f(300 + i * 150)}" rx="${f(430 + i * 40)}" ry="${f(80 + i * 10)}" fill="#1a2238" opacity="0.7"/>`).join('')}${(() => { let o = ''; for (let k = 0; k < 3; k++) { let x = -40 + ((t * (14 + k * 8)) % 90) - 90; const base = 1300 + k * 130; const col = ['#0b1020', '#080c18', '#05070e'][k]; for (let i = 0; i < 10; i++) { const wd = 120 + rnd(i + k * 9) * 110, hh = 380 + rnd(i * 3 + k) * 380 - k * 60; o += `<rect x="${f(x)}" y="${f(base - hh)}" width="${f(wd)}" height="${f(hh + 700)}" fill="${col}"/>`; for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) if (rnd(i * 31 + r * 7 + c + k * 5) > 0.72) o += `<rect x="${f(x + 14 + c * (wd / 4.4))}" y="${f(base - hh + 26 + r * 62)}" width="16" height="24" fill="#ffd9a0" fill-opacity="${(0.25 + 0.5 * rnd(i + r + c)).toFixed(2)}"/>`; x += wd + 8; } } return o; })()}${rainLayer(t, 140, 0.4, 70, 0.2, 3, 2.2)}${rainLayer(t, 50, 0.28, 130, 0.2, 41, 4, '#e0eaff', 2100)}<ellipse cx="${f(540 + 380 * Math.sin(t * 0.6))}" cy="1500" rx="800" ry="500" fill="url(#glowB)" opacity="0.18"/><ellipse cx="${f(540 - 380 * Math.sin(t * 0.6))}" cy="1700" rx="800" ry="500" fill="url(#glowR)" opacity="0.14"/><rect width="${W}" height="${H}" fill="#dfe8ff" opacity="${(0.55 * lightning(t)).toFixed(3)}"/>${dust(t, 30, 0, 0, W, H, 0.3, 4, '#cfe0ff')}</g>`;
  const board = `<g transform="translate(540,${f(900 + 40 * ex)}) scale(${f(1 + 0.16 * ex)})" opacity="${k.toFixed(2)}"><ellipse cx="0" cy="470" rx="400" ry="40" fill="#000" opacity="0.4" filter="url(#fb)"/><rect x="-360" y="-240" width="720" height="640" rx="22" fill="url(#slB)" stroke="${OUT}" stroke-width="10"/><path d="M-360,-80 H360 M-360,200 H360" stroke="#fff" stroke-opacity="0.7" stroke-width="5"/><text x="-330" y="-186" font-family="Bungee" font-size="${fitFs('LAZY DAWNS', 640, 40)}" fill="#fff">LAZY DAWNS</text><text x="-330" y="-92" font-family="Bungee" font-size="${fitFs('DÍA 29', 640, 96)}" fill="#ffb84a">DÍA 29</text>${tl.map((l, i) => `<text x="-330" y="${i * 86 + 10}" font-family="Righteous" font-size="${fs}" fill="#fff">${esc(l)}</text>`).join('')}<text x="-330" y="266" font-family="Righteous" font-size="30" fill="#9ca3af">UNA NOCHE SIN RETORNO</text>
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
const GC0 = JSON.parse(JSON.stringify(EYEX.glitCol ?? null)), SC0 = JSON.parse(JSON.stringify(EYEX.sideCol ?? null));
const applyBare = () => { LOOK.shadow = 0.12; LOOK.liner = 0.3; LOOK.lash = 0.55; LOOK.blush = 0.15; MK.lipColor = '#c98a84'; EYEX.glit = 0; EYEX.side = 0; };

// ================= DIA 28 — "LA FOTO" =================
SPEAK.P = { col: '#9ad0ff', name: 'DETECTIVE' }; SPEAK.A = { col: '#ffcf9a', name: 'PAPÁ' };
ICON.VERDAD = `<g transform="scale(1.45)"><circle r="30" fill="#34d399" stroke="${OUT}" stroke-width="5"/><path d="M-14,2 L-4,13 L16,-12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
ICON.MIENTE = `<g transform="scale(1.45)"><circle r="30" fill="#f87171" stroke="${OUT}" stroke-width="5"/><circle cx="-10" cy="-8" r="4" fill="#fff"/><circle cx="6" cy="-8" r="4" fill="#fff"/><path d="M-4,0 L34,8 L-2,14Z" fill="#fff" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M-14,18 q8,-6 14,-2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
const DEFS28 = `<defs>
<linearGradient id="rayW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4d6" stop-opacity="0.9"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></linearGradient>
<linearGradient id="rayC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe2ff" stop-opacity="0.9"/><stop offset="1" stop-color="#cfe2ff" stop-opacity="0"/></linearGradient>
<linearGradient id="rayO" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb060" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></linearGradient>
<linearGradient id="rayRd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3a4a" stop-opacity="0.9"/><stop offset="1" stop-color="#ff3a4a" stop-opacity="0"/></linearGradient>
<linearGradient id="rayBl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a7aff" stop-opacity="0.9"/><stop offset="1" stop-color="#3a7aff" stop-opacity="0"/></linearGradient>
<radialGradient id="flareG"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#ffd9a0" stop-opacity="0.45"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient>
<radialGradient id="vg28" cx="0.5" cy="0.5" r="0.78"><stop offset="0.38" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#02010a" stop-opacity="0.92"/></radialGradient>
<linearGradient id="skyD28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232b3d"/><stop offset="0.5" stop-color="#4a566e"/><stop offset="0.8" stop-color="#9a8a8e"/><stop offset="1" stop-color="#d8a47c"/></linearGradient>
<linearGradient id="skyN28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05050c"/><stop offset="0.55" stop-color="#140c1c"/><stop offset="1" stop-color="#40160e"/></linearGradient>
<linearGradient id="skyB28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03040a"/><stop offset="1" stop-color="#101a30"/></linearGradient>
<linearGradient id="wood28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3b24"/><stop offset="0.12" stop-color="#7a5232"/><stop offset="0.14" stop-color="#3a2416"/><stop offset="1" stop-color="#1c110a"/></linearGradient>
<linearGradient id="wall28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a332e"/><stop offset="0.55" stop-color="#4c5b52"/><stop offset="1" stop-color="#2c3430"/></linearGradient>
<linearGradient id="floorG28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a30"/><stop offset="1" stop-color="#0c0c10"/></linearGradient>
<linearGradient id="cork28" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6240"/><stop offset="1" stop-color="#5e3f26"/></linearGradient>
<clipPath id="pcl"><rect x="-155" y="-190" width="310" height="320"/></clipPath><clipPath id="postC"><rect x="-250" y="-340" width="500" height="520"/></clipPath><filter id="sepia28" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0"/></filter>
<filter id="bl20" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="bl8" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
</defs>`;
const GRAYJ = { zBlk: '<stop offset="0" stop-color="#9aa3b4"/><stop offset="0.5" stop-color="#7b8498"/><stop offset="1" stop-color="#58607a"/>', zBlk2: '<stop offset="0" stop-color="#7f879a"/><stop offset="0.5" stop-color="#6a7388"/><stop offset="1" stop-color="#4c546a"/>', zRib: '<stop offset="0" stop-color="#6a7388"/><stop offset="1" stop-color="#4c546a"/>' };

// ---------- utilidades de cine ----------
const LGT = [1.2, 3.0, T.slateA + 0.6, T.slateA + 2.2, T.a9A + 1.0, T.a12A + 1.0, T.c1A + 0.7, T.c1A + 4.4, T.c3A + 0.2, T.c5A + 3.0, T.c7A + 2.6, T.c9A + 1.4, T.c9A + 8.0, T.c10A + 1.0, T.c11A + 3.0, T.d1A - 0.3, T.d3A + 2.5, T.d5A + 1.0, T.d6A + 3.0, T.e1A + 0.5, T.e3A + 4.4, T.e4A + 0.05];
const lightning = (t) => { let m = 0; for (const a of LGT) { const d = t - a; if (d < 0 || d > 0.7) continue; const k = d < 0.05 ? d / 0.05 : d < 0.1 ? 1 - (d - 0.05) / 0.05 * 0.7 : d < 0.17 ? 0.3 + (d - 0.1) / 0.07 * 0.7 : Math.max(0, 1 - (d - 0.17) / 0.5); m = Math.max(m, k); } return m; };
const rainLayer = (t, n, op, len, slant, seed, sw = 2.2, col = '#c6d6ff', spd = 1400) => { let d = ''; for (let i = 0; i < n; i++) { const y = ((t * (spd + rnd(i + seed) * 700) + rnd(i * 3 + seed) * (H + 300)) % (H + 300)) - 150; const x = rnd(i * 5 + seed + 1) * (W + 500) - 250 + y * slant; d += `M${f(x)},${f(y)}l${f(-len * slant)},${f(len)}`; } return `<path d="${d}" stroke="${col}" stroke-width="${sw}" opacity="${op}" stroke-linecap="round" fill="none"/>`; };
const beam = (x, y, deg, len, spread, grad = 'rayW', op = 1) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(deg)})"><path d="M0,0 L${len},${-spread} L${len},${spread}Z" fill="url(#${grad})" opacity="${f4(op)}"/></g>`;
const dust = (t, n, x0, y0, wv, hv, op = 0.5, seed = 0, col = '#fff2d0') => Array.from({ length: n }, (_, i) => { const x = x0 + ((rnd(i + seed) * wv + t * (6 + rnd(i + 3 + seed) * 14)) % wv), y = y0 + ((rnd(i + 9 + seed) * hv + Math.sin(t * 0.6 + i) * 30 + t * (3 + rnd(i) * 6)) % hv); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + rnd(i + 5) * 2.4)}" fill="${col}" opacity="${f4(op * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i * 2))))}"/>`; }).join('');
const ashFall = (t, n, op = 0.7, seed = 0, spd = 60) => Array.from({ length: n }, (_, i) => { const y = ((t * (spd + rnd(i + seed) * 90) + rnd(i * 2 + seed) * H) % (H + 80)) - 40; const x = rnd(i * 5 + seed + 2) * W + Math.sin(t * 0.9 + i) * 40; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + rnd(i + 8) * 4)}" ry="${f(1.2 + rnd(i + 4) * 2)}" fill="${i % 7 === 0 ? '#ffb060' : '#d9d9de'}" opacity="${f4(op * (0.3 + 0.7 * rnd(i + 11)))}" transform="rotate(${f(t * 80 + i * 40)} ${f(x)} ${f(y)})"/>`; }).join('');
const flare = (x, y, s = 1, op = 1, t = 0) => `<g opacity="${f4(op)}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(520 * s)}" ry="${f(26 * s)}" fill="url(#flareG)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(120 * s)}" fill="url(#flareG)"/><circle cx="${f(x + 220 * s)}" cy="${f(y + 60 * s)}" r="${f(20 * s)}" fill="#ffd9a0" opacity="0.4"/><circle cx="${f(x - 300 * s)}" cy="${f(y - 80 * s)}" r="${f(34 * s)}" fill="#a0d0ff" opacity="0.25"/></g>`;
const vignette28 = (k = 1) => `<rect width="${W}" height="${H}" fill="url(#vg28)" opacity="${f4(k)}"/>`;
const tint = (col, op) => `<rect width="${W}" height="${H}" fill="${col}" opacity="${f4(op)}"/>`;
const poly28 = (pts) => pts.map(([x, y], i) => (i ? 'L' : 'M') + f(x) + ',' + f(y)).join('') + 'Z';
const jagPts = (p0, p1, n, amp, seed) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1); return [p0[0] + (p1[0] - p0[0]) * u + (rnd(i * 7 + seed) - 0.5) * amp, p0[1] + (p1[1] - p0[1]) * u + (rnd(i * 11 + seed + 3) - 0.5) * amp]; });
const strobe = (t, a, b, hz) => (t >= a && t < b && Math.sin(t * hz * 6.2832) > 0 ? 1 : 0);
const BIGM = (t, k) => { const pts = 'M0,300 L0,-300 L110,-300 L250,60 L390,-300 L500,-300 L500,300 L390,300 L390,-60 L290,300 L210,300 L110,-60 L110,300Z'; return `<g transform="translate(-250,0)"><path d="${pts}" fill="#14060a" stroke="#ff2a3a" stroke-width="10" opacity="${k}"/></g>`; };

// ---------- M: silueta de cuerpo entero (pies en y=0) ----------
const mFigure = (t, o = {}) => { const col = '#040306', rim = (o.rim ?? 0.7) * (0.8 + 0.2 * Math.sin(t * 17)), pat = o.pat ?? 0;
  const hx = 30 + Math.sin(t * 9.5) * 28, hy = -360 + Math.cos(t * 7.3) * 46, lx = -96 + Math.sin(t * 8.1) * 12, ly = -250 + Math.cos(t * 6.7) * 30;
  const armR = pat > 0 ? `M70,-470 Q118,-390 ${f(hx)},${f(hy)}` : 'M70,-470 Q116,-330 104,-150', armL = pat > 0 ? `M-70,-470 Q-130,-380 ${f(lx)},${f(ly)}` : 'M-70,-470 Q-118,-330 -106,-150';
  return `<g><path d="M-72,-62 L-66,-6 L-14,-6 L-12,-62Z M72,-62 L66,-6 L14,-6 L12,-62Z" fill="${col}" stroke="${col}" stroke-width="10" stroke-linejoin="round"/><path d="M-86,-8 h82 v14 h-82Z M4,-8 h82 v14 h-82Z" fill="#0a0a10"/>
  <path d="M-80,-500 C-112,-470 -122,-300 -106,-90 L-98,-40 L98,-40 L106,-90 C122,-300 112,-470 80,-500 C40,-522 -40,-522 -80,-500Z" fill="${col}"/>
  <path d="${armR}" stroke="${col}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="${armL}" stroke="${col}" stroke-width="44" fill="none" stroke-linecap="round"/>
  <path d="M-60,-536 C-62,-650 -12,-700 10,-692 C52,-680 68,-610 60,-536 C40,-514 -40,-514 -60,-536Z" fill="${col}"/><ellipse cx="0" cy="-556" rx="34" ry="44" fill="#000"/>
  ${o.eyes ? `<path d="M-22,-566 l14,4 M22,-566 l-14,4" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${o.eyes}"/>` : ''}
  <path d="M-80,-500 C-112,-470 -122,-300 -106,-90" fill="none" stroke="#ff9040" stroke-width="5" opacity="${f4(rim)}" stroke-linecap="round"/><path d="M-60,-536 C-62,-650 -12,-700 10,-692" fill="none" stroke="#ff9040" stroke-width="5" opacity="${f4(rim)}" stroke-linecap="round"/></g>`; };

// ---------- AZOTEA bajo la lluvia, con el fuego lejano (intro de M) ----------
const roofBg = (t) => { const fk = 0.85 + 0.15 * Math.sin(t * 9.3) * Math.sin(t * 3.1);
  const sky = `<rect width="${W}" height="${H}" fill="url(#skyN28)"/>`;
  const clouds = [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${f(((i * 330 + t * 14) % 1500) - 200)}" cy="${f(300 + i * 130)}" rx="${f(420 + i * 30)}" ry="${f(70 + i * 12)}" fill="#0b0912" opacity="0.8"/>`).join('');
  const fireglow = `<ellipse cx="250" cy="1080" rx="760" ry="420" fill="url(#glowO)" opacity="${f4(1.0 * fk)}"/><ellipse cx="250" cy="1020" rx="300" ry="150" fill="url(#glowW)" opacity="${f4(0.25 * fk)}"/>${smoke(t, 250, 1060, 6, 0.8, 300, 700, 5)}`;
  const sk = (base, amp, seed, col, lit) => { let d = `M-20,${H}`; let x = -20, wins = ''; for (let i = 0; i < 14; i++) { const wd = 60 + rnd(i + seed) * 110, hh = base - rnd(i * 3 + seed) * amp; d += `L${f(x)},${f(hh)}L${f(x + wd)},${f(hh)}`; if (lit) for (let k = 0; k < 4; k++) if (rnd(i * 9 + k + seed) > 0.55) wins += `<rect x="${f(x + 10 + k * 22)}" y="${f(hh + 24 + (k % 2) * 40)}" width="9" height="13" fill="#ffd98a" fill-opacity="0.7"/>`; x += wd; } return `<path d="${d}L${f(x)},${H}Z" fill="${col}"/>${wins}`; };
  const city = sk(1150, 240, 1, '#150f1e', false) + `<g opacity="${f4(0.95 * fk)}">${fireRow(40, 470, 1215, 8, t, 220, 31, 1)}</g><ellipse cx="250" cy="1130" rx="340" ry="150" fill="url(#glowO)" opacity="${f4(0.5 * fk)}"/>` + sk(1260, 230, 7, '#0a0810', true);
  const floor = `<rect y="1260" width="${W}" height="${H - 1260}" fill="#0c0b12"/><rect y="1260" width="${W}" height="12" fill="#1a1824"/><ellipse cx="400" cy="1480" rx="620" ry="120" fill="url(#glowO)" opacity="${f4(0.22 * fk)}"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${200 + i * 260}" cy="${1560 + (i % 2) * 120}" rx="${150 + i * 14}" ry="22" fill="#2a2030" opacity="0.7"/><ellipse cx="${200 + i * 260}" cy="${1560 + (i % 2) * 120}" rx="${90 + i * 10}" ry="8" fill="#ff8a3a" opacity="${f4(0.25 * fk)}"/>`).join('')}`;
  const tank = `<g fill="#07060b"><rect x="-10" y="860" width="260" height="400"/><ellipse cx="120" cy="860" rx="130" ry="30"/><path d="M40,860 V780 M200,860 V780 M120,780 V560" stroke="#07060b" stroke-width="10"/></g><path d="M-10,860 V1260" stroke="#ff9040" stroke-width="4" opacity="${f4(0.4 * fk)}"/>`;
  const ac = `<rect x="820" y="1130" width="280" height="140" fill="#08070c" stroke="#1c1a26" stroke-width="5"/>`;
  const rail = `<path d="M-20,1330 H${W + 20}" stroke="#0a0910" stroke-width="12"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${i * 86 - 10},1330 V1262" stroke="#0a0910" stroke-width="8"/>`).join('');
  return sky + clouds + fireglow + city + tank + ac + floor + rail; };

// ---------- primer plano: la mano vacia que se cierra (no esta la foto) ----------
const pocketClose = (t, u) => { const k = smooth((u - 0.45) / 0.45), tr = Math.sin(t * 40) * (2 + 4 * k), lt = lightning(t), col = '#09070d', rim = f4(0.45 + 0.4 * lt);
  const fing = [[444, 1030, 250], [512, 1010, 300], [580, 1018, 285], [646, 1046, 220]].map(([bx, by, len], i) => { const tx = bx + (540 - bx) * k * 0.55 + (i - 1.5) * 4, ty = by - len * (1 - 1.5 * k) + 80 * k; return `<path d="M${bx},${by} Q${f(bx + (i - 1.5) * 8 + 20 * k)},${f((by + ty) / 2 - 20 * k)} ${f(tx)},${f(ty)}" stroke="${col}" stroke-width="72" stroke-linecap="round" fill="none"/><path d="M${bx - 30},${by - 4} Q${f(bx - 30 + (i - 1.5) * 8)},${f((by + ty) / 2)} ${f(tx - 28)},${f(ty + 6)}" stroke="#ff9040" stroke-width="4" stroke-linecap="round" fill="none" opacity="${rim}"/>`; }).join('');
  const thumb = `<path d="M396,1210 Q${f(330 + 40 * k)},${f(1170 - 40 * k)} ${f(290 + 120 * k)},${f(1090 + 50 * k)}" stroke="${col}" stroke-width="76" stroke-linecap="round" fill="none"/><path d="M360,1180 Q${f(310 + 40 * k)},${f(1130 - 30 * k)} ${f(270 + 120 * k)},${f(1070 + 50 * k)}" stroke="#ff9040" stroke-width="4" fill="none" opacity="${rim}"/>`;
  return `<rect width="${W}" height="${H}" fill="#161c30"/><ellipse cx="540" cy="900" rx="900" ry="900" fill="url(#glowB)" opacity="0.35"/><ellipse cx="540" cy="1100" rx="620" ry="620" fill="url(#glowO)" opacity="${f4(0.16 + 0.1 * lt)}"/><g transform="translate(${f(tr)},${f(tr * 0.6)}) rotate(${f(-4 + 6 * k)} 540 1500)">
  <path d="M360,1960 L400,1360 C440,1480 660,1480 700,1360 L740,1960Z" fill="#050408"/>
  <path d="M396,1320 C372,1170 392,1030 440,1020 L650,1030 C700,1050 706,1190 690,1320 C650,1450 436,1450 396,1320Z" fill="${col}"/>${fing}${thumb}
  <path d="M396,1320 C372,1170 392,1030 440,1020" stroke="#ff9040" stroke-width="5" fill="none" opacity="${rim}"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${470 + i * 40},${1180 + (i % 2) * 40} q10,-14 20,0" stroke="#1c1824" stroke-width="3" fill="none"/>`).join('')}</g>
  ${Array.from({ length: 9 }, (_, i) => `<circle cx="${f(420 + rnd(i) * 240)}" cy="${f(((t * (400 + i * 60) + rnd(i + 4) * 900) % 900) + 700)}" r="${f(3 + rnd(i + 8) * 4)}" fill="#cfe0ff" fill-opacity="${f4(0.5 * (1 - k))}"/>`).join('')}
  <ellipse cx="${f(560 + Math.sin(t * 3) * 24)}" cy="${f(900 + ((t * 120) % 360))}" rx="9" ry="14" fill="#8a8a92" fill-opacity="${f4(0.8 * (1 - k))}"/>`; };


// ---------- ESCOMBROS al amanecer ----------
const ruinsBg = (t) => { const fk = 0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 2.3);
  let o = `<rect width="${W}" height="${H}" fill="url(#skyD28)"/><ellipse cx="860" cy="1060" rx="700" ry="260" fill="#ffc890" opacity="0.28"/>`;
  o += [0, 1, 2].map((i) => `<ellipse cx="${f(((i * 460 + t * 10) % 1700) - 300)}" cy="${f(330 + i * 150)}" rx="${f(380 + i * 40)}" ry="${f(46 + i * 10)}" fill="#8a94a8" opacity="0.22"/>`).join('');
  const trees = (b, s, col) => { let d = `M-20,${H}L-20,${b}`; for (let i = 0; i < 16; i++) d += `L${f(i * 75)},${f(b - 40 - rnd(i + s) * 110)}L${f(i * 75 + 38)},${f(b - 10)}`; return `<path d="${d}L${W + 20},${b}L${W + 20},${H}Z" fill="${col}"/>`; };
  o += trees(1130, 3, '#323a4a') + trees(1180, 9, '#232a38');
  // casas vecinas intactas a lo lejos
  o += `<g fill="#202838"><path d="M680,1180 V1000 L790,930 L900,1000 V1180Z"/><path d="M930,1180 V1040 L1030,980 L1130,1040 V1180Z"/></g>`;
  o += `<rect y="1180" width="${W}" height="${H - 1180}" fill="url(#ashG)"/><ellipse cx="540" cy="1450" rx="700" ry="150" fill="#222530" opacity="0.7"/>`;
  // esqueleto de la casa
  let hs = `<g stroke="#030304" stroke-width="6" stroke-linejoin="round">`;
  hs += `<path d="M120,1250 V640 L150,630 V1250Z" fill="#14100e"/><path d="M280,1250 V760 L310,752 V1250Z" fill="#17120f"/><path d="M470,1250 V560 L505,552 V1250Z" fill="#120e0c"/><path d="M700,1250 V700 L730,694 V1250Z" fill="#17120f"/><path d="M860,1250 V820 L890,812 V1250Z" fill="#14100e"/>`;
  hs += `<path d="M110,640 L560,540 L610,570 L150,690Z" fill="#1c1512"/><path d="M505,552 L880,830 L850,860 L470,590Z" fill="#17110f"/><path d="M300,760 L720,700 L716,730 L306,790Z" fill="#1a1411"/>`;
  hs += `<path d="M880,900 V1250 H1010 V860 L930,830Z" fill="#4a2a22"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${880 + (i % 2) * 14},${860 + i * 62} H1010" stroke="#2a1612" stroke-width="3"/>`).join('')}`;
  hs += `<path d="M100,1250 L160,1180 L260,1210 L360,1150 L470,1200 L590,1160 L700,1210 L830,1170 L900,1250Z" fill="#0e0c0d"/>`;
  hs += `<path d="M180,1210 L220,1130 L260,1210Z M560,1170 L600,1100 L640,1170Z" fill="#241a16"/>`;
  hs += `</g>`;
  const emb = [[160, 1200], [330, 1170], [520, 1190], [640, 1165], [760, 1215], [240, 1235]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${f(44 + 10 * Math.sin(t * 5 + i))}" ry="${f(16 + 4 * Math.sin(t * 7 + i))}" fill="url(#glowO)" opacity="${f4((0.45 + 0.4 * Math.sin(t * 3 + i * 1.7)) * 0.8 * fk)}"/>`).join('');
  o += hs + emb + smoke(t, 460, 1180, 6, 0.55, 520, 760, 3) + smoke(t, 760, 1200, 4, 0.4, 300, 600, 14);
  // cinta amarilla
  const tp = (y0) => { let d = `M-20,${y0}`; for (let i = 1; i <= 12; i++) d += `L${i * 95},${f(y0 + 14 * Math.sin(t * 2 + i))}`; return d; };
  o += `<path d="${tp(1330)}" stroke="#f5c518" stroke-width="30" fill="none"/><path d="${tp(1330)}" stroke="#0a0a0a" stroke-width="30" stroke-dasharray="26 34" fill="none"/>`;
  o += `<path d="M30,1440 V1250 M1050,1440 V1250" stroke="#3a2a22" stroke-width="12"/>`;
  return o; };

// ---------- bombero con linterna (silueta iluminada) ----------
const fireman = (t, x, sc, flip, o = {}) => { const body = drawFire({ mood: 'serious', t, part: 'body', mouthOpen: 0, hands: 'none', blink: blinkOf(t, o.seed ?? 0.3), armL: { x: -150, y: 420 }, armR: o.armR ?? { x: 190, y: 470 } });
  return `<g transform="translate(${f(x)},${f(LY - 790 * sc)}) scale(${f4(flip * sc)},${f4(sc)})">${body}<g transform="translate(${(o.armR ?? { x: 190 }).x},${(o.armR ?? { y: 470 }).y}) rotate(80)"><rect x="-14" y="-20" width="28" height="90" rx="8" fill="#2a2d36" stroke="${OUT}" stroke-width="5"/><ellipse cx="0" cy="70" rx="22" ry="8" fill="#fff" opacity="0.95"/></g></g>`; };

// ---------- guante de bombero sosteniendo la foto (origen = punto de pellizco, el borde inferior de la foto) ----------
const glove = (t, u) => `<g><path d="M-120,70 C-140,170 -130,270 -96,350 L96,350 C130,270 140,170 120,70 C60,40 -60,40 -120,70Z" fill="#c9a21a" stroke="${OUT}" stroke-width="8"/><path d="M-100,330 H100 V470 H-100Z" fill="#2a2a30" stroke="${OUT}" stroke-width="8"/><path d="M-96,400 H96" stroke="#e9e9ee" stroke-width="12" opacity="0.85"/><path d="M-60,110 L-50,250 M0,100 V250 M60,110 L50,250" stroke="#7a5a10" stroke-width="5" stroke-linecap="round" opacity="0.5"/><ellipse cx="0" cy="190" rx="70" ry="30" fill="#000" opacity="0.12"/>
  <g transform="rotate(24)"><path d="M-30,70 C-52,10 -22,-44 14,-40 C42,-34 42,0 28,40 C20,66 -2,84 -30,70Z" fill="#dcb42c" stroke="${OUT}" stroke-width="7"/><path d="M-14,10 C-4,-14 14,-24 26,-14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.4" fill="none"/></g></g>`;

// ---------- LA FOTO (sistema local 600x760; pies en y=600) ----------
const BITE = (() => { const top = [215, 0], bot = [312, 468]; const L1 = jagPts(top, [236, 220], 4, 22, 5), L2 = jagPts([236, 220], [276, 360], 3, 20, 11), L3 = jagPts([276, 360], bot, 3, 16, 17), R1 = jagPts(bot, [350, 380], 3, 16, 23), R2 = jagPts([350, 380], [388, 200], 4, 22, 29), R3 = jagPts([388, 200], [404, 0], 3, 18, 31); return [top, ...L1, [236, 220], ...L2, [276, 360], ...L3, bot, ...R1, [350, 380], ...R2, [388, 200], ...R3, [404, 0]]; })();
const CORNER = [[520, 0], [534, 22], [548, 20], [560, 48], [580, 52], [592, 86], [600, 100]];
const PAPER = [[0, 0], [60, 5], [140, 0], ...BITE, [470, 8], ...CORNER, [600, 760], [0, 760]];
const LOWBL = [[0, 700], [14, 712], [8, 740], [30, 760]];
const photoSvg = (t, o = {}) => { const xk = o.xk ?? 0, fk = 0.8 + 0.2 * Math.sin(t * 13) * Math.sin(t * 4.1), uid = o.uid ?? 'ph';
  const path = poly28(PAPER);
  const burnEdge = poly28([[140, 0], ...BITE, [470, 8], ...CORNER]).replace('Z', '');
  const dante = drawDante({ mood: 'calm', t: 0, part: 'body', mouthOpen: 0, hands: 'none', blink: 0, armL: { x: -150, y: 480 }, armR: { x: 150, y: 480 } });
  const x1 = (190 + 245) , prog = (a, b) => clamp((xk - a) / (b - a));
  const dash = (len, p) => `stroke-dasharray="${len}" stroke-dashoffset="${f(len * (1 - p))}"`;
  const leg = (x) => `<g><path d="M${x - 11},470 L${x - 12},560 M${x + 11},470 L${x + 12},560" stroke="#9a7a58" stroke-width="22" stroke-linecap="round"/><path d="M${x - 13},560 h26 v26 h-26Z" fill="#d8cbb0" stroke="#4a3a2a" stroke-width="3"/><path d="M${x - 20},584 q-4,-14 12,-14 h18 q16,0 14,14 v16 h-44Z" fill="#6a5a4a" stroke="#2a1e14" stroke-width="4"/><path d="M${x - 18},598 h40" stroke="#e8dcc8" stroke-width="4"/></g>`;
  return `<defs><clipPath id="${uid}C"><path d="${path}"/></clipPath><linearGradient id="${uid}B" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a7c58"/><stop offset="1" stop-color="#5a432d"/></linearGradient><radialGradient id="${uid}S" cx="0.5" cy="0.5" r="0.7"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a08" stop-opacity="0.7"/></radialGradient></defs>
  <path d="${path}" transform="translate(10,16)" fill="#000" opacity="0.4"/>
  <g clip-path="url(#${uid}C)"><rect width="600" height="760" fill="#e6d8b8"/><rect x="34" y="34" width="532" height="600" fill="url(#${uid}B)"/><path d="M34,520 H566 V634 H34Z" fill="#4a3624" opacity="0.75"/><path d="M34,520 H566" stroke="#2a1c10" stroke-width="3" opacity="0.5"/>
  <g filter="url(#sepia28)"><g transform="translate(150,${600 - 708 * 0.5}) scale(0.5)">${dante}</g></g>
  <g><ellipse cx="456" cy="600" rx="70" ry="10" fill="#000" opacity="0.28"/><path d="M406,560 L402,390 C400,330 430,306 456,306 C482,306 512,330 510,390 L506,560Z" fill="#6c4a3a"/><path d="M416,420 L398,540 M496,420 L514,540" stroke="#6c4a3a" stroke-width="16" stroke-linecap="round"/><path d="M420,560 V600 M492,560 V600" stroke="#3a281c" stroke-width="14" stroke-linecap="round"/><ellipse cx="456" cy="268" rx="40" ry="48" fill="#b08660"/><path d="M412,260 C404,200 456,196 460,196 C508,196 510,260 502,340 C490,300 484,252 456,244 C436,246 420,280 412,260Z" fill="#2a1a12"/><path d="M440,268 q6,6 12,0 M468,268 q6,6 12,0" stroke="#2a1a12" stroke-width="3" fill="none"/><path d="M446,292 q10,8 20,0" stroke="#7a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  ${leg(300)}${leg(326)}
  <rect width="600" height="760" fill="url(#${uid}S)"/><path d="M0,0 H600 V760 H0Z" fill="#fff" opacity="0.04"/>
  <path d="M60,40 L90,80 M520,610 L480,580" stroke="#5a4020" stroke-width="2" opacity="0.4"/>
  ${xk > 0 ? `<g fill="none" stroke-linecap="round"><path d="M180,330 C250,400 330,500 440,598" stroke="#2a0508" stroke-width="34" ${dash(560, prog(0, 0.5))}/><path d="M180,330 C250,400 330,500 440,598" stroke="#c4162a" stroke-width="22" ${dash(560, prog(0, 0.5))}/><path d="M446,324 C380,410 290,500 170,590" stroke="#2a0508" stroke-width="34" ${dash(560, prog(0.5, 1))}/><path d="M446,324 C380,410 290,500 170,590" stroke="#c4162a" stroke-width="22" ${dash(560, prog(0.5, 1))}/><path d="M184,334 C250,404 330,504 436,594" stroke="#ff6a6a" stroke-width="4" opacity="0.5" ${dash(560, prog(0, 0.5))}/></g>` : ''}
  <path d="${path}" fill="none" stroke="#120a06" stroke-width="40" opacity="0.88"/><path d="${path}" fill="none" stroke="#4a2a14" stroke-width="64" opacity="0.28"/></g>
  <path d="${burnEdge}" fill="none" stroke="#ff3a10" stroke-width="16" opacity="${f4(0.3 * fk)}" stroke-linejoin="round"/><path d="${burnEdge}" fill="none" stroke="#ff8a2a" stroke-width="7" opacity="${f4(0.75 * fk)}" stroke-linejoin="round"/><path d="${burnEdge}" fill="none" stroke="#ffe08a" stroke-width="2.5" opacity="${f4(0.8 * fk)}" stroke-linejoin="round"/>
  ${Array.from({ length: 8 }, (_, i) => { const p = BITE[(i * 3 + 2) % BITE.length]; return `<circle cx="${f(p[0] + Math.sin(t * 4 + i) * 6)}" cy="${f(p[1] - ((t * 40 + i * 30) % 90))}" r="${f(2 + rnd(i) * 3)}" fill="#ffb040" opacity="${f4(0.8 * fk * (1 - ((t * 40 + i * 30) % 90) / 90))}"/>`; }).join('')}`; };


// ---------- COMISARIA (de noche): lado A = ventana con persianas + reloj; lado B = puerta y tablero ----------
const stationBg = (t, side) => { const fl = 0.9 + 0.1 * Math.sin(t * 31) * (Math.sin(t * 2.3) > 0.7 ? 1.6 : 0.4); let o = `<rect width="${W}" height="${H}" fill="url(#wall28)"/><rect y="1000" width="${W}" height="520" fill="#2d3631"/><path d="M0,1000 H${W}" stroke="#1a201c" stroke-width="10"/><rect y="1500" width="${W}" height="420" fill="url(#floorG28)"/>`;
  o += `<rect y="0" width="${W}" height="200" fill="#161a18"/><rect x="180" y="150" width="720" height="26" rx="8" fill="#e8f0e8" opacity="${f4(0.5 * fl)}"/><ellipse cx="540" cy="360" rx="700" ry="420" fill="url(#glowW)" opacity="${f4(0.14 * fl)}"/>`;
  if (side === 'A') {
    o += `<rect x="-40" y="380" width="460" height="640" fill="#0a1220" stroke="#111815" stroke-width="22"/><rect x="-30" y="390" width="440" height="620" fill="url(#skyB28)"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${i * 90 - 20}" y="${860 - (i % 3) * 70}" width="70" height="${190 + (i % 3) * 70}" fill="#050810"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${(i * 53) % 400}" y="${880 + (i * 37) % 120}" width="8" height="11" fill="#ffc870" opacity="0.8"/>`).join('')}`;
    o += Array.from({ length: 17 }, (_, i) => `<rect x="-40" y="${392 + i * 37}" width="460" height="${i % 2 ? 14 : 18}" fill="#a8a48c" opacity="0.88"/><rect x="-40" y="${392 + i * 37 + 16}" width="460" height="5" fill="#000" opacity="0.4"/>`).join('');
    o += Array.from({ length: 8 }, (_, j) => `<path d="M420,${470 + j * 80} L1180,${470 + j * 80 + 470} L1180,${470 + j * 80 + 470 + 34} L420,${470 + j * 80 + 36}Z" fill="url(#rayO)" opacity="${f4(0.2 * fl)}"/>`).join('');
    o += `<g transform="translate(900,470)"><circle r="96" fill="#ece8dc" stroke="#16130f" stroke-width="12"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0,-80 v14" stroke="#16130f" stroke-width="5" transform="rotate(${i * 30})"/>`).join('')}<path d="M0,0 L0,-52" stroke="#16130f" stroke-width="8" stroke-linecap="round" transform="rotate(${f(220 + t * 0.02)})"/><path d="M0,0 L0,-72" stroke="#16130f" stroke-width="5" stroke-linecap="round" transform="rotate(${f(40)})"/><path d="M0,10 L0,-80" stroke="#c0202a" stroke-width="3" transform="rotate(${f(Math.floor(t * 1) * 6)})"/></g>`;
    o += `<g transform="translate(700,820)"><rect width="330" height="200" fill="#d8d4c4" stroke="#16130f" stroke-width="8" transform="rotate(-2)"/><path d="M20,30 h130 M20,60 h200 M20,90 h160" stroke="#444" stroke-width="5"/><rect x="190" y="110" width="110" height="70" fill="#9a2a2a" transform="rotate(3)"/></g>`;
  } else {
    o += `<g transform="translate(-30,420)"><rect width="330" height="610" fill="#6a4a2c" stroke="#16100a" stroke-width="12"/><rect x="40" y="40" width="250" height="360" fill="#9ad0e0" opacity="${f4(0.5 * fl)}" stroke="#16100a" stroke-width="8"/><path d="M40,200 H290 M165,40 V400" stroke="#16100a" stroke-width="6"/><circle cx="290" cy="480" r="14" fill="#d4b24a"/></g>`;
    o += `<g transform="translate(620,430)"><rect width="520" height="440" fill="#7a5a3a" stroke="#16100a" stroke-width="12"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${24 + (i % 3) * 160}" y="${28 + Math.floor(i / 3) * 200}" width="140" height="${i % 2 ? 160 : 180}" fill="${['#e8e0c8', '#d8d0b0', '#f0ead8'][i % 3]}" transform="rotate(${(i % 2 ? 2 : -3)} ${24 + (i % 3) * 160 + 70} ${28 + Math.floor(i / 3) * 200 + 80})"/><circle cx="${24 + (i % 3) * 160 + 70}" cy="${34 + Math.floor(i / 3) * 200}" r="8" fill="#d02a2a"/>`).join('')}</g>`;
    o += Array.from({ length: 6 }, (_, j) => `<path d="M-40,${200 + j * 140} L1180,${200 + j * 140 + 120}" stroke="#fff" stroke-width="2" opacity="0"/>`).join('');
    o += `<path d="M300,430 L820,300 L880,330 L330,520Z" fill="url(#rayC)" opacity="${f4(0.12 * fl)}"/>`;
  }
  o += `<rect width="${W}" height="${H}" fill="#06100c" opacity="${f4(0.28 + 0.1 * (1 - fl))}"/>`;
  return o; };
const deskFg = (t, o = {}) => { const lampL = o.lamp ?? 1;
  return `<g><path d="M-60,1440 H1140 V1960 H-60Z" fill="url(#wood28)"/><path d="M-60,1440 H1140" stroke="#a0724a" stroke-width="6"/><path d="M-60,1446 H1140 V1470 H-60Z" fill="#fff" opacity="0.07"/>${[0, 1, 2, 3].map((i) => `<path d="M${-60 + i * 320},1500 C${i * 320 + 80},1560 ${i * 320 + 160},1640 ${i * 320 + 120},1900" stroke="#000" stroke-width="3" fill="none" opacity="0.3"/>`).join('')}
  <g transform="translate(110,1430)"><ellipse cx="60" cy="8" rx="80" ry="12" fill="#000" opacity="0.5"/><rect x="-20" y="-24" width="140" height="30" rx="4" fill="#d8d4c4" stroke="#16130f" stroke-width="5"/><path d="M-10,-14 h80" stroke="#555" stroke-width="3"/></g>
  <g transform="translate(900,1430)"><ellipse cx="0" cy="10" rx="70" ry="10" fill="#000" opacity="0.5"/><path d="M-36,6 H36 V-4 H-36Z" fill="#1a3a2a" stroke="#0a1810" stroke-width="4"/><path d="M0,-4 V-120 L-70,-150" stroke="#16301f" stroke-width="12" fill="none"/><path d="M-110,-134 L-50,-182 L-18,-120 L-70,-98Z" fill="#1f4a32" stroke="#0a1810" stroke-width="5"/><ellipse cx="-58" cy="-96" rx="44" ry="16" fill="#fff6d0" opacity="${f4(0.9 * lampL)}"/></g>
  <ellipse cx="880" cy="1440" rx="420" ry="46" fill="url(#glowW)" opacity="${f4(0.4 * lampL)}"/>
  <g transform="translate(560,1432)"><ellipse cx="0" cy="10" rx="60" ry="9" fill="#000" opacity="0.45"/><rect x="-44" y="-30" width="88" height="40" rx="4" fill="#efe6d0" stroke="#16130f" stroke-width="4"/><rect x="-30" y="-24" width="60" height="26" fill="#6a5a3a"/><path d="M-26,-20 q18,-4 52,2" stroke="#2a1e10" stroke-width="6"/></g></g>`; };

// ---------- TABLERO DE EVIDENCIAS ----------
const polaroid = (x, y, rot, wv, hv, inner, label, pulse = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${f4(1 + 0.04 * pulse * Math.sin(Date.now() * 0))})"><rect x="${-wv / 2 + 8}" y="${-hv / 2 + 12}" width="${wv}" height="${hv}" fill="#000" opacity="0.4"/><rect x="${-wv / 2}" y="${-hv / 2}" width="${wv}" height="${hv}" fill="#f0eadc" stroke="#2a2418" stroke-width="3"/><g clip-path="url(#pcl)">${inner}</g><text x="0" y="${hv / 2 - 22}" font-family="Righteous" font-size="38" text-anchor="middle" fill="#1a1410">${label}</text><circle cx="0" cy="${-hv / 2 + 12}" r="13" fill="#d02a2a" stroke="#600" stroke-width="3"/><circle cx="-4" cy="${-hv / 2 + 8}" r="4" fill="#fff" opacity="0.6"/></g>`;
const boardShot = (t, u, k) => { // k: tiempo relativo de las pistas
  const st = (a, b) => clamp((t - a) / (b - a));
  const dante = drawDante({ mood: 'serious', t: 0, part: 'body', mouthOpen: 0, hands: 'none', blink: 0, armL: { x: -150, y: 480 }, armR: { x: 150, y: 480 } });
  let o = `<rect x="-200" y="-200" width="1500" height="2300" fill="url(#cork28)"/>` + Array.from({ length: 120 }, (_, i) => `<circle cx="${f(rnd(i) * 1300 - 100)}" cy="${f(rnd(i + 50) * 2000)}" r="${f(1.5 + rnd(i + 9) * 3)}" fill="${i % 2 ? '#3a2410' : '#b08a60'}" opacity="0.5"/>`).join('');
  const P = { M: [540, 440], D: [270, 860], Wm: [800, 820], F: [540, 1290] };
  const line = (a, b, p, col = '#d0121e') => { const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); return `<path d="M${a[0]},${a[1] + 8} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 30} ${b[0]},${b[1] + 8}" stroke="#000" stroke-width="9" opacity="0.3" fill="none" transform="translate(5,8)" stroke-dasharray="${f(len * 1.2)}" stroke-dashoffset="${f(len * 1.2 * (1 - p))}"/><path d="M${a[0]},${a[1] + 8} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 30} ${b[0]},${b[1] + 8}" stroke="${col}" stroke-width="7" fill="none" stroke-dasharray="${f(len * 1.2)}" stroke-dashoffset="${f(len * 1.2 * (1 - p))}"/>`; };
  o += line(P.M, P.D, st(T.stringA, T.stringA + 0.8)) + line(P.D, P.Wm, st(T.womanA - 0.2, T.womanA + 0.8)) + line(P.D, P.F, st(T.feetA - 0.6, T.feetA + 0.4)) + line(P.Wm, P.F, st(T.feetA - 0.4, T.feetA + 0.5));
  o += polaroid(P.M[0], P.M[1], -2, 300, 340, `<rect x="-150" y="-170" width="300" height="340" fill="#0a0a10"/><g transform="translate(0,-20) scale(0.28)">${BIGM(t, 1)}</g><text x="0" y="86" font-family="Anton" font-size="90" text-anchor="middle" fill="#ff2a3a">?</text>`, 'M');
  o += polaroid(P.D[0], P.D[1], -4, 330, 400, `<rect x="-155" y="-190" width="310" height="320" fill="#6a5438"/><g filter="url(#sepia28)"><g transform="translate(0,-40) scale(0.62)">${dante}</g></g><rect x="-155" y="130" width="310" height="60" fill="#f0eadc"/>`, 'DANTE', 0);
  o += polaroid(P.Wm[0], P.Wm[1], 5, 300, 370, `<rect x="-140" y="-170" width="280" height="300" fill="#4a4a54"/><ellipse cx="0" cy="-30" rx="58" ry="70" fill="#15151c"/><path d="M-110,130 C-100,40 -60,30 0,30 C60,30 100,40 110,130Z" fill="#15151c"/><text x="0" y="-8" font-family="Anton" font-size="100" text-anchor="middle" fill="#8a8a9a">?</text>`, 'LA MUJER');
  const fz = 1 + 0.05 * Math.sin(t * 6) * st(T.feetA - 0.3, T.feetA + 2);
  o += `<g transform="translate(${P.F[0]},${P.F[1]}) scale(${f4(fz)}) translate(${-P.F[0]},${-P.F[1]})">${polaroid(P.F[0], P.F[1], -3, 300, 370, `<rect x="-140" y="-170" width="280" height="300" fill="#7a6240"/><g transform="translate(-40,-110) scale(0.5)"><g transform="translate(0,0)"><path d="M118,470 L117,560 M142,470 L143,560" stroke="#9a7a58" stroke-width="22" stroke-linecap="round" transform="translate(130,-60) scale(1.5)"/></g></g><g fill="none" stroke-linecap="round"><path d="M-90,-90 L90,110" stroke="#2a0508" stroke-width="26"/><path d="M-90,-90 L90,110" stroke="#c4162a" stroke-width="16"/><path d="M90,-90 L-90,110" stroke="#2a0508" stroke-width="26"/><path d="M90,-90 L-90,110" stroke="#c4162a" stroke-width="16"/></g>`, 'LOS PIES')}</g>`;
  o += `<g transform="translate(70,300) rotate(-6)"><rect width="200" height="150" fill="#f6e04a" stroke="#9a8a1a" stroke-width="3"/><text x="100" y="62" font-family="Righteous" font-size="34" text-anchor="middle" fill="#2a2210">¿QUIÉN ES</text><text x="100" y="110" font-family="Righteous" font-size="28" text-anchor="middle" fill="#2a2210">M?</text></g>`;
  return o; };

// ---------- montaje de la busqueda (4 planos cortos) ----------
const searchShot = (k, t, u) => {
  if (k === 0) { // calendario que se tacha
    const crossed = Math.floor(u * 28);
    let o = `<rect width="${W}" height="${H}" fill="#0d0f16"/><ellipse cx="540" cy="900" rx="700" ry="700" fill="url(#glowW)" opacity="0.12"/><g transform="translate(540,940) rotate(${f(-3 + 6 * smooth(u))})"><rect x="-440" y="-560" width="880" height="1100" rx="18" fill="#efe8d8" stroke="#16130f" stroke-width="10"/><rect x="-440" y="-560" width="880" height="150" rx="18" fill="#a31826"/><text x="0" y="-460" font-family="Anton" font-size="100" text-anchor="middle" fill="#fff" letter-spacing="6">BÚSQUEDA</text>`;
    for (let i = 0; i < 28; i++) { const cx = -360 + (i % 7) * 120, cy = -310 + Math.floor(i / 7) * 180; o += `<text x="${cx}" y="${cy + 30}" font-family="Anton" font-size="68" text-anchor="middle" fill="#2a2418">${i + 1}</text>`; if (i < crossed) o += `<path d="M${cx - 44},${cy - 30} L${cx + 44},${cy + 50} M${cx + 44},${cy - 30} L${cx - 44},${cy + 50}" stroke="#c4162a" stroke-width="12" stroke-linecap="round"/>`; }
    return o + `</g>`; }
  if (k === 1) { // cartel SE BUSCA bajo la lluvia
    const dante = drawDante({ mood: 'serious', t: 0, part: 'body', mouthOpen: 0, hands: 'none', blink: 0, armL: { x: -150, y: 480 }, armR: { x: 150, y: 480 } });
    let o = `<rect width="${W}" height="${H}" fill="#2a1814"/>${Array.from({ length: 16 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${c * 150 - (r % 2) * 75}" y="${r * 130}" width="140" height="120" fill="${['#4a2a22', '#3e2420', '#552f26'][(r + c) % 3]}"/>`).join('')).join('')}<ellipse cx="540" cy="620" rx="640" ry="520" fill="url(#glowW)" opacity="0.4"/>`;
    const fl = Math.sin(t * 7) * 2.5;
    o += `<g transform="translate(540,960) rotate(${f(-3 + fl)}) scale(${f(1 + 0.12 * u)})"><rect x="-340" y="-520" width="680" height="1040" fill="#e8e0c8" stroke="#16130f" stroke-width="8"/><text x="0" y="-390" font-family="Anton" font-size="170" text-anchor="middle" fill="#14120e" letter-spacing="8">SE BUSCA</text><rect x="-250" y="-340" width="500" height="520" fill="#7a6040"/><g clip-path="url(#postC)"><g filter="url(#sepia28)"><g transform="translate(0,150) scale(0.78)">${dante}</g></g></g><text x="0" y="300" font-family="Anton" font-size="96" text-anchor="middle" fill="#a31826" letter-spacing="4">DANTE</text><text x="0" y="400" font-family="Righteous" font-size="44" text-anchor="middle" fill="#14120e">DESAPARECIDO · RECOMPENSA</text></g>`;
    return o; }
  if (k === 2) { // patrulla en la lluvia
    const x = lerp(-420, 1500, u), rb = Math.sin(t * 16) > 0;
    let o = `<rect width="${W}" height="${H}" fill="url(#skyB28)"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 160 - 40}" y="${760 - rnd(i + 3) * 380}" width="140" height="1100" fill="#0a0e1a"/>${Array.from({ length: 6 }, (_, j) => `<rect x="${i * 160 - 20 + (j % 3) * 36}" y="${800 - rnd(i + 3) * 380 + Math.floor(j / 3) * 70}" width="14" height="22" fill="#ffc870" opacity="${rnd(i * 9 + j) > 0.5 ? 0.8 : 0}"/>`).join('')}`).join('')}<rect y="1360" width="${W}" height="560" fill="#0d0f16"/><path d="M0,1500 H${W}" stroke="#2a2d3a" stroke-width="8"/><rect y="1380" width="${W}" height="30" fill="#2a2d3a" opacity="0.4"/>`;
    o += `<ellipse cx="${f(x + 250)}" cy="1500" rx="560" ry="120" fill="${rb ? '#ff2a3a' : '#2a6aff'}" opacity="0.28"/><g transform="translate(${f(x)},1390)"><path d="M-30,0 C-40,-60 20,-80 100,-96 C140,-140 280,-146 340,-100 C400,-90 480,-70 490,0Z" fill="#101218" stroke="#05060a" stroke-width="8"/><path d="M130,-96 C150,-132 270,-132 310,-100Z" fill="#8ac0e8" opacity="0.5"/><rect x="190" y="-160" width="110" height="26" rx="8" fill="#1a1a22"/><ellipse cx="220" cy="-166" rx="26" ry="16" fill="${rb ? '#ff2a3a' : '#5a1018'}"/><ellipse cx="274" cy="-166" rx="26" ry="16" fill="${rb ? '#1a2a5a' : '#2a6aff'}"/><circle cx="90" cy="10" r="50" fill="#07080c" stroke="#2a2d3a" stroke-width="7"/><circle cx="400" cy="10" r="50" fill="#07080c" stroke="#2a2d3a" stroke-width="7"/><path d="M490,-20 L1100,-120 L1100,60Z" fill="url(#rayW)" opacity="0.5"/></g>`;
    return o; }
  // mapa con hilo y signo de interrogacion
  const pins = [[260, 520], [720, 640], [440, 960], [820, 1180], [300, 1340]];
  let o = `<rect width="${W}" height="${H}" fill="#14161e"/><g transform="translate(540,960)"><rect x="-470" y="-720" width="940" height="1440" fill="#c8c0a0" stroke="#16130f" stroke-width="10"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-470,${-720 + i * 120} H470 M${-470 + i * 85},-720 V720" stroke="#8a826a" stroke-width="3" opacity="0.5"/>`).join('')}<path d="M-470,-100 C-200,-240 100,60 470,-60 M-200,-720 C-120,-200 100,200 -60,720" stroke="#7a9ab0" stroke-width="22" fill="none" opacity="0.7"/></g>`;
  const upto = Math.floor(u * 5 + 0.5);
  pins.forEach(([x, y], i) => { if (i < upto + 1) { o += `<circle cx="${x}" cy="${y}" r="16" fill="#d02a2a" stroke="#600" stroke-width="4"/>`; if (i > 0) o += `<path d="M${pins[i - 1][0]},${pins[i - 1][1]} L${x},${y}" stroke="#d02a2a" stroke-width="5" opacity="0.9"/>`; } });
  o += `<text x="540" y="1000" font-family="Anton" font-size="${f(260 * smooth(clamp(u * 2 - 0.6)))}" text-anchor="middle" fill="#d02a2a" stroke="#14120e" stroke-width="14" paint-order="stroke">?</text>`;
  return o; };
const WEEKS = ['SEMANA 1', 'SEMANA 3', 'SEMANA 5', 'SEMANA 6'];


// ---------- calle frente a la comisaria, de noche y con lluvia ----------
const streetNightBg = (t) => { const rb = Math.sin(t * 5.5) > 0; const pw = 0.5 + 0.5 * Math.sin(t * 2.6);
  let o = `<rect width="${W}" height="${H}" fill="url(#skyB28)"/>`;
  o += `<g>${Array.from({ length: 16 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<rect x="${c * 130 - (r % 2) * 65 - 10}" y="${r * 90 + 200}" width="124" height="82" fill="${['#2a2430', '#241e2a', '#302838'][(r + c) % 3]}"/>`).join('')).join('')}</g>`;
  o += `<rect x="560" y="520" width="400" height="760" fill="#1a1e2a" stroke="#0a0c12" stroke-width="12"/><rect x="600" y="560" width="320" height="560" fill="#0e121c"/><rect x="580" y="480" width="360" height="70" fill="#102a5a" stroke="#05060a" stroke-width="8"/><text x="760" y="532" font-family="Anton" font-size="52" text-anchor="middle" fill="#cfe2ff" letter-spacing="8">POLICÍA</text><ellipse cx="760" cy="520" rx="320" ry="140" fill="url(#glowB)" opacity="${f4(0.3 + 0.1 * pw)}"/>`;
  o += `<g transform="translate(110,400)"><path d="M0,1060 V0 Q0,-30 40,-40 H150" stroke="#08080c" stroke-width="22" fill="none"/><ellipse cx="170" cy="-20" rx="48" ry="16" fill="#fff4d6"/><path d="M130,-6 L-100,1060 L440,1060Z" fill="url(#rayW)" opacity="${f4(0.18 * (0.85 + 0.15 * Math.sin(t * 23)))}" transform="rotate(-2 170 0)"/><ellipse cx="170" cy="0" rx="380" ry="250" fill="url(#glowW)" opacity="0.45"/></g>`;
  o += `<rect y="1280" width="${W}" height="${H - 1280}" fill="#0c0e16"/><rect y="1280" width="${W}" height="14" fill="#2a2e3a"/><ellipse cx="280" cy="1560" rx="420" ry="90" fill="url(#glowW)" opacity="0.2"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${180 + i * 270}" cy="${1520 + (i % 2) * 110}" rx="${120 + i * 14}" ry="18" fill="#2a3040" opacity="0.8"/><ellipse cx="${180 + i * 270}" cy="${1520 + (i % 2) * 110}" rx="70" ry="7" fill="${rb ? '#ff4a5a' : '#4a8aff'}" opacity="0.35"/>`).join('')}`;
  o += `<rect width="${W}" height="${H}" fill="${rb ? '#ff1a2a' : '#1a4aff'}" opacity="${f4(0.07 + 0.06 * pw)}"/>`;
  return o; };

// ---------- habitacion prestada de noche, con el telefono ----------
const roomBg = (t, ring) => { const bl = 0.5 + 0.5 * Math.sin(t * 3.1);
  let o = `<rect width="${W}" height="${H}" fill="#10121c"/><rect y="1220" width="${W}" height="${H - 1220}" fill="#171520"/><path d="M0,1220 H${W}" stroke="#0a0a10" stroke-width="10"/>`;
  o += `<rect x="60" y="360" width="400" height="640" fill="#05070e" stroke="#2a2c3a" stroke-width="16"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${80 + rnd(i) * 360},${380 + rnd(i + 3) * 120} l-10,60" stroke="#8aa8e0" stroke-width="2.5" opacity="0.5"/>`).join('')}<path d="M260,360 V1000 M60,680 H460" stroke="#2a2c3a" stroke-width="10"/><ellipse cx="260" cy="600" rx="320" ry="300" fill="url(#glowB)" opacity="${f4(0.15 + 0.1 * bl)}"/>`;
  o += `<path d="M460,380 L1120,820 L1120,1220 L460,1000Z" fill="url(#rayC)" opacity="0.08"/>`;
  o += `<g transform="translate(760,1100)"><rect x="-260" y="-40" width="560" height="260" rx="20" fill="#2a2638" stroke="#0a0a10" stroke-width="8"/><rect x="-240" y="-120" width="520" height="100" rx="30" fill="#3a3550" stroke="#0a0a10" stroke-width="8"/><path d="M-240,-60 H280" stroke="#1a1828" stroke-width="5" opacity="0.7"/></g>`;
  o += `<g transform="translate(110,1160)"><rect width="190" height="260" fill="#241e2a" stroke="#0a0a10" stroke-width="8"/><rect x="20" y="-70" width="150" height="70" fill="#2a2438" stroke="#0a0a10" stroke-width="6"/></g>`;
  if (ring) o += `<ellipse cx="205" cy="1100" rx="280" ry="220" fill="#7ac0ff" opacity="${f4(0.18 + 0.14 * Math.sin(t * 14))}"/>`;
  return o; };
const phoneProp = (t, o = {}) => { const vib = o.ring ? Math.sin(t * 60) * 4 : 0; const on = o.ring || o.on;
  return `<g transform="translate(${f(vib)},0) rotate(${f(o.rot ?? 0)})"><rect x="-70" y="-130" width="140" height="260" rx="22" fill="#08090e" stroke="#2a2c38" stroke-width="7"/><rect x="-60" y="-118" width="120" height="236" rx="14" fill="${on ? '#0e1c34' : '#050608'}"/>${on ? `<circle cx="0" cy="-50" r="30" fill="#1f6fe8"/><path d="M-12,-52 l8,10 l16,-20" stroke="#fff" stroke-width="5" fill="none" opacity="0"/><circle cx="0" cy="-60" r="14" fill="#cfe2ff"/><path d="M-26,-26 Q0,-4 26,-26" fill="#cfe2ff"/><text x="0" y="20" font-family="Anton" font-size="21" text-anchor="middle" fill="#fff" letter-spacing="1">COMISARÍA</text><circle cx="-26" cy="80" r="18" fill="#e33"/><circle cx="26" cy="80" r="18" fill="#3c6"/>` : ''}</g>`; };

// ---------- hotel: fachada, pasillo, habitacion ----------
const hotelExt = (t, u) => { const rb = Math.sin(t * 6) > 0; const neonOn = Math.sin(t * 17) > -0.7 && !(Math.sin(t * 3.3) > 0.92);
  let o = `<rect width="${W}" height="${H}" fill="url(#skyB28)"/><g transform="translate(0,${f(-380 * smooth(u))})">`;
  o += `<rect x="120" y="200" width="840" height="1700" fill="#161a28" stroke="#05060a" stroke-width="12"/>${Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<rect x="${190 + c * 190}" y="${300 + r * 230}" width="120" height="150" fill="${(r === 2 && c === 2) ? '#04050a' : (rnd(r * 5 + c) > 0.6 ? '#7a6a3a' : '#0a0e1a')}" stroke="#05060a" stroke-width="6"/>`).join('')).join('')}`;
  o += `<g transform="translate(540,1560)"><rect x="-210" y="-70" width="420" height="120" fill="#0e1220" stroke="#05060a" stroke-width="8"/><text x="0" y="22" font-family="Bungee" font-size="92" text-anchor="middle" fill="${neonOn ? '#ff4a9a' : '#5a1a38'}" stroke="${neonOn ? '#ffb0d8' : '#2a0a1a'}" stroke-width="3" letter-spacing="8">HOTEL</text><ellipse cx="0" cy="0" rx="340" ry="130" fill="#ff2a8a" opacity="${neonOn ? 0.3 : 0.03}"/></g>`;
  o += `<ellipse cx="${540 + 190}" cy="${300 + 2 * 230 + 75}" rx="150" ry="170" fill="#000" opacity="0.5"/></g>`;
  o += `<rect y="1700" width="${W}" height="220" fill="#0b0d14"/><ellipse cx="540" cy="1800" rx="620" ry="100" fill="${rb ? '#ff2a3a' : '#2a6aff'}" opacity="0.3"/>`;
  const car = (x, sc, fl) => `<g transform="translate(${x},1760) scale(${sc})"><path d="M-170,0 C-180,-50 -120,-70 -60,-84 C-30,-120 90,-124 140,-84 C190,-72 230,-54 236,0Z" fill="#0e1018" stroke="#05060a" stroke-width="7"/><ellipse cx="0" cy="-108" rx="22" ry="14" fill="${fl ? '#ff2a3a' : '#5a1018'}"/><ellipse cx="50" cy="-108" rx="22" ry="14" fill="${fl ? '#1a2a5a' : '#2a6aff'}"/><circle cx="-84" cy="4" r="38" fill="#07080c" stroke="#2a2d3a" stroke-width="6"/><circle cx="144" cy="4" r="38" fill="#07080c" stroke="#2a2d3a" stroke-width="6"/></g>`;
  o += car(240, 1.3, rb) + car(860, 1.2, !rb);
  const cops = [0, 1, 2].map((i) => { const x = lerp(160 + i * 40, 520 + i * 36, clamp(u * 1.4 - i * 0.1)); return `<g transform="translate(${f(x)},1740) scale(${f(0.7 - i * 0.06)})"><path d="M-30,0 L-26,-230 C-10,-262 22,-262 30,-230 L34,0Z" fill="#05060a"/><circle cx="0" cy="-274" r="30" fill="#05060a"/><path d="M30,-150 L120,-130" stroke="#05060a" stroke-width="22" stroke-linecap="round"/><g transform="translate(120,-130) rotate(${f(Math.sin(t * 11 + i) * 3)})"><path d="M0,0 L760,-70 L760,70Z" fill="url(#rayW)" opacity="0.55"/></g></g>`; }).join('');
  return o + cops + rainLayer(t, 140, 0.4, 56, 0.18, 7, 2, '#cfe0ff'); };
const corridor = (t, u) => { const vx = 540, vy = 900, zz = 1 + u * 0.7;
  let o = `<rect width="${W}" height="${H}" fill="#07080e"/>`;
  const wall = (side) => `<path d="M${vx + side * 90},${vy - 90} L${vx + side * 1400},${vy - 1100} L${vx + side * 1400},${vy + 1100} L${vx + side * 90},${vy + 90}Z" fill="#241a2a"/>`;
  o += wall(-1) + wall(1) + `<path d="M${vx - 90},${vy + 90} L${vx - 1400},${vy + 1100} L${vx + 1400},${vy + 1100} L${vx + 90},${vy + 90}Z" fill="#14101c"/><path d="M${vx - 90},${vy - 90} L${vx - 1400},${vy - 1100} L${vx + 1400},${vy - 1100} L${vx + 90},${vy - 90}Z" fill="#0c0a12"/>`;
  for (let i = 0; i < 6; i++) { const k = ((i + u * 1.4) % 6) / 6, s = 0.1 + k * k * 1.2, x = vx + (1 - 0) * 90 + s * 600; o += `<g transform="translate(${vx},${vy}) scale(${f4(s)})"><rect x="-1200" y="-300" width="260" height="560" fill="#2c2030" stroke="#0a0810" stroke-width="${f(6 / s)}"/><rect x="940" y="-300" width="260" height="560" fill="#2c2030" stroke="#0a0810" stroke-width="${f(6 / s)}"/><circle cx="-980" cy="0" r="12" fill="#c9a24a"/><circle cx="980" cy="0" r="12" fill="#c9a24a"/></g>`; }
  o += `<rect x="${vx - 80}" y="${vy - 120}" width="160" height="240" fill="#0a0a10" stroke="#3a2a42" stroke-width="6"/><ellipse cx="${vx}" cy="${vy}" rx="220" ry="260" fill="#ff2a8a" opacity="${f4(0.1 + 0.08 * Math.sin(t * 7))}"/>`;
  o += `<rect x="${vx - 230}" y="40" width="460" height="30" fill="#e8f0ff" opacity="${strobe(t, 0, 999, 11) * 0.5 + 0.1}"/>`;
  [[-1, 1], [1, 0.8]].forEach(([sx, sp], i) => { const sh = Math.sin(t * 13 + i * 2) * 14; o += beam(540 + sx * 300, 1880, -90 + sx * 14 + sh * 0.3, 1600, 150, 'rayW', 0.5); });
  return o; };
const hotelRoomBg = (t) => { const sw = Math.sin(t * 2.1) * 130, bx = 540 + sw, by = 440 + Math.abs(Math.sin(t * 2.1)) * 20;
  let o = `<rect width="${W}" height="${H}" fill="#07060c"/><rect y="1260" width="${W}" height="${H - 1260}" fill="#12101a"/><path d="M0,1260 H${W}" stroke="#05050a" stroke-width="10"/>`;
  o += `<rect x="-20" y="250" width="1120" height="1010" fill="#1c1824"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 190 - 60},250 V1260" stroke="#262030" stroke-width="30" opacity="0.5"/>`).join('')}`;
  o += `<rect x="700" y="420" width="300" height="520" fill="#0a1020" stroke="#05050a" stroke-width="12"/>${Array.from({ length: 13 }, (_, i) => `<rect x="700" y="${432 + i * 40}" width="300" height="20" fill="#2a2c3a"/>`).join('')}<ellipse cx="850" cy="680" rx="220" ry="320" fill="#ff2a8a" opacity="${f4(0.25 + 0.1 * Math.sin(t * 9) + 0.15 * (Math.sin(t * 3.3) > 0.9 ? 1 : 0))}"/>`;
  o += Array.from({ length: 6 }, (_, j) => `<path d="M690,${440 + j * 90} L-20,${700 + j * 110} L-20,${730 + j * 110} L690,${470 + j * 90}Z" fill="url(#rayRd)" opacity="0.08" transform="scale(1,1)"/>`).join('');
  o += `<path d="M${bx},-20 V${by - 40}" stroke="#0a0a0e" stroke-width="5"/><ellipse cx="${f(bx)}" cy="${f(by)}" rx="22" ry="30" fill="#ffe9a8"/><ellipse cx="${f(bx)}" cy="${f(by)}" rx="460" ry="560" fill="url(#glowW)" opacity="0.55"/>`;
  return o; };
const hotelDark = (t) => { const sw = Math.sin(t * 2.1) * 130, bx = 540 + sw, by = 460 + Math.abs(Math.sin(t * 2.1)) * 20;
  return `<defs><radialGradient id="hdk" gradientUnits="userSpaceOnUse" cx="${f(bx)}" cy="${f(by + 380)}" r="900"><stop offset="0.12" stop-color="#000" stop-opacity="0"/><stop offset="0.65" stop-color="#000" stop-opacity="0.7"/><stop offset="1" stop-color="#000" stop-opacity="0.96"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#hdk)"/>`; };
const rope = (x1, y1, x2, y2, w = 20) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="#2a1c0e" stroke-width="${w + 6}" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},${y2}" stroke="#b08a50" stroke-width="${w}" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},${y2}" stroke="#5a4020" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="4 11"/>`;
const danteHotel = (t, o = {}) => { const tr = 2.2 + (o.trem ?? 1) * 2.2, jx = Math.sin(t * 47) * tr, jy = Math.cos(t * 39) * tr * 0.7;
  const body = drawDante({ mood: 'cry', t, part: 'body', mouthOpen: 0.1 + 0.1 * Math.abs(Math.sin(t * 5)), hands: 'none', blink: blinkOf(t, 0.7), armL: { x: -90, y: 420 }, armR: { x: 90, y: 420 }, look: 0.2 });
  const chair = `<path d="M-190,260 V820 M190,260 V820" stroke="#2a180c" stroke-width="30" stroke-linecap="round"/><path d="M-190,300 H190 M-190,380 H190" stroke="#3a2412" stroke-width="22"/>`;
  const dirt = `<ellipse cx="-50" cy="30" rx="40" ry="26" fill="#2a1c10" opacity="0.5"/><ellipse cx="62" cy="76" rx="30" ry="18" fill="#2a1c10" opacity="0.45"/><ellipse cx="70" cy="-18" rx="36" ry="30" fill="#5a2a5a" opacity="0.5"/><path d="M-30,60 q-4,40 4,70" stroke="#6a1a1a" stroke-width="5" fill="none" opacity="0.7"/><ellipse cx="-96" cy="40" rx="22" ry="40" fill="#3a2a1a" opacity="0.35"/><path d="M-40,-60 q20,-16 40,0" stroke="#2a1c10" stroke-width="3" fill="none" opacity="0.6"/>`;
  const torn = `<path d="M-120,300 l20,40 l16,-30 M100,360 l-14,40 l24,-16" stroke="#05060a" stroke-width="6" fill="none" opacity="0.6"/><ellipse cx="-70" cy="440" rx="66" ry="40" fill="#2a1c10" opacity="0.5"/><ellipse cx="80" cy="500" rx="60" ry="34" fill="#2a1c10" opacity="0.45"/>`;
  return `<g transform="translate(${f(jx)},${f(jy)})">${chair}${body}<g>${dirt}${torn}</g>${rope(-140, 270, 140, 330, 20)}${rope(-140, 350, 140, 410, 20)}${rope(-130, 430, 130, 470, 18)}<circle cx="0" cy="302" r="16" fill="#8a6a38" stroke="#2a1c0e" stroke-width="5"/></g>`; };


// ---------- Lazy (ropa prestada gris, sin maquillaje, peinado HAIR_25) ----------
const GK = [[0, 'clasp'], [T.a3A, 'hold'], [T.a4A, 'mouth'], [T.a5A, 'hug'], [T.a8A, 'hold'], [T.a9A, 'clasp'], [T.a12A, 'low'], [T.c1A, 'back'], [T.c8A, 'back']];
const GPOS = { clasp: [[500, 640], [524, 640]], hold: [[488, 600], [536, 600]], hug: [[560, 610], [464, 610]], mouth: [[488, 560], [536, 560]], low: [[455, 760], [569, 760]], back: [[470, 760], [554, 760]], fist: [[470, 700], [554, 700]], phone: [[470, 640], [596, 345]] };
const gestureAt = (t) => { let i = 0; while (i < GK.length - 1 && GK[i + 1][0] <= t) i++; const a = GPOS[GK[i][1]], b = GPOS[GK[Math.min(i + 1, GK.length - 1)][1]]; const u = smooth((t - GK[Math.min(i + 1, GK.length - 1)][0] + 0.45) / 0.45) * (i < GK.length - 1 ? 1 : 0);
  const mix = (p, q) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; const g = { L: mix(a[0], b[0]), R: mix(a[1], b[1]) };
  const up = (GK[i][1] === 'mouth' || GK[i][1] === 'phone' || (u > 0.5 && (GK[i + 1]?.[1] === 'mouth' || GK[i + 1]?.[1] === 'phone'))); g.up = up; return g; };
function lazySvg(t, ov = {}) {
  const P = pose(t); setFace(0.46, 1); MK.lipColor = null; if (GC0) EYEX.glitCol = GC0; if (SC0) EYEX.sideCol = SC0; applyBare();
  FIT.on = true; FIT.mud = 0; NAILS.on = true; NAILS.style = 'red'; OUTLN.none = true; SHOE.on = false; FIT.kind = 'hoodie'; FIT.pal = null; FIT.tex = null; SHOE.sand = null; SHOE.tex = null;
  const P2 = defPose2(); const e = P2.eyes;
  e.blinkL = P.blink.l; e.blinkR = P.blink.r; e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
  P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.teeth ? 0.3 : 0;
  P2.head.yaw = (ov.yaw ?? P.yaw ?? 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0);
  const g = ov.gest || gestureAt(t);
  P2.hairOv = { ...HAIR_25, over: !g.up, sway: P.hair.sway }; P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1; P2.noseStyle = 'D'; P2.noseK = 1.35;
  const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1);
  P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = [0.3, 0.3, 0.3, 0.3, 0.3];
  let svgL = renderCharacter(P2); svgL = skinLight(svgL);
  const phone = ov.phone ? `<g transform="translate(${g.R[0] + 4},${g.R[1] - 30}) rotate(-8) scale(0.5)"><rect x="-60" y="-120" width="120" height="240" rx="20" fill="#0a0b10" stroke="#2a2c38" stroke-width="8"/><rect x="-50" y="-108" width="100" height="216" rx="12" fill="#0e1c34" opacity="0.9"/></g>` : '';
  return svgL + phone;
}
const worldAlldefs = () => skinLight(ALLDEFS).replace(/(<linearGradient id="(zBlk|zBlk2|zRib)"[^>]*>)(.*?)(<\/linearGradient>)/gs, (m, a, id, b, c) => a + GRAYJ[id] + c);
const LCAL = (() => { const sv = lazySvg(T.a4A); return bboxOf(sv, 0, 0); })();
const LS = marilH() / (LCAL.bottom - LCAL.top), LBX = LCAL.bottom, LTOP = LCAL.top, LY = 1655;
const FACEY = (lyy = LY) => lyy - (LBX - 330) * LS;
const standT = (lx, k = 1, ly = LY) => `translate(${f(lx - 512 * LS * k)},${f(ly - LBX * LS * k)}) scale(${f4(LS * k)})`;
const s2 = 939 / 911;
const shadowE = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="22" fill="#000" opacity="0.35"/>`;
const extra = (drawer, x, props, sc = s2, flip = 1, ly = LY) => `${shadowE(x, ly, 220 * sc)}<g transform="translate(${f(x)},${f(ly - 790 * sc)}) scale(${f4(flip * sc)},${f4(sc)})">${drawer({ t: props.t, part: 'body', hands: 'none', blink: blinkOf(props.t, props.seed ?? 0.5), ...props })}</g>`;
const FY = FACEY(); const EFY = LY - 790 * s2 + 10;   // altura de la cara de Lazy / de un extra

// ================= DIA 29 — "LA AZOTEA" =================
import { MSK as MSK29, ik2 as mik2 } from './rig2d/m_character.mjs'; 
SPEAK.O = { col: '#9affc0', name: 'OFICIAL' };
const DEFS29 = `<radialGradient id="doorLight" cx="0.5" cy="0" r="1.1"><stop offset="0" stop-color="#ffe3a0" stop-opacity="0.85"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><defs>
<filter id="mdk29"><feColorMatrix values="0.2 0 0 0 0  0 0.2 0 0 0  0 0 0.3 0 0  0 0 0 1 0"/></filter>
<filter id="sep29"><feColorMatrix values="0.50 0.62 0.15 0 0.02  0.40 0.52 0.12 0 0.0  0.28 0.36 0.10 0 0  0 0 0 1 0"/></filter>
<linearGradient id="skyR29" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050c"/><stop offset="0.55" stop-color="#0e1730"/><stop offset="0.85" stop-color="#1d2a4a"/><stop offset="1" stop-color="#2a2a44"/></linearGradient>
<linearGradient id="floorR29" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f2c"/><stop offset="1" stop-color="#07080e"/></linearGradient>
<radialGradient id="gasG"><stop offset="0" stop-color="#b8ffb4" stop-opacity="0.8"/><stop offset="0.6" stop-color="#78e68c" stop-opacity="0.4"/><stop offset="1" stop-color="#4fcf7a" stop-opacity="0"/></radialGradient>
<linearGradient id="ledgeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7488"/><stop offset="1" stop-color="#232838"/></linearGradient>
<linearGradient id="cityGlow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb060" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></linearGradient>
<linearGradient id="wallLv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252a3e"/><stop offset="1" stop-color="#14172a"/></linearGradient>
<linearGradient id="wallHl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3030"/><stop offset="1" stop-color="#171b1c"/></linearGradient>
<linearGradient id="brick29" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1612"/><stop offset="1" stop-color="#120a09"/></linearGradient>
<radialGradient id="furn29"><stop offset="0" stop-color="#ffd48a" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ff7a1a" stop-opacity="0.5"/><stop offset="1" stop-color="#ff3a00" stop-opacity="0"/></radialGradient>
</defs>`;

// ---------- utilidades ----------
const slowT = (t) => { const a = T.e3A + 1.2, b = T.crashA, k = 0.28; if (t < a) return t; if (t < b) return a + (t - a) * k; return t - (b - a) * (1 - k); };
const cctv = (t, inner, o = {}) => { const j = Math.sin(t * 53) * 3 + (Math.sin(t * 7) > 0.96 ? 14 : 0), clock = (23 * 3600 + 41 * 60 + 7 + Math.floor((t - T.b1A) * 1)) % 86400, hh = String(Math.floor(clock / 3600)).padStart(2, '0'), mm = String(Math.floor(clock / 60) % 60).padStart(2, '0'), ss = String(clock % 60).padStart(2, '0');
  return `<g filter="url(#sep29)"><g transform="translate(${f(j)},${f(Math.cos(t * 41) * 2)})">${inner}</g></g><rect width="${W}" height="${H}" fill="#c8a870" opacity="0.1"/>${Array.from({ length: 64 }, (_, i) => `<rect y="${i * 30 + ((t * 40) % 30)}" width="${W}" height="6" fill="#000" opacity="0.2"/>`).join('')}<rect y="${f(((t * 260) % 2400) - 300)}" width="${W}" height="120" fill="#fff" opacity="0.05"/><text x="50" y="110" font-family="Inter" font-weight="800" font-size="44" fill="#fff" opacity="0.9">CAM ${o.cam ?? '03'} · ${hh}:${mm}:${ss}</text><g opacity="${Math.sin(t * 5) > 0 ? 1 : 0.15}"><circle cx="${W - 160}" cy="96" r="14" fill="#ff2a2a"/></g><text x="${W - 130}" y="110" font-family="Inter" font-weight="800" font-size="44" fill="#fff" opacity="0.9">REC</text><rect width="${W}" height="${H}" fill="url(#vg28)" opacity="0.7"/>`; };
const mFig = (x, ground, s, t, o = {}) => { const P = poseClip(o.clip || 'idle', o.ct ?? t); P.head.yaw = o.yaw ?? 0; P.eyes.glow = o.glow ?? 1.25; if (o.sway) { P.cape.swayL = o.sway; P.cape.swayR = o.sway; P.cape.flap = 2; }
  const L0 = (wx, wy) => [(wx - (x - 520 * s)) / s, (wy - (ground - 1420 * s)) / s]; let extra2 = '';
  if (o.armR) { const tg = L0(o.armR[0], o.armR[1]); const k = mik2(MSK29.shoulderR, MSK29.elbowR, MSK29.wristR, tg, 1); P.armR.r1 = k.r1; P.armR.r2 = k.r2; P.handR.curl = [0.9, 0.9, 0.9, 0.9, 0.9];
    if (o.knife) extra2 = `<g transform="translate(${f(tg[0])},${f(tg[1])}) rotate(${o.knife.ang ?? 20}) scale(1.5)"><path d="M0,-18 L10,-130 L26,-18Z" fill="#dfe6f2" stroke="#fff" stroke-width="3"/><path d="M-6,-14 L32,-14 L30,2 L-4,2Z" fill="#1a1216" stroke="#000" stroke-width="3"/><path d="M10,-120 L14,-30" stroke="#fff" stroke-width="3" opacity="${f4(0.5 + 0.5 * Math.sin(t * 4))}"/></g>`; }
  if (o.armL) { const tg = L0(o.armL[0], o.armL[1]); const k = mik2(MSK29.shoulderL, MSK29.elbowL, MSK29.wristL, tg, -1); P.armL.r1 = k.r1; P.armL.r2 = k.r2; P.handL.curl = [0.9, 0.9, 0.9, 0.9, 0.9]; }
  if (o.down) { P.head.rot = o.down; P.chest.rot = o.down * 0.4; }
  const fl = o.flip ? `translate(${f(x + 520 * s)},${f(ground - 1420 * s)}) scale(${f4(-s)},${f4(s)})` : `translate(${f(x - 520 * s)},${f(ground - 1420 * s)}) scale(${f4(s)})`;
  const eyes = o.eyeGlow === false ? '' : `<g transform="${fl}"><ellipse cx="474" cy="290" rx="${f(26 * (o.glow ?? 1))}" ry="${f(14 * (o.glow ?? 1))}" fill="#ff2a3a" opacity="0.28"/><ellipse cx="562" cy="290" rx="${f(26 * (o.glow ?? 1))}" ry="${f(14 * (o.glow ?? 1))}" fill="#ff2a3a" opacity="0.28"/></g>`;
  return `<g transform="${fl}"><g ${process.env.NOF ? "" : "filter=\"url(#mdk29)\""}>${renderM(P)}</g>${extra2}</g>${eyes}`; };
const wetFloor = (t, y0 = 1655) => `<rect y="${y0}" width="${W}" height="${H - y0}" fill="url(#floorR29)"/><rect y="${y0}" width="${W}" height="6" fill="#8a96b0" opacity="0.5"/>${Array.from({ length: 11 }, (_, i) => { const ph = (t * 1.3 + i * 0.37) % 1; return `<ellipse cx="${f(rnd(i + 5) * W)}" cy="${f(y0 + 30 + rnd(i + 9) * 220)}" rx="${f(10 + 26 * ph)}" ry="${f(3 + 7 * ph)}" fill="none" stroke="#bcd0ff" stroke-width="2" stroke-opacity="${f4(0.5 * (1 - ph))}"/>`; }).join('')}`;

// ---------- INTRO de M: cuarto de calderas ----------
const boilerBg = (t) => { const fk = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3); const sw = Math.sin(t * 2.0) * 90;
  let o = `<rect width="${W}" height="${H}" fill="url(#brick29)"/>`;
  o += Array.from({ length: 26 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${c * 150 - (r % 2) * 75}" y="${r * 76}" width="146" height="72" fill="#000" opacity="${f4(0.05 + 0.1 * rnd(r * 8 + c))}"/>`).join('')).join('');
  o += `<path d="M-20,300 H${W + 20} M-20,380 H${W + 20}" stroke="#2a2f3a" stroke-width="40"/><path d="M-20,300 H${W + 20}" stroke="#5a6272" stroke-width="6" opacity="0.5"/><path d="M200,0 V1500 M860,0 V1500" stroke="#1d212a" stroke-width="54"/>`;
  o += `<ellipse cx="540" cy="1380" rx="900" ry="700" fill="url(#furn29)" opacity="${f4(0.65 * fk)}"/><rect x="330" y="1180" width="420" height="360" rx="18" fill="#0a0707" stroke="#1d1414" stroke-width="14"/><rect x="368" y="1226" width="344" height="230" fill="#ff7a1a" opacity="${f4(0.9 * fk)}"/><ellipse cx="540" cy="1340" rx="140" ry="90" fill="#ffe29a" opacity="${f4(0.8 * fk)}"/>`;
  o += `<rect y="1560" width="${W}" height="${H - 1560}" fill="#0b0808"/><rect x="60" y="1500" width="960" height="90" fill="#2a1c12" stroke="#0a0604" stroke-width="8"/><rect x="60" y="1590" width="960" height="30" fill="#140d08"/>`;
  o += `<path d="M${f(540 + sw)},-20 V190" stroke="#05050a" stroke-width="5"/><ellipse cx="${f(540 + sw)}" cy="220" rx="26" ry="34" fill="#ffe9a8"/><ellipse cx="${f(540 + sw)}" cy="230" rx="520" ry="640" fill="url(#glowW)" opacity="0.38"/>`;
  o += `<path d="M${f(540 + sw)},240 L${f(300 + sw * 0.6)},1560 L${f(780 + sw * 0.6)},1560Z" fill="#fff2d0" opacity="0.07"/>`;
  return o; };
const knifeProp = (x, y, ang, t) => `<g transform="translate(${x},${y}) rotate(${ang})"><path d="M0,0 L14,-300 L40,-8Z" fill="#c9d2e2" stroke="#fff" stroke-width="3"/><path d="M-10,0 L52,0 L48,40 L-6,40Z" fill="#1a1216" stroke="#000" stroke-width="4"/><path d="M16,-280 L24,-30" stroke="#fff" stroke-width="5" opacity="${f4(0.4 + 0.6 * Math.max(0, Math.sin(t * 3)))}"/></g>`;
const hands = (t, u) => { const pull = smooth(u); const glove = '#0d0a10';
  const rp = `M120,1180 C300,1100 420,1380 540,1290 C700,1180 780,1400 960,1300`;
  const loop = `<path d="M470,1250 C470,1120 640,1120 640,1250 C640,1340 470,1340 470,1250" fill="none" stroke="#2a1c0e" stroke-width="44"/><path d="M470,1250 C470,1120 640,1120 640,1250 C640,1340 470,1340 470,1250" fill="none" stroke="#b08a50" stroke-width="30"/>`;
  const hand = (x, y, flip) => `<g transform="translate(${x},${y}) scale(${flip},1)"><path d="M-80,200 C-100,110 -96,30 -70,-30 C-60,-60 -30,-70 -24,-40 L-20,-120 C-18,-150 18,-150 20,-120 L24,-130 C28,-160 62,-156 60,-124 L62,-110 C70,-134 100,-124 96,-96 L100,-40 C112,40 104,130 90,200Z" fill="${glove}" stroke="#3a3446" stroke-width="5"/><path d="M-24,-40 C-10,-20 10,-20 24,-50 M24,-60 C36,-30 52,-30 62,-60" stroke="#4a4458" stroke-width="3" fill="none"/><path d="M-70,100 Q0,130 90,100" stroke="#2a2430" stroke-width="10" fill="none"/></g>`;
  return `<rect width="${W}" height="${H}" fill="#120b08"/><ellipse cx="540" cy="1300" rx="800" ry="700" fill="url(#furn29)" opacity="${f4(0.55 + 0.1 * Math.sin(t * 17))}"/><rect y="1000" width="${W}" height="${H - 1000}" fill="#1b130d"/><path d="${rp}" stroke="#2a1c0e" stroke-width="42" fill="none" stroke-linecap="round"/><path d="${rp}" stroke="#b08a50" stroke-width="30" fill="none" stroke-linecap="round"/><path d="${rp}" stroke="#5a4020" stroke-width="30" fill="none" stroke-dasharray="4 12"/>${loop}${hand(f(250 + 120 * pull), f(1140 - 50 * Math.sin(u * 6)), 1)}${hand(f(830 - 120 * pull), f(1160 + 40 * Math.sin(u * 6)), -1)}${knifeProp(900, 1760, 70, t)}<ellipse cx="900" cy="1680" rx="180" ry="30" fill="#ff7a1a" opacity="0.2"/>`; };

// ---------- EDIFICIO / DEPARTAMENTO ----------
const bldExt = (t, u) => { let o = `<rect width="${W}" height="${H}" fill="url(#skyR29)"/>${[0, 1, 2].map((i) => `<ellipse cx="${f(((i * 480 + t * 22) % 1700) - 300)}" cy="${f(200 + i * 110)}" rx="520" ry="90" fill="#0a0e1c" opacity="0.8"/>`).join('')}`;
  o += `<rect x="-20" y="260" width="1120" height="1700" fill="#10141f"/>`;
  for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { const x = 40 + c * 172, y = 330 + r * 118, lit = rnd(r * 9 + c) > 0.62, key = r === 5 && c === 3; o += `<rect x="${x}" y="${y}" width="118" height="84" fill="${key ? '#ffd48a' : lit ? '#c8a060' : '#0a0d16'}" opacity="${key ? f4(0.85 + 0.1 * Math.sin(t * 3)) : lit ? 0.55 : 1}" stroke="#05070d" stroke-width="6"/>`; if (key) o += `<ellipse cx="${x + 59}" cy="${y + 42}" rx="150" ry="120" fill="url(#glowW)" opacity="0.5"/><path d="M${x + 40},${y + 84} L${x + 40},${y + 36} Q${x + 59},${y + 14} ${x + 78},${y + 36} L${x + 78},${y + 84}Z" fill="#05050a"/>`; }
  o += `<rect y="1700" width="${W}" height="220" fill="#07080d"/>`;
  const rb = Math.sin(t * 6) > 0;
  o += `<ellipse cx="260" cy="1690" rx="700" ry="260" fill="${rb ? '#ff2a3a' : '#2a5aff'}" opacity="0.28"/><ellipse cx="840" cy="1700" rx="700" ry="260" fill="${rb ? '#2a5aff' : '#ff2a3a'}" opacity="0.28"/>`;
  o += `<g transform="translate(540,1730)"><rect x="-240" y="-110" width="480" height="110" rx="26" fill="#0d1018" stroke="#05060a" stroke-width="6"/><rect x="-170" y="-170" width="340" height="80" rx="24" fill="#10141f"/><rect x="-120" y="-30" width="240" height="14" fill="#dfe6f2"/><circle cx="-20" cy="-176" r="12" fill="${rb ? '#ff2a3a' : '#2a5aff'}"/><circle cx="20" cy="-176" r="12" fill="${rb ? '#2a5aff' : '#ff2a3a'}"/><circle cx="-160" cy="0" r="38" fill="#05060a"/><circle cx="160" cy="0" r="38" fill="#05060a"/></g>`;
  o += beam(540, 1600, -96, 1400, 220, rb ? 'rayRd' : 'rayBl', 0.35);
  return o; };
const hallBg = (t) => { const vx = 540, vy = 880; let o = `<rect width="${W}" height="${H}" fill="#0b0e16"/><path d="M0,0 L${vx - 120},${vy - 150} L${vx + 120},${vy - 150} L${W},0Z" fill="#161b28"/><path d="M0,${H} L${vx - 120},${vy + 190} L${vx + 120},${vy + 190} L${W},${H}Z" fill="#0c0e16"/><path d="M0,0 L${vx - 120},${vy - 150} L${vx - 120},${vy + 190} L0,${H}Z" fill="#1d2332"/><path d="M${W},0 L${vx + 120},${vy - 150} L${vx + 120},${vy + 190} L${W},${H}Z" fill="#1a2030"/><rect x="${vx - 120}" y="${vy - 150}" width="240" height="340" fill="#0a0c14"/>`;
  [[0.18, 1], [0.5, 1], [0.8, 1]].forEach(([u, s], i) => { const x = lerp(0, vx - 120, u), x2 = lerp(0, vx - 120, u + 0.12); o += `<path d="M${f(x)},${f(lerp(120, vy - 80, u))} L${f(x2)},${f(lerp(120, vy - 80, u + 0.12))} L${f(x2)},${f(lerp(1700, vy + 170, u + 0.12))} L${f(x)},${f(lerp(1700, vy + 170, u))}Z" fill="#2a1f1a" stroke="#05060a" stroke-width="5"/>`; const xr = lerp(W, vx + 120, u), xr2 = lerp(W, vx + 120, u + 0.12); o += `<path d="M${f(xr)},${f(lerp(120, vy - 80, u))} L${f(xr2)},${f(lerp(120, vy - 80, u + 0.12))} L${f(xr2)},${f(lerp(1700, vy + 170, u + 0.12))} L${f(xr)},${f(lerp(1700, vy + 170, u))}Z" fill="#2a1f1a" stroke="#05060a" stroke-width="5"/>`; });
  const fl = 0.8 + 0.2 * Math.sin(t * 31) * (Math.sin(t * 2.3) > 0.6 ? 1.5 : 0.5);
  o += [0.1, 0.4, 0.7].map((u) => `<ellipse cx="540" cy="${f(lerp(60, vy - 130, u))}" rx="${f(lerp(260, 70, u))}" ry="${f(lerp(26, 8, u))}" fill="#e8f0e8" opacity="${f4(0.8 * fl)}"/><path d="M${f(540 - lerp(260, 70, u))},${f(lerp(60, vy - 130, u))} L${f(540 - lerp(500, 120, u))},${H} L${f(540 + lerp(500, 120, u))},${H} L${f(540 + lerp(260, 70, u))},${f(lerp(60, vy - 130, u))}Z" fill="#e8f0e8" opacity="${f4(0.05 * fl)}"/>`).join('');
  return o; };
const livingBg = (t, o2 = {}) => { const lamp = o2.lamp ?? 1; let o = `<rect width="${W}" height="${H}" fill="url(#wallLv)"/><rect y="1500" width="${W}" height="${H - 1500}" fill="#10121c"/><rect y="1500" width="${W}" height="10" fill="#05060a"/>`;
  o += `<g transform="translate(70,330)"><rect width="400" height="860" fill="#0a1020" stroke="#05060a" stroke-width="16"/><rect x="8" y="8" width="384" height="844" fill="url(#skyR29)"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${f(30 + rnd(i) * 340)}" cy="${f(520 + rnd(i + 5) * 300)}" r="${f(6 + rnd(i + 9) * 16)}" fill="${['#ffd9a0', '#9fc4ff', '#ff9a8a'][i % 3]}" fill-opacity="${f4(0.25 + 0.3 * rnd(i + 2))}"/>`).join('')}<path d="M200,0 V860 M0,430 H400" stroke="#05060a" stroke-width="14"/></g>`;
  o += `<ellipse cx="960" cy="720" rx="620" ry="620" fill="url(#glowW)" opacity="${f4(0.3 * lamp)}"/><g transform="translate(960,620)"><path d="M-6,0 V560" stroke="#1a1a22" stroke-width="12"/><path d="M-70,0 L70,0 L44,-100 L-44,-100Z" fill="#e8d0a0" stroke="#05060a" stroke-width="6" opacity="${f4(0.6 + 0.4 * lamp)}"/><ellipse cx="0" cy="560" rx="70" ry="14" fill="#000" opacity="0.5"/></g>`;
  o += `<g transform="translate(560,300)"><rect width="260" height="200" fill="#1a1a26" stroke="#05060a" stroke-width="10"/><rect x="14" y="14" width="232" height="172" fill="#2a3a5a" opacity="0.7"/><path d="M30,160 L90,90 L130,130 L170,70 L230,160Z" fill="#0a1020" opacity="0.7"/></g>`;
  return o; };
const sofaBg = (t, x, y) => `<g transform="translate(${x},${y})"><rect x="-10" y="40" width="540" height="200" rx="40" fill="#3a2a3e" stroke="#05060a" stroke-width="8"/><rect x="0" y="-130" width="520" height="190" rx="46" fill="#2e2132" stroke="#05060a" stroke-width="8"/><rect x="-40" y="-60" width="90" height="280" rx="40" fill="#2a1d2e" stroke="#05060a" stroke-width="8"/><rect x="470" y="-60" width="90" height="280" rx="40" fill="#2a1d2e" stroke="#05060a" stroke-width="8"/></g>`;
const sofaFront = (x, y) => `<g transform="translate(${x},${y})"><rect x="-10" y="80" width="540" height="150" rx="36" fill="#3e2c42" stroke="#05060a" stroke-width="8"/><rect x="-40" y="-10" width="90" height="250" rx="40" fill="#2f2033" stroke="#05060a" stroke-width="8"/><rect x="470" y="-10" width="90" height="250" rx="40" fill="#2f2033" stroke="#05060a" stroke-width="8"/></g>`;
const gasLayer = (t, k, y0 = 900) => k <= 0.01 ? '' : Array.from({ length: 10 }, (_, i) => { const dx = Math.sin(t * 0.7 + i * 1.3) * 90, dy = Math.cos(t * 0.5 + i) * 40; return `<ellipse cx="${f(((i * 190 + t * 36) % 1400) - 160 + dx)}" cy="${f(y0 + (i % 5) * 190 + dy)}" rx="${f(300 + 80 * Math.sin(i))}" ry="${f(170 + 40 * Math.cos(i * 2))}" fill="url(#gasG)" opacity="${f4(k * (0.55 + 0.25 * Math.sin(t * 1.5 + i)))}"/>`; }).join('');
const ventProp = (t, hiss) => `<g transform="translate(540,520)"><rect x="-300" y="-180" width="600" height="360" rx="14" fill="#2a2f3a" stroke="#05060a" stroke-width="12"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-270" y="${-150 + i * 40}" width="540" height="20" fill="#05060a"/><rect x="-270" y="${-150 + i * 40}" width="540" height="6" fill="#4a5262"/>`).join('')}${Array.from({ length: 16 }, (_, i) => { const ph = (t * 1.2 + i * 0.13) % 1; return `<ellipse cx="${f(-260 + i * 34 + Math.sin(t * 3 + i) * 12)}" cy="${f(190 + ph * 500)}" rx="${f(40 + ph * 120)}" ry="${f(26 + ph * 90)}" fill="url(#gasG)" opacity="${f4(hiss * (1 - ph) * 0.9)}"/>`; }).join('')}</g>`;

// ---------- AZOTEA ----------
const roofBack = (t) => { let o = `<rect width="${W}" height="${H}" fill="url(#skyR29)"/>${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${f(((i * 330 + t * 16) % 1500) - 200)}" cy="${f(200 + i * 150)}" rx="${f(430 + i * 30)}" ry="${f(80 + i * 12)}" fill="#0a0d18" opacity="0.8"/>`).join('')}`;
  if (process.env.DBG !== 'nocg') o += `<rect y="1100" width="${W}" height="600" fill="url(#cityGlow)"/>`;
  if (process.env.DBG !== 'nosk') for (let k = 0; k < 3; k++) { const base = 1380 + k * 80; let x = -30; const col = ['#0e1426', '#0a0e1c', '#070a14'][k]; for (let i = 0; i < 12; i++) { const wd = 70 + rnd(i + k * 13) * 100, hh = 120 + rnd(i * 3 + k * 7) * 280 - k * 30; o += `<rect x="${f(x)}" y="${f(base - hh)}" width="${f(wd)}" height="${f(hh + 400)}" fill="${col}"/>`; for (let r = 0; r < 7 && process.env.DBG !== 'now'; r++) for (let c = 0; c < 3; c++) if (rnd(i * 17 + r * 5 + c + k * 3) > 0.7) o += `<rect x="${f(x + 10 + c * (wd / 3.3))}" y="${f(base - hh + 18 + r * 40)}" width="10" height="14" fill="#ffd9a0" fill-opacity="${f4(0.3 + 0.4 * rnd(i + r + c))}"/>`; x += wd + 4; } }
  if (process.env.DBG !== 'nolt') for (let i = 0; i < 70; i++) o += `<circle cx="${f(rnd(i + 1) * W)}" cy="${f(1450 + rnd(i + 2) * 200)}" r="${f(2 + rnd(i + 3) * 5)}" fill="${['#ffd9a0', '#ff9a8a', '#9fc4ff', '#ffffff'][i % 4]}" fill-opacity="${f4(0.4 + 0.4 * Math.abs(Math.sin(t * 2 + i)))}"/>`;
  if (process.env.DBG === 'nosky') return ''; return o; };
const LZX = 330, MX = 800, MG = 1710, MSCL = 0.62;
const ropeSag = (x1, y1, x2, y2, t, tens = 1) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 30 * (1 - 0.7 * tens) + Math.sin(t * 18) * 2 * tens; return `M${f(x1)},${f(y1)} Q${f(mx)},${f(my)} ${f(x2)},${f(y2)}`; };
const ropeSvg = (d, w = 15) => `<path d="${d}" stroke="#1d130a" stroke-width="${w + 7}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#b08a50" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#5a4020" stroke-width="${w}" fill="none" stroke-dasharray="4 10"/>`;
const roofFg = (t, ta) => `${wetFloor(ta)}<rect x="-20" y="1648" width="${W + 40}" height="22" fill="url(#ledgeG)"/><path d="M-20,1648 H${W + 20}" stroke="#aab6d0" stroke-width="4" opacity="0.5"/><g><rect x="842" y="1100" width="26" height="560" fill="#2a303e" stroke="#05060a" stroke-width="6"/><rect x="820" y="1640" width="70" height="30" fill="#1a1e2a" stroke="#05060a" stroke-width="5"/><circle cx="855" cy="1130" r="22" fill="#3a4152" stroke="#05060a" stroke-width="5"/></g>`;
// Mari = misma altura que Lazy (medida: extra() a s2 llega 1229px de alto vs 930 de Lazy; MKR la iguala y apoya los pies en 'ground')
const MKR = 0.757;
const mariAt = (drawer, x, props, flip = 1, ground = LY) => `${shadowE(x, ground, 300 * LS)}<g transform="translate(${f(x)},${f(ground - 306 * MKR - 790 * s2 * MKR)}) scale(${f4(flip * s2 * MKR)},${f4(s2 * MKR)})">${drawer({ t: props.t, part: 'body', hands: 'none', blink: blinkOf(props.t, props.seed ?? 0.5), ...props })}</g>`;
const mariPos = (t) => { if (t < T.d1A - 0.2) return null; const u = clamp((t - T.d1A) / (T.d4A - T.d1A + 1.2)); return { x: lerp(1010, 452, ease(u)), run: u < 1 }; };
function roofWorld(t, ta, o = {}) { const mp = mariPos(t); const hug = t >= T.d4A + 1.2; const rope = ropeSag(LZX + 40, 1090, 848, 1130, ta, 1); const knifeUp = t >= T.e3A - 0.5;
  const ropeY = (x) => lerp(1090, 1130, (x - (LZX + 40)) / (848 - LZX - 40)) + 18;
  const mHand = [lerp(LZX + 40, 848, 0.62), ropeY(lerp(LZX + 40, 848, 0.62)) - 14];
  const arc = (cx, cy, rx, ry, front, w) => `<path d="M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)},${f(cy)}" fill="none" stroke="#1d130a" stroke-width="${w + 7}" stroke-linecap="round"/><path d="M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)},${f(cy)}" fill="none" stroke="#b08a50" stroke-width="${w}" stroke-linecap="round"/><path d="M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)},${f(cy)}" fill="none" stroke="#5a4020" stroke-width="${w}" stroke-dasharray="4 10" stroke-linecap="round"/>`;
  const LP = hug ? [[(LZX + 452) / 2, 1070, 250, 26]] : [[LZX, 1010, 118, 18], [LZX, 1190, 106, 16]];
  const loopsBack = LP.map(([cx, cy, rx, ry]) => arc(cx, cy, rx, ry, false, 15)).join(''), loops = LP.map(([cx, cy, rx, ry]) => arc(cx, cy, rx, ry, true, 15)).join('');
  const lazy = `${shadowE(LZX, LY, 300 * LS)}<g transform="${standT(LZX)}"><use href="#lzSrc"/></g>`;
  const talkM = MOUTHW('M', t);
  let mari = '';
  if (mp) { const arms = hug ? { armL: { x: -70, y: 300 }, armR: { x: -150, y: 330 } } : { armL: { x: -120, y: 440 }, armR: { x: 120, y: 440 } };
    mari = `<g transform="rotate(${hug ? -4 : 0} ${f(mp.x)} ${LY})">${mariAt(drawMariFront, mp.x, { t: ta, mood: hug ? 'cry' : (t < T.d3A ? 'scream' : 'worry'), mouthOpen: talkM, ...arms, ph: mp.run ? ta * 9 : 0, amp: mp.run ? 0.5 : 0, look: 0, bob: mp.run ? -10 * Math.abs(Math.sin(ta * 9)) : undefined }, 1, LY)}</g>`; }
  const mFace = t < T.d1A ? -0.4 : 0;
  const mx = o.mx ?? MX; const fig = mFig(mx, MG, MSCL, ta, { yaw: -0.2, armR: knifeUp ? mHand : null, knife: knifeUp ? { ang: 8 } : null, glow: 1 + 0.35 * Math.sin(ta * 5), sway: 4 * Math.sin(ta * 2), clip: t >= T.e1A && t < T.e3A ? 'defeat' : 'idle', ct: t >= T.e1A && t < T.e3A ? clamp((t - T.e1A) / (T.e3A - T.e1A)) * 0.5 : ta, down: t >= T.e1A && t < T.e3A ? 8 : 0 });
  const hugOver = hug ? `<g transform="translate(${f((LZX + 452) / 2)},0)"></g>` : '';
  return { bg: (process.env.DBG === 'nob1' ? '' : roofBack(ta)) + (process.env.DBG === 'nob2' ? '' : `<g>${roofFg(t, ta)}</g>`), fg: `${mari}${loopsBack}${lazy}${loops}${ropeSvg(rope, 14)}${fig}`, mHand }; }
const edgeDown = (t, u) => { let o = `<rect width="${W}" height="${H}" fill="#04050a"/>`; const vx = 540, vy = 1500, zz = 1 + u * 0.5;
  for (let i = 0; i < 14; i++) { const k = i / 14, y = lerp(60, vy, Math.pow(k, 1.6)), xs = lerp(1000, 120, Math.pow(k, 1.0)); o += `<path d="M${f(vx - xs)},${f(y)} L${f(vx + xs)},${f(y)}" stroke="#1a2236" stroke-width="${f(3 + 8 * (1 - k))}"/>`; for (let c = 0; c < 5; c++) { const x = vx - xs + (c + 0.5) * (2 * xs / 5); o += `<rect x="${f(x - xs / 12)}" y="${f(y - lerp(60, 4, k))}" width="${f(xs / 6)}" height="${f(lerp(46, 3, k))}" fill="${rnd(i * 7 + c) > 0.7 ? '#ffd9a0' : '#0a0e1a'}" fill-opacity="0.6"/>`; } }
  o += `<path d="M120,0 L${vx - 40},${vy} M960,0 L${vx + 40},${vy}" stroke="#0e1424" stroke-width="40"/><ellipse cx="540" cy="${vy}" rx="520" ry="90" fill="#1a2440" opacity="0.7"/>`;
  for (let i = 0; i < 30; i++) { const a = rnd(i) * 6.283, r = 40 + rnd(i + 3) * 340; o += `<circle cx="${f(540 + Math.cos(a) * r)}" cy="${f(vy + Math.sin(a) * r * 0.22)}" r="${f(3 + rnd(i + 5) * 5)}" fill="${['#ff2a3a', '#ffe9a8', '#ffffff'][i % 3]}" fill-opacity="0.8"/>`; }
  o += `<ellipse cx="540" cy="${vy + 40}" rx="${f(220 - 80 * Math.sin(u * 3))}" ry="40" fill="#ff2a3a" opacity="0.12"/>`;
  return `<g transform="translate(540,960) scale(${f4(zz)}) translate(-540,-960)">${o}</g>`; };

// ---------- RECUERDO de Mari (camara de seguridad, sepia) ----------
const memDoor = (t, u) => { const op = ease(clamp((u - 0.12) / 0.38)), th = op * 1.25, cs = Math.cos(th), sn = Math.sin(th);
  const DX0 = 330, DX1 = 790, DT = 760, DB = 1700, hinge = DX1, wid = DX1 - DX0;
  let o = `<rect width="${W}" height="${H}" fill="#0b0e16"/><rect x="40" y="300" width="1000" height="1420" fill="#161c2a"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${60 + i * 170}" y="320" width="14" height="1380" fill="#0e1320" fill-opacity="0.7"/>`).join('')}<rect y="1700" width="${W}" height="220" fill="#0a0c12"/>`;
  o += `<rect x="${DX0 - 26}" y="${DT - 26}" width="${wid + 52}" height="${DB - DT + 26}" fill="#2a3040" stroke="#05060a" stroke-width="8"/><rect x="${DX0}" y="${DT}" width="${wid}" height="${DB - DT}" fill="#e8c27a" fill-opacity="${f4(0.15 + 0.8 * op)}"/><rect x="${DX0}" y="${DT}" width="${wid}" height="${DB - DT}" fill="#05070c" fill-opacity="${f4(1 - op * 0.75)}"/>`;
  const lightK = op; o += `<polygon points="${DX0},${DB} ${DX1},${DB} ${DX1 + 360},1920 ${DX0 - 360},1920" fill="url(#doorLight)" opacity="${f4(0.9 * lightK)}"/><polygon points="${DX0 + 40},${DT + 40} ${DX1 - 40},${DT + 40} ${DX1 + 160},${DB - 60} ${DX0 - 160},${DB - 60}" fill="#ffe3a0" opacity="${f4(0.1 * lightK)}"/>`;
  const sx = lerp(540, 250, ease(clamp((u - 0.42) / 0.5))), st = clamp((u - 0.38) / 0.1);
  if (u > 0.36) { o += `<g opacity="${f4(st)}"><polygon points="${f(sx - 70)},1700 ${f(sx + 70)},1700 ${f(sx + 420)},1900 ${f(sx + 150)},1920" fill="#000" opacity="0.5"/>${mariAt(drawMariFront, sx, { t, mood: 'scream', mouthOpen: 0, armL: { x: -90, y: 330 }, armR: { x: -40, y: 260 }, look: -0.5, ph: t * 8, amp: 0.45, bob: -9 * Math.abs(Math.sin(t * 8)) }, 1, 1700)}</g>`; }
  const lx = hinge - wid * cs, tl = DT - 120 * sn, bl = DB + 130 * sn;
  o += `<polygon points="${hinge},${DT} ${f(lx)},${f(tl)} ${f(lx)},${f(bl)} ${hinge},${DB}" fill="#7a4e2a" stroke="#05060a" stroke-width="8"/><polygon points="${hinge - 10},${DT + 40} ${f(lx + 20)},${f(tl + 70)} ${f(lx + 20)},${f(bl - 90)} ${hinge - 10},${DB - 40}" fill="#8d5e36" opacity="0.6"/><circle cx="${f(lx + 28)}" cy="${f((tl + bl) / 2)}" r="${f(10 * cs + 4)}" fill="#d9b24a" stroke="#05060a" stroke-width="3"/>`;
  o += rainLayer(t, 120, 0.3, 70, 0.2, 61, 2.2).slice(0, 0); return o; };
const memHall = (t, u) => { let o = hallBg(t); const x = lerp(560, 520, u);
  const carry = (xx, yy, sc) => `<g transform="translate(${f(xx)},${f(yy)}) scale(${sc})" opacity="0.95"><g filter="url(#mdk29)"><path d="M-70,0 Q-90,-300 0,-340 Q90,-300 70,0Z" fill="#05050a"/><ellipse cx="0" cy="-380" rx="46" ry="52" fill="#05050a"/><path d="M-150,-250 Q-40,-340 100,-210 Q40,-130 -150,-250Z" fill="#2a2a3a"/><ellipse cx="-166" cy="-250" rx="30" ry="34" fill="#2a2a3a"/></g></g>`;
  o += carry(lerp(540, 540, u), lerp(1020, 960, u), lerp(1.0, 0.7, u));
  o += `<g transform="translate(150,1700) scale(1.5)"><rect x="-60" y="-1000" width="120" height="1000" fill="#2a2a32" stroke="#05060a" stroke-width="6"/></g>`;
  o += `<g transform="translate(240,0)">${mariAt(drawMariFront, 0, { t, mood: 'shock', mouthOpen: 0, armL: { x: -120, y: 300 }, armR: { x: -60, y: 220 }, look: 0.4 }, 1, 1700)}</g>`; return o; };
const memEyes = (t, u) => `<rect width="${W}" height="${H}" fill="#0a0c14"/><rect x="60" y="300" width="960" height="1400" fill="#121826"/>${mariAt(drawMariFront, 420, { t, mood: 'scream', mouthOpen: 0, armL: { x: -60, y: 200 }, armR: { x: -40, y: 170 }, look: lerp(0.2, 0.7, u) }, 1, 1700)}<rect x="430" y="740" width="170" height="960" fill="#222a3a" stroke="#05060a" stroke-width="6"/><ellipse cx="540" cy="1000" rx="700" ry="600" fill="#fff" opacity="${f4(0.05 + 0.04 * Math.sin(t * 9))}"/>`;
const memPhone = (t, u) => `<rect width="${W}" height="${H}" fill="#0a0c14"/><ellipse cx="540" cy="900" rx="720" ry="720" fill="#7ac0ff" opacity="0.14"/><g transform="translate(540,1000) rotate(${f(-4 + Math.sin(t * 11) * 1.4)}) scale(2.3)"><rect x="-70" y="-130" width="140" height="260" rx="22" fill="#08090e" stroke="#2a2c38" stroke-width="8"/><rect x="-60" y="-118" width="120" height="236" rx="14" fill="#0e1c34"/><text x="0" y="-60" font-family="Inter" font-weight="800" font-size="20" text-anchor="middle" fill="#fff">Llamando…</text><text x="0" y="-20" font-family="Anton" font-size="44" text-anchor="middle" fill="#7ac0ff">911</text><circle cx="0" cy="62" r="22" fill="#ff3a3a"/><path d="M-9,66 Q0,54 9,66" stroke="#fff" stroke-width="4" fill="none"/></g><g transform="translate(260,1500)"><path d="M-80,260 Q-50,60 0,0 L120,20 Q80,200 40,260Z" fill="#e0b090" stroke="#05060a" stroke-width="6"/></g>`;
const memStairs = (t, u) => { let o = `<rect width="${W}" height="${H}" fill="#0a0c14"/>`; for (let i = 0; i < 9; i++) { const k = i / 9, s = 1 - k * 0.8; o += `<rect x="${f(540 - 460 * s)}" y="${f(960 - 640 * s)}" width="${f(920 * s)}" height="${f(1280 * s)}" fill="none" stroke="#2a3040" stroke-width="${f(10 * s + 2)}"/>`; o += `<path d="M${f(540 - 460 * s)},${f(960 - 640 * s + 1280 * s * ((k * 3) % 1))} h${f(920 * s)}" stroke="#4a5262" stroke-width="${f(6 * s + 1)}" opacity="0.6"/>`; }
  const py = lerp(1560, 1060, u); o += `<g transform="translate(540,${f(py)}) scale(${f(1.2 - 0.3 * u)})"><path d="M-40,0 L-40,-260 L40,-260 L40,0Z" fill="#1a1e2a"/><ellipse cx="0" cy="-300" rx="48" ry="54" fill="#e0b090" stroke="#05060a" stroke-width="5"/><path d="M-50,-330 Q0,-380 50,-330 L52,-280 Q0,-300 -52,-280Z" fill="#2a1a10"/></g>`; o += `<rect width="${W}" height="${H}" fill="#05060a" opacity="${f4(0.3)}"/>`; return o; };

// ---------- policia irrumpe ----------
const crashShot = (t, u) => { const rb = Math.sin(t * 9) > 0; let o = roofBack(t) + roofFg(t, t);
  o += `<rect x="760" y="900" width="320" height="760" fill="#ffffff" opacity="${f4(0.6 * (1 - u * 0.4))}"/>` + beam(900, 1300, 180, 1400, 360, 'rayW', 0.75) + beam(960, 1300, 168, 1500, 280, 'rayW', 0.5);
  [0, 1, 2, 3].forEach((i) => { const px = 980 - i * 110 + (1 - ease(clamp(u * 2 - i * 0.15))) * 260, h = 720 - i * 36; o += `<g transform="translate(${f(px)},1690)"><path d="M-90,0 Q-110,-${h * 0.7} -40,-${h * 0.76} L40,-${h * 0.76} Q110,-${h * 0.7} 90,0Z" fill="#05060a"/><ellipse cx="0" cy="-${h * 0.88}" rx="46" ry="54" fill="#05060a"/><path d="M-60,-${h * 0.92} Q0,-${h} 60,-${h * 0.92}Z" fill="#05060a"/><path d="M-10,-${h * 0.5} L-540,-${h * 0.46 - 20 * i}" stroke="#fff" stroke-width="3" opacity="0"/></g>`; });
  o += beam(800, 1400, 185, 1500, 150, 'rayW', 0.55) + beam(700, 1400, 178, 1500, 120, 'rayW', 0.4);
  o += `<ellipse cx="540" cy="1100" rx="900" ry="900" fill="${rb ? '#ff2a3a' : '#2a5aff'}" opacity="0.16"/>`;
  return o; };

// ---------- tarjeta final ----------
const endBg29 = (t, k) => `<defs><radialGradient id="ec29" cx="0.5" cy="0.4" r="0.85"><stop offset="0" stop-color="#1a0c24"/><stop offset="0.6" stop-color="#0a0612"/><stop offset="1" stop-color="#03030a"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ec29)" opacity="${k}"/><defs><filter id="bl3" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="40"/></filter></defs><g opacity="${k}">${beam(-40, 1960, -68 + 8 * Math.sin(t * 1.3), 2300, 240, 'rayC', 0.26)}${beam(1120, 1960, -112 - 8 * Math.sin(t * 1.1), 2300, 240, 'rayRd', 0.2)}${rainLayer(t, 80, 0.2, 80, 0.2, 77, 2)}</g>`;
function endCard(t) { const k = clamp((t - T.vote) / 1.0); if (k <= 0) return ''; let s = endBg29(t, k);
  const e = (x0, d = 0.5) => clamp((t - x0) / d);
  const txt = (str, y, fs, col, w, sw, a, extra = '') => { const sz = fitFs(str, w, fs); return `<text x="540" y="${f(y + 18 * (1 - ease(a)))}" font-family="Anton" font-size="${sz}" text-anchor="middle" fill="${col}" stroke="${OUT}" stroke-width="${sw}" paint-order="stroke" opacity="${f4(a)}" ${extra}>${str}</text>`; };
  const c0 = e(T.vote + 0.5, 0.8), c1d = e(T.vote + 2.0, 0.6);
  const pulse = 0.82 + 0.18 * Math.sin(t * 3.2);
  s += `<g opacity="${f4(c0)}"><ellipse cx="540" cy="560" rx="520" ry="150" fill="#c4162a" opacity="${f4(0.22 * pulse)}" filter="url(#bl3)"/></g>`;
  s += txt('CONTINUARÁ…', 590, 170, '#ffffff', 920, 16, c0, 'letter-spacing="3"');
  s += `<rect x="${f(540 - 300 * ease(c1d))}" y="690" width="${f(600 * ease(c1d))}" height="5" fill="#ff3a4a" opacity="${f4(c1d)}"/>`;
  s += txt('DÍA 30 · EL GRAN FINAL', 820, 84, '#ffe14d', 900, 12, c1d, 'letter-spacing="2"');
  const c1 = pop(t, T.cta1, 0.3), c2 = pop(t, T.cta2, 0.3), c3 = pop(t, T.cta3, 0.3);
  const chat = `<path d="M-352,-18 h60 a10,10 0 0 1 10,10 v22 a10,10 0 0 1 -10,10 h-34 l-16,14 v-14 h-10 a10,10 0 0 1 -10,-10 v-22 a10,10 0 0 1 10,-10Z" fill="#fff" stroke="${OUT}" stroke-width="5" transform="translate(0,-4)"/>`;
  const share = `<g transform="translate(-338,0)"><circle r="32" fill="#1fd0a0" stroke="${OUT}" stroke-width="5"/><circle cx="-11" cy="0" r="6.5" fill="#fff"/><circle cx="10" cy="-12" r="6.5" fill="#fff"/><circle cx="10" cy="12" r="6.5" fill="#fff"/><path d="M-11,0 L10,-12 M-11,0 L10,12" stroke="#fff" stroke-width="3.6"/></g>`;
  const fol = `<circle cx="-338" cy="0" r="30" fill="#ff4d8d" stroke="${OUT}" stroke-width="5"/><path d="M-338,-14 v28 M-352,0 h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  if (c1 > 0) s += cta(1100, '#ffe14d', chat, 'Comenta quién crees que es M', c1);
  if (c2 > 0) s += cta(1250, '#7dffcf', share, 'Comparte este video', c2 * (1 + 0.04 * Math.sin(t * 8) * clamp((t - T.cta2) / 0.6)));
  if (c3 > 0) s += cta(1400, '#fff', fol, 'Sígueme', c3);
  const ex = clamp((t - T.cta2) / 0.5); if (ex > 0) { const pu = 1 + 0.06 * Math.sin(t * 7); s += `<g opacity="${ex.toFixed(2)}">${[0, 1, 2].map((i) => { const ph = ((t * 0.7 + i / 3) % 1); return `<circle cx="540" cy="1680" r="${f(80 + ph * 120)}" fill="none" stroke="#7dffcf" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.7 * (1 - ph)).toFixed(2)}"/>`; }).join('')}<g transform="translate(540,1680) scale(${pu.toFixed(3)})"><circle r="74" fill="#1fd0a0" stroke="${OUT}" stroke-width="8"/><circle cx="-22" cy="0" r="12" fill="#fff"/><circle cx="20" cy="-24" r="12" fill="#fff"/><circle cx="20" cy="24" r="12" fill="#fff"/><path d="M-22,0 L20,-24 M-22,0 L20,24" stroke="#fff" stroke-width="7"/></g></g>`; }
  return s; }

// ---------- lista de planos ----------
const SHOTS = []; const S_ = (a, b, id, c0, c1, o = {}) => SHOTS.push({ a, b, id, c0, c1, ...o });
const LX = LZX, FACE = FY;
S_(0, 1.9, 'boilW', [1.0, 540, 960], [1.15, 600, 1000], { sh: 1 }); S_(1.9, 3.4, 'boilHands', [1.0, 540, 1100], [1.18, 540, 1150], { sh: 2 }); S_(3.4, T.slateA, 'boilEyes', [1.7, 540, 1000], [2.5, 540, 940], { sh: 3 });
S_(T.slateEnd, T.a2A, 'bldExt', [1.0, 540, 1100], [1.45, 600, 880]);
S_(T.a2A, T.a3A, 'hallDet', [1.0, 540, 960], [1.3, 540, 1000], { sh: 2 });
S_(T.a3A, T.a4A, 'livDet', [1.1, 640, 1000], [1.35, 700, 980]); S_(T.a4A, T.a5A, 'livLazy', [2.0, 300, FACE - 20], [2.4, 300, FACE - 10], { sh: 1 });
S_(T.a5A, T.a6A, 'livDet2', [2.0, 760, EFY], [2.3, 760, EFY], { sh: 1 }); S_(T.a6A, T.a7A, 'offDoor', [1.1, 540, 980], [1.3, 540, 960], { sh: 1 }); S_(T.a7A, T.a8A, 'livDet3', [1.3, 620, 980], [1.1, 540, 960]);
S_(T.a8A, T.a8A + 2.9, 'hallLeave', [1.0, 540, 960], [1.3, 540, 940]); S_(T.a8A + 2.9, T.a8A + 5.7, 'guard', [1.2, 540, 1000], [1.4, 540, 960], { sh: 1 }); S_(T.a8A + 5.7, T.a9A, 'sofaZ', [1.2, 700, 1100], [1.45, 740, 1050]);
S_(T.a9A, T.a9A + 2.6, 'vent', [1.0, 540, 900], [1.5, 540, 700], { sh: 3 }); S_(T.a9A + 2.6, T.a10A, 'lazyHear', [1.6, 540, FACE], [2.1, 540, FACE - 10], { sh: 1 });
S_(T.a10A, T.a10A + 2.4, 'mist', [1.0, 540, 1100], [1.3, 540, 1000], { sh: 2 }); S_(T.a10A + 2.4, T.a11A, 'lazyDizzy', [2.2, 540, FACE - 10], [2.8, 540, FACE - 10], { sh: 2 });
S_(T.a11A, T.a12A, 'susanFall', [1.5, 820, 1100], [1.9, 800, 1150], { sh: 1 });
S_(T.a12A, T.a12A + 3.0, 'lazyFall', [1.1, 540, 1100], [1.0, 540, 1250], { sh: 2 }); S_(T.a12A + 3.0, T.c1A, 'doorM', [1.0, 540, 1000], [1.6, 540, 900], { sh: 4 });
// azotea
S_(T.c1A, T.c1A + 4.8, 'roofW', [1.0, 540, 960], [1.25, 560, 1080], { sh: 2 }); S_(T.c1A + 4.8, T.c2A, 'edgeDown', [1, 540, 960], [1, 540, 960], { sh: 3 });
S_(T.c2A, T.c3A, 'roofLz', [2.0, LX, FACE - 20], [2.4, LX, FACE - 10], { sh: 1 });
S_(T.c3A, T.c4A, 'roofMlow', [1.9, MX, 1000], [2.3, MX, 960], { sh: 1 });
S_(T.c4A, T.c5A, 'roofLz', [2.2, LX, FACE - 20], [2.6, LX, FACE - 20], { sh: 2 });
S_(T.c5A, T.c5A + 3.0, 'roofTwo', [1.2, 560, 1050], [1.45, 600, 1000]); S_(T.c5A + 3.0, T.c6A, 'roofMlow', [2.3, MX, 980], [2.0, MX, 1000], { sh: 1 });
S_(T.c6A, T.c7A, 'roofLz', [2.4, LX, FACE - 10], [2.0, LX, FACE - 30], { sh: 2 });
S_(T.c7A, T.c8A, 'roofTwo', [1.4, 640, 1000], [1.15, 560, 1060]);
S_(T.c8A, T.c9A, 'roofLz', [2.5, LX, FACE], [3.0, LX, FACE - 10], { sh: 3 });
S_(T.c9A, T.c9A + 3.4, 'roofRope', [1.7, 560, 1100], [2.1, 600, 1120], { sh: 2 }); S_(T.c9A + 3.4, T.c9A + 7.4, 'roofTwo', [1.3, 620, 1050], [1.1, 560, 1000]); S_(T.c9A + 7.4, T.b1A, 'roofMlow', [2.0, MX, 970], [2.6, MX, 930], { sh: 2 });
// recuerdo de Mari
S_(T.b1A, T.b2A, 'memDoor', [1.0, 540, 960], [1.2, 540, 1000], { sh: 3 }); S_(T.b2A, T.b2A + 3.6, 'memHall', [1.0, 540, 960], [1.2, 540, 940], { sh: 3 }); S_(T.b2A + 3.6, T.b3A, 'memEyes', [1.35, 470, 1000], [1.7, 470, 940], { sh: 5 });
S_(T.b3A, T.b3A + 2.9, 'memPhone', [1.0, 540, 1000], [1.15, 540, 1000], { sh: 3 }); S_(T.b3A + 2.9, T.c10A, 'memStairs', [1.0, 540, 960], [1.2, 540, 960], { sh: 3 });
S_(T.c10A, T.c10A + 3.6, 'roofRope', [1.9, 540, 1110], [1.5, 600, 1100], { sh: 4 }); S_(T.c10A + 3.6, T.c11A, 'roofLz', [2.2, LX, FACE - 10], [2.5, LX, FACE - 10], { sh: 2 });
S_(T.c11A, T.d1A, 'roofMlow', [2.0, MX, 960], [2.8, MX, 900], { sh: 1 });
S_(T.d1A, T.d2A, 'roofDoor', [1.5, 920, 1150], [1.3, 880, 1150], { sh: 3 }); S_(T.d2A, T.d3A, 'roofMari', [1.8, 900, 1150], [1.5, 780, 1150], { sh: 2 }); S_(T.d3A, T.d4A, 'roofMlow', [1.9, MX, 980], [1.6, MX, 1000], { sh: 1 });
S_(T.d4A, T.d4A + 4.6, 'roofHugFar', [1, 540, 960], [1, 540, 960], { sh: 0 }); S_(T.d4A + 4.6, T.d5A, 'roofTwoHug', [1.9, 400, 1020], [2.3, 400, 1000], { sh: 1 });
S_(T.d5A, T.d6A, 'roofMlow', [2.1, MX, 980], [2.5, MX, 960], { sh: 2 }); S_(T.d6A, T.d7A, 'roofTwoHug', [1.8, 400, 1000], [2.4, 400, 980], { sh: 1 }); S_(T.d7A, T.e1A, 'roofLz2', [1.9, 400, FACE - 10], [2.4, 400, FACE - 20], { sh: 1 });
S_(T.e1A, T.e3A, 'roofMcry', [2.2, MX, 960], [2.8, MX, 920], { sh: 1 });
S_(T.e3A, T.e3A + 2.6, 'roofRope', [1.6, 640, 1130], [2.1, 650, 1120], { sh: 1 }); S_(T.e3A + 2.6, T.e3A + 4.4, 'roofTwoHug', [2.2, 400, 1020], [2.6, 400, 1000]); S_(T.e3A + 4.4, T.crashA, 'knifeCU', [2.4, 650, 1090], [3.2, 650, 1110]);
S_(T.crashA, T.e5A, 'crash', [1.0, 700, 1100], [1.3, 740, 1120], { sh: 14 }); S_(T.e5A, T.f0A, 'police', [1.2, 700, 1120], [1.5, 640, 1100], { sh: 8 }); S_(T.f0A, T.g1, 'roofMlow', [2.1, MX, 980], [2.9, MX, 930], { sh: 3 });
S_(T.g1, DUR + 2, 'endcard', [1, 540, 960], [1, 540, 960]);
const shotAt = (t) => SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const TRANS = SHOTS.filter((s) => s.a > 0.5 && s.id !== 'endcard').map((s) => [s.a, 'cut2', 0.14]);
function camAt(t) { const s = shotAt(t); const u = clamp((t - s.a) / Math.max(0.01, s.b - s.a)); const e = smooth(u);
  const pulse = (t >= T.c1A) ? 0.012 * Math.pow(Math.max(0, Math.sin(t * 7.0)), 6) : 0;
  const sh = (s.sh || 0) + win(t, T.crashA, T.crashA + 0.9, 0.01, 0.5) * 24 + win(t, 2.9, 3.1, 0.01, 0.2) * 10;
  return { z: lerp(s.c0[0], s.c1[0], e) * (1 + pulse), x: lerp(s.c0[1], s.c1[1], e) + Math.sin(t * 61) * sh * 0.6, y: lerp(s.c0[2], s.c1[2], e) + Math.cos(t * 53) * sh * 0.6, roll: (s.id.startsWith('roof') || s.id === 'doorM' || s.id === 'crash') ? 1.4 * Math.sin(t * 0.7) : 0 }; }

// ---------- dibujo de cada plano ----------
function drawShot(S, t, ta, u) { let bg = '', fg = '', fx = '', tn = null; const id = S.id;
  const lazyAt = (lx, o = {}) => `${shadowE(lx, LY, 300 * LS)}<g transform="${standT(lx)}"><use href="#lzSrc"/></g>`;
  const talk = (who) => MOUTHW(who, t); const rain = (a, b) => rainLayer(ta, a, 0.4, 62, 0.2, 5, 2.2) + (b ? rainLayer(ta, b, 0.28, 130, 0.2, 45, 4, '#e0eaff', 2100) : '');
  if (id === 'boilW') { bg = boilerBg(t); fg = `<g transform="translate(540,1650) scale(1.15)">${mFigure(t, { pat: 1, eyes: 0 })}</g>`; fx = dust(t, 40, 0, 200, W, 1200, 0.5, 3, '#ffd9a0') + `<ellipse cx="540" cy="1300" rx="600" ry="300" fill="#ff7a1a" opacity="${f4(0.1 + 0.05 * Math.sin(t * 17))}"/>`; tn = '#2a0a04'; }
  else if (id === 'boilHands') { bg = hands(t, u); fx = dust(t, 40, 0, 200, W, 1500, 0.5, 5, '#ffd9a0'); tn = '#2a0a04'; }
  else if (id === 'boilEyes') { const gl = clamp((t - 3.7) / 0.5); bg = boilerBg(t); fg = mFig(540, 1700, 0.9, t, { eyeGlow: false }) + `<g opacity="${f4(gl)}"><ellipse cx="${f(540 - 52 * 0.9)}" cy="${f(1700 - 1420 * 0.9 + 290 * 0.9)}" rx="22" ry="12" fill="#ff2a3a"/><ellipse cx="${f(540 + 42 * 0.9)}" cy="${f(1700 - 1420 * 0.9 + 290 * 0.9)}" rx="22" ry="12" fill="#ff2a3a"/><ellipse cx="540" cy="${f(1700 - 1420 * 0.9 + 290 * 0.9)}" rx="150" ry="50" fill="#ff2a3a" opacity="0.35"/></g>`; fx = dust(t, 30, 0, 200, W, 1200, 0.4, 7, '#ffd9a0') + `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.25 * (1 - gl))}"/>`; tn = '#2a0a04'; }
  else if (id === 'bldExt') { bg = bldExt(t, u); fx = rain(130, 50) + flare(540, 1000, 0.7, 0.2); tn = '#0a1230'; }
  else if (id === 'hallDet') { bg = hallBg(t); const x = lerp(540, 600, u), sc = lerp(0.55, 1.0, ease(u)); fg = `${extra(drawDetective, x, { t, mood: 'serious', mouthOpen: 0, armL: { x: -110, y: 380 }, armR: { x: 110, y: 380 } }, s2 * sc, 1, lerp(1060, 1655, ease(u)))}`; fx = dust(t, 30, 0, 100, W, 1500, 0.35, 3); tn = '#101820'; }
  else if (id === 'livDet' || id === 'livDet2' || id === 'livDet3' || id === 'livLazy') { bg = livingBg(t); const dx = id === 'livDet3' ? lerp(760, 1000, ease(u)) : 760; const tk = talk('P');
    fg = `${sofaBg(560, 1340)}${lazyAt(280)}${extra(drawDetective, dx, { t, mood: 'serious', mouthOpen: tk, armL: { x: -110, y: 400 }, armR: { x: 110, y: 400 }, look: 0 })}`; fx = dust(t, 30, 0, 200, W, 1300, 0.35, 4) + beam(960, 700, 130, 1200, 200, 'rayW', 0.1) + rain(0, 0).slice(0, 0); tn = '#101830'; }
  else if (id === 'offDoor') { bg = hallBg(t); const tk = talk('O'); fg = extra(drawOfficer, 540, { t, mood: 'serious', mouthOpen: tk, armL: { x: -110, y: 420 }, armR: { x: 130, y: 300 }, look: 0 }, s2, 1) + `<ellipse cx="540" cy="900" rx="320" ry="200" fill="${Math.sin(t * 4) > 0 ? '#ff2a3a' : '#2a5aff'}" opacity="0.07"/>`; fx = dust(t, 30, 0, 100, W, 1500, 0.3, 6); tn = '#101820'; }
  else if (id === 'hallLeave') { bg = hallBg(t); const k = ease(u * 1.3); fg = [0, 1, 2].map((i) => `<g opacity="${f4(1 - clamp(u * 1.4 - i * 0.15))}">${extra(i === 0 ? drawDetective : drawOfficer, lerp(300 + i * 240, 540, ease(u)), { t: t + i, mood: 'serious', mouthOpen: 0, armL: { x: -110, y: 400 }, armR: { x: 110, y: 400 } }, s2 * lerp(1.0, 0.45, ease(u)), 1, lerp(1655, 1050, ease(u)))}</g>`).join(''); fx = dust(t, 30, 0, 100, W, 1500, 0.3, 6); tn = '#101820'; }
  else if (id === 'guard') { bg = hallBg(t); fg = extra(drawOfficer, 700, { t, mood: 'serious', mouthOpen: 0, armL: { x: -110, y: 430 }, armR: { x: 110, y: 430 }, look: 0.3 }, s2 * 0.9, 1, 1600); fx = dust(t, 30, 0, 100, W, 1500, 0.3, 6) + `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.18)}"/>`; tn = '#101820'; }
  else if (id === 'sofaZ') { bg = livingBg(t, { lamp: 0.6 }); fg = `${sofaBg(500, 1340)}<g transform="rotate(-6 760 1500)">${extra(drawSusan, 700, { t, mood: 'calm', mouthOpen: 0, blink: 1, armL: { x: -110, y: 440 }, armR: { x: 110, y: 440 } }, s2 * 0.95, 1, 1560)}</g><g transform="rotate(5 940 1500)">${extra(drawDad, 960, { t, mood: 'calm', mouthOpen: 0, blink: 1, armL: { x: -110, y: 440 }, armR: { x: 110, y: 440 } }, s2 * 0.95, 1, 1560)}</g>${sofaFront(500, 1340)}`; fx = dust(t, 30, 0, 200, W, 1300, 0.3, 4); tn = '#101830'; }
  else if (id === 'vent') { bg = livingBg(t, { lamp: 0.5 }); fg = ventProp(t, clamp(u * 1.5)); fx = gasLayer(t, clamp(u * 1.4), 900) + dust(t, 40, 0, 200, W, 1300, 0.5, 4, '#cfffd0'); tn = '#0a2a14'; }
  else if (id === 'lazyHear' || id === 'lazyDizzy') { const dz = id === 'lazyDizzy' ? clamp(u * 1.4) : 0; bg = livingBg(t, { lamp: 0.5 }); fg = `${lazyAt(540)}<g opacity="${f4(0.35 * dz)}" transform="translate(${f(Math.sin(t * 3) * 24 * dz)},0)">${lazyAt(540)}</g>`; fx = gasLayer(t, id === 'lazyDizzy' ? 0.9 : 0.4, 1000) + `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.5 * dz * (0.5 + 0.5 * Math.sin(t * 2.5)))}"/>`; tn = '#0a2a14'; }
  else if (id === 'mist') { bg = livingBg(t, { lamp: 0.4 }); fg = `${sofaBg(560, 1340)}${lazyAt(280)}${extra(drawSusan, 700, { t, mood: 'worry', mouthOpen: 0, blink: 0.8, armL: { x: -110, y: 440 }, armR: { x: 110, y: 440 } }, s2 * 0.9, 1, 1560)}${sofaFront(560, 1340)}`; fx = gasLayer(t, 1.0, 700) + gasLayer(t + 3, 0.8, 1100); tn = '#0a2a14'; }
  else if (id === 'susanFall') { const k = ease(u); bg = livingBg(t, { lamp: 0.4 }); const tk = talk('S');
    fg = `${sofaBg(500, 1340)}<g transform="rotate(${f(-4 - 22 * k)} 760 1500)">${extra(drawSusan, 700, { t, mood: 'worry', mouthOpen: tk, blink: clamp(k * 1.6), armL: { x: -110, y: 440 }, armR: { x: 110, y: 440 } }, s2 * 0.95, 1, 1560)}</g><g transform="rotate(${f(5 + 26 * k)} 940 1500)">${extra(drawDad, 960, { t, mood: 'calm', mouthOpen: 0, blink: 1, armL: { x: -110, y: 440 }, armR: { x: 110, y: 440 } }, s2 * 0.95, 1, 1560)}</g>${sofaFront(500, 1340)}`; fx = gasLayer(t, 1.0, 800) + `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.3 * k)}"/>`; tn = '#0a2a14'; }
  else if (id === 'lazyFall') { const k = ease(clamp((u - 0.35) / 0.4)); bg = livingBg(t, { lamp: 0.3 }); fg = `<g transform="rotate(${f(-82 * k)} 540 ${LY}) translate(${f(60 * k)},0)">${lazyAt(540)}</g>`; fx = gasLayer(t, 1.1, 700) + `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.45 * k)}"/>`; tn = '#0a2a14'; }
  else if (id === 'doorM') { bg = hallBg(t); const op = clamp(u * 3); fg = `<g opacity="${f4(op)}">${mFig(540, 1360, 0.62 + 0.1 * u, t, { yaw: 0 })}</g><g transform="translate(160,1660) rotate(-86 0 0)" opacity="0.95">${extra(drawOfficer, 0, { t, mood: 'serious', mouthOpen: 0, blink: 1, armL: { x: -110, y: 440 }, armR: { x: 110, y: 440 } }, s2 * 0.9, 1, 0)}</g>`; fx = gasLayer(t, 0.9, 1300) + beam(540, 1000, 90, 1200, 220, 'rayW', 0.25) + `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.6 * clamp((u - 0.7) / 0.3))}"/>`; tn = '#0a2a14'; }
  else if (id === 'roofHugFar') { const rw = roofWorld(t, ta); const k = lerp(0.64, 0.8, ease(u)), Y0 = lerp(1130, 1200, ease(u));
    const inner = `<g transform="translate(540,${f(Y0)}) scale(${f4(k)}) translate(-470,-1330)">${rw.bg}${rw.fg}</g>`;
    bg = `<defs><radialGradient id="hugG" cx="0.5" cy="${f4(Y0 / H)}" r="0.5"><stop offset="0.55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="hugM" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#hugG)"/></mask><linearGradient id="hugFl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1020"/><stop offset="1" stop-color="#04050a"/></linearGradient></defs>${roofBack(ta)}<rect y="${f(Y0 + 330 * k)}" width="${W}" height="${f(H - Y0 - 330 * k)}" fill="url(#hugFl)"/><g mask="url(#hugM)">${inner}</g>`;
    fx = rain(150, 60) + flare(300, 900, 0.8, 0.1 + 0.06 * Math.sin(ta * 6)); tn = '#0a1230'; }
  else if (process.env.LINEUP && id.startsWith('roof')) { bg = `<rect width="${W}" height="${H}" fill="#808080"/>`; fg = lazyAt(260) + extra(drawMariFront, 800, { t: ta, mood: 'happy', mouthOpen: 0, armL: { x: -150, y: 520 }, armR: { x: 150, y: 520 }, look: 0 }, s2 * (+process.env.MK || 1), 1, 1000); }
  else if (id.startsWith('roof') || id === 'knifeCU') { const rw = roofWorld(t, ta); bg = rw.bg; fg = rw.fg; fx = rain(150, 60) + flare(900, 1300, 0.8, 0.12 + 0.08 * Math.sin(ta * 6)) + `<ellipse cx="${LZX}" cy="1150" rx="560" ry="620" fill="url(#glowB)" opacity="0.16"/>`; tn = '#0a1230';
    if (id === 'knifeCU') { fx += `<ellipse cx="${f(rw.mHand[0])}" cy="${f(rw.mHand[1] - 30)}" rx="190" ry="90" fill="#fff" opacity="${f4(0.18 + 0.15 * Math.sin(ta * 6))}"/>`; } }
  else if (id === 'edgeDown') { bg = edgeDown(t, u); fx = rain(80, 30); tn = '#0a1230'; }
  else if (id === 'memDoor') { bg = cctv(t, memDoor(t, u)); fx = ''; tn = null; }
  else if (id === 'memHall') { bg = cctv(t, memHall(t, u)); tn = null; }
  else if (id === 'memEyes') { bg = cctv(t, memEyes(t, u)); tn = null; }
  else if (id === 'memPhone') { bg = cctv(t, memPhone(t, u)); tn = null; }
  else if (id === 'memStairs') { bg = cctv(t, memStairs(t, u)); tn = null; }
  else if (id === 'crash') { const k = clamp((t - T.crashA) / 0.8); bg = crashShot(t, k); fx = `<rect width="${W}" height="${H}" fill="#fff" opacity="${f4(0.95 * Math.max(0, 1 - (t - T.crashA) / 0.35))}"/>${rain(120, 40)}`; tn = null; }
  else if (id === 'police') { bg = crashShot(t, 1); fx = `<rect width="${W}" height="${H}" fill="${Math.sin(t * 9) > 0 ? '#ff2a3a' : '#2a5aff'}" opacity="0.1"/>${rain(120, 40)}`; tn = null; }
  else if (id === 'endcard') { bg = `<rect width="${W}" height="${H}" fill="#03030a"/>`; }
  return { bg, fg, fx, tn }; }

// ---------- glitch final: camara cortada ----------
const blackFrame = (t) => { const seed = Math.floor(t * 60); const R = (i) => rnd(seed * 7 + i); return new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/><image href="${grainPng}" width="${W}" height="${H}" x="${f(R(1) * 200 - 100)}" y="${f(R(2) * 200 - 100)}" opacity="0.12"/></svg>`, ropt).render().asPng(); };
function glitchPass(png, t) { const g0 = T.g0, k = clamp((t - g0) / (T.g1 - g0)); const dark = clamp((t - (T.g1 - 0.3)) / 0.25);
  const ib = 'data:image/png;base64,' + Buffer.from(png).toString('base64'); const seed = Math.floor(t * 60); const R = (i) => rnd(seed * 13 + i);
  const strips = Array.from({ length: Math.round(4 + 14 * k) }, (_, i) => { const y = Math.floor(R(i) * (H - 120)), hh = 14 + Math.floor(R(i + 40) * (60 + 150 * k)), dx = (R(i + 80) - 0.5) * (80 + 520 * k); return `<g clip-path="url(#gcl${i})"><image href="${ib}" width="${W}" height="${H}" x="${f(dx)}"/></g><clipPath id="gcl${i}"><rect x="0" y="${y}" width="${W}" height="${hh}"/></clipPath>`; }).join('');
  const sp = 10 + 40 * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><filter id="rgbs" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/><feOffset in="r" dx="${f(-sp)}" dy="0" result="r2"/><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/><feOffset in="b" dx="${f(sp)}" dy="${f(sp * 0.2)}" result="b2"/><feBlend in="r2" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b2" mode="screen"/></filter></defs>
    <rect width="${W}" height="${H}" fill="#000"/><g filter="url(#rgbs)"><image href="${ib}" width="${W}" height="${H}"/></g>${strips}
    ${Array.from({ length: 80 }, (_, i) => `<rect y="${i * 24}" width="${W}" height="${f(3 + 5 * k)}" fill="#000" opacity="${f4(0.18 + 0.3 * k)}"/>`).join('')}
    <rect y="${f(R(1) * H)}" width="${W}" height="${f(30 + 140 * k * R(2))}" fill="#fff" opacity="${f4(0.18 * k * R(3))}"/>
    <image href="${grainPng}" width="${W}" height="${H}" x="${f(R(7) * 200 - 100)}" y="${f(R(9) * 200 - 100)}" opacity="${f4(0.3 + 0.7 * k)}"/>
    <g opacity="${f4(k * (R(4) > 0.35 ? 1 : 0.2))}"><text x="540" y="1860" font-family="Inter" font-weight="800" font-size="46" text-anchor="middle" fill="#ff3a3a">SEÑAL PERDIDA</text></g>
    <rect width="${W}" height="${H}" fill="#000" opacity="${f4(dark)}"/></svg>`; }

function frame(t) {
  if (process.env.COVER29) { const tt = T.d6A + 2.0, ta = tt; const lzInner = lazySvg(tt, { yaw: undefined });
    const LXc = +(process.env.CLX || 300), MXc = +(process.env.CMX || 690), ROPEC = '#b08a50';
    const tearsAt = (cx, cy, sp, n) => [-1, 1].map((sd) => { const x = cx + sd * sp; return `<path d="M${f(x)},${f(cy)} q-6,26 -2,86" fill="none" stroke="#cfe9ff" stroke-opacity="0.75" stroke-width="7" stroke-linecap="round"/><path d="M${f(x - 2)},${f(cy + 96)} q-9,16 0,26 q9,-10 0,-26Z" fill="#dff1ff" fill-opacity="0.9" stroke="#8fb4ff" stroke-width="2"/><path d="M${f(x + 6)},${f(cy + 40)} q-5,10 0,16 q5,-6 0,-16Z" fill="#dff1ff" fill-opacity="0.85"/>`; }).join('');
    const arcR = (cx, cy, rx, ry, front, w) => `<path d="M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)},${f(cy)}" fill="none" stroke="#1d130a" stroke-width="${w + 7}" stroke-linecap="round"/><path d="M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)},${f(cy)}" fill="none" stroke="${ROPEC}" stroke-width="${w}" stroke-linecap="round"/><path d="M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)},${f(cy)}" fill="none" stroke="#5a4020" stroke-width="${w}" stroke-dasharray="4 10" stroke-linecap="round"/>`;
    const mBack = (x, g, k) => `<g transform="translate(${f(x)},${f(g)}) scale(${k})"><ellipse cx="0" cy="6" rx="200" ry="26" fill="#000" opacity="0.5"/><path d="M-135,0 Q-185,-380 -115,-650 Q-70,-715 0,-722 Q70,-715 115,-650 Q185,-380 135,0Z" fill="#05050a" stroke="#bcd4ff" stroke-opacity="0.9" stroke-width="5"/><path d="M-115,-650 Q-60,-700 0,-704 Q60,-700 115,-650" fill="none" stroke="#9fc0ff" stroke-opacity="0.3" stroke-width="3"/><ellipse cx="0" cy="-748" rx="46" ry="52" fill="#05050a" stroke="#9fc0ff" stroke-opacity="0.4" stroke-width="3"/><path d="M-78,-784 Q-78,-892 0,-898 Q78,-892 78,-784Z" fill="#05050a" stroke="#bcd4ff" stroke-opacity="0.8" stroke-width="4"/><ellipse cx="0" cy="-786" rx="170" ry="27" fill="#05050a" stroke="#bcd4ff" stroke-opacity="0.85" stroke-width="5"/><path d="M-76,-800 Q0,-790 76,-800" fill="none" stroke="#b08a50" stroke-opacity="0.45" stroke-width="5"/><path d="M-85,-640 Q-150,-560 -200,-470" fill="none" stroke="#05050a" stroke-width="46" stroke-linecap="round"/><path d="M-200,-470 L-250,-570 L-232,-460Z" fill="#dfeaff" stroke="#8fb4ff" stroke-width="3"/><circle cx="-205" cy="-462" r="26" fill="#05050a"/></g>`;
    const lazy = `${shadowE(LXc, LY, 300 * LS)}<g transform="${standT(LXc)}"><use href="#lzSrc"/></g>`;
    const mari = mariAt(drawMariFront, MXc, { t: ta, mood: 'cry', mouthOpen: 0, armL: { x: -330, y: 250 }, armR: { x: 150, y: 500 }, look: -0.7, ph: 0, amp: 0 }, 1, LY);
    const EYE = 843;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${worldAlldefs()}${MDEFS}${FDEFS}${DEFS25}${DEFS28}${DEFS29}${DADDEF}<defs><g id="lzSrc">${lzInner}</g></defs>
      ${roofBack(ta)}<ellipse cx="540" cy="1250" rx="620" ry="560" fill="url(#glowB)" opacity="0.3"/><g transform="translate(0,125)">${roofFg(tt, ta)}</g>
      <g transform="translate(540,1785) scale(1.0) translate(-540,-1655) translate(0,125) translate(${process.env.CSH || 50},0)"><ellipse cx="490" cy="1000" rx="440" ry="560" fill="url(#glowB)" opacity="0.5"/>${mFig(+(process.env.MXX || 495), +(process.env.MG || 1545), +(process.env.MS || 0.72), ta, { yaw: 0, armR: [LXc + 95, 1135], knife: { ang: 8 }, glow: 1.25, sway: 0, clip: 'idle', ct: ta })}<g transform="rotate(${process.env.LR || 4} ${LXc} ${LY})">${arcR(LXc, 1010, 118, 18, false, 15)}${arcR(LXc, 1190, 106, 16, false, 15)}${lazy}${arcR(LXc, 1010, 118, 18, true, 15)}${arcR(LXc, 1190, 106, 16, true, 15)}${tearsAt(LXc, EYE + 34, 42)}</g><g transform="rotate(${process.env.MR || -6} ${MXc} ${LY})">${mari}${tearsAt(MXc - 8, 821, 40)}</g></g>
      ${rainLayer(ta, 150, 0.4, 62, 0.2, 5, 2.2)}${rainLayer(ta, 60, 0.28, 130, 0.2, 45, 4, '#e0eaff', 2100)}${flare(900, 1300, 0.8, 0.14)}
      <rect width="${W}" height="${H}" fill="#0a1230" opacity="0.12"/>${vignette28(1.0)}<image href="${grainPng}" width="${W}" height="${H}"/></svg>`;
    return new Resvg(svg, ropt).render().asPng(); }
  if (t >= T.g1 && t < T.vote) return blackFrame(t);
  const inSlate = t >= T.slateA && t < T.slateEnd; const S = shotAt(t); const ta = slowT(t); const cam = camAt(t);
  const needLazy = !inSlate && (S.id.startsWith('roof') || S.id === 'knifeCU' || ['livDet', 'livDet2', 'livDet3', 'livLazy', 'lazyHear', 'lazyDizzy', 'mist', 'lazyFall'].includes(S.id));
  const lzInner = needLazy ? lazySvg(t, { yaw: undefined }) : '';
  const u = clamp((t - S.a) / Math.max(0.01, S.b - S.a));
  let r = { bg: '', fg: '', fx: '', tn: null }; if (!inSlate) r = drawShot(S, t, ta, u);
  if (process.env.DBG === 'nofx') r.fx = ''; if (process.env.DBG === 'nofg') r.fg = ''; if (process.env.DBG === 'nobg') r.bg = '';
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const worldInner = `<g transform="rotate(${f4(cam.roll)} 540 960)"><g transform="${par(0.85)}">${r.bg}</g><g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${r.fg}</g></g>`;
  const tr = transitionAt(t); const world0 = tr.on ? `<g transform="translate(540,960) scale(${tr.sc}) translate(-540,-960)">${worldInner}</g><rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const lg = lightning(t) * 0.7; const hasCap = t < T.g1 && !inSlate;
  const isMem = S.id.startsWith('mem'); const quiet = t >= T.e3A + 4.4 && t < T.crashA;
  const vk = ['roofMlow', 'roofMcry', 'doorM', 'vent', 'lazyDizzy', 'boilEyes', 'knifeCU'].includes(S.id) ? 1.0 : 0.8;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${worldAlldefs()}${MDEFS}${FDEFS}${DEFS25}${DEFS28}${DEFS29}${DADDEF}<defs><g id="lzSrc">${lzInner}</g></defs>
    ${inSlate ? slateIntro(t - T.slateA) : world0}${inSlate ? '' : (r.tn ? tint(r.tn, 0.16) : '')}${inSlate ? '' : r.fx}${inSlate || isMem ? '' : vignette28(vk)}
    ${isMem ? '' : `<rect width="${W}" height="${H}" fill="#dfe8ff" opacity="${f4(lg * 0.6)}"/>`}
    ${quiet ? `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.35 * clamp((t - T.e3A - 4.4) / 1.2))}"/>` : ''}
    ${hasCap ? captions(t) : ''}${t >= T.vote ? endCard(t) : ''}
    <image href="${grainPng}" width="${W}" height="${H}"/></svg>`;
  let png = new Resvg(svg, ropt).render().asPng();
  if (t >= T.g0 && t < T.g1 + 0.05) png = new Resvg(glitchPass(png, t), ropt).render().asPng();
  return png;
}
if (process.argv[2] === 'preview') {
  writeFileSync(path.join(B, 'shots.json'), JSON.stringify(SHOTS.map((x) => ({ a: x.a, b: x.b, id: x.id }))));
  for (const s of process.argv.slice(3)) writeFileSync(path.join(B, `p_${s}.png`), frame(parseFloat(s)));
  console.log('preview ok', 'DUR', DUR.toFixed(2), 'frames', Math.round(DUR * FPS));
} else {
  const a0 = parseInt(process.argv[2] ?? '0'), total = Math.round(DUR * FPS), a1 = process.argv[3] && parseInt(process.argv[3]) >= 0 ? Math.min(parseInt(process.argv[3]), total) : total;
  const out = process.argv[4] || path.join(B, 'video_mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-g', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a0; i < a1; i++) { if (!ff.stdin.write(frame(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r)); if ((i - a0) % 60 === 0) console.log('frame', i, '/', a1); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('listo', out);
}
