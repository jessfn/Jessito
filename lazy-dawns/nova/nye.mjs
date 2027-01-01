// Año Nuevo: ropa de gala para todos (menos Revenge)
import { Resvg } from '@resvg/resvg-js'; import { writeFileSync, mkdirSync } from 'node:fs';
import { figure5, DEFS, P, OL } from './fig5.mjs'; import { figure6 } from './fig7.mjs'; import { faceH, bobBack, bobFront, HAIRS, pumps } from './hanna.mjs';
const P0 = { aL1: 10, aL2: 4, aR1: 10, aR2: 4, tilt: 0 };
const GOLD = '#f0c040', SIL = '#d8dde8';
const star = (x, y, r, c = GOLD) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${d}Z" fill="${c}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`; };
// lentejuelas: puntitos brillantes deterministas
const sparkle = (seed, x0, x1, y0, y1, n, c) => { let s = seed, o = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), k = 3 + r() * 4; o += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${k.toFixed(1)}" fill="${c}" fill-opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`; } return o; };
const tiara = (T, c = GOLD, gem = '#ff3b5c') => `<g><path d="M-108,${T + 50} Q0,${T + 18} 108,${T + 50}" fill="none" stroke="${OL}" stroke-width="20" stroke-linecap="round"/><path d="M-108,${T + 50} Q0,${T + 18} 108,${T + 50}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>${[-66, -33, 0, 33, 66].map((x, i) => `<path d="M${x},${T + 38 - 12 * Math.cos(x / 70)} l0,-${[22, 32, 50, 32, 22][i]}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`).join('')}${star(0, T - 24, 30, c)}${[-70, 70].map((x) => `<circle cx="${x}" cy="${T + 30}" r="8" fill="${gem}" stroke="${OL}" stroke-width="3"/>`).join('')}</g>`;
const earr = (c = GOLD, g = '#ff3b5c') => [-1, 1].map((s) => `<path d="M${s * 114},40 l0,34" stroke="${c}" stroke-width="5"/><circle cx="${s * 114}" cy="84" r="12" fill="${c}" stroke="${OL}" stroke-width="4"/><circle cx="${s * 114}" cy="84" r="5" fill="${g}"/>`).join('');
const headband = (T, c) => `<g><path d="M-118,${T + 70} Q-120,${T - 20} 0,${T - 12} Q120,${T - 20} 118,${T + 70}" fill="none" stroke="${OL}" stroke-width="16" stroke-linecap="round"/><path d="M-118,${T + 70} Q-120,${T - 20} 0,${T - 12} Q120,${T - 20} 118,${T + 70}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>${[-80, -40, 0, 40, 80].map((x, i) => `<circle cx="${x}" cy="${T - 6 + Math.abs(x) * 0.2}" r="${i == 2 ? 13 : 9}" fill="#fff8e8" stroke="${OL}" stroke-width="3"/>`).join('')}</g>`;
// vestido genérico: falda (tipo), escote (tipo), color, detalle
function gown({ c, cd, cl, acc, skirt = 'A', neck = 'heart', sp = '#fff3b0', seed = 5, sleeveC }) {
  const L = { A: 'M-62,-1010 Q0,-1020 62,-1010 Q112,-950 122,-850 C150,-720 215,-560 268,-330 Q0,-270 -268,-330 C-215,-560 -150,-720 -122,-850 Q-112,-950 -62,-1010Z', M: 'M-62,-1010 Q0,-1020 62,-1010 Q112,-950 118,-850 C134,-720 150,-640 168,-560 Q0,-510 -168,-560 C-150,-640 -134,-720 -118,-850 Q-112,-950 -62,-1010Z', S: 'M-62,-1010 Q0,-1020 62,-1010 Q116,-940 120,-850 C130,-700 120,-460 150,-260 C190,-200 240,-150 290,-110 Q0,-70 -290,-110 C-240,-150 -190,-200 -150,-260 C-120,-460 -130,-700 -120,-850 Q-116,-940 -62,-1010Z' }[skirt];
  const by = { A: -330, M: -560, S: -110 }[skirt];
  const lower = P(L, c, 5.5) + `<path d="M-60,-980 C-110,-780 -170,-520 -215,${by + 60} M0,-990 L0,${by + 40} M60,-980 C110,-780 170,-520 215,${by + 60}" stroke="${cd}" stroke-width="10" fill="none" stroke-opacity=".45"/><path d="M-50,-960 C-90,-780 -140,-600 -170,${by + 80}" stroke="${cl}" stroke-width="9" fill="none" stroke-opacity=".3"/>` + sparkle(seed, -170, 170, -980, by + 20, 46, sp) + `<path d="M${-268 * (skirt == 'M' ? 0.63 : skirt == 'S' ? 1.08 : 1)},${by} Q0,${by + 60} ${268 * (skirt == 'M' ? 0.63 : skirt == 'S' ? 1.08 : 1)},${by}" fill="none" stroke="${acc}" stroke-width="10"/><path d="M-64,-1008 Q0,-992 64,-1008" fill="none" stroke="${acc}" stroke-width="10" stroke-linecap="round"/>`;
  const top = neck === 'heart' ? 'M-100,-1236 Q-60,-1262 -30,-1236 Q-14,-1214 0,-1204 Q14,-1214 30,-1236 Q60,-1262 100,-1236 Q100,-1160 90,-1100 Q76,-1050 64,-1010 Q0,-994 -64,-1010 Q-76,-1050 -90,-1100 Q-100,-1160 -100,-1236Z' : neck === 'halter' ? 'M-34,-1330 L-96,-1210 Q-92,-1140 -82,-1100 Q-72,-1040 -62,-1008 Q0,-994 62,-1008 Q72,-1040 82,-1100 Q92,-1140 96,-1210 L34,-1330 Q0,-1180 -34,-1330Z' : 'M-104,-1226 Q0,-1262 104,-1226 Q100,-1160 90,-1100 Q76,-1050 64,-1010 Q0,-994 -64,-1010 Q-76,-1050 -90,-1100 Q-100,-1160 -104,-1226Z';
  const upper = P(top, c, 5.5) + `<path d="M-84,-1100 Q0,-1076 84,-1100" fill="none" stroke="${acc}" stroke-width="8"/>` + sparkle(seed + 3, -70, 70, -1220, -1020, 16, sp) + (neck === 'halter' ? `<path d="M-34,-1330 Q0,-1180 34,-1330" fill="none" stroke="${acc}" stroke-width="8"/>` : neck === 'heart' ? `<path d="M-100,-1236 Q-60,-1262 -30,-1236 Q-14,-1214 0,-1204 Q14,-1214 30,-1236 Q60,-1262 100,-1236" fill="none" stroke="${acc}" stroke-width="7"/>` : `<path d="M-104,-1226 Q0,-1262 104,-1226" fill="none" stroke="${acc}" stroke-width="7"/>`) + `<g transform="translate(0,-1104)">${star(0, 0, 16, acc)}</g>`;
  return { lower, upper, sleeve: sleeveC ?? c, sleeveD: cd };
}

// Lazy: vestido largo esmeralda, corte sirena, escamas de lentejuela + plisado + tul + bordado dorado
function lazyGala() {
  const E = '#0e6b4f', ED = '#053a2b', EL = '#3fd6a0', GLD = GOLD;
  const Lp = 'M-62,-1010 Q0,-1020 62,-1010 Q108,-950 116,-850 C122,-740 118,-640 104,-520 C96,-440 104,-380 128,-300 C170,-200 250,-140 330,-80 Q0,-30 -330,-80 C-250,-140 -170,-200 -128,-300 C-104,-380 -96,-440 -104,-520 C-118,-640 -122,-740 -116,-850 Q-108,-950 -62,-1010Z';
  const scales = (x0, x1, y0, y1, sz) => { let o = ''; let row = 0; for (let y = y0; y < y1; y += sz * 0.62, row++) for (let x = x0 + (row % 2) * sz / 2; x < x1; x += sz) o += `<path d="M${x.toFixed(0)},${y.toFixed(0)} a${sz / 2},${sz * 0.62} 0 0 0 ${sz},0" fill="${EL}" fill-opacity=".18" stroke="${GLD}" stroke-width="2.2" stroke-opacity=".75"/>`; return o; };
  const pleats = (() => { let o = ''; for (let i = -9; i <= 9; i++) { const a = i / 9; o += `<path d="M${(a * 96).toFixed(0)},-470 C${(a * 130).toFixed(0)},-330 ${(a * 230).toFixed(0)},-200 ${(a * 330).toFixed(0)},-70" stroke="${i % 2 ? ED : EL}" stroke-width="${i % 2 ? 9 : 5}" stroke-opacity="${i % 2 ? 0.5 : 0.28}" fill="none"/>`; } return o; })();
  const lower = `<defs><clipPath id="nyeL"><path d="${Lp}"/></clipPath><linearGradient id="nyeG" x1="0" x2="1"><stop offset="0" stop-color="${ED}"/><stop offset=".35" stop-color="${E}"/><stop offset=".55" stop-color="#1c9a72"/><stop offset="1" stop-color="${ED}"/></linearGradient></defs>` + P(Lp, 'url(#nyeG)', 5.5) + `<g clip-path="url(#nyeL)">${scales(-130, 130, -1000, -430, 34)}${pleats}<path d="M-330,-150 Q0,-90 330,-150 L330,-60 L-330,-60Z" fill="#7df0c8" fill-opacity=".22"/><path d="M-330,-110 Q0,-50 330,-110" fill="none" stroke="${GLD}" stroke-width="6"/>${sparkle(71, -300, 300, -420, -90, 70, '#eafff6')}<path d="M-62,-1008 C-90,-800 -110,-640 -100,-470" stroke="#8ff5d0" stroke-width="7" fill="none" stroke-opacity=".35"/></g>` + `<path d="M-64,-1008 Q0,-992 64,-1008" fill="none" stroke="${GLD}" stroke-width="10" stroke-linecap="round"/><path d="M-104,-520 Q0,-490 104,-520" fill="none" stroke="${GLD}" stroke-width="7" stroke-opacity=".8"/>`;
  const Up = 'M-104,-1232 Q-60,-1268 -30,-1238 Q-14,-1216 0,-1206 Q14,-1216 30,-1238 Q60,-1268 104,-1232 Q100,-1160 92,-1100 Q78,-1050 64,-1010 Q0,-994 -64,-1010 Q-78,-1050 -92,-1100 Q-100,-1160 -104,-1232Z';
  const upper = `<defs><clipPath id="nyeU"><path d="${Up}"/></clipPath></defs>` + P(Up, E, 5.5) + `<g clip-path="url(#nyeU)">${scales(-110, 110, -1240, -1000, 26)}</g><path d="M-104,-1232 Q-60,-1268 -30,-1238 Q-14,-1216 0,-1206 Q14,-1216 30,-1238 Q60,-1268 104,-1232" fill="none" stroke="${GLD}" stroke-width="8"/>` + [-78, -52, -26, 0, 26, 52, 78].map((x, i) => `<circle cx="${x}" cy="${-1222 + 30 * Math.abs(Math.sin(x / 40)) * 0.5 + Math.abs(x) * 0.1}" r="${i == 3 ? 8 : 5.5}" fill="#fff8e0" stroke="${GLD}" stroke-width="2.5"/>`).join('') + `<path d="M-80,-1100 Q0,-1070 80,-1100" fill="none" stroke="${GLD}" stroke-width="9"/>` + `<g transform="translate(0,-1104)">${star(0, 0, 17, GLD)}</g>`;
  const over = `<path d="M-100,-1300 Q-180,-1280 -210,-1180 Q-230,-1060 -200,-880 Q-150,-900 -140,-1000 Q-130,-1130 -90,-1230Z" fill="${E}" fill-opacity=".38" stroke="${OL}" stroke-width="3" stroke-opacity=".4"/>`;
  return { lower, upper, sleeve: E, sleeveD: ED };
}
const GL = { lazy: gown({ c: '#4b1d8f', cd: '#2a0e5a', cl: '#9b6cff', acc: GOLD, skirt: 'A', neck: 'heart', seed: 11, sleeveC: '#4b1d8f' }),
  mari: gown({ c: '#0d3c8a', cd: '#061f4c', cl: '#4fa3ff', acc: SIL, skirt: 'S', neck: 'halter', sp: '#dff1ff', seed: 21 }),
  sue: gown({ c: '#e8eaf2', cd: '#9aa3ba', cl: '#ffffff', acc: GOLD, skirt: 'M', neck: 'strap', sp: '#fff3b0', seed: 31 }),
  hanna: gown({ c: '#14141a', cd: '#000', cl: '#4a4a60', acc: GOLD, skirt: 'S', neck: 'halter', sp: '#f0c040', seed: 41 }) };
const wrap = (g, o) => ({ ...g, ...o });
const CU = {
  lazy: wrap(lazyGala(), { shoes: pumps('#f0c040'), hat: tiara(-196, GOLD, '#3fd6a0') + earr(GOLD, '#3fd6a0'), glove: true }),
  mari: wrap(GL.mari, { shoes: pumps('#c8d4ea'), hat: headband(-192, SIL) + earr(SIL, '#4fa3ff') }),
  sue: wrap(GL.sue, { shoes: pumps('#d8b860'), hat: tiara(-212, SIL, '#9fd8ff') + earr(SIL, '#9fd8ff') }),
  hanna: wrap(GL.hanna, { shoes: pumps('#2a2008'), hairB: () => bobBack(HAIRS.auburn), head: (a) => faceH('round')(a) + bobFront(HAIRS.auburn, 'sleek'), hat: earr(GOLD, '#ff3b5c') + `<path d="M-100,-20 l200,0" stroke="none"/>` }),
};
// esmoquin: solapas + camisa + moño
const bow = (y, c, s = 1) => `<g transform="translate(0,${y}) scale(${s})"><path d="M0,0 L-46,-22 L-46,22Z M0,0 L46,-22 L46,22Z" fill="${c}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><rect x="-11" y="-13" width="22" height="26" rx="6" fill="${c}" stroke="${OL}" stroke-width="5"/></g>`;
const tux = (lapel, shirt, bowc, pocket) => `<path d="M-46,-1290 L0,-1150 L46,-1290 L30,-1296 L0,-1226 L-30,-1296Z" fill="${shirt}" stroke="${OL}" stroke-width="5"/><path d="M-100,-1268 L-14,-1080 L-50,-1040 L-104,-1180Z M100,-1268 L14,-1080 L50,-1040 L104,-1180Z" fill="${lapel}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>` + bow(-1250, bowc) + `<path d="M0,-1150 L0,-960" stroke="${OL}" stroke-width="4"/>` + [-1110, -1050, -990].map((y) => `<circle cx="0" cy="${y}" r="7" fill="${GOLD}" stroke="${OL}" stroke-width="3"/>`).join('') + (pocket ? `<path d="M-84,-1104 l34,-4 l4,24 l-36,6z" fill="${pocket}" stroke="${OL}" stroke-width="4"/>` : '');
const XN = {
  noni: { body: '#15151c', sleeve: '#15151c', rib: '#15151c', deco: () => tux('#2b2b36', '#ffffff', '#c8102e', '#c8102e') },
  dustin: { body: '#1a2a55', sleeve: '#1a2a55', rib: '#0f1a38', hat: '', neck: tux('#2a3f7a', '#ffffff', '#f0c040', '#f0c040'), deco: () => '' },
  will: { body: '#f4efe4', sleeve: '#f4efe4', rib: '#d9d2c0', neck: tux('#ffffff', '#ffffff', '#15151c', '#c8102e'), deco: () => '' },
};
const OUT = {
  lazy: (o = {}) => figure5('lazy', { t: 1, mouth: 0.1, emo: 'happy', p: P0, ...o, custom: CU.lazy }),
  mari: (o = {}) => figure5('mari', { t: 1, mouth: 0.1, emo: 'happy', p: P0, ...o, custom: CU.mari }),
  sue: (o = {}) => figure5('sue', { t: 1, outfit: 'party1', hair: 'bobB', mouth: 0.1, emo: 'happy', p: P0, ...o, custom: CU.sue }),
  noni: (o = {}) => figure6('noni', { t: 1, shirt: 'e', mouth: 0.15, p: P0, ...o, xm: XN.noni }).replaceAll('#34426a', '#17171f').replaceAll('#6a7aa8', '#4a4a5c'),
  dustin: (o = {}) => figure6('dustin', { t: 1, mouth: 0.05, p: P0, ...o, xm: XN.dustin }).replaceAll('#b79a6a', '#141f44').replaceAll('#dcc596', '#3c5090'),
  will: (o = {}) => figure6('will', { t: 1, mouth: 0.05, p: P0, ...o, xm: XN.will }),
  hanna: (o = {}) => figure5('hanna', { t: 1, mouth: 0.1, p: P0, ...o, custom: CU.hanna }),
};
export const NAMES = ['lazy', 'mari', 'sue', 'hanna', 'noni', 'dustin', 'will'];
export { OUT };
if (process.argv[1].endsWith('nye.mjs') && process.argv[2] === 'sheet') { mkdirSync('../build/nye', { recursive: true }); for (const n of NAMES) writeFileSync(`../build/nye/${n}.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-330 -1800 660 1860" width="660" height="1860">${DEFS}${OUT[n]()}</svg>`, { fitTo: { mode: 'width', value: 660 } }).render().asPng()); }
