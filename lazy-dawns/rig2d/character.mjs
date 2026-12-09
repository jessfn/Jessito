// LAZY 2D RIG HIBRIDO — personaje articulado dibujado por piezas vectoriales (SVG), basado en referencia_original.jpg
// Sistema de coordenadas = lienzo de referencia 1024x1536 (origen arriba-izquierda). Cada pieza se dibuja en coordenadas absolutas de reposo
// y se mueve con grupos anidados  translate(pivote) rotate(angulo) translate(-pivote)  (jerarquia de huesos).
// Lado L = izquierda de la pantalla, R = derecha de la pantalla.
import { Resvg } from '@resvg/resvg-js';
import { drawLazyHeadBack, drawLazyHeadFront } from '../rig.mjs';
import { defs as oldDefs } from '../lazy_lib.mjs';
export const OUT = '#140806';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const f1 = (n) => (Math.round(n * 10) / 10);

// ---------------- ESQUELETO (pivotes en reposo) ----------------
export const SK = {
  root: [512, 1500], hips: [512, 775], chest: [512, 640], neck: [512, 445], head: [512, 425], jaw: [512, 330],
  shoulderL: [432, 482], elbowL: [380, 652], wristL: [330, 835], shoulderR: [592, 482], elbowR: [644, 652], wristR: [694, 835],
  hipL: [482, 780], kneeL: [470, 1110], ankleL: [440, 1400], hipR: [548, 780], kneeR: [566, 1110], ankleR: [590, 1400],
};
// ---- Cuerpo ajustable de Lazy (BODY): largo de piernas, grosor, hombros/cadera ----
export const BODY = { legLen: 1, legW: 1, armW: 1, tw: 1, hipW: 1, armLen: 1 };
let SK0 = null;
export function applyBody(b = {}) { if (!SK0) SK0 = JSON.parse(JSON.stringify(SK)); Object.assign(BODY, { legLen: 1, legW: 1, armW: 1, tw: 1, hipW: 1, armLen: 1 }, b);
  for (const sd of ['L', 'R']) { const H0 = SK0['hip' + sd], K0 = SK0['knee' + sd], A0 = SK0['ankle' + sd], S0 = SK0['shoulder' + sd], E0 = SK0['elbow' + sd], W0 = SK0['wrist' + sd];
    const hx = 512 + (H0[0] - 512) * BODY.hipW, H = [hx, H0[1]]; SK['hip' + sd] = H;
    const K = [H[0] + (K0[0] - H0[0]) * BODY.legLen, H[1] + (K0[1] - H0[1]) * BODY.legLen]; SK['knee' + sd] = K; SK['ankle' + sd] = [K[0] + (A0[0] - K0[0]) * BODY.legLen, K[1] + (A0[1] - K0[1]) * BODY.legLen];
    const sx = 512 + (S0[0] - 512) * BODY.tw, dx = sx - S0[0]; SK['shoulder' + sd] = [sx, S0[1]]; const E = [sx + (E0[0] - S0[0]) * BODY.armLen, S0[1] + (E0[1] - S0[1]) * BODY.armLen]; SK['elbow' + sd] = E; SK['wrist' + sd] = [E[0] + (W0[0] - E0[0]) * BODY.armLen, E[1] + (W0[1] - E0[1]) * BODY.armLen]; } }
const tw = (inner) => BODY.tw === 1 ? inner : `<g transform="translate(512,0) scale(${BODY.tw},1) translate(-512,0)">${inner}</g>`;
const hw = (inner) => BODY.hipW === 1 ? inner : `<g transform="translate(512,0) scale(${BODY.hipW},1) translate(-512,0)">${inner}</g>`;
export const BONES = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'jaw', 'shoulder_L', 'upper_arm_L', 'forearm_L', 'hand_L', 'shoulder_R', 'upper_arm_R', 'forearm_R', 'hand_R',
  ...['L', 'R'].flatMap((s) => ['thumb', 'index', 'middle', 'ring', 'pinky'].flatMap((f) => [`${f}_${s}_1`, `${f}_${s}_2`])), 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R', 'hair_sway_L', 'hair_sway_R', 'hair_top', 'skirt_sway_L', 'skirt_sway_R', 'earring_L', 'earring_R', 'pendant'];
const rot = (a, p) => `translate(${f1(p[0])},${f1(p[1])}) rotate(${f1(a)}) translate(${f1(-p[0])},${f1(-p[1])})`;
const mv = (dx, dy) => `translate(${f1(dx)},${f1(dy)})`;

// ---------------- paleta ----------------
const C = { skin: '#be7143', skinD: '#a45f36', skinL: '#d6894f', blush: '#d65a50', lip: '#cf4aa0', lipD: '#8e1d6a', lipL: '#f58ac8', hair: '#2a0f05', hairM: '#5b2a14', hairL: '#9a5a2e', red: '#ae0017', redD: '#830010', redDD: '#5a050e', redL: '#d4283a', gold: '#f2c040', goldD: '#b88410', goldL: '#fff0a0', shadow: '#a98be0', shadowD: '#6a3fb0' };
export const DEFS = `<defs>
<linearGradient id="zSkin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a5a32"/><stop offset="0.28" stop-color="#d89a68"/><stop offset="0.6" stop-color="#c98a5a"/><stop offset="1" stop-color="#8a4e2b"/></linearGradient>
<radialGradient id="zFace" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stop-color="#cc7f4a"/><stop offset="0.7" stop-color="#be7143"/><stop offset="1" stop-color="#a45f36"/></radialGradient>
<linearGradient id="zCor" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#4a0009"/><stop offset="0.3" stop-color="#8e0612"/><stop offset="0.5" stop-color="#b3101f"/><stop offset="0.75" stop-color="#780612"/><stop offset="1" stop-color="#3d0008"/></linearGradient>
<linearGradient id="zSk" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#6a000e"/><stop offset="0.35" stop-color="#b00a1e"/><stop offset="0.55" stop-color="#cc1a2e"/><stop offset="0.8" stop-color="#8a0314"/><stop offset="1" stop-color="#4c0008"/></linearGradient>
<linearGradient id="zGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="0.5" stop-color="#e0a820"/><stop offset="1" stop-color="#9a6a08"/></linearGradient>
<radialGradient id="zIris" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#a0602e"/><stop offset="0.55" stop-color="#6a3418"/><stop offset="1" stop-color="#2a1208"/></radialGradient>
<linearGradient id="zLipN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf8c78"/><stop offset="1" stop-color="#a85c4a"/></linearGradient><linearGradient id="zLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e86cb8"/><stop offset="1" stop-color="#b02a86"/></linearGradient>
<radialGradient id="zHi" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>`;

// ---------------- utilidades de forma ----------------
export function taperPath(p0, p1, w0, w1) { return taper(p0, p1, w0, w1); }
function taper(p0, p1, w0, w1) { // cinta con puntas redondas (semicirculos cubicos hacia afuera)
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux, a = w0 / 2, b = w1 / 2, ka = a * 1.3333, kb = b * 1.3333;
  return `M${f1(p0[0] + nx * a)},${f1(p0[1] + ny * a)} L${f1(p1[0] + nx * b)},${f1(p1[1] + ny * b)} C${f1(p1[0] + nx * b + ux * kb)},${f1(p1[1] + ny * b + uy * kb)} ${f1(p1[0] - nx * b + ux * kb)},${f1(p1[1] - ny * b + uy * kb)} ${f1(p1[0] - nx * b)},${f1(p1[1] - ny * b)} L${f1(p0[0] - nx * a)},${f1(p0[1] - ny * a)} C${f1(p0[0] - nx * a - ux * ka)},${f1(p0[1] - ny * a - uy * ka)} ${f1(p0[0] + nx * a - ux * ka)},${f1(p0[1] + ny * a - uy * ka)} ${f1(p0[0] + nx * a)},${f1(p0[1] + ny * a)}Z`;
}
const seg = (path, pass, fill, sw = 9) => pass === 'o' ? `<path d="${path}" fill="${OUT}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>` : `<path d="${path}" fill="${fill}"/>`;

// ---------------- IK 2 huesos (codo hacia fuera/atras) ----------------
export function ik2(S, E0, W0, T, bendSign) {
  const L1 = Math.hypot(E0[0] - S[0], E0[1] - S[1]), L2 = Math.hypot(W0[0] - E0[0], W0[1] - E0[1]);
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy); const dc = clamp(d, Math.abs(L1 - L2) + 2, L1 + L2 - 1); if (d > 0) { dx *= dc / d; dy *= dc / d; } d = dc;
  const base = Math.atan2(dy, dx), A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const a1 = base + bendSign * A; const E = [S[0] + L1 * Math.cos(a1), S[1] + L1 * Math.sin(a1)]; const a2 = Math.atan2(S[1] + dy - E[1], S[0] + dx - E[0]);
  const a1_0 = Math.atan2(E0[1] - S[1], E0[0] - S[0]), a2_0 = Math.atan2(W0[1] - E0[1], W0[0] - E0[0]);
  const d1 = deg(a1 - a1_0), d2 = deg(a2 - a2_0) - d1; const wrap = (x) => ((x + 540) % 360) - 180;
  return { r1: wrap(d1), r2: wrap(d2) };
}

// ---------------- POSE POR DEFECTO ----------------
export function defaultPose() {
  return {
    hips: { x: 0, y: 0, rot: 0 }, chest: { rot: 0, breath: 0 }, head: { rot: 0, yaw: 0, pitch: 0 }, jaw: 0,
    armL: { r1: 0, r2: 0, wrist: 0 }, armR: { r1: 0, r2: 0, wrist: 0 },
    handL: { curl: [0.12, 0.2, 0.25, 0.28, 0.3], spread: 0.1, wig: 0, t: 0 }, handR: { curl: [0.12, 0.2, 0.25, 0.28, 0.3], spread: 0.1, wig: 0, t: 0 },
    legL: { r1: 0, r2: 0, foot: 0 }, legR: { r1: 0, r2: 0, foot: 0 },
    eyes: { lookX: 0, lookY: 0, blinkL: 0, blinkR: 0, squint: 0, wide: 0 },
    brows: { Lraise: 0, Rraise: 0, Lfrown: 0, Rfrown: 0 },
    mouth: { open: 0, wide: 0, round: 0, smile: 0.3, upperTeeth: 0, lowerTeeth: 0, tongue: 0, fv: 0, press: 0 },
    hair: { swayL: 0, swayR: 0, top: 0, bounce: 0, t: 0 }, skirt: { swayL: 0, swayR: 0, hem: 0, ruffle: 0, t: 0 }, acc: { earL: 0, earR: 0, pendant: 0 },
  };
}
// ---------------- EXPRESIONES ----------------
export const EXPR = {
  neutral: { brows: { Lraise: 0, Rraise: 0, Lfrown: 0, Rfrown: 0 }, mouth: { open: 0, wide: 0, round: 0, smile: 0.25 }, eyes: { squint: 0, wide: 0 } },
  smile: { brows: { Lraise: 0.15, Rraise: 0.15, Lfrown: 0, Rfrown: 0 }, mouth: { open: 0.12, wide: 0.5, round: 0, smile: 0.8, upperTeeth: 1 }, eyes: { squint: 0.15, wide: 0 } },
  happy: { brows: { Lraise: 0.3, Rraise: 0.3, Lfrown: 0, Rfrown: 0 }, mouth: { open: 0.3, wide: 0.7, round: 0, smile: 1, upperTeeth: 1, lowerTeeth: 0.6 }, eyes: { squint: 0.35, wide: 0 } },
  surprised: { brows: { Lraise: 1, Rraise: 1, Lfrown: 0, Rfrown: 0 }, mouth: { open: 0.65, wide: -0.2, round: 0.9, smile: 0, upperTeeth: 0.6 }, eyes: { squint: 0, wide: 0.5 } },
  sad: { brows: { Lraise: 0.5, Rraise: 0.5, Lfrown: -0.8, Rfrown: -0.8 }, mouth: { open: 0.05, wide: -0.3, round: 0, smile: -0.8 }, eyes: { squint: 0.1, wide: 0 } },
  angry: { brows: { Lraise: -0.2, Rraise: -0.2, Lfrown: 1, Rfrown: 1 }, mouth: { open: 0.15, wide: 0.2, round: 0, smile: -0.5, upperTeeth: 1, lowerTeeth: 0.7 }, eyes: { squint: 0.4, wide: 0 } },
  worried: { brows: { Lraise: 0.6, Rraise: 0.6, Lfrown: -0.5, Rfrown: -0.5 }, mouth: { open: 0.1, wide: -0.1, round: 0, smile: -0.35 }, eyes: { squint: 0, wide: 0.15 } },
  laughing: { brows: { Lraise: 0.4, Rraise: 0.4, Lfrown: 0, Rfrown: 0 }, mouth: { open: 0.85, wide: 0.9, round: 0, smile: 1, upperTeeth: 1, lowerTeeth: 1, tongue: 1 }, eyes: { squint: 0.8, wide: 0 } },
};
export const VISEME = { rest: { open: 0, wide: 0, round: 0, upperTeeth: 0.3 }, A: { open: 0.85, wide: 0.1, round: 0, upperTeeth: 1, lowerTeeth: 0.6, tongue: 0.3 }, E: { open: 0.38, wide: 0.75, round: 0, upperTeeth: 1, lowerTeeth: 0.8 }, I: { open: 0.2, wide: 0.95, round: 0, upperTeeth: 1, lowerTeeth: 0.9 },
  O: { open: 0.6, wide: -0.55, round: 1, upperTeeth: 0.4, tongue: 0.2 }, U: { open: 0.28, wide: -0.8, round: 1, upperTeeth: 0 }, FV: { open: 0.14, wide: 0.2, round: 0, upperTeeth: 1, fv: 1 }, L: { open: 0.4, wide: 0.3, round: 0, upperTeeth: 1, lowerTeeth: 0.2, tongue: 1 }, MBP: { open: 0, wide: -0.15, round: 0, upperTeeth: 0, press: 1 } };
export function applyExpr(pose, name, k = 1) { const e = EXPR[name]; if (!e) return pose; for (const g of ['brows', 'mouth', 'eyes']) for (const key of Object.keys(e[g])) pose[g][key] = lerp(pose[g][key] ?? 0, e[g][key], k); return pose; }
export function applyViseme(pose, name, k = 1) { const v = VISEME[name]; if (!v) return pose; for (const key of ['open', 'wide', 'round', 'upperTeeth', 'lowerTeeth', 'tongue', 'fv', 'press']) pose.mouth[key] = lerp(pose.mouth[key] ?? 0, v[key] ?? 0, k); return pose; }

// ================= CABELLO (rizos por grupos que se balancean) =================
function makeLocks(seed, n, spec) {
  const R = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const u = R(); const ang = lerp(spec.a0, spec.a1, u); const rr = 0.9 + 0.12 * R();
    const root = [spec.cx + Math.cos(rad(ang)) * spec.rx * rr, spec.cy + Math.sin(rad(ang)) * spec.ry * rr];
    const len = lerp(spec.l0, spec.l1, R() * R() + 0.25 * R()); const side = Math.cos(rad(ang)) >= 0 ? 1 : -1;
    const r0 = [Math.cos(rad(ang)), Math.sin(rad(ang))], vd = [side * Math.sin(spec.splay), Math.cos(spec.splay)];
    const lam = 15 + R() * 9, amp = 8 + R() * 5, ph = R() * 6.28;
    const pts = []; let x = root[0], y = root[1];
    for (let s = 0; s <= len; s += 4) { const k = smooth(clamp(s / (len * spec.turn))); let vx = lerp(r0[0] * spec.out + vd[0] * (1 - spec.out), vd[0], k), vy = lerp(r0[1] * spec.out + vd[1] * (1 - spec.out), vd[1], k); const m = Math.hypot(vx, vy) || 1; vx /= m; vy /= m; x += vx * 4; y += vy * 4;
      const off = Math.sin((s / lam) * 6.283 + ph) * amp * (0.45 + 0.55 * k), off2 = Math.cos((s / lam) * 6.283 + ph) * amp * 0.8 * (0.45 + 0.55 * k); pts.push([x - vy * off + vx * off2 * 0.6, y + vx * off + vy * off2 * 0.6]); }
    out.push({ root, pts, tone: R(), w: 0.85 + 0.35 * R(), swayK: 0.35 + 0.65 * R() });
  }
  out.sort((a, b) => a.pts[a.pts.length - 1][1] - b.pts[b.pts.length - 1][1]);
  return out;
}
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const HAIR_SPECS = {
  back: { seed: 11, n: 200, cx: 512, cy: 250, rx: 150, ry: 150, a0: 150, a1: 390, l0: 160, l1: 420, splay: 0.35, out: 0.9, turn: 0.9 },
  sideL: { seed: 23, n: 230, cx: 512, cy: 250, rx: 140, ry: 140, a0: 110, a1: 215, l0: 330, l1: 600, splay: 0.28, out: 0.55, turn: 0.55 },
  sideR: { seed: 37, n: 230, cx: 512, cy: 250, rx: 140, ry: 140, a0: -35, a1: 70, l0: 330, l1: 600, splay: 0.28, out: 0.55, turn: 0.55 },
  topL: { seed: 47, n: 90, cx: 512, cy: 250, rx: 146, ry: 146, a0: 215, a1: 268, l0: 120, l1: 280, splay: 0.6, out: 0.95, turn: 0.55 },
  topR: { seed: 53, n: 90, cx: 512, cy: 250, rx: 146, ry: 146, a0: 272, a1: 325, l0: 120, l1: 280, splay: 0.6, out: 0.95, turn: 0.55 },
  frontL: { seed: 61, n: 34, cx: 512, cy: 250, rx: 140, ry: 145, a0: 168, a1: 222, l0: 200, l1: 380, splay: 0.4, out: 0.5, turn: 0.5 },
  frontR: { seed: 67, n: 34, cx: 512, cy: 250, rx: 140, ry: 145, a0: -42, a1: 12, l0: 200, l1: 380, splay: 0.4, out: 0.5, turn: 0.5 },
};
const LOCKS = Object.fromEntries(Object.entries(HAIR_SPECS).map(([k, s]) => [k, makeLocks(s.seed, s.n, s)]));
function lockSvg(lk, sway, t, kPhase) {
  const sw = sway * lk.swayK; const d = lk.pts.map(([x, y], i) => { const u = i / lk.pts.length; const a = rad(sw * u * u * 7) + Math.sin(t * 2.2 + lk.root[0] * 0.02 + kPhase) * 0.012 * u * sway * 0;
    const dx = x - lk.root[0], dy = y - lk.root[1], c = Math.cos(a), s = Math.sin(a); return `${f1(lk.root[0] + dx * c - dy * s)},${f1(lk.root[1] + dx * s + dy * c)}`; });
  const p = 'M' + d.join(' L');
  const mid = lk.tone > 0.6 ? '#3e1a0c' : '#2c1007';
  return `<path d="${p}" stroke="#1a0903" stroke-width="${f1(15 * lk.w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="${mid}" stroke-width="${f1(8.6 * lk.w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="#7a3f1d" stroke-width="${f1(2 * lk.w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2.4,-2)" opacity="${0.35 + 0.5 * lk.tone}"/>`;
}
function hairGroup(name, sway, t, ph) { return LOCKS[name].map((lk, i) => lockSvg(lk, sway, t, ph + i * 0.01)).join(''); }
export function hairBack(P) { const h = P.hair; return `<g id="hair_back"><path d="M512,22 C690,16 846,150 850,356 C852,540 820,650 740,700 C660,730 364,730 284,700 C204,650 172,540 174,356 C178,150 334,16 512,22Z" fill="#1a0903"/>` + `<g transform="${rot(h.swayL * 0.8 + h.bounce, [512, 200])}">${hairGroup('back', (h.swayL + h.swayR) / 2, h.t, 0)}</g><g transform="${rot(h.swayL, [470, 220])}">${hairGroup('sideL', h.swayL, h.t, 1)}</g><g transform="${rot(h.swayR, [554, 220])}">${hairGroup('sideR', h.swayR, h.t, 2)}</g></g>`; }
export function hairFront(P) { const h = P.hair; return `<g id="hair_front"><g transform="${rot(h.top, [512, 160])}">${hairGroup('topL', h.top, h.t, 3)}${hairGroup('topR', h.top, h.t, 4)}</g><g transform="${rot(h.swayL * 0.6, [440, 200])}">${hairGroup('frontL', h.swayL * 0.6, h.t, 5)}</g><g transform="${rot(h.swayR * 0.6, [584, 200])}">${hairGroup('frontR', h.swayR * 0.6, h.t, 6)}</g><path d="M512,96 L512,140" stroke="#0e0502" stroke-width="7" stroke-linecap="round"/></g>`; }

// ================= CABEZA Y ROSTRO =================
const EYE = { L: [454, 262], R: [570, 262] };
const jawDrop = (P) => P.jaw * 1 + P.mouth.open * 30;
export const MK = { lips: 1, wet: 0, lipColor: null };
export const FACEK = { hi: 1, glow: 1 };
export const BROW = { style: null, col: '#2a160c' };
export const JAW = { style: null, w: 1, cheek: 0, light: 0, d: 0, noLines: false, mouthK: 1, noChin: false, mouthUp: 0, fxK: 1 };
// Mandibulas suaves (solo curvas, sin picos). Cada una: segmentos cubicos del lado derecho desde la mejilla (128,268) hasta el menton.
const JAWS = {
  O: [[[118, 336], [66, 414], [0, 420]]],
  V: [[[112, 346], [46, 422], [0, 428]]],
  H: [[[104, 322], [52, 410], [0, 426]]],
  D: [[[128, 322], [122, 356], [104, 384]], [[88, 404], [50, 418], [0, 418]]],
  M: [[[116, 330], [60, 420], [0, 430]]],
  D1: [[[114, 332], [64, 412], [0, 424]]],
  C1: [[[118, 332], [72, 398], [0, 410]]],
  T3: [[[115.5, 313.2], [82.4, 363.3], [38.9, 388.0]], [[22.0, 397.6], [13.6, 401.8], [0, 401.8]]],
  T4: [[[116.5, 309.8], [87.3, 355.7], [48.8, 381.8]], [[28.6, 395.5], [17.1, 401.2], [0, 401.2]]],
  T1: [[[113.6, 320.2], [71.7, 378.9], [18.2, 397.4]], [[10.5, 400.1], [5.5, 402.7], [0, 402.7]]],
  T2: [[[114.6, 316.7], [77.1, 371.1], [28.7, 393.2]], [[17.0, 398.5], [8.6, 402.3], [0, 402.3]]],
  U1: [[[112, 326], [80, 380], [46, 398]], [[36, 403], [16, 405], [0, 405]]],
  U2: [[[112, 326], [86, 376], [56, 396]], [[44, 403], [20, 406], [0, 406]]],
  B1: [[[112, 326], [78, 382], [44, 397]], [[28, 402], [12, 403], [0, 403]]],
  B2: [[[112, 326], [84, 378], [52, 395]], [[36, 402], [16, 404], [0, 404]]],
  Q1: [[[116, 332], [92, 386], [50, 402]], [[34, 408], [16, 410], [0, 410]]],
  Q2: [[[116, 332], [96, 380], [58, 400]], [[42, 407], [20, 410], [0, 410]]],
  Q3: [[[116, 334], [100, 380], [66, 398]], [[48, 406], [24, 410], [0, 410]]],
  C2: [[[112, 326], [62, 392], [0, 402]]],
  C3: [[[110, 322], [58, 386], [0, 396]]],
  R1: [[[122, 336], [84, 410], [0, 418]]],
  R2: [[[120, 330], [78, 408], [0, 420]]],
  R3: [[[124, 338], [90, 412], [0, 416]]],
  R4: [[[112, 326], [70, 408], [0, 424]]],
  R5: [[[128, 320], [124, 350], [108, 378]], [[90, 402], [54, 418], [0, 420]]],
};
function jawPath(P, X, jd) { const st = JAW.style, segs = JAWS[st]; const Y = (y) => f1(y + jd * (y > 380 ? 1 : 0.8)); let right = '', left = '';
  segs.forEach(([c1, c2, p]) => { right += ` C${X(c1[0])},${Y(c1[1])} ${X(c2[0])},${Y(c2[1])} ${X(p[0])},${Y(p[1])}`; });
  const pts = [[128, 268], ...segs.map((q) => q[2])];
  for (let i = segs.length - 1; i >= 0; i--) { const [c1, c2] = segs[i], p0 = pts[i]; left += ` C${X(-c2[0])},${Y(c2[1])} ${X(-c1[0])},${Y(c1[1])} ${X(-p0[0])},${Y(p0[1])}`; }
  return { right, left }; }
function facePath(P) { const y = P.head.yaw, jd = jawDrop(P) * 0.85, sh = y * 10, nw = (1 - Math.abs(y) * 0.05) * (JAW.w || 1);
  const X = (dx) => f1(512 + sh + dx * nw * 0.93);
  if (JAW.style && JAWS[JAW.style]) { const { right, left } = jawPath(P, X, jd); return `M${X(0)},116 C${X(92)},116 ${X(132)},186 ${X(128)},268${right}${left} C${X(-132)},186 ${X(-92)},116 ${X(0)},116Z`; }
  return `M${X(0)},116 C${X(92)},116 ${X(132)},186 ${X(128)},268 C${X(124)},340 ${X(82)},${f1(408 + jd * 0.8)} ${X(0)},${f1(414 + jd)} C${X(-82)},${f1(408 + jd * 0.8)} ${X(-124)},340 ${X(-128)},268 C${X(-132)},186 ${X(-92)},116 ${X(0)},116Z`; }
function jawFx(P) { if (!JAW.style) return ''; const fp = facePath(P);
  const ck = JAW.cheek || 0, lt = JAW.light || 0; let extra = '';
  if (ck > 0) extra += `<path d="M396,296 Q428,352 470,380" stroke="#4a2010" stroke-width="24" fill="none" stroke-linecap="round" opacity="${(0.34 * ck).toFixed(2)}" filter="url(#jb8)"/><path d="M628,296 Q596,352 554,380" stroke="#4a2010" stroke-width="24" fill="none" stroke-linecap="round" opacity="${(0.34 * ck).toFixed(2)}" filter="url(#jb8)"/><ellipse cx="428" cy="316" rx="50" ry="13" fill="#ffe8d0" opacity="${(0.5 * ck).toFixed(2)}" filter="url(#jb8)" transform="rotate(-24 428 316)"/><ellipse cx="596" cy="316" rx="50" ry="13" fill="#ffe8d0" opacity="${(0.5 * ck).toFixed(2)}" filter="url(#jb8)" transform="rotate(24 596 316)"/><ellipse cx="428" cy="314" rx="22" ry="5" fill="#fff" opacity="${(0.4 * ck).toFixed(2)}" filter="url(#jb3)" transform="rotate(-24 428 314)"/><ellipse cx="596" cy="314" rx="22" ry="5" fill="#fff" opacity="${(0.4 * ck).toFixed(2)}" filter="url(#jb3)" transform="rotate(24 596 314)"/>`;
  const dd = JAW.d || 0;
  if (dd > 0) extra += `<defs><radialGradient id="dk" cx="0.32" cy="0.28" r="0.5"><stop offset="0" stop-color="#fff6e6" stop-opacity="${(0.55 * dd).toFixed(2)}"/><stop offset="1" stop-color="#fff6e6" stop-opacity="0"/></radialGradient><radialGradient id="dsss" cx="0.5" cy="0.5" r="0.55"><stop offset="0.62" stop-color="#e0502a" stop-opacity="0"/><stop offset="1" stop-color="#d8402a" stop-opacity="${(0.34 * dd).toFixed(2)}"/></radialGradient><linearGradient id="drim" x1="0" y1="0" x2="1" y2="0"><stop offset="0.82" stop-color="#fff0d0" stop-opacity="0"/><stop offset="1" stop-color="#fff0d0" stop-opacity="${(0.5 * dd).toFixed(2)}"/></linearGradient></defs>
    <rect x="372" y="116" width="280" height="330" fill="url(#dsss)"/><rect x="372" y="116" width="280" height="330" fill="url(#drim)"/><ellipse cx="452" cy="250" rx="86" ry="104" fill="url(#dk)"/>
    <ellipse cx="418" cy="332" rx="26" ry="14" fill="#fff" opacity="${(0.45 * dd).toFixed(2)}" filter="url(#jb3)" transform="rotate(-20 418 332)"/><ellipse cx="606" cy="332" rx="20" ry="11" fill="#fff" opacity="${(0.3 * dd).toFixed(2)}" filter="url(#jb3)" transform="rotate(20 606 332)"/>
    <ellipse cx="505" cy="308" rx="9" ry="6" fill="#fff" opacity="${(0.6 * dd).toFixed(2)}" filter="url(#jb3)"/><ellipse cx="512" cy="132" rx="70" ry="16" fill="#fff" opacity="${(0.35 * dd).toFixed(2)}" filter="url(#jb8)"/>
    ${JAW.noChin ? '' : `<ellipse cx="512" cy="372" rx="62" ry="22" fill="#6a2010" opacity="${(0.14 * dd).toFixed(2)}" filter="url(#jb8)"/>`}${JAW.noChin ? '' : `<ellipse cx="512" cy="398" rx="44" ry="8" fill="#fff" opacity="${(0.4 * dd).toFixed(2)}" filter="url(#jb3)"/>`}`;
  if (lt > 0) extra += `<defs><linearGradient id="jl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff1dc" stop-opacity="${(0.28 * lt).toFixed(2)}"/><stop offset="0.5" stop-color="#fff1dc" stop-opacity="0"/><stop offset="1" stop-color="#2a1006" stop-opacity="${(0.4 * lt).toFixed(2)}"/></linearGradient><radialGradient id="jr" cx="0.4" cy="0.35" r="0.7"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1006" stop-opacity="${(0.3 * lt).toFixed(2)}"/></radialGradient></defs><rect x="372" y="116" width="280" height="330" fill="url(#jl)"/><rect x="372" y="116" width="280" height="330" fill="url(#jr)"/><ellipse cx="512" cy="436" rx="86" ry="14" fill="#2a1006" opacity="${(0.35 * lt).toFixed(2)}" filter="url(#jb8)"/>`;
 const m = JAW.style; const strong = (m === 'M' ? 1 : m === 'D' ? 0.85 : 0.65) * (JAW.fxK ?? 1);
  let pores = ''; for (let i = 0; i < 110; i++) { const a = (i * 137.5) % 360 * Math.PI / 180, r = 60 + (i * 53 % 80); pores += `<circle cx="${f1(512 + Math.cos(a) * r * 1.2)}" cy="${f1(330 + Math.sin(a) * r * 0.9 + 40)}" r="${(0.9 + (i % 3) * 0.35).toFixed(2)}" fill="#6a3418" opacity="${(0.14 + (i % 4) * 0.04).toFixed(2)}"/>`; }
  return `<defs><filter id="jb8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter><filter id="jb3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <path d="${fp}" fill="none" stroke="#5a2a14" stroke-width="${f1(34 * strong)}" opacity="${(0.42 * strong).toFixed(2)}" filter="url(#jb8)"/>
  <path d="${fp}" fill="none" stroke="#2a1008" stroke-width="10" opacity="0.3" filter="url(#jb3)"/>
  <path d="M388,330 Q420,392 ${m === 'V' || m === 'H' ? 472 : 458},${m === 'M' ? 418 : 404}" stroke="#ffe6cc" stroke-width="9" fill="none" opacity="${(0.28 * strong).toFixed(2)}" filter="url(#jb3)" transform="translate(0,-6)"/><path d="M636,330 Q604,392 ${m === 'V' || m === 'H' ? 552 : 566},${m === 'M' ? 418 : 404}" stroke="#ffe6cc" stroke-width="9" fill="none" opacity="${(0.28 * strong).toFixed(2)}" filter="url(#jb3)" transform="translate(0,-6)"/>
  ${JAW.noChin ? '' : `<ellipse cx="512" cy="${m === 'M' || m === 'V' ? 402 : 392}" rx="${m === 'D' ? 40 : 28}" ry="10" fill="#fff0e0" opacity="0.32" filter="url(#jb3)"/>`}
  <path d="M410,290 Q440,350 512,372 Q584,350 614,290" stroke="#6a3418" stroke-width="14" fill="none" opacity="${(0.16 * strong).toFixed(2)}" filter="url(#jb8)"/>${pores}${extra}`; }
export function part_face(P, fillRef = 'url(#zFace)') { const fp = facePath(P); return `<g id="face"><path d="${fp}" fill="${fillRef}" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><clipPath id="faceClip"><path d="${fp}"/></clipPath><g clip-path="url(#faceClip)"><ellipse cx="500" cy="230" rx="110" ry="130" fill="url(#zHi)" opacity="${FACEK.hi}"/>${JAW.noChin ? '' : `<ellipse cx="512" cy="410" rx="120" ry="30" fill="#8f4f2b" opacity="0.22"/>`}${jawFx(P)}${JAW.noLines ? '' : `<path d="M400,300 Q420,380 512,404 Q604,380 624,300" stroke="#8f4f2b" stroke-opacity="0.2" stroke-width="16" fill="none"/>`}</g></g>`; }
export function part_ear(side, P) { if (P.hairOv && (P.hairOv.noEars || P.hairOv.tv === 'lowb' || P.hairOv.tv === 'lowb2')) return ''; const x = 512 + ((side === 'L' ? 384 : 640) - 512) * (JAW.w || 1), s = side === 'L' ? -1 : 1; return `<g id="ear_${side}" transform="translate(${P.head.yaw * 8 * 0},0)"><path d="M${x},268 C${x + s * 22},262 ${x + s * 30},310 ${x + s * 12},340 C${x + s * 4},350 ${x},344 ${x},336Z" fill="${C.skin}" stroke="${OUT}" stroke-width="6"/><path d="M${x + s * 6},286 q${s * 10},18 ${s * 0},38" stroke="#8f4f2b" stroke-width="4" fill="none"/></g>`; }
export function part_cheeks(P) { const sh = P.head.yaw * 14; return `<g id="cheeks"><radialGradient id="zBl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e05a4e" stop-opacity="0.85"/><stop offset="1" stop-color="#e05a4e" stop-opacity="0"/></radialGradient><circle cx="${f1(428 + sh)}" cy="338" r="52" fill="url(#zBl)"/><circle cx="${f1(598 + sh)}" cy="338" r="52" fill="url(#zBl)"/></g>`; }
export function part_eye(side, P) { // devuelve {sclera,iris,pupil,lidUp,lidLow,lashes,all}
  const e = P.eyes, [cx0, cy] = EYE[side]; const sh = P.head.yaw * 22; const cx = cx0 + sh, b = clamp(side === 'L' ? e.blinkL : e.blinkR), wide = e.wide, sq = e.squint;
  const rx = 37, ry = 43 * (1 + wide * 0.12), id = side;
  const sclera = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f1(ry)}" fill="#fffefa" stroke="${OUT}" stroke-width="6"/>`;
  const gx = cx + e.lookX * 13, gy = cy + e.lookY * 11 + 2;
  const iris = `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="27" fill="url(#zIris)" stroke="#2a1208" stroke-width="3"/><circle cx="${f1(gx)}" cy="${f1(gy)}" r="21" fill="none" stroke="#a8683a" stroke-opacity="0.5" stroke-width="3"/>`;
  const pupil = `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="${12 - wide * 1.5}" fill="#0c0502"/><circle cx="${f1(gx - 9)}" cy="${f1(gy - 11)}" r="7.5" fill="#fff"/><circle cx="${f1(gx + 10)}" cy="${f1(gy + 9)}" r="3.4" fill="#fff" opacity="0.85"/>`;
  const apex = lerp(cy - ry + 2 + sq * 8, cy + 8, b), cornerY = cy - 4, ctrl = 2 * apex - cornerY;
  const edge = (dy = 0) => `M${cx - 42},${cornerY + dy} Q${cx},${f1(ctrl + dy)} ${cx + 42},${cornerY + dy}`;
  const lidPath = `${edge()} L${cx + 42},${cy - 80} L${cx - 42},${cy - 80}Z`;
  const lidUp = `<clipPath id="lc${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx + 2}" ry="${f1(ry + 2)}"/></clipPath><g clip-path="url(#lc${id})"><path d="${lidPath}" fill="url(#zFace)"/><path d="${edge()}" stroke="${OUT}" stroke-width="${f1(5 + b * 2)}" fill="none" stroke-linecap="round"/></g>`;
  const shadow = `<path d="${edge()} L${cx + 46},${f1(cornerY - 4)} Q${cx},${f1(ctrl - 34)} ${cx - 46},${f1(cornerY - 4)}Z" fill="${C.shadow}" opacity="0.92"/><path d="M${cx - 46},${cornerY - 2} Q${cx},${f1(ctrl - 22)} ${cx + 46},${cornerY - 2}" stroke="${C.shadowD}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  const lowY = cy + ry - 2 - sq * 16 - b * 6; const lidLow = (sq + b <= 0.05) ? '' : `<g clip-path="url(#lc${id})"><path d="M${cx - 46},${cy + 4} Q${cx},${f1(lowY * 2 - cy - 4)} ${cx + 46},${cy + 4} L${cx + 46},${cy + 80} L${cx - 46},${cy + 80}Z" fill="url(#zFace)" opacity="${sq + b > 0.05 ? 1 : 0}"/></g>`;
  const sgn = side === 'L' ? -1 : 1; let lash = '';
  for (let i = 0; i < 11; i++) { const t = i / 10, x = lerp(cx - 44, cx + 44, t), yy = (1 - t) * (1 - t) * cornerY + 2 * (1 - t) * t * ctrl + t * t * cornerY; const out = (t - 0.5) * 2; const outer = Math.max(0, out * sgn); const inner = Math.max(0, -out * sgn); const ang = rad(-90 + out * 44); const len = (9 + 10 * (1 - Math.abs(out) * 0.45)) * (1 + 0.55 * outer) * (1 - 0.45 * inner);
    lash += `<path d="M${f1(x)},${f1(yy)} q${f1(Math.cos(ang) * len * 0.45 + out * 3)},${f1(Math.sin(ang) * len * 0.6)} ${f1(Math.cos(ang) * len + out * 7)},${f1(Math.sin(ang) * len)}" stroke="#12081f" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; }
  /* sin pestanas inferiores largas (como la referencia) */
  return { sclera, iris: `<g clip-path="url(#lc${id})">${iris}${pupil}</g>`, lidUp: shadow + lidUp, lidLow, lashes: `<g id="lashes_${side}">${lash}</g>`, all: `<g id="eye_${side}">${sclera}<g clip-path="url(#lc${id})">${iris}${pupil}</g>${lidLow}${shadow}${lidUp}${lash.length ? `<g id="lashes_${side}">${lash}</g>` : ''}</g>` };
}

function browModern(side, P, style) { const b = P.brows, r = side === 'L' ? b.Lraise : b.Rraise, fr = side === 'L' ? b.Lfrown : b.Rfrown; const sh = P.head.yaw * 20; const sg = side === 'L' ? -1 : 1, cx = side === 'L' ? 462 + sh : 562 + sh; const dy = -r * 20;
  const inner = [cx - sg * 40, 207 + dy + fr * 12], outer = [cx + sg * 50, 204 + dy - fr * 4 + r * 3]; let peak = [cx + sg * 6, 190 + dy - r * 4 + fr * 3];
  if (style === 'straight') peak = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 - 4]; if (style === 'arch') { peak = [peak[0] + sg * 8, peak[1] - 8]; inner[1] += 2; outer[1] += 8; }
  const C = [2 * peak[0] - (inner[0] + outer[0]) / 2, 2 * peak[1] - (inner[1] + outer[1]) / 2]; const Pt = (t) => { const u = 1 - t; return [u * u * inner[0] + 2 * u * t * C[0] + t * t * outer[0], u * u * inner[1] + 2 * u * t * C[1] + t * t * outer[1]]; };
  const Tg = (t) => { const a = Pt(Math.max(0, t - 0.02)), d = Pt(Math.min(1, t + 0.02)); const dx = d[0] - a[0], dy2 = d[1] - a[1], l = Math.hypot(dx, dy2) || 1; return [dx / l, dy2 / l]; };
  const tp = (t, s, k) => Math.pow(Math.max(0, (t - s) / (1 - s)), k);
  const Wd = { straight: (t) => (t < 0.1 ? 9 + t * 60 : 15) * (1 - 0.62 * tp(t, 0.5, 1.5)) + 1.5, arch: (t) => 9 * (1 - 0.65 * Math.pow(t, 1.6)) + 1.5, fluffy: (t) => (t < 0.12 ? 10 + t * 70 : 19) * (1 - 0.5 * tp(t, 0.55, 1.4)) + 2, ombre: (t) => (t < 0.1 ? 11 + t * 60 : 18) * (1 - 0.58 * tp(t, 0.45, 1.3)) + 1.5 }[style] || ((t) => 14);
  const Lp = [], Rp = []; for (let i = 0; i <= 18; i++) { const t = i / 18, p = Pt(t), tg = Tg(t), nx = -tg[1], ny = tg[0], w = Wd(t) / 2; Lp.push(`${f1(p[0] + nx * w)},${f1(p[1] + ny * w)}`); Rp.unshift(`${f1(p[0] - nx * w)},${f1(p[1] - ny * w)}`); }
  const col = BROW.col, a0 = { straight: 0.8, arch: 0.9, fluffy: 0.5, ombre: 0.22 }[style] ?? 0.85; const gid = 'bg' + side;
  const n = { straight: 20, arch: 9, fluffy: 38, ombre: 26 }[style] || 14; let hairs = ''; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = Pt(t), tg = Tg(t), up = style === 'fluffy' ? 0.95 : 0.5, len = (style === 'fluffy' ? 9 : 6) + (i % 4) * 2, w0 = Wd(t) * 0.3, o = ((i * 7) % 5 - 2) * w0 * 0.35;
    const x0 = p[0] - tg[1] * o, y0 = p[1] + tg[0] * o, vx = tg[0] * 0.85, vy = tg[1] * 0.85 - up; const l = Math.hypot(vx, vy); hairs += `<path d="M${f1(x0)},${f1(y0)} L${f1(x0 + vx / l * len)},${f1(y0 + vy / l * len)}" stroke="${i % 3 ? '#4e301c' : '#120804'}" stroke-opacity="${(0.45 + (i % 3) * 0.2).toFixed(2)}" stroke-width="${style === 'fluffy' ? 1.7 : 1.3}" stroke-linecap="round"/>`; }
  return `<g id="brow_${side}"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(inner[0])}" y1="0" x2="${f1(outer[0])}" y2="0"><stop offset="0" stop-color="${col}" stop-opacity="${a0}"/><stop offset="0.38" stop-color="${col}" stop-opacity="0.96"/><stop offset="1" stop-color="${col}" stop-opacity="0.85"/></linearGradient></defs><path d="M${Lp.join(' L')} L${Rp.join(' L')}Z" fill="url(#${gid})" stroke="${col}" stroke-width="1.2" stroke-linejoin="round"/>${hairs}</g>`; }
export function part_brow(side, P) { if (BROW.style) return browModern(side, P, BROW.style); const b = P.brows, r = side === 'L' ? b.Lraise : b.Rraise, fr = side === 'L' ? b.Lfrown : b.Rfrown; const sh = P.head.yaw * 20; const sg = side === 'L' ? -1 : 1, cx = side === 'L' ? 462 + sh : 562 + sh;
  const dy = -r * 20, inner = [cx - sg * 38, 205 + dy + fr * 12], outer = [cx + sg * 46, 208 + dy - fr * 4 + r * 3], peak = [cx + sg * 4, 188 + dy - r * 4 + fr * 3];
  const top = `M${f1(inner[0])},${f1(inner[1] - 6)} Q${f1(peak[0] - sg * 12)},${f1(peak[1] - 8)} ${f1(peak[0] + sg * 14)},${f1(peak[1] - 6)} Q${f1(outer[0] - sg * 8)},${f1(outer[1] - 12)} ${f1(outer[0])},${f1(outer[1])}`;
  const bot = ` Q${f1(outer[0] - sg * 14)},${f1(outer[1] - 4)} ${f1(peak[0] + sg * 8)},${f1(peak[1] + 10)} Q${f1(peak[0] - sg * 16)},${f1(peak[1] + 8)} ${f1(inner[0])},${f1(inner[1] + 6)}Z`;
  return `<g id="brow_${side}"><path d="${top}${bot}" fill="#1d0f08" stroke="#120804" stroke-width="3" stroke-linejoin="round"/><path d="M${f1(peak[0] - sg * 10)},${f1(peak[1] - 2)} q${sg * 14},-6 ${sg * 28},0" stroke="#5a3322" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/></g>`; }
export function part_nose(P) { const sh = P.head.yaw * 26; const cx = 512 + sh; return `<g id="nose"><ellipse cx="${cx}" cy="298" rx="29" ry="22" fill="#9b5836" stroke="${OUT}" stroke-width="7"/><ellipse cx="${cx - 4}" cy="290" rx="17" ry="10" fill="#c48258" opacity="0.8"/><ellipse cx="${cx - 9}" cy="287" rx="7" ry="4" fill="#e8b890" opacity="0.8"/><path d="M${cx - 14},308 q14,7 28,0" stroke="#5a2e18" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/></g>`; }
// Boca: labios independientes, dientes sup/inf, lengua, mandibula
export function mouthGeom(P) { const m = P.mouth, sh = P.head.yaw * 24, cx = 512 + sh, cy = 352 - (JAW.mouthUp || 0); const w = clamp((46 + 18 * m.wide - 16 * m.round) * (JAW.mouthK || 1), 26, 84), h = m.open * 36 * (1 + ((JAW.mouthK || 1) - 1) * 0.6) + P.jaw * 0.6, up = m.smile * 9, cyc = cy - up * 0.4;
  return { cx, cy: cyc, w, h, cornerY: cyc - m.smile * 7 + Math.max(0, -m.smile) * 0 + 4, thick: 11 + m.round * 5 }; }
export function part_mouth(P) { const g = mouthGeom(P), m = P.mouth, { cx, w, h } = g, cy = g.cy, cyc = g.cornerY, tU = g.thick, tL = g.thick + 4; const lx = cx - w, rx = cx + w;
  const lineY = cy + 2, lowEdgeY = lineY + h;
  const cavity = `M${lx},${cyc} Q${cx},${f1(lineY - 4)} ${rx},${cyc} Q${cx},${f1(lowEdgeY + 6)} ${lx},${cyc}Z`;
  const upperLip = `M${lx},${cyc} C${f1(cx - w * 0.55)},${f1(cy - tU - 3)} ${f1(cx - 14)},${f1(cy - tU - 8)} ${cx},${f1(cy - tU + 1)} C${f1(cx + 14)},${f1(cy - tU - 8)} ${f1(cx + w * 0.55)},${f1(cy - tU - 3)} ${rx},${cyc} Q${cx},${f1(lineY - 2)} ${lx},${cyc}Z`;
  const lowerLip = `M${lx},${cyc} Q${cx},${f1(lowEdgeY + 2)} ${rx},${cyc} C${f1(cx + w * 0.6)},${f1(lowEdgeY + tL + 4)} ${f1(cx - w * 0.6)},${f1(lowEdgeY + tL + 4)} ${lx},${cyc}Z`;
  const clipId = 'mc'; const tw = w * 0.74;
  const teethU = m.upperTeeth > 0.05 && h > 2 ? `<g clip-path="url(#${clipId})"><path d="M${f1(cx - tw)},${f1(lineY - 8)} L${f1(cx + tw)},${f1(lineY - 8)} L${f1(cx + tw)},${f1(lineY + 10 + Math.min(h, 14) * 0.9)} Q${cx},${f1(lineY + 14 + Math.min(h, 14))} ${f1(cx - tw)},${f1(lineY + 10 + Math.min(h, 14) * 0.9)}Z" fill="#fffdf6" stroke="#cfc6b8" stroke-width="1.6"/>${[-0.5, -0.25, 0, 0.25, 0.5].map((k) => `<path d="M${f1(cx + k * tw * 1.6)},${f1(lineY)} v${f1(10 + Math.min(h, 14))}" stroke="#d8cfc0" stroke-width="1.6"/>`).join('')}</g>` : '';
  const teethL = m.lowerTeeth > 0.05 && h > 6 ? `<g clip-path="url(#${clipId})"><path d="M${f1(cx - tw * 0.85)},${f1(lowEdgeY + 6)} L${f1(cx + tw * 0.85)},${f1(lowEdgeY + 6)} L${f1(cx + tw * 0.85)},${f1(lowEdgeY - 8 * m.lowerTeeth)} Q${cx},${f1(lowEdgeY - 10 * m.lowerTeeth)} ${f1(cx - tw * 0.85)},${f1(lowEdgeY - 8 * m.lowerTeeth)}Z" fill="#f6f1e6" stroke="#cfc6b8" stroke-width="1.4"/></g>` : '';
  const tongue = h > 8 ? `<g clip-path="url(#${clipId})"><ellipse cx="${cx}" cy="${f1(lowEdgeY - 2 - m.tongue * 6)}" rx="${f1(w * 0.5)}" ry="${f1(Math.min(14, h * 0.5) + m.tongue * 4)}" fill="#e0607a"/><path d="M${cx},${f1(lowEdgeY - 12)} v8" stroke="#b0405a" stroke-width="2.4"/></g>` : '';
  const fv = m.fv > 0.3 ? `<path d="M${f1(cx - tw * 0.8)},${f1(lineY - 2)} L${f1(cx + tw * 0.8)},${f1(lineY - 2)} L${f1(cx + tw * 0.8)},${f1(lineY + 14)} Q${cx},${f1(lineY + 18)} ${f1(cx - tw * 0.8)},${f1(lineY + 14)}Z" fill="#fffdf6" stroke="#cfc6b8" stroke-width="1.6"/>` : '';
  const lipS = `stroke="#6a0f4c" stroke-width="3.6" stroke-linejoin="round"`; const lipSN = `stroke="#6a3a2c" stroke-width="3" stroke-linejoin="round"`;
  const lowerLipSvg = `<g id="lip_lower"><path d="${lowerLip}" fill="${MK.lips < 0.5 ? 'url(#zLipN)' : 'url(#zLip)'}" ${MK.lips < 0.5 ? lipSN : lipS}/><path d="M${f1(cx - w * 0.45)},${f1(lowEdgeY + tL * 0.55)} Q${cx},${f1(lowEdgeY + tL * 0.8)} ${f1(cx + w * 0.4)},${f1(lowEdgeY + tL * 0.55)}" stroke="#ffb0e0" stroke-opacity="0.65" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
  const upperLipSvg = `<g id="lip_upper"><path d="${upperLip}" fill="${MK.lips < 0.5 ? '#b8705e' : '#c43a96'}" ${MK.lips < 0.5 ? lipSN : lipS}/><path d="M${f1(cx - w * 0.5)},${f1(cy - tU + 1)} Q${f1(cx - 8)},${f1(cy - tU - 3)} ${f1(cx - 2)},${f1(cy - tU + 2)}" stroke="#ffb0e0" stroke-opacity="0.6" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  return { cavity: `<clipPath id="${clipId}"><path d="${cavity}"/></clipPath><path d="${cavity}" fill="#50081c" stroke="#2a0510" stroke-width="2"/>`, teethU, teethL, tongue, fv, lowerLipSvg, upperLipSvg,
    all: `<g id="mouth">${h > 1.5 ? `<clipPath id="${clipId}"><path d="${cavity}"/></clipPath><path d="${cavity}" fill="#50081c" stroke="#2a0510" stroke-width="2"/>${tongue}${teethU}${teethL}` : ''}${lowerLipSvg}${upperLipSvg}${fv}</g>` };
}
export function part_head(P) { const hd = P.head; const jd = jawDrop(P) * 0.0;
  const eL = part_eye('L', P), eR = part_eye('R', P);
  return `<g id="head" transform="${rot(hd.rot, SK.head)} ${mv(hd.yaw * 6, hd.pitch * 8)}">${part_ear('L', P)}${part_ear('R', P)}${part_face(P)}${part_cheeks(P)}${eL.all}${eR.all}${part_brow('L', P)}${part_brow('R', P)}${part_nose(P)}${part_mouth(P).all}${hairFront(P)}${part_earring('L', P)}${part_earring('R', P)}</g>`; }
export function part_earring(side, P) { if (P.hairOv && (P.hairOv.noEars || P.hairOv.tv === 'lowb' || P.hairOv.tv === 'lowb2')) return ''; const x = side === 'L' ? 380 : 641, a = side === 'L' ? P.acc.earL : P.acc.earR; return `<g id="earring_${side}" transform="${rot(a, [x, 332])}"><circle cx="${x}" cy="332" r="7" fill="url(#zGold)" stroke="${OUT}" stroke-width="3"/><path d="M${x},339 v14" stroke="${C.goldD}" stroke-width="4"/><circle cx="${x}" cy="356" r="6.5" fill="url(#zGold)" stroke="${OUT}" stroke-width="3"/><path d="M${x},364 l-15,22 l15,22 l15,-22Z" fill="url(#zGold)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M${x},364 l-6,22 l6,10" stroke="#fff6b0" stroke-width="3" fill="none" opacity="0.8"/></g>`; }

// ================= CUERPO: cuello, pecho, corse, abdomen =================
export function part_neck(P) { return `<g id="neck" transform="translate(512,0) scale(${NECK.w || 1},1) translate(-512,0)"><path d="M480,356 L544,356 L548,462 Q512,482 476,462Z" fill="url(#zSkin)" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><path d="M478,420 Q512,452 546,420 L546,440 Q512,466 478,440Z" fill="#8f4f2b" opacity="0.28"/></g>`; }
export function part_chest(P) { const cl = !(FIT.on && FIT.kind.startsWith('gown')); return `<g id="torso_chest"><path d="M440,470 Q476,452 512,462 Q548,452 584,470 C600,478 606,500 602,548 L428,548 C424,500 430,478 440,470Z" fill="url(#zSkin)" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><path d="M470,474 Q494,486 508,480 M554,474 Q530,486 516,480" stroke="#8f4f2b" stroke-width="4" fill="none" stroke-linecap="round" opacity="${cl ? 0.6 : 0.12}"/><path d="M468,480 Q490,492 506,486 M556,480 Q534,492 518,486" stroke="#f0b080" stroke-width="3" fill="none" opacity="${cl ? 0.5 : 0.1}" transform="translate(0,4)"/></g>`; }
const CORSET = 'M429,550 C440,534 458,532 476,540 Q494,548 512,556 Q530,548 548,540 C566,532 584,534 597,550 C601,590 598,640 584,686 Q512,696 440,686 C427,640 425,590 429,550Z';
export function part_corset(P) { const bones = [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78].map((k) => `<path d="M${f1(512 + k * 76)},${k === 0 ? 556 : 546} C${f1(512 + k * 82)},600 ${f1(512 + k * 66)},650 ${f1(512 + k * 66)},688" stroke="#2a0006" stroke-opacity="0.5" stroke-width="3.4" fill="none"/>`).join('');
  return `<g id="corset"><path d="${CORSET}" fill="url(#zCor)" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><clipPath id="corClip"><path d="${CORSET}"/></clipPath><g clip-path="url(#corClip)">${bones}<path d="M446,560 C444,600 450,640 458,684" stroke="#e0505a" stroke-opacity="0.35" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M429,550 C440,534 458,532 476,540 Q494,548 512,556 Q530,548 548,540 C566,532 584,534 597,550" stroke="#e0505a" stroke-opacity="0.5" stroke-width="5" fill="none"/><path d="M580,560 C586,610 580,650 574,686" stroke="#20000a" stroke-opacity="0.35" stroke-width="12" fill="none" stroke-linecap="round"/></g></g>`; }
export function part_midriff(P) { return `<g id="midriff"><path d="M441,684 Q512,694 583,684 L586,716 Q512,726 438,716Z" fill="url(#zSkin)" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="512" cy="704" rx="6" ry="8" fill="#5a2e18" opacity="0.7"/><path d="M505,696 q7,-5 14,0" stroke="#f0b080" stroke-width="2.4" fill="none" opacity="0.5"/></g>`; }
export function part_necklace(P) { const a = P.acc.pendant; const beads = [-62, -46, -30, -14, 0, 14, 30, 46, 62].map((x) => { const y = 456 + 24 * (1 - Math.pow(x / 66, 2)); return `<circle cx="${512 + x}" cy="${f1(y)}" r="${x % 28 === 0 ? 7 : 5.5}" fill="url(#zGold)" stroke="${OUT}" stroke-width="2.4"/>`; }).join('');
  return `<g id="necklace"><path d="M446,452 Q512,520 578,452" stroke="${C.goldD}" stroke-width="3.4" fill="none" opacity="0.9"/>${beads}<g id="pendant" transform="${rot(a, [512, 490])}"><path d="M512,488 v10" stroke="${C.goldD}" stroke-width="3.4"/><path d="M512,496 l-15,20 l15,26 l15,-26Z" fill="#d1182f" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M512,496 l-6,20 l6,12" stroke="#ffb0b8" stroke-width="3" fill="none" opacity="0.85"/><path d="M497,516 h30" stroke="#7a0a18" stroke-width="2"/></g></g>`; }

// ================= BRAZOS Y MANOS (cadena 2 pasadas: contorno + relleno => silueta continua sin cortes) =================
const HANDK = { index: { k: [17, 70], len: [27, 23], rot: -7, w: 15 }, middle: { k: [3, 74], len: [30, 25], rot: -1, w: 15.5 }, ring: { k: [-11, 72], len: [27, 22], rot: 5, w: 14.5 }, pinky: { k: [-23, 66], len: [21, 18], rot: 12, w: 13 }, thumb: { k: [24, 24], len: [25, 21], rot: -30, w: 17 } };
export const NAILS = { on: false, style: 'red' };
const NPAL = { red: ['#d0102a', '#5a0612', '#f6c84a'], black: ['#16161c', '#000000', '#cfd2dc'], french: ['#f2d7c8', '#8a5a4a', '#ffffff'], pink: ['#f58bb3', '#8a2a50', '#ffffff'], wine: ['#7a1230', '#3a0516', '#f2c14a'] };
const nailDeco = (st, F, l2) => { const w = F.w, y0 = l2 - w * 0.38, y1 = l2 - w * 0.8, yt = l2 - w * 0.8 - 20, c = NPAL[st][2];
  if (st === 'black') return `<path d="M${-w * 0.14},${l2 - w * 0.62} L${w * 0.14},${l2 - w * 0.62} M${-w * 0.1},${l2 - w * 0.5} L${w * 0.1},${l2 - w * 0.5}" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${w * 0.08}" cy="${y1 - 4}" r="1.4" fill="${c}"/><path d="M${-w * 0.2},${y1 - 2} Q${-w * 0.12},${y0 - 6} ${-w * 0.14},${y0 - 12}" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.35" stroke-linecap="round"/>`;
  if (st === 'french') return `<path d="M${-w * 0.3},${y1} Q${-w * 0.3},${y1 - w * 0.2} 0,${yt} Q${w * 0.3},${y1 - w * 0.2} ${w * 0.3},${y1} Q0,${y1 - w * 0.26} ${-w * 0.3},${y1}Z" fill="#fffdf8"/><path d="M${-w * 0.2},${y0 - 6} Q${-w * 0.12},${(y0 + y1) / 2} ${-w * 0.16},${y1 + 10}" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  if (st === 'pink') return [[-0.12, 0.55], [0.1, 0.7], [0, 0.9], [-0.06, 0.4], [0.14, 0.45]].map(([dx, dy], i) => `<circle cx="${w * dx}" cy="${l2 - w * dy}" r="${1 + (i % 2)}" fill="#fff" opacity="${0.9 - i * 0.1}"/>`).join('') + `<path d="M${w * 0.02},${y1 - 2} l1.5,4 l4,1.5 l-4,1.5 l-1.5,4 l-1.5,-4 l-4,-1.5 l4,-1.5Z" fill="#fff"/>`;
  if (st === 'wine') return `<path d="M${-w * 0.3},${y1} Q${-w * 0.3},${y1 - w * 0.2} 0,${yt} Q${w * 0.3},${y1 - w * 0.2} ${w * 0.3},${y1} Q0,${y1 - w * 0.12} ${-w * 0.3},${y1}Z" fill="${c}" opacity="0.92"/><path d="M${-w * 0.1},${l2 - w * 0.6} l${w * 0.06},${w * 0.18} M${w * 0.1},${l2 - w * 0.5} l${-w * 0.04},${w * 0.2}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
  return `<path d="M${-F.w * 0.14},${l2 - F.w * 0.7} l${F.w * 0.06},${F.w * 0.2} M${F.w * 0.1},${l2 - F.w * 0.9} l${-F.w * 0.04},${F.w * 0.24}" stroke="#f6c84a" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="${l2 - F.w * 0.62}" r="1.6" fill="#f6c84a"/>`; };
export function part_hand(side, P, pass, only = null) { const sd = side === 'L' ? 1 : -1; const H = side === 'L' ? P.handL : P.handR; const fingers = ['thumb', 'index', 'middle', 'ring', 'pinky']; const ow = pass === 'o' ? 9 : 0;
  const W = (x) => x * sd;
  const palm = `M${W(-27)},-2 C${W(-35)},28 ${W(-33)},58 ${W(-25)},74 Q${W(0)},88 ${W(27)},74 C${W(35)},58 ${W(35)},28 ${W(27)},-2Z`;
  const fill = pass === 'o' ? OUT : 'url(#zSkin)'; const stroke = pass === 'o' ? `stroke="${OUT}" stroke-width="${ow}" stroke-linejoin="round"` : '';
  let s = (!only || only.includes('palm')) ? `<path d="${palm}" fill="${fill}" ${stroke}/>` : '';
  fingers.forEach((fn, i) => { if (only && !only.includes(fn)) return; const F = HANDK[fn]; const cv = clamp(H.curl[i]); const wig = Math.sin(H.t * 9 + i * 1.3) * H.wig * (fn === 'thumb' ? 8 : 14);
    const a1 = (F.rot * sd * (1 + 0)) + (i - 2) * H.spread * 9 * -sd * (fn === 'thumb' ? 0 : 1) + wig, a2 = -sd * cv * 38 * (fn === 'thumb' ? 0.6 : 1) + wig * 0.6; const l1 = F.len[0] * (1 - cv * 0.12), l2 = F.len[1] * (1 - cv * 0.28);
    const seg1 = `M${-F.w / 2},0 L${-F.w * 0.46},${l1} L${F.w * 0.46},${l1} L${F.w / 2},0Z`, seg2 = `M${-F.w * 0.46},0 L${-F.w * 0.38},${l2 - F.w * 0.38} A${F.w * 0.38},${F.w * 0.38} 0 0 0 ${F.w * 0.38},${l2 - F.w * 0.38} L${F.w * 0.46},0Z`;
    const nail = NAILS.on && fn !== 'thumb' ? `<path d="M${-F.w * 0.3},${l2 - F.w * 0.38} L${-F.w * 0.3},${l2 - F.w * 0.8} Q${-F.w * 0.3},${l2 - F.w * 1.0} 0,${l2 - F.w * 0.8 - 20} Q${F.w * 0.3},${l2 - F.w * 1.0} ${F.w * 0.3},${l2 - F.w * 0.8} L${F.w * 0.3},${l2 - F.w * 0.38} Q0,${l2 - 1} ${-F.w * 0.3},${l2 - F.w * 0.38}Z" fill="${NPAL[NAILS.style || 'red'][0]}" stroke="${NPAL[NAILS.style || 'red'][1]}" stroke-width="1.4"/>${nailDeco(NAILS.style || 'red', F, l2)}` : (NAILS.on ? `<path d="M${-F.w * 0.28},${l2 - F.w * 0.8 - 6} Q0,${l2 - F.w * 0.8 - 11} ${F.w * 0.28},${l2 - F.w * 0.8 - 6} L${F.w * 0.24},${l2 - F.w * 0.38} Q0,${l2 - 1} ${-F.w * 0.24},${l2 - F.w * 0.38}Z" fill="${NPAL[NAILS.style || 'red'][0]}" stroke="${NPAL[NAILS.style || 'red'][1]}" stroke-width="1.4"/>` : `<path d="M${-F.w * 0.28},${l2 - F.w * 0.8 - 6} Q0,${l2 - F.w * 0.8 - 11} ${F.w * 0.28},${l2 - F.w * 0.8 - 6} L${F.w * 0.24},${l2 - F.w * 0.38} Q0,${l2 - 1} ${-F.w * 0.24},${l2 - F.w * 0.38}Z" fill="#f08ab8" stroke="#8a2e5e" stroke-width="1.4"/>`);
    const jnt = pass === 'f' ? `<path d="M${-F.w * 0.4},${l1 - 1} h${F.w * 0.8}" stroke="#7a4426" stroke-width="2.2" opacity="0.7"/>` : '';
    s += `<g transform="translate(${W(F.k[0])},${F.k[1] - (fn === 'thumb' ? 0 : 6)}) rotate(${f1(a1)})"><path d="${seg1}" fill="${fill}" ${stroke}/><g transform="translate(0,${l1}) rotate(${f1(a2)})"><path d="${seg2}" fill="${fill}" ${stroke}/>${pass === 'f' ? nail : ''}</g>${jnt}</g>`; });
  if (pass === 'f' && (!only || only.includes('palm'))) s += `<path d="M${W(-18)},30 Q${W(0)},40 ${W(18)},30" stroke="#8f4f2b" stroke-opacity="0.35" stroke-width="3" fill="none"/>`;
  return s; }

// Brazo con codo visible: manga corta hasta ~2/3 del brazo (ribete dorado), piel con codo redondeado, sombra y pliegue.
function upperArm(S, E, up, pass, fillUp, side) {
  if (!(FIT.on && isNice() && sleeveKind() === 'short')) return seg(up, pass, fillUp);
  const f = 0.64, P = [S[0] + (E[0] - S[0]) * f, S[1] + (E[1] - S[1]) * f], w0 = 56 * BODY.armW, w1 = (56 - 12 * f) * BODY.armW;
  const sleeve = taper(S, P, w0, w1), L = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, nx = -(E[1] - S[1]) / L, ny = (E[0] - S[0]) / L, hw = w1 / 2 + 3;
  const hem = pass === 'f' ? `<path d="M${(P[0] - nx * hw).toFixed(1)},${(P[1] - ny * hw).toFixed(1)} L${(P[0] + nx * hw).toFixed(1)},${(P[1] + ny * hw).toFixed(1)}" stroke="url(#zGl)" stroke-width="6" stroke-linecap="round"/>` : '';
  return seg(up, pass, 'url(#zSkin)') + seg(sleeve, pass, fillUp) + hem; }
function elbowJoint(E, side, pass) {
  if (!(FIT.on && isNice() && sleeveKind() === 'short')) return '';
  const sg = side === 'L' ? -1 : 1;
  if (pass === 'o') return `<circle cx="${E[0]}" cy="${E[1]}" r="27" fill="${OUT}"/>`;
  return `<circle cx="${E[0]}" cy="${E[1]}" r="22" fill="url(#zSkin)"/><circle cx="${E[0] + sg * 6}" cy="${E[1] + 2}" r="22" fill="#a8683c" opacity="0.18"/><ellipse cx="${E[0] + sg * 9}" cy="${E[1] - 4}" rx="9" ry="7" fill="#f6c39a" opacity="0.45"/><path d="M${E[0] - sg * 14},${E[1] + 1} Q${E[0] - sg * 4},${E[1] + 10} ${E[0] + sg * 4},${E[1] + 3} M${E[0] - sg * 12},${E[1] + 8} Q${E[0] - sg * 4},${E[1] + 15} ${E[0] + sg * 2},${E[1] + 10}" stroke="#8f4f2b" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.5"/>`; }
export function part_arm(side, P, pass) { const S = SK['shoulder' + side], E = SK['elbow' + side], Wr = SK['wrist' + side], A = side === 'L' ? P.armL : P.armR;
  const up = taper(S, E, 56 * BODY.armW, 44 * BODY.armW), fo = taper(E, Wr, 44 * BODY.armW, 34 * BODY.armW); const fillUp = upFill(), fillFo = foFill();
  const cap = pass === 'f' ? (FIT.on && isNice() ? '' : `<circle cx="${S[0]}" cy="${S[1] + 4}" r="26" fill="${FIT.on && sleeveKind() !== 'none' ? fabricFill() : 'url(#zFace)'}"/>`) : '';
  const brace = `<g transform="translate(${Wr[0]},${Wr[1] - 10})"><ellipse rx="24" ry="8" fill="url(#zGold)" stroke="${OUT}" stroke-width="3.6"/><ellipse cx="0" cy="-2" rx="20" ry="3.4" fill="#fff6b0" opacity="0.6"/></g>`;
  const handG = `<g transform="${rot(A.wrist, Wr)}"><g transform="translate(${Wr[0]},${Wr[1] + 2})">${part_hand(side, P, pass)}</g></g>`;
  const shade = pass === 'f' ? `<path d="${up}" fill="url(#zSkin)" opacity="0.0"/>` : '';
  const elbowShade = pass === 'f' ? `<ellipse cx="${E[0] + (side === 'L' ? -8 : 8)}" cy="${E[1] + 2}" rx="12" ry="9" fill="#8f4f2b" opacity="0.2"/>` : '';
  return `${armFadeDefs(S, E, side, pass)}<g transform="${rot(A.r1, S)}"><g ${FIT.on && isNice() && !FIT.kind.startsWith('gown') && FIT.kind !== 'haltC' ? `mask="url(#amf_${side}_${pass})"` : ''}>${upperArm(S, E, up, pass, fillUp, side)}${shade}<g transform="${rot(A.r2, E)}">${seg(fo, pass, fillFo)}${elbowShade}${elbowJoint(E, side, pass)}${FIT.on && pass === 'f' ? mudLimb(E, Wr, side === 'L' ? 81 : 91, 3) : ''}${handG}${pass === 'f' ? (FIT.on && sleeveKind() === 'long' ? `<g transform="translate(${Wr[0]},${Wr[1] - 8})"><rect x="-24" y="-12" width="48" height="22" rx="9" fill="url(#zRib)" stroke="${OUT}" stroke-width="4"/></g>` : brace) : ''}</g>${cap}</g></g>`; }
export function arms(P, which) { const sides = which || ['L', 'R']; return sides.map((s) => `<g id="arm_${s}">${part_arm(s, P, 'o')}${part_arm(s, P, 'f')}</g>`).join(''); }

// ================= PIERNAS Y PIES =================
export function part_leg(side, P, pass) { const H = SK['hip' + side], K = SK['knee' + side], A = SK['ankle' + side], L = side === 'L' ? P.legL : P.legR; const th = taper(H, K, 84 * BODY.legW, 58 * BODY.legW), sh = taper(K, A, 56 * BODY.legW, 34 * BODY.legW);
  const foot = `<g transform="${rot(L.foot, A)}">${part_foot(side, pass)}</g>`;
  return `<g transform="${rot(L.r1, H)}">${seg(th, pass, legFill())}${fitLegX(side, H, K, A, pass)}<g transform="${rot(L.r2, K)}">${seg(sh, pass, legFill())}${pass === 'f' ? `${FIT.on ? mudLimb(K, A, side === 'L' ? 61 : 71, 5) : ''}${FIT.on && legFill() !== 'url(#zSkin)' ? '' : `<ellipse cx="${K[0] - 6}" cy="${K[1]}" rx="18" ry="12" fill="#8f4f2b" opacity="0.2"/>`}` : ''}${foot}</g></g>`; }
export const SHOE = { on: false, kind: 'pump', pal: null, sand: null, tex: null };
const SHOEP = { pump: ['#c2283f', '#8f1529', '#4a0814'], boot: ['#2c2c34', '#14141a', '#07070a'], platform: ['#c2283f', '#8f1529', '#4a0814'], stiletto: ['#2c2c34', '#14141a', '#07070a'], sneaker: ['#fff', '#f0f0f5', '#d0d3dc'] };
function shoeSvg(k, x, y, pass) { if (pass === 'o') return ''; const OL = '#12090a', sw = 4.5; let o = '';
  const sole = (c, h = 9) => `<path d="M${x - 33},${y + 90} Q${x},${y + 108} ${x + 33},${y + 90} L${x + 34},${y + 90 + h} Q${x},${y + 108 + h} ${x - 34},${y + 90 + h}Z" fill="${c}" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (k === 'pump') { o += sole('#2a0a10', 7) + `<path d="M${x - 25},${y + 34} Q${x},${y + 22} ${x + 25},${y + 34} C${x + 31},${y + 62} ${x + 35},${y + 80} ${x + 33},${y + 94} Q${x},${y + 110} ${x - 33},${y + 94} C${x - 35},${y + 80} ${x - 31},${y + 62} ${x - 25},${y + 34}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${x - 16},${y + 52} Q${x},${y + 44} ${x + 16},${y + 52}" stroke="#000" stroke-width="2.5" fill="none" opacity="0.35"/><path d="M${x - 20},${y + 48} Q${x - 14},${y + 70} ${x - 10},${y + 90}" stroke="#fff" stroke-width="3" fill="none" opacity="0.3" stroke-linecap="round"/><path d="M${x - 20},${y - 2} Q${x},${y + 10} ${x + 20},${y - 2} L${x + 21},${y + 8} Q${x},${y + 20} ${x - 21},${y + 8}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="3.5"/><path d="M${x},${y + 14} L${x},${y + 38}" stroke="#7a0f20" stroke-width="7" stroke-linecap="round"/><rect x="${x - 6}" y="${y + 2}" width="12" height="12" rx="3" fill="#e0b040" stroke="${OL}" stroke-width="2.5"/>`; }
  else if (k === 'stiletto') { const sg = x < 512 ? -1 : 1; o += `<path d="M${x + sg * 20},${y + 44} L${x + sg * 24},${y + 44} L${x + sg * 21},${y + 112} L${x + sg * 18},${y + 112}Z" fill="#c9ccd6" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 21},${y + 28} Q${x},${y + 20} ${x + 21},${y + 28} C${x + 26},${y + 56} ${x + 14},${y + 90} ${x},${y + 114} C${x - 14},${y + 90} ${x - 26},${y + 56} ${x - 21},${y + 28}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${x - 14},${y + 40} Q${x - 8},${y + 76} ${x - 3},${y + 100}" stroke="#fff" stroke-width="3" fill="none" opacity="0.35" stroke-linecap="round"/><path d="M${x - 20},${y - 2} Q${x},${y + 10} ${x + 20},${y - 2} L${x + 21},${y + 8} Q${x},${y + 18} ${x - 21},${y + 8}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="3.5"/><rect x="${x - 5}" y="${y + 1}" width="10" height="10" rx="3" fill="#e8c05a" stroke="${OL}" stroke-width="2"/><path d="M${x},${y + 12} L${x},${y + 36}" stroke="#e8c05a" stroke-width="2.5"/>`; }
  else if (k === 'boot') { o += sole('#0c0c10', 9) + `<path d="M${x - 24},${y - 54} L${x + 24},${y - 54} L${x + 27},${y + 34} C${x + 34},${y + 56} ${x + 36},${y + 80} ${x + 34},${y + 94} Q${x},${y + 110} ${x - 34},${y + 94} C${x - 36},${y + 80} ${x - 34},${y + 56} ${x - 27},${y + 34}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${x},${y - 52} L${x},${y + 40}" stroke="#d0d3dc" stroke-width="3"/><rect x="${x - 4}" y="${y - 54}" width="8" height="12" rx="2" fill="#d0d3dc" stroke="${OL}" stroke-width="2"/><path d="M${x - 25},${y + 4} Q${x},${y + 16} ${x + 26},${y + 4}" stroke="#d0a030" stroke-width="5" fill="none"/><path d="M${x - 22},${y - 40} Q${x - 18},${y} ${x - 24},${y + 40}" stroke="#fff" stroke-width="3" fill="none" opacity="0.18"/><path d="M${x - 30},${y + 60} Q${x},${y + 52} ${x + 30},${y + 60}" stroke="#000" stroke-width="3" fill="none" opacity="0.4"/>`; }
  else if (k === 'platform') { o += `<path d="M${x - 34},${y + 84} Q${x},${y + 102} ${x + 34},${y + 84} L${x + 36},${y + 108} Q${x},${y + 128} ${x - 36},${y + 108}Z" fill="url(#zGl)" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 33},${y + 90} Q${x},${y + 108} ${x + 33},${y + 90} L${x + 34},${y + 100} Q${x},${y + 118} ${x - 34},${y + 100}Z" fill="#b8860b" opacity="0.6"/><path d="M${x - 28},${y + 50} Q${x},${y + 36} ${x + 28},${y + 50} L${x + 30},${y + 64} Q${x},${y + 52} ${x - 30},${y + 64}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="3.5"/><path d="M${x - 22},${y + 26} L${x + 22},${y + 70} M${x + 22},${y + 26} L${x - 22},${y + 70}" stroke="#7a0f20" stroke-width="5" stroke-linecap="round"/><path d="M${x - 20},${y - 2} Q${x},${y + 10} ${x + 20},${y - 2} L${x + 21},${y + 8} Q${x},${y + 20} ${x - 21},${y + 8}Z" fill="url(#zF3)" stroke="${OL}" stroke-width="3.5"/>`; }
  else { o += `<path d="M${x - 34},${y + 90} Q${x},${y + 108} ${x + 34},${y + 90} L${x + 37},${y + 108} Q${x},${y + 124} ${x - 37},${y + 108}Z" fill="#f4f4f8" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 36},${y + 104} Q${x},${y + 120} ${x + 36},${y + 104}" stroke="#c9ccd6" stroke-width="3" fill="none"/><path d="M${x - 27},${y + 20} Q${x},${y + 8} ${x + 27},${y + 20} C${x + 35},${y + 50} ${x + 38},${y + 78} ${x + 36},${y + 96} Q${x},${y + 112} ${x - 36},${y + 96} C${x - 38},${y + 78} ${x - 35},${y + 50} ${x - 27},${y + 20}Z" fill="#fbfbfd" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${x - 26},${y + 24} L${x - 8},${y + 60} L${x + 6},${y + 94}" stroke="#c4122a" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.9"/>${[30, 44, 58].map((dy) => `<path d="M${x - 16},${y + dy} L${x + 16},${y + dy + 6}" stroke="#9aa0ae" stroke-width="3" stroke-linecap="round"/>`).join('')}<path d="M${x - 24},${y + 8} Q${x},${y + 20} ${x + 24},${y + 8} L${x + 26},${y + 26} Q${x},${y + 36} ${x - 26},${y + 26}Z" fill="#f0f0f5" stroke="${OL}" stroke-width="3.5"/><path d="M${x - 30},${y + 70} Q${x},${y + 60} ${x + 30},${y + 70}" stroke="#d0d3dc" stroke-width="3" fill="none"/>`; }
  return o; }
export function part_foot(side, pass) { const A = SK['ankle' + side]; const x = A[0], y = A[1]; if (SHOE.on) return shoeSvg(SHOE.kind, x, y, pass); const body = `M${x - 17},${y - 6} C${x - 22},${y + 40} ${x - 32},${y + 70} ${x - 32},${y + 92} Q${x},${y + 108} ${x + 32},${y + 92} C${x + 32},${y + 70} ${x + 22},${y + 40} ${x + 17},${y - 6}Z`;
  const o = pass === 'o'; let s = `<path d="${body}" fill="${o ? OUT : 'url(#zSkin)'}" ${o ? `stroke="${OUT}" stroke-width="9" stroke-linejoin="round"` : ''}/>`;
  if (!o) { for (let i = 0; i < 5; i++) { const tx = x - 24 + i * 12, ty = y + 100 - Math.abs(i - 2) * 1.5, r = 9 - i * 0.4 * 0 - (i === 4 ? 1.5 : 0); s += `<circle cx="${tx}" cy="${ty}" r="${r}" fill="url(#zSkin)" stroke="${OUT}" stroke-width="3"/><ellipse cx="${tx}" cy="${ty + 2}" rx="4" ry="3" fill="#f08ab8"/>`; }
    s += `<path d="M${x - 26},${y + 98} Q${x},${y + 116} ${x + 26},${y + 98} L${x + 30},${y + 112} Q${x},${y + 128} ${x - 30},${y + 112}Z" fill="${SHOE.sand ? SHOE.sand[2] : C.redD}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 17},${y + 2} Q${x},${y + 12} ${x + 17},${y + 2} L${x + 19},${y + 20} Q${x},${y + 30} ${x - 19},${y + 20}Z" fill="${SHOE.sand ? 'url(#zSkC)' : 'url(#zSk)'}" stroke="${OUT}" stroke-width="4"/><rect x="${x + 6}" y="${y + 3}" width="10" height="14" rx="2" fill="url(#zGold)" stroke="${OUT}" stroke-width="2.4"/><path d="M${x - 28},${y + 66} Q${x},${y + 78} ${x + 28},${y + 66} L${x + 28},${y + 78} Q${x},${y + 90} ${x - 28},${y + 78}Z" fill="${SHOE.sand ? 'url(#zSkC)' : 'url(#zSk)'}" stroke="${OUT}" stroke-width="4"/><path d="M${x},${y + 24} L${x},${y + 68}" stroke="${SHOE.sand ? SHOE.sand[2] : C.redD}" stroke-width="7"/><path d="M${x},${y + 24} L${x},${y + 68}" stroke="${OUT}" stroke-width="2" opacity="0.5"/>`; }
  return s; }
export function legs(P) { return `<g id="leg_L">${part_leg('L', P, 'o')}${part_leg('L', P, 'f')}</g><g id="leg_R">${part_leg('R', P, 'o')}${part_leg('R', P, 'f')}</g>`; }

// ================= FALDA (paneles, olanes, rosetón; reacciona al movimiento) =================
function cr(pts, n = 8) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } out.push(pts[pts.length - 1]); return out; }
const LEFT_SIL = [[441, 706], [432, 800], [418, 950], [392, 1100], [340, 1250], [270, 1400], [215, 1495]];
const SLIT_L = [[548, 1000], [540, 1100], [522, 1250], [478, 1400], [432, 1498]];
const RUF_IN = [[606, 790], [630, 900], [640, 1000], [660, 1150], [700, 1300], [750, 1420], [790, 1495]];
const RUF_OUT = [[690, 800], [690, 900], [696, 1000], [715, 1150], [755, 1300], [800, 1420], [832, 1495]];
const u_of = (y) => clamp((y - 705) / 790);
function skirtOff(P, p, side) { const S = P.skirt, u = u_of(p[1]); const sw = side === 'L' ? S.swayL : S.swayR; return [p[0] + Math.pow(u, 1.5) * sw + Math.sin(S.t * 3 + p[0] * 0.01) * S.hem * Math.pow(u, 2) * 6, p[1] + Math.sin(S.t * 2.2 + p[0] * 0.02) * S.hem * Math.pow(u, 2) * 4]; }
const pth = (pts) => 'L' + pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' L');
function hemPts(P, x0, x1, side, n = 14) { const out = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); out.push(skirtOff(P, [x, 1496 + 12 * Math.sin(x * 0.035) + 6 * Math.cos(x * 0.09)], side)); } return out; }
export function part_skirt_back(P) { const L = cr(LEFT_SIL, 6).map((p) => skirtOff(P, p, 'L')), R = cr(RUF_OUT, 6).map((p) => skirtOff(P, p, 'R')).reverse(); const hem = hemPts(P, 215, 832, 'L', 26);
  const d = `M441,706 ${pth(L)} ${pth(hem)} ${pth(R)} L598,706Z`;
  return `<g id="skirt_back"><path d="${d}" fill="${C.redDD}" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/></g>`; }
export function part_slit_inner(P) { const a = cr(SLIT_L, 6).map((p) => skirtOff(P, p, 'L')), b = cr(RUF_IN.slice(2), 6).map((p) => skirtOff(P, p, 'R')).reverse(); const hem = hemPts(P, 432, 790, 'R', 10);
  return `<g id="slit_inner"><path d="M548,1000 ${pth(a.slice(1))} ${pth(hem)} ${pth(b)}Z" fill="#26040a"/></g>`; }
export function part_skirt_panel(P) { const L = cr(LEFT_SIL, 6).map((p) => skirtOff(P, p, 'L')), hem = hemPts(P, 215, 432, 'L', 10), S = cr(SLIT_L, 6).map((p) => skirtOff(P, p, 'L')).reverse();
  const top = cr([[548, 1000], [566, 900], [590, 800], [598, 712]], 6).map((p) => skirtOff(P, p, 'R'));
  const d = `M441,706 ${pth(L)} ${pth(hem)} ${pth(S)} ${pth(top)} L598,706Z`; const clip = `<clipPath id="panelClip"><path d="${d}"/></clipPath>`;
  const fold = (a, b, c, d2, w, col, op) => `<path d="M${a},${b} Q${(a + c) / 2 - 30},${(b + d2) / 2 - 10} ${c},${d2}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  const folds = [[596, 760, 470, 1010], [596, 780, 430, 1220], [590, 800, 380, 1380], [596, 740, 500, 960], [560, 900, 470, 1180]].map(([a, b, c, e], i) => fold(a, b, c, e, 14 + (i % 3) * 5, '#3a0309', 0.5) + fold(a + 14, b + 6, c + 12, e - 4, 7, '#ff6070', 0.28)).join('');
  const sh = `<path d="M441,706 C432,800 418,950 392,1100" stroke="#ff8090" stroke-opacity="0.25" stroke-width="22" fill="none" stroke-linecap="round" transform="translate(14,0)"/>`;
  return `<g id="skirt_panel_left">${clip}<path d="${d}" fill="url(#zSk)" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><g clip-path="url(#panelClip)">${folds}${sh}</g></g>`; }
export function part_skirt_ruffle(P, only = null) { const N = 7; let out = ''; const ins = cr(RUF_IN, 8), outs = cr(RUF_OUT, 8); const at = (arr, y) => { let b = arr[0]; for (const p of arr) if (p[1] <= y) b = p; return b; };
  const ys = [...Array(N + 1)].map((_, i) => lerp(790, 1495, i / N));
  for (let i = N - 1; i >= 0; i--) { if (only !== null && only !== i) continue; const y0 = ys[i], y1 = Math.min(1500, ys[i + 1] + 26), sw = (p) => skirtOff({ ...P, skirt: { ...P.skirt, swayR: P.skirt.swayR * (1 + i * 0.12) } }, p, 'R'); const wob = Math.sin(P.skirt.t * 3.2 + i * 0.9) * P.skirt.ruffle * (4 + i * 1.6);
    const a = sw([at(ins, y0)[0], y0]), b = sw([at(outs, y0)[0], y0]), c = sw([at(outs, y1)[0] + 12 + i * 2 + wob, y1]), d = sw([at(ins, y1)[0] - 6 + wob * 0.5, y1 + 4]);
    const mid = sw([(c[0] + d[0]) / 2, y1 + 22 + wob * 0.5]);
    const dd = `M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])} Q${f1(b[0] + 10)},${f1((b[1] + c[1]) / 2)} ${f1(c[0])},${f1(c[1])} Q${f1(mid[0] + 14)},${f1(mid[1] + 10)} ${f1(mid[0])},${f1(mid[1])} Q${f1(d[0] - 10)},${f1(d[1] + 8)} ${f1(d[0])},${f1(d[1])} Q${f1(a[0] - 6)},${f1((a[1] + d[1]) / 2)} ${f1(a[0])},${f1(a[1])}Z`;
    out += `<path d="${dd}" fill="${i % 2 ? '#a50a1e' : '#c61a2e'}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M${f1(a[0] + 8)},${f1(a[1] + 10)} Q${f1((a[0] + b[0]) / 2)},${f1(a[1] + 24)} ${f1(b[0] - 6)},${f1(b[1] + 12)}" stroke="#ff7a88" stroke-opacity="0.5" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${f1(d[0] + 10)},${f1(d[1] - 6)} Q${f1(mid[0])},${f1(mid[1] - 4)} ${f1(c[0] - 10)},${f1(c[1] - 6)}" stroke="#4a0008" stroke-opacity="0.45" stroke-width="7" fill="none" stroke-linecap="round"/>`; }
  return `<g id="skirt_ruffle">${out}</g>`; }
export function part_rosette(P) { const o = skirtOff(P, [598, 745], 'R'); return `<g id="skirt_rosette" transform="translate(${f1(o[0])},${f1(o[1])})"><circle r="38" fill="#5a050e" stroke="${OUT}" stroke-width="6"/><circle r="31" fill="#a00c1f" stroke="#3a0309" stroke-width="3"/><circle r="22" fill="#c8202f" stroke="#3a0309" stroke-width="3"/><path d="M-15,3 a15,15 0 1,1 17,14 a9,9 0 1,1 -10,-10 a4,4 0 1,1 4,4" stroke="#4a0008" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-26,-14 Q0,-38 28,-16" stroke="#ff8a96" stroke-opacity="0.55" stroke-width="5" fill="none" stroke-linecap="round"/></g>`; }
export function part_waistband(P) { return `<g id="waistband"><path d="M440,704 Q512,716 600,704 L602,724 Q512,736 438,724Z" fill="url(#zSk)" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M452,712 Q512,722 590,712" stroke="#ff7a88" stroke-opacity="0.4" stroke-width="4" fill="none"/></g>`; }

// ================= ENSAMBLE =================
// ---- Cabeza y pelo ORIGINALES de Lazy (rostro, ojos, cejas, nariz, boca, dientes, rizos HD) montados sobre el cuerpo nuevo ----
export const LOOK = { shade: 'match', mole: 0, found: 0, contour: 0.9, highlight: 0.8, blush: 0.7, shadow: 1, swL: 1, swR: 1, liner: 1, linerL: 1, linerR: 1, lsL: 1, lsR: 1, lash: 0.9, cols: { blush: '#e06a7a', contour: '#3a1608', shadow: ['#4b2a73', '#9d6be0', '#f0d8ff'], inner: '#f6ecff', hl: '#ffe6c2', liner: '#120818' }, wide: 1, lift: 1, thick: 5, wing: 1, sparkle: 0, glitter: 0 };
export const HEAD_SCALE = 0.84, HEAD_POS = [512, 262];
export function oldHeadPose(P, withFace = true) { const e = P.eyes, b = P.brows, m = P.mouth, h = P.hair; const hs = (h.swayL + h.swayR) / 2;
  const br = (raise, fr) => ({ r: clamp(raise * 0.9, -1, 1), i: clamp(raise * 0.9 - fr * 0.9, -1, 1) });
  return { hideEars: !!(P.hairOv && (P.hairOv.noEars || P.hairOv.tv === 'lowb' || P.hairOv.tv === 'lowb2')), yaw: P.head.yaw, pitch: P.head.pitch * 0.3, roll: 0, bob: 0, sway: 0, breath: P.chest.breath, shoulders: 0, flare: 0, squint: e.squint, tears: 0, tearT: 0, gaze: { x: e.lookX, y: e.lookY },
    lid: { l: 1 + e.wide * 0.25, r: 1 + e.wide * 0.25 }, blink: { l: e.blinkL, r: e.blinkR }, brow: { l: br(b.Lraise, b.Lfrown), r: br(b.Rraise, b.Rfrown) },
    mouth: { open: clamp(m.open), wide: m.round > 0.5 ? -0.8 * m.round : clamp(m.wide, -1, 1), smile: m.smile, asym: 0, press: m.press || 0, teeth: { clean: 1, braces: 0, crooked: 0, extra: 0, shine: true }, lip: MK.lips < 0.5 ? null : (MK.lipColor || '#b0206a'), tstyle: 'A' },
    skin: { acne: 0, mask: 0, dry: 0, foam: 0, patch: 0, glow: FACEK.glow, red: 0 }, lidColor: lidColor(), hair: { hd: 'long', len: 0.82, shine: 1, cp: 1, grow: 1, ...(P.hairOv || {}), bounce: h.bounce, wind: 0, sway: clamp(hs / 18 + Math.sin(h.t * 1.3) * 0.12, -0.6, 0.6) },
    frontHair: true, noseStyle: P.noseStyle, noseK: P.noseK, makeup: LOOK, browStyle: { k: 1, kl: 1, kr: 1, red: 0, shortL: 0 }, fem: 1, skinTex: { tex: 'glass', shape: 'A' }, slim: 3.8, outfit: { kind: 'gown', prog: 1, jewel: (P.hairOv && (P.hairOv.noEars || P.hairOv.tv === 'lowb' || P.hairOv.tv === 'lowb2')) ? 0 : 1 }, faceWrinkle: 0,
    faceClip: withFace ? { d: facePath(P), tf: `scale(${f1(1000 / (HEAD_SCALE * 0.8)) / 1000},${f1(1000 / (HEAD_SCALE * 0.86)) / 1000}) translate(${-HEAD_POS[0]},${-HEAD_POS[1]})` } : undefined,
    faceSvg: withFace ? `<g transform="scale(${f1(1000 / (HEAD_SCALE * 0.8)) / 1000},${f1(1000 / (HEAD_SCALE * 0.86)) / 1000}) translate(${-HEAD_POS[0]},${-HEAD_POS[1]})">${part_ear('L', P)}${part_ear('R', P)}${part_face(P, lidColor())}</g>` : undefined }; }
let LIDC = null;
function lidColor() { if (LIDC) return LIDC; const P = defaultPose(); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536">${oldDefs('e3d')}${DEFS}${part_face(P, 'url(#skin)')}</svg>`;
  const im = new Resvg(svg).render(), px = im.pixels; let R = 0, G = 0, B = 0, n = 0; for (const [x, y] of [[460, 219], [564, 219], [460, 298], [564, 298], [460, 258], [564, 258]]) { const i = (y * im.width + x) * 4; R += px[i]; G += px[i + 1]; B += px[i + 2]; n++; }
  LIDC = '#' + [R, G, B].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join(''); return LIDC; }
export const NECK = { dy: 0, w: 1 };
const headWrap = (P, inner) => `<g transform="${rot(P.head.rot, SK.neck)} translate(${HEAD_POS[0]},${HEAD_POS[1] + NECK.dy}) scale(${HEAD_SCALE})">${inner}</g>`;
export const headBack = (P) => headWrap(P, drawLazyHeadBack(oldHeadPose(P)));
export const headFront = (P) => headWrap(P, drawLazyHeadFront(oldHeadPose(P)));


// ================= ROPA CÓMODA NEGRA (FIT): sudadera, bomber, deportivo, chaleco =================
export const FIT = { on: false, kind: 'hoodie', mud: 0 };
const FITDEFS = `<defs><linearGradient id="zBlk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a44"/><stop offset="0.45" stop-color="#1b1b21"/><stop offset="1" stop-color="#09090c"/></linearGradient><linearGradient id="zBlk2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#101014"/><stop offset="0.5" stop-color="#2a2a32"/><stop offset="1" stop-color="#0c0c10"/></linearGradient><linearGradient id="zRib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26262e"/><stop offset="1" stop-color="#0a0a0e"/></linearGradient></defs>`;
const FS = 'stroke="#12090a" stroke-width="7" stroke-linejoin="round"';
const fold = (d, o = 0.13) => `<path d="${d}" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="${o}"/>`;
const shadeF = (d, o = 0.35) => `<path d="${d}" stroke="#000" stroke-width="8" fill="none" stroke-linecap="round" opacity="${o}"/>`;

// ---- lodo (FIT.mud 0..1): manchas, salpicaduras y rayas con degradado ----
const MUDDEFS = `<defs><radialGradient id="zMud" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#8a6236"/><stop offset="0.6" stop-color="#5a3c1e"/><stop offset="1" stop-color="#2e1c0c"/></radialGradient><radialGradient id="zMud2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#4a3018" stop-opacity="0.95"/><stop offset="1" stop-color="#4a3018" stop-opacity="0"/></radialGradient></defs>`;
const mrnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mudBlob = (cx, cy, r, seed, op = 1) => { const n = 9; const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (0.7 + 0.5 * mrnd(seed + i)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85]); }
  let d = `M${f1((pts[0][0] + pts[n - 1][0]) / 2)},${f1((pts[0][1] + pts[n - 1][1]) / 2)}`; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; d += ` Q${f1(p[0])},${f1(p[1])} ${f1((p[0] + q[0]) / 2)},${f1((p[1] + q[1]) / 2)}`; }
  return `<g opacity="${op}"><ellipse cx="${cx}" cy="${cy}" rx="${f1(r * 1.5)}" ry="${f1(r * 1.3)}" fill="url(#zMud2)"/><path d="${d}Z" fill="url(#zMud)"/><path d="M${f1(cx - r * 0.35)},${f1(cy - r * 0.3)} q${f1(r * 0.25)},${f1(-r * 0.2)} ${f1(r * 0.5)},0" stroke="#d8b98a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.4"/></g>`; };
const mudDrip = (x, y, len, w, seed) => `<path d="M${x},${y} q${f1(w * 0.5)},${f1(len * 0.5)} 0,${len} q${f1(-w * 0.5)},${f1(-len * 0.4)} 0,${-len}Z" fill="url(#zMud)" opacity="0.92" stroke="#2e1c0c" stroke-width="1.2"/>`;
const mudSet = (spec, k) => spec.filter(([th]) => th <= k).map(([th, cx, cy, r, seed]) => mudBlob(cx, cy, r * (0.5 + 0.5 * Math.min(1, k)), seed)).join('');
const MUD_TORSO = [[0.05, 470, 690, 38, 1], [0.1, 560, 650, 30, 3], [0.15, 450, 560, 26, 5], [0.2, 575, 720, 34, 7], [0.25, 520, 610, 22, 9], [0.3, 482, 500, 18, 11], [0.35, 566, 540, 20, 13], [0.4, 510, 700, 26, 15]];
const MUD_PELVIS = [[0.05, 470, 760, 44, 21], [0.1, 556, 775, 40, 23], [0.15, 512, 730, 34, 25], [0.25, 430, 730, 30, 27], [0.3, 595, 740, 28, 29]];
export function mudTorso() { const k = FIT.mud; if (!k || k <= 0.01) return ''; return `<g id="mud_t">${mudSet(MUD_TORSO, k)}${k > 0.3 ? mudDrip(470, 700, 30, 12, 1) + mudDrip(562, 690, 24, 10, 2) : ''}</g>`; }
export function mudPelvis() { const k = FIT.mud; if (!k || k <= 0.01) return ''; return `<g id="mud_p">${mudSet(MUD_PELVIS, k)}</g>`; }
const mudLimb = (p0, p1, seed, spots = 4) => { const k = FIT.mud; if (!k || k <= 0.01) return ''; let o = ''; for (let i = 0; i < spots; i++) { const u = 0.25 + 0.65 * mrnd(seed + i), th = 0.1 + i * 0.12; if (th > k) break; const x = p0[0] + (p1[0] - p0[0]) * u + (mrnd(seed + i * 3) - 0.5) * 22, y = p0[1] + (p1[1] - p0[1]) * u; o += mudBlob(f1(x), f1(y), 12 + 16 * mrnd(seed + i * 7), seed + i); } return o; };
export function faceMud(P) { const k = FIT.mud; if (!k || k <= 0.01) return ''; return headWrap(P, `<g>${k > 0.12 ? mudBlob(-76, 52, 8 * Math.min(1, k + 0.3), 31, 0.85) : ''}${k > 0.3 ? mudBlob(66, 74, 6, 33, 0.85) + mudBlob(-30, -140, 9, 35, 0.8) : ''}${k > 0.5 ? mudBlob(124, -20, 8, 37, 0.8) : ''}</g>`); }

// ---- Ropa bonita (Día 21): vestidos/conjuntos con paleta ----
const PALS = { dressA: ['#c2283f', '#8f1529', '#5a0a18'], blazerB: ['#f6ecd9', '#e1cfae', '#b79f78'], haltC: ['#dcc0ff', '#a97ae8', '#6d3fc4'], blouseD: ['#ffffff', '#ece6f4', '#c8bdd8'], gownA: ['#3a3a44', '#17171d', '#07070a'], gownB: ['#f3deb0', '#d9b46a', '#9a7428'], gownC: ['#ffffff', '#ececf2', '#c0c0cc'], gownD: ['#2f4fb8', '#17297a', '#0a1240'], gownE: ['#2a2a30', '#101014', '#050507'] };
const SKIRTD = ['#f3a6c6', '#e07aa4', '#b44577'];
const isNice = () => FIT.on && PALS[FIT.kind];
const fabricFill = () => FIT.on ? (isNice() ? 'url(#zF1)' : 'url(#zBlk)') : 'url(#zSkin)';
const sleeveKind = () => (FIT.on ? (isNice() ? { dressA: 'short', blazerB: 'long', haltC: 'none', blouseD: 'long', gownA: 'none', gownB: 'none', gownC: 'none', gownD: 'none', gownE: 'none' }[FIT.kind] : 'long') : 'none');
const upFill = () => (FIT.on && sleeveKind() !== 'none' ? fabricFill() : 'url(#zSkin)');
const foFill = () => (FIT.on && sleeveKind() === 'long' ? fabricFill() : 'url(#zSkin)');
const legFill = () => (FIT.on && (!isNice() || FIT.kind === 'blazerB') ? fabricFill() : 'url(#zSkin)');
const gradDef = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="0.55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`;

const sandTex = () => { const t = SHOE.tex; if (!t) return ''; const base = '#cfd3dc'; let p = '';
  if (t === 'glitter') p = `<pattern id="zSkC" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${base}"/>${[[3, 4, 1.4], [11, 2, 1], [18, 6, 1.5], [7, 11, 1.1], [15, 13, 1.6], [2, 17, 1.2], [10, 19, 1.4], [19, 20, 1]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#ffffff' : '#8f95a6'}"/>`).join('')}<path d="M5,9 l1,2.4 l2.4,1 l-2.4,1 l-1,2.4 l-1,-2.4 l-2.4,-1 l2.4,-1Z" fill="#fff"/></pattern>`;
  else if (t === 'brushed') p = `<pattern id="zSkC" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${base}"/>${[1.2, 3.4, 5.5, 7.8, 10.2].map((y, i) => `<path d="M0,${y} H12" stroke="${i % 2 ? '#ffffff' : '#8f95a6'}" stroke-width="0.7" opacity="0.65"/>`).join('')}</pattern>`;
  else if (t === 'croc') p = `<pattern id="zSkC" width="22" height="18" patternUnits="userSpaceOnUse"><rect width="22" height="18" fill="#c4c9d3"/><path d="M2,2 H11 Q13,2 13,4 V8 Q13,10 11,10 H4 Q2,10 2,8Z M13,10 H20 Q22,10 22,12 V16 Q22,18 20,18 H15 Q13,18 13,16Z M-9,10 H-2 Q0,10 0,12 V16 Q0,18 -2,18 H-7 Q-9,18 -9,16Z" fill="#aab0bd" stroke="#6f7688" stroke-width="0.9"/><path d="M3.6,3.6 H9 M14.6,11.6 H18.6" stroke="#fff" stroke-width="1" opacity="0.7"/></pattern>`;
  else p = `<pattern id="zSkC" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="28" height="28" fill="#e8ebf1"/><rect y="0" width="28" height="7" fill="#8e95a8"/><rect y="7" width="28" height="3" fill="#ffffff"/><rect y="16" width="28" height="5" fill="#a9afc0"/><rect y="24" width="28" height="2" fill="#ffffff"/></pattern>`;
  return `<defs>${p}</defs>`; };
const shoeDefs = () => sandTex() + (SHOE.sand && !SHOE.tex ? `<defs><linearGradient id="zSkC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${SHOE.sand[0]}"/><stop offset="0.55" stop-color="${SHOE.sand[1]}"/><stop offset="1" stop-color="${SHOE.sand[2]}"/></linearGradient></defs>` : '') + (SHOE.on ? `<defs><linearGradient id="zF3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${(SHOE.pal || SHOEP[SHOE.kind])[0]}"/><stop offset="0.55" stop-color="${(SHOE.pal || SHOEP[SHOE.kind])[1]}"/><stop offset="1" stop-color="${(SHOE.pal || SHOEP[SHOE.kind])[2]}"/></linearGradient></defs>` : '');

const texDefs = () => { if (!FIT.tex) return ''; const t = FIT.tex; let p = '';
  if (t === 'sequin') p = `<pattern id="zTex" width="16" height="13" patternUnits="userSpaceOnUse"><rect width="16" height="13" fill="#0b0b0e"/>${[[8, 6.5], [0, 13], [16, 13], [0, 0], [16, 0]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="8.2" fill="#17171d" stroke="url(#zGq)" stroke-width="1.1"/><path d="M${cx - 5},${cy - 3} Q${cx},${cy - 7} ${cx + 5},${cy - 3}" stroke="url(#zGq)" stroke-width="1.4" fill="none" opacity="0.9"/><circle cx="${cx - 2}" cy="${cy - 2}" r="1.4" fill="#fff0a8" opacity="0.8"/>`).join('')}</pattern>`;
  else if (t === 'brocade') p = `<pattern id="zTex" width="44" height="52" patternUnits="userSpaceOnUse"><rect width="44" height="52" fill="#0d0d11"/><path d="M22,4 C32,14 32,26 22,34 C12,26 12,14 22,4Z" fill="none" stroke="url(#zGq)" stroke-width="2.2"/><path d="M22,10 C27,16 27,24 22,30 C17,24 17,16 22,10Z" fill="url(#zGq)" opacity="0.8"/><path d="M0,34 Q11,26 22,34 Q33,42 44,34" fill="none" stroke="url(#zGq)" stroke-width="1.8"/><circle cx="0" cy="48" r="3" fill="url(#zGq)"/><circle cx="44" cy="48" r="3" fill="url(#zGq)"/><circle cx="22" cy="46" r="2.2" fill="url(#zGq)"/></pattern>`;
  else if (t === 'lurex') p = `<pattern id="zTex" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="9" height="9" fill="#0b0b0e"/><rect x="1" width="1.4" height="9" fill="#e2b23a"/><rect x="5" width="0.8" height="9" fill="#fff0a8" opacity="0.75"/><rect x="7.2" width="0.6" height="9" fill="#b98a22" opacity="0.7"/></pattern>`;
  else p = `<pattern id="zTex" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#0c0c10"/>${[[6, 10, 7], [24, 4, 5], [40, 16, 9], [56, 8, 4], [12, 34, 5], [30, 28, 8], [50, 38, 6], [4, 56, 8], [26, 50, 5], [44, 58, 7], [60, 52, 4]].map(([x, y, r], i) => `<path d="M${x},${y - r} L${x + r * 0.7},${y} L${x + r * 0.2},${y + r} L${x - r * 0.6},${y + r * 0.2}Z" fill="url(#zGq)" opacity="${0.75 + (i % 3) * 0.08}"/>`).join('')}${[[18, 20], [36, 44], [58, 28], [14, 48], [48, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff0a8"/>`).join('')}</pattern>`;
  return `<defs><linearGradient id="zGq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="0.5" stop-color="#e2b23a"/><stop offset="1" stop-color="#8a5e10"/></linearGradient>${p}</defs>`; };
const niceDefs = () => isNice() ? texDefs() + `<defs>${gradDef('zF1', FIT.pal || PALS[FIT.kind])}${gradDef('zF2', SKIRTD)}<linearGradient id="zGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset="0.5" stop-color="#e0b040"/><stop offset="1" stop-color="#9a6a18"/></linearGradient></defs>` : '';
const pleats = (x0, x1, y0, y1, hw0, hw1, n, o = 0.22) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, xa = 512 + (u - 0.5) * 2 * hw0, xb = 512 + (u - 0.5) * 2 * hw1; return `<path d="M${xa.toFixed(1)},${y0} Q${((xa + xb) / 2).toFixed(1)},${(y0 + y1) / 2} ${xb.toFixed(1)},${y1}" stroke="#000" stroke-width="3.5" fill="none" opacity="${o}"/><path d="M${(xa + 6).toFixed(1)},${y0} Q${((xa + xb) / 2 + 6).toFixed(1)},${(y0 + y1) / 2} ${(xb + 8).toFixed(1)},${y1}" stroke="#fff" stroke-width="2.4" fill="none" opacity="0.18"/>`; }).join('');

// Hombro diseñado: manga abullonada (dressA), manga larga con hombro caído (blazer/blusa) o hombro de vestido sin manga (halter): sin "bolas".
function sleeveCap(S, side) { const x = S[0], y = S[1], k = FIT.kind, sg = side === 'L' ? -1 : 1; const OL = '#12090a';
  if (k.startsWith('gown') || k === 'haltC') { return ''; const nx = 512 + (side === 'L' ? -1 : 1) * 38, o = (v) => (x + sg * v).toFixed(1); // hombro humano: trapecio -> deltoides -> brazo
    const d = `M${nx.toFixed(1)},${(y - 36).toFixed(1)} C${(nx + sg * 26).toFixed(1)},${(y - 40).toFixed(1)} ${o(18)},${(y - 46).toFixed(1)} ${o(-4)},${(y - 42).toFixed(1)} C${o(-32)},${(y - 38).toFixed(1)} ${o(-46)},${(y - 8).toFixed(1)} ${o(-42)},${(y + 26).toFixed(1)} L${o(-33)},${(y + 74).toFixed(1)} L${o(30)},${(y + 74).toFixed(1)} C${o(34)},${(y + 40).toFixed(1)} ${(nx - sg * 6).toFixed(1)},${(y + 26).toFixed(1)} ${(nx - sg * 2).toFixed(1)},${(y - 2).toFixed(1)}Z`;
    return `<defs><linearGradient id="dlt${side}" x1="${sg < 0 ? 0 : 1}" y1="0" x2="${sg < 0 ? 1 : 0}" y2="0.25"><stop offset="0" stop-color="#e9c4a3"/><stop offset="0.5" stop-color="#e2b995"/><stop offset="1" stop-color="#e0b794"/></linearGradient></defs><filter id="dlb${side}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><path d="${d}" fill="url(#dlt${side})"/><g filter="url(#dlb${side})"><ellipse cx="${o(-24)}" cy="${(y + 34).toFixed(1)}" rx="9" ry="34" fill="#a8683c" opacity="0.3"/><ellipse cx="${o(-12)}" cy="${(y - 20).toFixed(1)}" rx="20" ry="8" fill="#fff3e4" opacity="0.4"/></g>`; }
  if (k === 'haltCOLD') return `<path d="M${x - 24},${y + 30} C${x - 28},${y} ${x - 12},${y - 20} ${x + 6},${y - 20} C${x + 24},${y - 20} ${x + 30},${y + 6} ${x + 24},${y + 34} Q${x},${y + 42} ${x - 24},${y + 30}Z" fill="url(#zSkin)" opacity="0.0"/>`;
  if (k === 'dressA') return `<g><path d="M${x - 40},${y + 56} C${x - 54},${y + 14} ${x - 38},${y - 32} ${x + 4},${y - 34} C${x + 40},${y - 34} ${x + 54},${y + 2} ${x + 42},${y + 56} Q${x},${y + 70} ${x - 40},${y + 56}Z" fill="url(#zF1)" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M${x - 30},${y - 8} Q${x - 24},${y + 24} ${x - 30},${y + 52} M${x + 4},${y - 18} Q${x + 10},${y + 20} ${x + 4},${y + 60} M${x + 34},${y - 6} Q${x + 36},${y + 24} ${x + 34},${y + 52}" stroke="#000" stroke-width="3" fill="none" opacity="0.22"/><path d="M${x - 28},${y - 16} Q${x - 4},${y - 34} ${x + 22},${y - 22}" stroke="#fff" stroke-width="4" fill="none" opacity="0.28" stroke-linecap="round"/><path d="M${x - 40},${y + 56} Q${x},${y + 70} ${x + 42},${y + 56}" stroke="url(#zGl)" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  return `<g><path d="M${x - 34},${y + 46} C${x - 42},${y + 4} ${x - 24},${y - 26} ${x + 6},${y - 26} C${x + 34},${y - 26} ${x + 44},${y + 6} ${x + 34},${y + 46} Q${x},${y + 54} ${x - 34},${y + 46}Z" fill="${fabricFill()}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M${x - 22},${y - 14} Q${x},${y - 28} ${x + 22},${y - 14}" stroke="#fff" stroke-width="3" fill="none" opacity="0.25" stroke-linecap="round"/></g>`; }

// desvanece la parte alta del brazo para que el hombro se vea integrado "dentro" del vestido
const armFadeDefs = (S, E, side, pass) => { if (!(FIT.on && isNice()) || FIT.kind.startsWith('gown') || FIT.kind === 'haltC') return ''; const id = `${side}_${pass}`;
  return `<defs><radialGradient id="amg_${id}" gradientUnits="userSpaceOnUse" cx="${S[0].toFixed(1)}" cy="${(S[1] - 6).toFixed(1)}" r="${FIT.kind === 'gownE' ? 104 : 84}"><stop offset="0" stop-color="#000"/><stop offset="0.45" stop-color="#2a2a2a"/><stop offset="0.85" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="amf_${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1600" height="2000"><rect x="-200" y="-200" width="1600" height="2000" fill="url(#amg_${id})"/></mask></defs>`; };
function niceTorso(k) { let o = '';
  if (k.startsWith('gown')) { const gl = '<path d="M450,552 Q470,640 462,686" stroke="#fff" stroke-width="3" fill="none" opacity="0.22" stroke-linecap="round"/>';
    if (k === 'gownB') o += `<path d="M444,568 Q500,540 560,572 L576,468 Q594,466 598,490 C604,560 600,640 592,688 Q512,708 432,688 C426,650 428,600 444,568Z" fill="url(#zF1)" ${FS}/><path d="M576,470 Q588,520 574,572" stroke="url(#zGl)" stroke-width="5" fill="none"/>${gl}`;
    else if (k === 'gownC') o += `<path d="M470,478 Q512,500 554,478 L560,480 C592,520 598,600 590,688 Q512,708 434,688 C426,600 432,520 464,480Z" fill="url(#zF1)" ${FS}/><path d="M486,486 Q512,512 538,486" stroke="url(#zGl)" stroke-width="4" fill="none"/>${gl}`;
    else o += `<path d="M432,556 Q472,534 512,562 Q552,534 592,556 C602,604 598,650 592,688 Q512,708 432,688 C426,650 422,604 432,556Z" fill="url(#zF1)" ${FS}/><path d="M440,566 Q474,548 512,572 Q550,548 584,566" stroke="url(#zGl)" stroke-width="3" fill="none" opacity="0.9"/>${gl}<rect x="428" y="680" width="168" height="14" rx="7" fill="url(#zGl)" ${FS}/>`; }
  if (k.startsWith('gown')) return o;
  const sl = 'M440,474 Q476,460 512,470 Q548,460 584,474 C600,486 604,530 598,580 C596,630 592,690 590,722 Q512,732 434,722 C432,690 428,630 426,580 C420,530 424,486 440,474Z';
  if (k === 'dressA') { o += `<path d="M436,488 Q474,470 512,500 Q550,470 588,488 C602,530 600,610 594,680 Q512,704 430,680 C424,610 422,530 436,488Z" fill="url(#zF1)" ${FS}/><path d="M440,500 Q476,484 512,508 Q548,484 584,500" stroke="#fff" stroke-width="3" fill="none" opacity="0.4"/>${fold('M456,520 Q452,600 458,672')}<rect x="426" y="684" width="172" height="20" rx="8" fill="url(#zGl)" ${FS}/><rect x="498" y="680" width="28" height="28" rx="7" fill="url(#zGl)" ${FS}/>`; }
  else if (k === 'haltC') { o += `<path d="M496,462 L528,462 Q562,520 590,562 C598,610 596,650 592,682 Q512,706 432,682 C428,650 426,610 434,562 Q462,520 496,462Z" fill="url(#zF1)" ${FS}/><path d="M498,468 Q512,500 526,468" stroke="#6d3fc4" stroke-width="3" fill="none" opacity="0.7"/>${fold('M470,540 Q462,610 468,676')}<path d="M436,690 Q512,712 592,690" stroke="url(#zGl)" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
  else if (k === 'blouseD') { o += `<path d="${sl}" fill="url(#zF1)" ${FS}/><path d="M486,466 L538,466 L526,520 L498,520Z" fill="#fff" ${FS}/>`; for (const m of [-1, 1]) o += `<path d="M512,500 Q${512 + m * 40},470 ${512 + m * 54},498 Q${512 + m * 40},528 512,502Z" fill="#f3a6c6" ${FS.replace('7', '5')}/>`; o += `<rect x="502" y="490" width="20" height="22" rx="7" fill="#e07aa4" ${FS.replace('7', '4')}/>${[560, 600, 640].map((y) => `<circle cx="512" cy="${y}" r="4" fill="#c8bdd8" stroke="#12090a" stroke-width="2"/>`).join('')}${fold('M458,520 Q452,600 460,700')}<path d="M432,708 Q512,726 592,708" stroke="#f3a6c6" stroke-width="10" fill="none"/>`; }
  else { o += `<path d="${sl}" fill="#ffffff" ${FS}/><path d="M486,470 L538,470 L524,520 L500,520Z" fill="#f4eee4" ${FS.replace('7', '4')}/>`; const bl = 'M440,474 Q470,466 492,476 L506,540 L500,730 Q462,738 434,724 C432,690 428,630 426,580 C420,530 424,486 440,474Z', br = 'M584,474 Q554,466 532,476 L518,540 L524,730 Q562,738 590,724 C592,690 596,630 598,580 C604,530 600,486 584,474Z'; o += `<path d="${bl}" fill="url(#zF1)" ${FS}/><path d="${br}" fill="url(#zF1)" ${FS}/><path d="M492,476 L470,560 L506,540Z M532,476 L554,560 L518,540Z" fill="#fff" opacity="0.55" ${FS.replace('7', '3')}/><circle cx="512" cy="640" r="5" fill="#b79f78" stroke="#12090a" stroke-width="2"/>${fold('M452,520 Q448,600 456,700')}`; }
  return o; }
function niceSkirt(k) {
  if (k === 'gownE') return `<path d="M424,696 Q512,722 600,696 C650,840 706,1050 728,1252 Q610,1280 478,1150 Q400,1090 342,1008 C382,920 408,820 424,696Z" fill="url(#zF1)" ${FS}/><path d="M342,1008 Q400,1090 478,1150 Q610,1280 728,1252" stroke="url(#zGl)" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M440,730 C430,860 396,950 362,1006" stroke="#fff" stroke-width="4" fill="none" opacity="0.14"/><path d="M520,740 C560,900 640,1100 700,1236" stroke="#000" stroke-width="10" fill="none" opacity="0.2"/><rect x="424" y="690" width="176" height="14" rx="7" fill="url(#zGl)" ${FS}/>`;
  if (k === 'gownA' || k === 'gownB') { const hem = 1244; return `<path d="M424,696 Q512,722 600,696 C640,830 632,1010 668,${hem - 40} Q560,${hem + 28} 360,${hem + 16} C384,1180 392,980 424,696Z" fill="url(#zF1)" ${FS}/><path d="M458,930 C470,1100 494,1230 520,${hem + 10} L610,${hem - 6} C616,1160 612,1000 596,860 Q520,900 458,930Z" fill="#000" opacity="0.18"/>${pleats(0, 0, 716, hem, 70, 130, 7, 0.12)}<path d="M432,720 C440,860 420,1060 400,1240" stroke="#fff" stroke-width="5" fill="none" opacity="0.14"/><path d="M360,${hem + 16} Q520,${hem + 30} 668,${hem - 40}" stroke="url(#zGl)" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  if (k === 'gownC') { const hem = 1244; return `<path d="M430,696 Q512,722 594,696 C612,860 606,1100 618,${hem - 8} Q512,${hem + 22} 406,${hem - 8} C418,1100 412,860 430,696Z" fill="url(#zF1)" ${FS}/><path d="M512,716 L512,${hem}" stroke="#000" stroke-width="2" opacity="0.14"/>${fold('M446,720 Q440,1000 432,1240', 0.2)}<rect x="428" y="690" width="168" height="12" rx="6" fill="url(#zGl)" ${FS}/>`; }
  if (k === 'gownD') { const hem = 1256; return `<path d="M424,696 Q512,722 600,696 C660,860 760,1100 800,${hem - 20} Q512,${hem + 70} 224,${hem - 20} C264,1100 364,860 424,696Z" fill="url(#zF1)" ${FS}/>${pleats(0, 0, 716, hem, 80, 250, 11, 0.14)}<path d="M224,${hem - 20} Q512,${hem + 70} 800,${hem - 20}" stroke="url(#zGl)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M440,730 C400,900 330,1100 296,1250" stroke="#fff" stroke-width="5" fill="none" opacity="0.14"/>`; }
  if (k === 'dressA') return `<path d="M424,696 Q512,720 600,696 C634,820 672,1010 698,1160 Q512,1206 326,1160 C352,1010 390,820 424,696Z" fill="url(#zF1)" ${FS}/>${pleats(0, 0, 716, 1170, 76, 186, 9)}<path d="M326,1160 Q512,1206 698,1160" stroke="url(#zGl)" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M432,730 C444,850 420,1000 400,1180" stroke="#fff" stroke-width="5" fill="none" opacity="0.15"/>`;
  if (k === 'haltC') return `<path d="M424,696 Q512,720 600,696 C622,800 642,900 664,990 Q512,1034 360,990 C382,900 402,800 424,696Z" fill="url(#zF1)" ${FS}/>${pleats(0, 0, 716, 1006, 76, 150, 7, 0.18)}<path d="M360,990 Q512,1034 664,990" stroke="url(#zGl)" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (k === 'blouseD') return `<path d="M424,696 Q512,720 600,696 C634,820 662,980 678,1120 Q512,1168 346,1120 C362,980 390,820 424,696Z" fill="url(#zF2)" ${FS}/>${pleats(0, 0, 716, 1136, 76, 166, 12, 0.3)}<rect x="424" y="690" width="176" height="22" rx="9" fill="#e07aa4" ${FS}/>`;
  return `<path d="M${512 - 100},698 Q512,720 ${512 + 100},698 L${512 + 106},796 Q512,822 ${512 - 106},796Z" fill="url(#zF1)" ${FS}/>`; }
export function fitTorso(P) { const k = FIT.kind; let o = ''; if (isNice()) return `<g id="fit_torso">${niceDefs()}${FIT.tex ? niceTorso(k).split('url(#zF1)').join('url(#zTex)') : niceTorso(k)}${sleeveCap(SK.shoulderL, 'L')}${sleeveCap(SK.shoulderR, 'R')}</g>`;
  const body = 'M438,472 Q474,456 512,466 Q550,456 586,472 C606,482 612,520 610,580 C612,640 606,700 600,730 Q512,742 424,730 C418,700 412,640 414,580 C412,520 418,482 438,472Z';
  const slim = 'M440,472 Q476,458 512,468 Q548,458 584,472 C600,484 604,530 598,580 C596,630 592,690 590,722 Q512,732 434,722 C432,690 428,630 426,580 C420,530 424,484 440,472Z';
  if (k === 'hoodie') {
    o += `<path d="${body}" fill="url(#zBlk)" ${FS}/><path d="M452,462 Q512,528 572,462 Q566,436 512,432 Q458,436 452,462Z" fill="url(#zBlk2)" ${FS}/><path d="M478,470 Q512,498 546,470" stroke="#000" stroke-width="10" fill="none" opacity="0.5"/>`;
    o += `<path d="M452,640 Q512,664 572,640 L592,716 Q512,732 432,716Z" fill="url(#zBlk2)" ${FS}/><path d="M492,652 L486,700 M532,652 L538,700" stroke="#000" stroke-width="3" opacity="0.4"/>`;
    o += `<path d="M498,488 L492,566 M526,488 L532,566" stroke="#d9d9e0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="492" cy="570" r="5" fill="#9a9aa6"/><circle cx="532" cy="570" r="5" fill="#9a9aa6"/>`;
    o += `<rect x="420" y="722" width="184" height="22" rx="10" fill="url(#zRib)" ${FS}/>${fold('M440,520 Q450,580 446,640')}${fold('M580,520 Q574,580 580,640', 0.1)}${shadeF('M430,560 Q424,640 430,716')}`;
  } else if (k === 'bomber') {
    o += `<path d="${body}" fill="url(#zBlk)" ${FS}/><rect x="430" y="716" width="164" height="28" rx="12" fill="url(#zRib)" ${FS}/><path d="M452,466 Q512,488 572,466 L566,444 Q512,430 458,444Z" fill="url(#zRib)" ${FS}/>`;
    o += `<path d="M512,486 L512,718" stroke="#c9ccd6" stroke-width="5"/><path d="M512,486 L512,718" stroke="#000" stroke-width="2" stroke-dasharray="3 4" opacity="0.6"/><rect x="505" y="484" width="14" height="18" rx="4" fill="#c9ccd6" stroke="#12090a" stroke-width="3"/>`;
    o += `<path d="M452,660 L480,700 M572,660 L544,700" stroke="#000" stroke-width="5" opacity="0.5"/>${fold('M436,520 Q446,590 444,650')}${fold('M588,520 Q580,590 584,650', 0.1)}${shadeF('M432,560 Q426,640 432,712')}`;
  } else if (k === 'sport') {
    o += `<path d="${slim}" fill="url(#zBlk)" ${FS}/><path d="M470,470 Q512,496 554,470 L552,440 Q512,432 472,440Z" fill="url(#zRib)" ${FS}/>`;
    o += `<path d="M434,520 C428,600 436,680 438,724 M590,520 C596,600 588,680 586,724" stroke="#cfd2dc" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/><path d="M512,500 L512,716" stroke="#000" stroke-width="2" opacity="0.35"/>`;
    o += `<rect x="430" y="716" width="164" height="22" rx="10" fill="url(#zRib)" ${FS}/>${fold('M460,520 Q470,600 466,690', 0.12)}${shadeF('M432,560 Q428,640 434,712', 0.3)}`;
  } else { // chaleco acolchado sobre playera manga larga
    o += `<path d="${slim}" fill="#16161b" ${FS}/><path d="M468,470 Q512,500 556,470 L552,440 Q512,432 472,440Z" fill="#101014" ${FS}/>`;
    const vest = 'M440,472 Q470,462 490,474 L500,520 L496,726 Q460,734 434,722 C432,690 428,630 426,580 C420,530 424,486 440,472Z';
    const vestR = 'M584,472 Q554,462 534,474 L524,520 L528,726 Q564,734 590,722 C592,690 596,630 598,580 C604,530 600,486 584,472Z';
    o += `<path d="${vest}" fill="url(#zBlk)" ${FS}/><path d="${vestR}" fill="url(#zBlk)" ${FS}/>`;
    for (const y of [520, 560, 600, 640, 680]) o += `<path d="M430,${y} Q466,${y + 8} 498,${y}" stroke="#000" stroke-width="3" fill="none" opacity="0.5"/><path d="M526,${y} Q560,${y + 8} 594,${y}" stroke="#000" stroke-width="3" fill="none" opacity="0.5"/>${fold('M432,' + (y - 4) + ' Q466,' + (y + 4) + ' 496,' + (y - 4), 0.1)}`;
    o += `<path d="M498,500 L498,726 M526,500 L526,726" stroke="#c9ccd6" stroke-width="3" opacity="0.7"/>`;
  }
  return `<g id="fit_torso">${o}${mudTorso()}</g>`; }
export function fitPelvis(P) { const k = FIT.kind; const w = k === 'bomber' ? 92 : 86; if (isNice()) return `<g id="fit_pelvis">${niceDefs()}${k === 'blazerB' ? niceSkirt(k) : ''}</g>`;
  let o = `<path d="M${512 - w - 8},698 Q512,718 ${512 + w + 8},698 L${512 + w + 14},796 Q512,822 ${512 - w - 14},796Z" fill="url(#zBlk)" ${FS}/>`;
  o += `<path d="M436,712 Q512,730 590,712" stroke="#000" stroke-width="5" fill="none" opacity="0.5"/>${k === 'sport' ? '<path d="M512,712 L512,800" stroke="#000" stroke-width="2" opacity="0.35"/>' : ''}`;
  return `<g id="fit_pelvis">${o}${mudPelvis()}</g>`; }
const fitLegX = (side, H, K, A, pass) => { if (!FIT.on || pass !== 'f' || isNice()) return ''; const sg = side === 'L' ? -1 : 1; let o = '';
  const mx = (H[0] + K[0]) / 2, my = (H[1] + K[1]) / 2;
  if (FIT.kind === 'bomber') { o += `<rect x="${mx - 20 + sg * 6}" y="${my - 14}" width="40" height="50" rx="7" fill="url(#zBlk2)" ${FS.replace('7', '5')}/><path d="M${mx - 20 + sg * 6},${my + 2} H${mx + 20 + sg * 6}" stroke="#000" stroke-width="3" opacity="0.5"/>${fold(`M${mx - 14 + sg * 6},${my - 8} H${mx + 14 + sg * 6}`)}`; }
  if (FIT.kind === 'sport') { o += `<path d="M${H[0] + sg * 24},${H[1] + 20} L${K[0] + sg * 18},${K[1]} L${A[0] + sg * 12},${A[1] - 20}" stroke="#cfd2dc" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/><rect x="${A[0] - 26}" y="${A[1] - 30}" width="52" height="22" rx="9" fill="url(#zRib)" ${FS.replace('7', '4')}/>`; }
  o += fold(`M${mx - 8},${my - 30} L${mx - 8},${my + 30}`, 0.1); o += mudLimb(H, K, side === 'L' ? 41 : 57, 3);
  return o; };
export const ALLDEFS = DEFS + oldDefs('e3d') + FITDEFS + MUDDEFS;

// ---- Piel más clara (cuidado de la piel): mezcla los tonos de piel conocidos hacia un tono cálido claro ----
export const SKINL = { k: 0, target: '#f7dcc4' };
const SKINHEX = ['#c98a5a', '#9a5a32', '#5e2f15', '#b87648', '#8a4e2b', '#4f2711', '#d89a68', '#cc7f4a', '#be7143', '#a45f36', '#d9a074', '#b9774e', '#8f4f2b', '#f0b080', '#e0a584', '#a8683c', '#f6c39a', '#7d4524', '#b8856a', '#7a3b1c', '#6a3418', '#5a2a18', '#a1613a', '#c95f12', '#a96a42'];
const mixHex = (a, b, k) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export function skinLight(svg) { if (!SKINL.k) return svg; for (const h of SKINHEX) { const dark = (parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16)) / 3 < 90; svg = svg.split(h).join(mixHex(h, SKINL.target, SKINL.k * (dark ? 0.7 : 1))); } return svg; }
export const PART_FNS = { hair_back: hairBack, hair_front: hairFront, head: part_head, neck: part_neck, torso_chest: part_chest, corset: part_corset, midriff: part_midriff, necklace: part_necklace, skirt_back: part_skirt_back, slit_inner: part_slit_inner, skirt_panel_left: part_skirt_panel, skirt_ruffle: part_skirt_ruffle, skirt_rosette: part_rosette, waistband: part_waistband, legs, arms };
export function hipsT(P) { return `${mv(P.hips.x, P.hips.y)} ${rot(P.hips.rot, SK.hips)}`; }
export function chestT(P) { const b = P.chest.breath; return `${rot(P.chest.rot, SK.chest)} translate(512,640) scale(${f1((1 + 0.006 * b) * 1000) / 1000},${f1((1 + 0.012 * b) * 1000) / 1000}) translate(-512,-640)`; }
// ---- Estilo de contorno (diseño nuevo): grosor, color, sin contorno o "sticker" con borde blanco ----
export const OUTLN = { k: 1, col: null, none: false, sticker: false };
const OUTCOLS = ['#140806', '#12090a', '#2a0d08', '#0c0709', '#1a0f0b'];
function styleOutline(svg) { if (OUTLN.k === 1 && !OUTLN.col && !OUTLN.none && !OUTLN.sticker) return svg;
  let out = svg.replace(/<[^>]*>/g, (tag) => { if (!OUTCOLS.some((c) => tag.includes(c))) return tag; let t = tag;
    if (OUTLN.none) { t = t.replace(/stroke="#[0-9a-fA-F]{6}"/g, (m) => OUTCOLS.some((c) => m.includes(c)) ? 'stroke="none"' : m).replace(/fill="#[0-9a-fA-F]{6}"/g, (m) => OUTCOLS.some((c) => m.includes(c)) ? 'fill="none"' : m); return t; }
    t = t.replace(/stroke-width="([0-9.]+)"/g, (m, w) => `stroke-width="${(parseFloat(w) * OUTLN.k).toFixed(2)}"`);
    if (OUTLN.col) for (const c of OUTCOLS) t = t.split(c).join(OUTLN.col);
    return t; });
  if (OUTLN.sticker) out = `<defs><filter id="stk" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/><feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#stk)">${out}</g>`;
  return out; }
export function renderCharacter(P) { return styleOutline(renderCharacterRaw(P)); }
function renderCharacterRaw(P) {
  const HT = hipsT(P), CT = chestT(P);
  if (FIT.on && P.hairOv && P.hairOv.over) return `<g id="lazy2d">${shoeDefs()}
  <g transform="${HT}">${legs(P)}${fitPelvis(P)}${isNice() && FIT.kind !== 'blazerB' ? niceDefs() + hw(FIT.tex ? niceSkirt(FIT.kind).split('url(#zF1)').join('url(#zTex)') : niceSkirt(FIT.kind)) : ''}</g>
  <g transform="${HT} ${CT}">${part_neck(P)}${headBack(P)}${isNice() ? tw(part_chest(P)) : ''}${tw(fitTorso(P))}${arms(P)}${headFront(P)}${faceMud(P)}</g></g>`;
  if (FIT.on) return `<g id="lazy2d">${shoeDefs()}
  <g transform="${HT}">${legs(P)}${fitPelvis(P)}${isNice() && FIT.kind !== 'blazerB' ? niceDefs() + hw(FIT.tex ? niceSkirt(FIT.kind).split('url(#zF1)').join('url(#zTex)') : niceSkirt(FIT.kind)) : ''}</g>
  <g transform="${HT} ${CT}">${part_neck(P)}${headBack(P)}${isNice() ? tw(part_chest(P)) : ''}${tw(fitTorso(P))}${isNice() && (FIT.kind === 'dressA' || FIT.kind === 'haltC') ? part_necklace(P) : ''}${headFront(P)}${faceMud(P)}</g>
  <g transform="${HT} ${CT}">${arms(P)}</g></g>`;
  return `<g id="lazy2d">${shoeDefs()}
  <g transform="${HT}">${part_skirt_back(P)}${part_slit_inner(P)}${legs(P)}${part_skirt_panel(P)}${part_skirt_ruffle(P)}${part_rosette(P)}${part_midriff(P)}${part_waistband(P)}</g>
  <g transform="${HT} ${CT}">${part_neck(P)}${headBack(P)}${part_chest(P)}${part_corset(P)}${part_necklace(P)}${headFront(P)}</g>
  <g transform="${HT} ${CT}">${arms(P)}</g></g>`;
}
export function svgDoc(inner, w = 1024, h = 1536, vb = null) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb || `0 0 1024 1536`}">${ALLDEFS}${inner}</svg>`; }
