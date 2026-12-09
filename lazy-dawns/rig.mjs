// Rig de Lazy Dawns: personaje articulado (cuello, hombros, codos, muñecas con IK), cara con parpadeo,
// miradas, cejas, boca por visemas, mejillas/pliegues (pomulos, mandibula) y respiracion.
import { hand, foot } from './lazy_lib.mjs';
import { hdDefs, hdBack, hdTop, hdFront } from './hair_hd.mjs';
import { lacioBack, lacioTop, bobBack, bobTop, isBob } from './hair_lacio.mjs';
import { hairDefs, hairCurly, hairBehind, hairTop, hairCurtains, hairRinglets, HAIR_DEFAULT } from './hair.mjs';

const OUT = '#12090a';
const O8 = `stroke="${OUT}" stroke-width="8" stroke-linejoin="round"`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
let SHIRT = 'url(#shirt)';
const SKIN = 'url(#skin)', SKINB = 'url(#skinB)', HAIR = 'url(#hair)'; let PANTS = 'url(#pants)'; let GYM = null; let SLIM = 0; let LOOSE = 0; let FACEW = 0; let BODYW = 0; let FEM = 0; let SKINT = null; let BT = null; let AST = null; let SHT = null; let NST = null; let RED = false;
let LID = '#a1613a';

// ---------- IK de 2 huesos (hombro -> codo -> mano) ----------
const L1 = 165, L2 = 145;
export function setSlim(v) { SLIM = v; }
export function solveArm(side, target) {
  const S = { x: side * 296 * Math.max(0.46, 1 - 0.115 * SLIM), y: (SHT ? 22 : 58) };
  let dx = target.x - S.x, dy = target.y - S.y;
  let d = Math.hypot(dx, dy); const dmax = L1 + L2 - 2, dmin = Math.abs(L1 - L2) + 2;
  const dc = clamp(d, dmin, dmax); if (d > 0) { dx *= dc / d; dy *= dc / d; } d = dc;
  const base = Math.atan2(dy, dx);
  const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const cands = [base + A, base - A].map((a) => ({ a, ex: S.x + L1 * Math.cos(a) }));
  // el codo se dobla hacia afuera del cuerpo
  const pick = side < 0 ? (cands[0].ex < cands[1].ex ? cands[0] : cands[1]) : (cands[0].ex > cands[1].ex ? cands[0] : cands[1]);
  const a1 = pick.a; const ex = S.x + L1 * Math.cos(a1), ey = S.y + L1 * Math.sin(a1);
  const a2 = Math.atan2(S.y + dy - ey, S.x + dx - ex);
  const deg = (r) => (r * 180) / Math.PI;
  return { S, rot1: deg(a1) - 90, rot2: deg(a2) - deg(a1) };
}

// ---------- cara ----------
function eyeSvg(x, open, blink, squint, gx, gy, tear, tearT, side, mk) {
  mk = mk || {}; const o = clamp(open * (1 - blink), 0, 1.25);
  const c = 1 - Math.min(o, 1);                 // 0 abierto .. 1 cerrado
  const yu = -44 + c * 50;                      // borde del parpado superior
  const yl = 46 - squint * 26 - c * 8;          // borde del parpado inferior
  const ix = gx * 13, iy = gy * 10 + 4;
  const dir = -side;                             // +1 si la esquina externa esta hacia +x
  const tearDrop = tear > 0.5 ? `<path d="M${side * 22},${yl + ((tearT * 0.9) % 1) * 70} q7,12 0,20 q-7,-8 0,-20Z" fill="#bfe9ff" stroke="#fff" stroke-width="2" opacity="${clamp((tear - 0.5) * 3)}"/>` : '';
  const col = mk.cols || {}; const lsh = clamp(mk.lash ?? 0.35), sh = clamp(mk.shadow || 0), lift = mk.lift ? 1 : 0, cut = mk.cut ? 1 : 0;
  // borde real del parpado superior sobre el globo (x local, 0 = centro): el mayor entre el arco del ojo y la linea del parpado
  const arcY = (xx) => -40 * Math.sqrt(Math.max(0, 1 - (xx / 36) * (xx / 36)));
  const lidY = (xx) => yu + lerp(-16, 8, c) * 0.5 * (1 - (xx / 46) * (xx / 46));
  const edge = (u) => { const xx = clamp(u, -0.97, 0.97) * 36; return Math.max(arcY(xx), lidY(xx)); };   // u: -1 interno .. +1 externo
  const PX = (u) => (dir * clamp(u, -0.97, 0.97) * 36);
  const f1 = (n) => n.toFixed(1);
  const swp = (id, s) => { const x0 = -dir * 58, x1 = x0 + dir * 124 * clamp(s); return `<clipPath id="${id}${side}"><rect x="${Math.min(x0, x1).toFixed(1)}" y="-130" width="${(Math.abs(x1 - x0) + 0.01).toFixed(1)}" height="230"/></clipPath>`; };
  const gid = 'es' + side + ((col.shadow || ['a', 'b', 'c']).join('')).replace(/[^0-9a-f]/gi, '');
  // ---- sombra de parpado ----
  let shadow = '';
  if (sh > 0.02 && c < 0.85) { const sc = col.shadow || ['#8a4b1e', '#e0a84a', '#f6d98a'];
    const hgt = (u) => (11 + 9 * lift) * Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 1) / 2) * 0.9 + 0.08)) + 5 + 4 * Math.max(0, u);   // alto del pliegue
    const bot = [], top = []; for (let i = 0; i <= 20; i++) { const u = -0.95 + (i / 20) * 2.0; bot.push(`${f1(PX(u) + dir * (u > 0.7 ? (u - 0.7) * 14 : 0))},${f1(edge(u) + 1)}`); top.push(`${f1(PX(u) + dir * (u > 0.6 ? (u - 0.6) * 26 : 0))},${f1(edge(u) - hgt(u) * (u > 0.75 ? 1.15 : 1))}`); }
    const poly = 'M' + bot.join(' L') + ' L' + top.slice().reverse().join(' L') + 'Z';
    const wedge = `M${f1(dir * 8)},${f1(edge(0.2) - 2)} L${f1(dir * 50)},${f1(edge(1) - 28 - 6 * lift)} L${f1(dir * 46)},${f1(edge(1) + 4)} L${f1(dir * 22)},${f1(edge(0.6) + 1)}Z`;
    shadow = `<defs>${swp("sw", mk[side > 0 ? "swL" : "swR"] ?? 1)}<linearGradient id="${gid}" x1="${dir > 0 ? 0 : 1}" y1="0" x2="${dir > 0 ? 1 : 0}" y2="0"><stop offset="0" stop-color="${sc[2]}"/><stop offset="0.5" stop-color="${sc[1]}"/><stop offset="1" stop-color="${sc[0]}"/></linearGradient><filter id="eb" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="eb2" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="4.5"/></filter></defs>
      <g clip-path="url(#sw${side})" opacity="${0.95 * sh}"><path d="${poly}" fill="url(#${gid})" filter="url(#eb)"/><path d="${wedge}" fill="${sc[0]}" opacity="${0.6 + 0.25 * cut}" filter="url(#eb2)"/>
      <path d="M${top.slice(2, 19).join(' L')}" stroke="${sc[0]}" stroke-width="${cut ? 4 : 6}" fill="none" stroke-linecap="round" opacity="${cut ? 0.95 : 0.3}" ${cut ? '' : 'filter="url(#eb)"'}/>
      <ellipse cx="${f1(-dir * 24)}" cy="${f1(edge(-0.75) - 4)}" rx="9" ry="4.5" fill="${col.inner || '#fff6cf'}" opacity="0.95" filter="url(#eb)"/>
      <ellipse cx="${f1(dir * 4)}" cy="${f1(edge(0) - 8)}" rx="15" ry="4" fill="${sc[2]}" opacity="0.55" filter="url(#eb)"/></g>
      ${clamp(mk.sparkle || 0) > 0.02 ? [...Array(9)].map((_, i) => { const u = -0.5 + i * 0.13; return `<circle cx="${f1(PX(u))}" cy="${f1(edge(u) - 6 - (i % 3) * 4)}" r="${1.2 + (i % 3) * 0.7}" fill="#fff" opacity="${0.9 * mk.sparkle}"/>`; }).join('') + `<circle cx="${f1(-dir * 25)}" cy="${f1(edge(-0.8) - 3)}" r="3.6" fill="${col.gem || '#fff'}" stroke="#fff" stroke-width="1.2"/>` : ''}`; }
  EYEX._gl = '';
  if (EYEX.corner && sh > 0.02 && c < 0.85) { const sc2 = col.shadow || ['#8a4b1e', '#e0a84a', '#f6d98a']; const SA = [], SB = []; for (let i = 0; i <= 22; i++) { const t = i / 22, q = almondPt(dir, t, true), hh = (EYEX.shH || 1) * (26 + 22 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.03)) + 16 * t); SA.push(`${f1(q.x)},${f1(q.y)}`); SB.push(`${f1(q.x + q.nx * hh + dir * t * 7)},${f1(q.y + q.ny * hh)}`); }
    const poly = 'M' + SA.join(' L') + ' L' + SB.slice().reverse().join(' L') + 'Z'; const gc = 'esc' + side; const qo = almondPt(dir, 0.82, true), qi = almondPt(dir, 0.1, true);
    shadow = `<defs><linearGradient id="${gc}" x1="${dir > 0 ? 0 : 1}" y1="0" x2="${dir > 0 ? 1 : 0}" y2="0"><stop offset="0" stop-color="${sc2[2]}"/><stop offset="0.5" stop-color="${sc2[1]}"/><stop offset="1" stop-color="${sc2[0]}"/></linearGradient></defs><path d="${poly}" fill="url(#${gc})" opacity="${sh}"/><ellipse cx="${f1(qo.x + qo.nx * 12 + dir * 8)}" cy="${f1(qo.y + qo.ny * 12)}" rx="16" ry="12" fill="${sc2[0]}" opacity="${0.55 * sh}"/><ellipse cx="${f1(qi.x + qi.nx * 8)}" cy="${f1(qi.y + qi.ny * 8)}" rx="10" ry="6" fill="${col.inner || '#fff6cf'}" opacity="${0.8 * sh}"/>`; }
  if (EYEX.glit && shadow) { let gp = ''; const GC = EYEX.glitCol || ['#fff2c4', '#ffffff', '#f6c870']; for (let i = 0; i < 80; i++) { const u = -0.85 + (i / 79) * 1.75, rr = (n) => { const sd = Math.sin((i + 1) * n * 12.9 + side) * 43758.5; return sd - Math.floor(sd); }; const qg = EYEX.corner ? almondPt(dir, 0.05 + (i / 79) * 0.9, true) : null, og = 6 + rr(2.1) * 34; gp += `<circle cx="${EYEX.corner ? f1(qg.x + qg.nx * og) : f1(PX(u) + (rr(1.3) - 0.5) * 5)}" cy="${EYEX.corner ? f1(qg.y + qg.ny * og) : f1(edge(u) - 3 - rr(2.1) * 15)}" r="${(1.1 + rr(3.3) * 2.2).toFixed(1)}" fill="${GC[i % 3]}" opacity="${(0.55 + rr(4.1) * 0.45).toFixed(2)}"/>`; } if (EYEX.corner) for (let k = 0; k < 7; k++) { const qg = almondPt(dir, 0.12 + k * 0.12, true), og = 12 + (k % 3) * 10, gx = qg.x + qg.nx * og, gy = qg.y + qg.ny * og, z = 5 + (k % 3) * 1.8; gp += `<path d="M${f1(gx)},${f1(gy - z)} Q${f1(gx + 0.6)},${f1(gy - 0.6)} ${f1(gx + z)},${f1(gy)} Q${f1(gx + 0.6)},${f1(gy + 0.6)} ${f1(gx)},${f1(gy + z)} Q${f1(gx - 0.6)},${f1(gy + 0.6)} ${f1(gx - z)},${f1(gy)} Q${f1(gx - 0.6)},${f1(gy - 0.6)} ${f1(gx)},${f1(gy - z)}Z" fill="#fff" opacity="0.95"/>`; } EYEX._gl = `<g>${gp}</g>`; }
  if (EYEX.corner && shadow) shadow = fadeWrap(shadow, dir, side, EYEX._gl || '');
  // ---- linea de pestanas / delineado: engrosa hacia la esquina externa y termina en ala ----
  const lnk = clamp(mk.liner || 0) * ((side > 0 ? mk.linerL : mk.linerR) ?? 1), lc = col.liner || '#0f0708';
  const th = ((EYEX.thick ?? mk.thick) || 4) * 0.8, wing = (mk.wing ?? 0.8) * (lnk > 0.02 ? 1 : 0);
  let liner = '';
  if (c < 0.9) { const up = [], dn = []; for (let i = 0; i <= 16; i++) { const u = -0.96 + (i / 16) * 1.96, t = (u + 1) / 2, w = 2.2 + (lnk > 0.02 ? th * Math.pow(t, 1.5) : 1.2 * t); up.push(`${f1(PX(u))},${f1(edge(u) - w * 0.7)}`); dn.push(`${f1(PX(u))},${f1(edge(u) + w * 0.35)}`); }
    const ex = PX(1.0), ey = edge(1.0);
    const tipX = ex + dir * (10 + 26 * wing), tipY = ey - (4 + 15 * wing) - 2;
    const wingP = wing > 0.05 ? ` Q${f1(ex + dir * (6 + 10 * wing))},${f1(ey - 2 - 4 * wing)} ${f1(tipX)},${f1(tipY)} Q${f1(ex + dir * (8 + 8 * wing))},${f1(ey + 1)} ${dn[dn.length - 1]}` : ` L${dn[dn.length - 1]}`;
    liner = `<defs>${swp('lw', mk[side > 0 ? 'lsL' : 'lsR'] ?? 1)}</defs><g clip-path="url(#lw${side})"><path d="M${up.join(' L')}${wingP} L${dn.slice(0, -1).reverse().join(' L')}Z" fill="${lc}"/></g>`; }
  // ---- pestanas superiores: curvas, afiladas, de afuera hacia adentro mas largas; salen del borde del parpado ----
  let lashes = '';
  if (c < 0.75) { const n = Math.round(5 + 3 * lsh), Lmax = 12 + 20 * lsh;
    for (let i = 0; i < n; i++) { const k = i / (n - 1), u = 0.05 + k * 0.92;           // 0 centro .. 1 esquina externa
      const rx = PX(u), ry = edge(u) - 0.5;
      const len = Lmax * (0.6 + 0.5 * k) * (1 - c);
      const rot = (10 + 62 * Math.pow(k, 0.8)) * Math.PI / 180;                       // inclinacion hacia afuera
      const dx = dir * Math.sin(rot), dy = -Math.cos(rot);
      const mx = rx + dx * len * 0.5 - dir * 1.5, my = ry + dy * len * 0.5;           // curva: sale recta y remata hacia afuera/arriba
      const tx = rx + dx * len + dir * len * 0.22, ty = ry + dy * len * 0.85 - 3;
      const w = 3.6 + 1.6 * lsh;
      lashes += `<path d="M${f1(rx - dir * w * 0.6)},${f1(ry + 2)} Q${f1(mx - dir * w * 0.3)},${f1(my)} ${f1(tx)},${f1(ty)} Q${f1(mx + dir * w * 0.9)},${f1(my + 1)} ${f1(rx + dir * w * 0.6)},${f1(ry + 2)}Z" fill="#0b0506"/>`; } }
  if (LASHX.style && c < 0.9) lashes = dir > 0 ? postizas(LASHX.style, dir, PX, edge, c, yl) : `<g transform="scale(-1,1)">${postizas(LASHX.style, 1, (u) => -PX(u), edge, c, yl)}</g>`;
  if (EYEX.corner && c < 0.9) { const pts = []; for (let i = 0; i <= 14; i++) { const q = almondPt(dir, i / 14, true); pts.push(`${f1x(q.x)},${f1x(q.y)}`); } const O = almondPt(dir, 1, true); const wing = (mk.wing ?? 0.8); liner = `<path d="M${pts.join(' L')} L${f1x(O.x + dir * (14 + 12 * wing))},${f1x(O.y - 7 - 7 * wing)}" fill="none" stroke="${lc}" stroke-width="${f1x(2.4 + th * 0.16)}" stroke-linecap="round" stroke-linejoin="round"/>`
    if (EYEX.inn) { const N = EYEX.inn, I = almondPt(dir, 0, true), w = N.w || 4, L = N.len, T = { x: I.x - dir * L, y: I.y + (N.dy || 0) }, up = [], lo = [];
      for (let i = 0; i <= 6; i++) { const t = (i / 6) * (N.reach || 0.3), q = almondPt(dir, t, true); up.push([q.x + q.nx * w * 0.35 * (1 - i / 6), q.y + q.ny * w * 0.6 * (1 - i / 6)]); const r = almondPt(dir, t, false); lo.push([r.x, r.y + 0.6]); }
      const P = (a) => `${f1x(a[0])},${f1x(a[1])}`, c1 = [I.x - dir * L * 0.55, I.y - w * 0.9 + (N.dy || 0) * 0.3], c2 = [I.x - dir * L * 0.5, I.y + w * (N.lowK || 0.5) + (N.dy || 0) * 0.5];
      liner += `<defs><linearGradient id="in${side}" x1="${dir > 0 ? 1 : 0}" y1="0" x2="${dir > 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="${lc}"/><stop offset="0.7" stop-color="${lc}"/><stop offset="1" stop-color="${N.tipCol || lc}"/></linearGradient></defs><path d="M${up.map(P).join(' L')} L${P([I.x, I.y - 1])} Q${P(c1)} ${P([T.x, T.y])} Q${P(c2)} ${P(lo[lo.length - 1])} L${lo.slice(0, -1).reverse().map(P).join(' L')} L${P([I.x, I.y + 1])}Z" fill="url(#in${side})" stroke="${lc}" stroke-width="0.8" stroke-linejoin="round"/>` + (N.gel ? `<path d="M${P([I.x - dir * L * 0.1, I.y - w * 0.3])} Q${P([I.x - dir * L * 0.45, I.y - w * 0.5 + (N.dy || 0) * 0.2])} ${P([T.x + dir * L * 0.2, T.y - 0.5])}" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.3" fill="none" stroke-linecap="round"/>` : ''); } }
  return `<g transform="translate(${f1x(x + Math.sign(x) * EYEX.dx)},${-6 + EYEX.dy}) rotate(${EYEX.tilt * side}) scale(${EYEX.sx},${EYEX.sy})">
    ${shadow}
    ${EYEX.corner ? `<clipPath id="eyeClip${side}"><path d="${almond(dir)}"/></clipPath><path d="${almond(dir)}" fill="#fff"/>` : '<ellipse rx="36" ry="40" fill="#fff"/>'}
    <g clip-path="url(#${EYEX.corner ? 'eyeClip' + side : 'eyeClip'})">
      <ellipse rx="36" ry="40" fill="#000" opacity="0.08" cy="14"/>
      ${EYEX.tex ? irisTex(ix, iy, gx, side) : `<g transform="translate(${ix},${iy}) scale(${1 - Math.abs(gx) * 0.12},1)"><circle r="22" fill="url(#eye)"/><circle r="11" fill="#0a0503"/><circle cx="8" cy="-9" r="7" fill="#fff"/><circle cx="-6" cy="10" r="3.5" fill="#fff" opacity="0.8"/></g>`}
      ${EYEX.corner ? `<ellipse cx="${-dir * 34}" cy="8" rx="6" ry="4.5" fill="#e99a92" opacity="0.8"/>` : ''}
      ${tear > 0.2 ? `<ellipse cx="0" cy="${yl - 2}" rx="34" ry="${4 + tear * 5}" fill="#dff3ff" opacity="${0.35 + tear * 0.4}"/>` : ''}
      <path d="M-46,-62 L46,-62 L46,${yu} Q0,${yu + lerp(-16, 8, c)} -46,${yu}Z" fill="${LID}"/>
      ${sh > 0.02 ? `<path d="M-46,-62 L46,-62 L46,${yu} Q0,${yu + lerp(-16, 8, c)} -46,${yu}Z" fill="${(col.shadow || ['#8a4b1e', '#e0a84a'])[1]}" opacity="${0.8 * sh * Math.min(1, c * 2) * clamp(mk[side > 0 ? 'swL' : 'swR'] ?? 1)}"/>` : ''}
      <path d="M-46,70 L-46,${yl} Q0,${yl + 10} 46,${yl} L46,70Z" fill="${LID}"/>
    </g>
    ${EYEX.corner ? `<path d="${almond(dir)}" fill="none" stroke="${OUT}" stroke-width="${c < 0.5 ? 3 : 4.5}" stroke-linejoin="round"/>` : `<ellipse rx="36" ry="40" fill="none" stroke="${OUT}" stroke-width="${c < 0.5 ? 4.5 : 7}"/>`}
    ${liner}${lashes}${tearDrop}${EYEX.side ? sideSparkles(dir, side) : ''}
  </g>`;
}
function browSvg(side, r, i, k = 0, shortF = 0) {
  const dy = -r * 24, th = lerp(22, 13, k);
  let o = { x: side * 132, y: -58 + dy + i * 12 + 8 * k };
  const a = { x: side * lerp(70, 86, k), y: -108 - 20 * k + dy - i * 6 };
  const n = { x: side * lerp(6, 46, k), y: -62 + dy - i * 28 + 4 * k };
  if (shortF > 0) o = { x: o.x + (a.x - o.x) * shortF * 0.7, y: o.y + (a.y - o.y) * shortF * 0.7 };
  if (BROWX.style) return browModernSvg(side, o, a, n, BROWX.style);
  const stray = k < 0.7 ? [0.2, 0.45, 0.7].map((u, j) => `<path d="M${lerp(o.x, a.x, u)},${lerp(o.y, a.y, u) - 14} l${side * (3 + j)},-${12 + j * 3}" stroke="#0f0a08" stroke-width="3.5" stroke-linecap="round" opacity="${(1 - k / 0.7) * 0.8}"/>`).join('') : '';
  return `<path d="M${o.x},${o.y} Q${a.x},${a.y} ${n.x},${n.y} L${n.x},${n.y + th} Q${a.x},${a.y + th * 1.4} ${o.x},${o.y + 6}Z" fill="#0f0a08" stroke="${OUT}" stroke-width="${lerp(5, 4, k)}" stroke-linejoin="round"/>${stray}`;
}

// ---------- dientes y lengua realistas ----------
// Proporciones (literatura odontologica): lateral ~ 66% del central, canino ~ 84% del central visto de frente; premolares algo mas angostos.
function realTeethSvg(pts, w, open, smile, N, sty = 'A') {
  const ST = { A: { W0: 16, hu: 17, hl: 11, can: 0, wl: 0.86 }, B: { W0: 22, hu: 17, hl: 12, can: 0.4, wl: 0.85 }, C: { W0: 20, hu: 19, hl: 13, can: 0.25, wl: 0.9 } }[sty] || { W0: 16, hu: 17, hl: 11, can: 0, wl: 0.86 };
  const at = (x) => { const t = clamp((x / w + 1) / 2, 0, 1), f = t * N, i = Math.min(N - 1, Math.floor(f)), k = f - i; const a = pts[i], b = pts[i + 1]; return { yu: a.yu + (b.yu - a.yu) * k, yl: a.yl + (b.yl - a.yl) * k }; };
  const W0 = ST.W0, SP = [[1.0, 1.0], [0.92, 1.0], [0.88, 1.0], [0.8, 1.0], [0.72, 1.0]];   // [ancho rel., alto rel.]
  const tooth = (cx, wd, ht, up, k, isCanine) => { const s = up ? 1 : -1, hw = wd / 2; const y0 = 0, y1 = s * ht; const cor = Math.min(hw * 0.9, 6);
    const edge = isCanine ? `L${hw - 1},${y1 - s * 6} L0,${y1 + s * 3} L${-hw + 1},${y1 - s * 6}` : `Q${hw * 0.9},${y1 + s * 1} ${hw - cor},${y1} L${-hw + cor},${y1} Q${-hw * 0.9},${y1 + s * 1} ${-hw},${y1 - s * cor}`;
    return `<g transform="translate(${cx.toFixed(1)},0)"><path d="M${-hw},${y0} L${hw},${y0} L${hw},${y1 - s * cor} ${isCanine ? '' : `Q${hw * 0.98},${y1} ${hw - cor},${y1}`} ${isCanine ? edge.replace(/^L[^L]*/, '') : ''}${isCanine ? '' : ''}Z" fill="none"/></g>`; };
  void tooth;
  const canK = ST.can; const toothPath = (wd, ht, up, canine) => { const s = up ? 1 : -1, hw = wd / 2, c = Math.min(6, hw * 0.8);
    if (canine) return `M${-hw},0 L${hw},0 L${hw * 0.98},${s * ht * 0.62} Q${hw * 0.5},${s * ht * 0.9} 0,${s * (ht + 4 * canK)} Q${-hw * 0.5},${s * ht * 0.9} ${-hw * 0.98},${s * ht * 0.62}Z`;
    return `M${-hw},0 L${hw},0 L${hw},${s * (ht - c)} Q${hw},${s * ht} ${hw - c},${s * ht} L${-hw + c},${s * ht} Q${-hw},${s * ht} ${-hw},${s * (ht - c)}Z`; };
  const defsT = `<linearGradient id="enU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfc2"/><stop offset="0.28" stop-color="#fbf3e2"/><stop offset="0.7" stop-color="#ffffff"/><stop offset="1" stop-color="#e3eef2"/></linearGradient>
    <linearGradient id="enL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#eadfca"/><stop offset="0.3" stop-color="#f8f1e2"/><stop offset="0.75" stop-color="#ffffff"/><stop offset="1" stop-color="#e6eff2"/></linearGradient>
    <linearGradient id="gum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b94a5a"/><stop offset="1" stop-color="#e58b96"/></linearGradient>
    <radialGradient id="tng" cx="0.5" cy="0.25" r="0.85"><stop offset="0" stop-color="#f19aa4"/><stop offset="0.55" stop-color="#d9687b"/><stop offset="1" stop-color="#9c3345"/></radialGradient>
    <linearGradient id="cav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0407"/><stop offset="1" stop-color="#4a1018"/></linearGradient>`;
  const g0 = at(0).yl - at(0).yu, bothRows = (open > 0.2 || smile > 0.55) && g0 >= 17;
  const huS = bothRows ? Math.min(ST.hu, g0 * 0.5 - 1) : Math.min(ST.hu, Math.max(3, g0 * 0.85)), hlS = Math.min(ST.hl, g0 * 0.4 - 1);
  const row = (up) => { let out = '', shadow = '', gums = ''; const items = [];
    for (const sg of [-1, 1]) { let x = 0; for (let i = 0; i < 5; i++) { const [rw, rh] = SP[i]; const wd = W0 * rw * (up ? 1 : ST.wl * 0.92), ht = (up ? ST.hu : ST.hl) * rh; const cx = (i === 0 ? sg * wd / 2 : x + sg * wd / 2); items.push({ cx: sg === 1 ? cx : cx, wd, ht, i, sg }); x = (i === 0 ? sg * wd : x + sg * wd); if (Math.abs(x) > w * 0.86) break; } }
    items.sort((a, b) => Math.abs(b.cx) - Math.abs(a.cx));
    const exs = items.map((q) => at(q.cx)); const anchor = up ? Math.min(...exs.map((q) => q.yu)) - 1 : Math.max(...exs.map((q) => q.yl)) + 1; const straightEnd = up ? at(0).yu + 1 + huS : at(0).yl - 1 - hlS; const HH = Math.max(3, Math.abs(straightEnd - anchor));
    for (const it of items) { it.ht = HH; const e = at(it.cx), y = anchor, canine = false; const depth = 1 - Math.abs(it.cx) / w; const tilt = 0;
      const path = toothPath(it.wd - 1.2, it.ht, up, canine); const dark = clamp(Math.abs(it.cx) / w * 0.75);
      out += `<g transform="translate(${it.cx.toFixed(1)},${y.toFixed(1)}) rotate(${(up ? -1 : 1) * -tilt * 0.5})"><path d="${path}" fill="url(#${up ? 'enU' : 'enL'})" stroke="#bda98a" stroke-width="1.6" stroke-linejoin="round"/><path d="${path}" fill="#7a5a48" opacity="${(dark * 0.38).toFixed(2)}"/>
        <path d="M${(-it.wd * 0.22).toFixed(1)},${up ? 7 : -7} Q${(-it.wd * 0.28).toFixed(1)},${(up ? it.ht * 0.55 : -it.ht * 0.55).toFixed(1)} ${(-it.wd * 0.12).toFixed(1)},${(up ? it.ht * 0.82 : -it.ht * 0.82).toFixed(1)}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>
        <path d="M${(it.wd * 0.5 - 1).toFixed(1)},${up ? 4 : -4} L${(it.wd * 0.5 - 1).toFixed(1)},${(up ? it.ht - 4 : -(it.ht - 4)).toFixed(1)}" stroke="#a8927a" stroke-width="1.4" opacity="0.55"/></g>`;
      gums += `<ellipse cx="${it.cx.toFixed(1)}" cy="${(up ? e.yu - 2 : e.yl + 2).toFixed(1)}" rx="${(it.wd * 0.62).toFixed(1)}" ry="${up ? 9 : 7}" fill="url(#gum)"/>`; }
    return { out, gums }; };
  const U = row(true), Lw = bothRows ? row(false) : { out: '', gums: '' };
  const cavity = `<rect x="${-w - 10}" y="-60" width="${2 * w + 20}" height="260" fill="url(#cav)"/>`;
  const shade = `<path d="M${-w},${at(-w).yu} L${w},${at(w).yu} L${w},${at(w).yu + 14} L${-w},${at(-w).yu + 14}Z" fill="#000" opacity="0.18"/>`;
  return { defs: defsT, cav: cavity, upper: U.gums + U.out, lower: Lw.gums + Lw.out, shade };
}
function tongueSvg(w, bot, open) { const rx = w * 0.5, ry = 16 + open * 22, cy = bot - ry * 0.7; const dots = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, rr = (i % 7) / 7; return `<circle cx="${(Math.cos(a) * rx * 0.7 * rr).toFixed(1)}" cy="${(Math.sin(a) * ry * 0.5 * rr - ry * 0.1).toFixed(1)}" r="1.6" fill="#f7b8c0" opacity="0.7"/>`; }).join('');
  return `<g transform="translate(0,${cy.toFixed(1)})"><path d="M${-rx},${ry * 0.5} Q${-rx * 0.9},${-ry * 0.7} 0,${-ry} Q${rx * 0.9},${-ry * 0.7} ${rx},${ry * 0.5} Q0,${ry * 1.6} ${-rx},${ry * 0.5}Z" fill="url(#tng)" stroke="#7d2a3a" stroke-width="2.4"/><path d="M0,${-ry * 0.85} Q${rx * 0.04},${ry * 0.1} 0,${ry * 0.9}" stroke="#9c3345" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>${dots}<ellipse cx="${-rx * 0.28}" cy="${-ry * 0.45}" rx="${rx * 0.22}" ry="${ry * 0.16}" fill="#fff" opacity="0.4"/></g>`; }
function mouthSvg(m, yaw) {
  const open = clamp(m.open, 0, 1), wide = m.wide, smile = m.smile, asym = m.asym || 0, press = m.press || 0;
  const w = 78 * (1 + 0.22 * wide + 0.12 * smile) * (1 - 0.1 * open);
  const cl = { x: -w, y: -smile * 24 - asym * 8 + press * 3 + open * 8 };
  const cr = { x: w, y: -smile * 24 + asym * 8 + press * 3 + open * 8 };
  const mid = (cl.y + cr.y) / 2;
  const up = mid + 6 - open * 12;
  const lo = Math.min(58, mid + 8 + open * 90 * (1 - 0.3 * Math.max(0, wide)) + (smile > 0.5 ? 14 : 0));
  const shape = `M${cl.x},${cl.y} Q0,${up} ${cr.x},${cr.y} Q0,${lo} ${cl.x},${cl.y}Z`;
  const showTeeth = open > 0.08 || smile > 0.3;
  const tq = m.teeth || { clean: 0, braces: 0, crooked: 1 };
  const crk = tq.crooked ?? 1;
  const mix = (hex, k) => { const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), b = [247, 247, 240]; return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const T = (x, y, w, h, rot, col) => `<g transform="rotate(${rot * crk} ${x + w / 2} ${y})"><path d="M${x},${y} h${w} v${h - 8} q0,8 ${-w / 2},8 q${-w / 2},0 ${-w / 2},-8Z" fill="${mix(col, tq.clean)}" stroke="${OUT}" stroke-width="3"/>${tq.clean < 0.7 ? `<path d="M${x + 3},${y + 4} v${h * 0.5}" stroke="#7a5a12" stroke-width="3" opacity="${0.5 * (1 - tq.clean)}"/>` : `<path d="M${x + 4},${y + 3} v${h * 0.4}" stroke="#fff" stroke-width="3" opacity="0.7"/>`}</g>`;
  const BR = (x, y, w, h, rot, i) => tq.braces > 0.02 ? `<g transform="rotate(${rot * crk} ${x + w / 2} ${y}) translate(${x + w / 2},${y + h * 0.45}) scale(${tq.braces})"><rect x="-8" y="-7" width="16" height="14" rx="3" fill="#cbd5e1" stroke="${OUT}" stroke-width="2.5"/><rect x="-5" y="-4" width="10" height="8" rx="2" fill="${i % 2 ? '#a855f7' : '#ff4d8d'}"/></g>` : '';
  const drop = smile > 0.3 && open < 0.1 ? 6 : 0;
  const UP = [[-66, -2 + drop, 20, 20, -14, '#cdb64a'], [-44, 2 + drop, 16, 30, 8, '#e3cf6a'], [-27, 0 + drop, 26, 38, -5, '#d9c35a'], [2, 4 + drop, 16, 22, 12, '#b9a23e'], [24, -1 + drop, 20, 34, -10, '#e0cd6a'], [52, 2 + drop, 14, 18, 18, '#b59a36']];
  const upper = UP.map((u) => T(...u)).join('') + UP.map((u, i) => BR(...u, i)).join('') + (tq.braces > 0.02 ? `<path d="M-60,${6 + drop} Q0,${14 + drop} 60,${10 + drop}" stroke="#94a3b8" stroke-width="${3 * tq.braces}" fill="none"/>` : '');
  const fang = T(40, 6 + drop, 12, 30, 24, '#d8c458');
  const lower = open > 0.35 ? [T(-40, 70 + open * 20, 16, 22, 6, '#c2ab46'), T(-18, 74 + open * 22, 18, 26, -12, '#d3bd52'), T(8, 72 + open * 20, 16, 20, 14, '#b89f3c'), T(28, 76 + open * 22, 14, 18, -6, '#cdb54a')].join('') : '';
  const perfect = (tq.crooked ?? 1) < 0.08;
  const topY = (cl.y + 2 * up + cr.y) / 4, botY = (cl.y + 2 * lo + cr.y) / 4;
  const PU = [-66, -44, -22, 0, 22, 44].map((x, i) => [x, topY - 4, 22, 30 + (i === 2 || i === 3 ? 3 : 0), 0, '#e3cf6a']);
  const PL = open > 0.55 ? [-36, -18, 0, 18].map((x, i) => [x, botY - 22, 18, 22, 0, '#e3cf6a']).map((u) => T(...u)).join('') : '';
  const perfTeeth = PU.map((u) => T(...u)).join('') + PL;
  const teeth = perfect ? perfTeeth : upper + fang + lower;
  const buck = (open < 0.1 && smile < 0.3 && !perfect) ? `<g>${T(-18, 8, 20, 26, 6, '#e3cf6a')}${T(4, 9, 18, 22, -8, '#d4be52')}</g>` : '';
  // ---------- labios anatomicos: arco de cupido, borde bermellon, labio inferior mas lleno, brillo y sombra de esquinas ----------
  const N = 52, lipC = m.lip || null; const g = (x, mu, s) => Math.exp(-((x - mu) / s) * ((x - mu) / s));
  const qy = (t, c0, cy, c1) => (1 - t) * (1 - t) * c0 + 2 * t * (1 - t) * cy + t * t * c1;
  const pts = []; for (let i = 0; i <= N; i++) { const t = i / N, x = w * (2 * t - 1); pts.push({ x, yu: qy(t, cl.y, up, cr.y), yl: qy(t, cl.y, lo, cr.y), e: Math.pow(Math.max(0, 1 - (x / w) * (x / w)), 0.75) }); }
  const full = (m.fullness ?? 1);
  const tU = (p) => (3 + 14 * full * p.e) - 6.5 * g(p.x, 0, 8) + 5 * (g(Math.abs(p.x), 22, 9)) * p.e;
  const tL = (p) => 4 + (30 * full) * p.e + (open < 0.15 ? 2 : 0);
  const top = pts.map((p) => `${p.x.toFixed(1)},${(p.yu - tU(p)).toFixed(1)}`), upE = pts.map((p) => `${p.x.toFixed(1)},${p.yu.toFixed(1)}`);
  const loE = pts.map((p) => `${p.x.toFixed(1)},${p.yl.toFixed(1)}`), bot = pts.map((p) => `${p.x.toFixed(1)},${(p.yl + tL(p)).toFixed(1)}`);
  const upperPoly = 'M' + top.join(' L') + ' L' + upE.slice().reverse().join(' L') + 'Z', lowerPoly = 'M' + loE.join(' L') + ' L' + bot.slice().reverse().join(' L') + 'Z';
  const RT = perfect ? realTeethSvg(pts, w, open, smile, N, m.tstyle) : null;
  const base = lipC || '#9a4a44', dark = lipC ? shade2(lipC, 0.4) : '#5e2a2a', light = lipC ? shade2(lipC, -0.35) : '#c0766a';
  const gid = 'lp' + (lipC || 'n').replace('#', '');
  const defsLip = `<defs><linearGradient id="${gid}U" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade2(base, 0.04)}"/><stop offset="1" stop-color="${shade2(base, 0.24)}"/></linearGradient>
    <linearGradient id="${gid}L" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${base}"/><stop offset="0.55" stop-color="${light}"/><stop offset="1" stop-color="${shade2(base, 0.12)}"/></linearGradient>
    <linearGradient id="${gid}H" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}" stop-opacity="0.65"/><stop offset="0.22" stop-color="${dark}" stop-opacity="0"/><stop offset="0.78" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity="0.65"/></linearGradient></defs>`;
  const yb = pts[Math.round(N / 2)].yl, yu0 = pts[Math.round(N / 2)].yu;
  const gloss0 = lipC ? `<ellipse cx="0" cy="${yb + 13 * full}" rx="${w * 0.3}" ry="${3.6 + 2 * full}" fill="#fff" opacity="0.6" filter="url(#blur3)"/><ellipse cx="${-w * 0.12}" cy="${yb + 9 * full}" rx="${w * 0.1}" ry="2" fill="#fff" opacity="0.7"/><ellipse cx="${-16}" cy="${yu0 - 10}" rx="9" ry="2.4" fill="#fff" opacity="0.4"/><ellipse cx="16" cy="${yu0 - 10}" rx="9" ry="2.4" fill="#fff" opacity="0.4"/>` : `<ellipse cx="0" cy="${yb + 12 * full}" rx="${w * 0.22}" ry="3" fill="#fff" opacity="0.22" filter="url(#blur3)"/>`;
  const lipTexSvg = LIPX.tex ? (() => { let g = `<defs><clipPath id="lpcU"><path d="${upperPoly}"/></clipPath><clipPath id="lpcL"><path d="${lowerPoly}"/></clipPath></defs>`; let a = '', b = '';
    for (let i = 1; i < N; i += 1) { const p = pts[i]; if (Math.abs(p.x) > w * 0.86) continue; a += `M${p.x.toFixed(1)},${(p.yu - tU(p)).toFixed(1)} L${(p.x + (i % 3 - 1) * 0.6).toFixed(1)},${p.yu.toFixed(1)} `; b += `M${p.x.toFixed(1)},${p.yl.toFixed(1)} L${(p.x + (i % 3 - 1) * 0.8).toFixed(1)},${(p.yl + tL(p)).toFixed(1)} `; }
    g += `<g stroke="${dark}" stroke-width="0.9" stroke-opacity="0.3" fill="none"><path clip-path="url(#lpcU)" d="${a}"/><path clip-path="url(#lpcL)" d="${b}"/></g>`;
    if (LIPX.shimmer) for (let i = 0; i < 26; i++) { const p = pts[6 + (i * 7) % (N - 12)]; const yy = p.yl + tL(p) * (0.25 + ((i * 37) % 10) / 14); g += `<circle cx="${(p.x + ((i * 13) % 7) - 3).toFixed(1)}" cy="${yy.toFixed(1)}" r="${(0.7 + (i % 3) * 0.5).toFixed(1)}" fill="${i % 2 ? '#fff0c8' : '#ffffff'}" opacity="${(0.35 + (i % 4) * 0.12).toFixed(2)}"/>`; }
    return g; })() : '';
  const gloss = `<g opacity="${Math.min(1, LIPX.gloss)}">${gloss0}</g>${lipTexSvg}`;
  const outline = `<path d="${upperPoly}" fill="none" stroke="${dark}" stroke-width="3.2" stroke-linejoin="round" opacity="0.85"/><path d="${lowerPoly}" fill="none" stroke="${dark}" stroke-width="3.2" stroke-linejoin="round" opacity="0.85"/>`;
  const lipLine = `<path d="M${(-w * 0.9).toFixed(1)},${pts[3].yu.toFixed(1)} ${loE.slice(3, N - 2).map((s2) => 'L' + s2).join(' ')}" stroke="${shade2(dark, 0.3)}" stroke-width="${open < 0.1 ? 4.2 : 0}" fill="none" stroke-linecap="round" opacity="0.9" transform="translate(0,${open < 0.1 ? -0.5 : 0})"/>`;
  const corners = [-1, 1].map((sg) => `<ellipse cx="${sg * (w + 2)}" cy="${(sg < 0 ? cl.y : cr.y) + 1}" rx="9" ry="6" fill="${shade2('#5a2a22', 0)}" opacity="0.3" filter="url(#blur3)"/>`).join('');
  const philtrum = `<path d="M-9,${yu0 - 36} Q-8,${yu0 - 24} -12,${yu0 - 15} M9,${yu0 - 36} Q8,${yu0 - 24} 12,${yu0 - 15}" stroke="#000" stroke-opacity="0.15" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="${yb + tL(pts[Math.round(N / 2)]) + 7}" rx="${w * 0.22}" ry="5" fill="#000" opacity="0.14" filter="url(#blur3)"/>`;
  return `<g><defs><filter id="blur3" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="mouthClip"><path d="${shape}"/></clipPath></defs>${defsLip}
    ${NOSMILE.on ? '' : philtrum}${corners}
    <path d="${shape}" fill="#3a0c10"/>
    <g clip-path="url(#mouthClip)">${perfect ? `<defs>${RT.defs}</defs>${RT.cav}${open > 0.3 ? tongueSvg(w, botY - 14, open) : ''}${showTeeth ? RT.lower + RT.upper : ''}` : `${showTeeth ? teeth : ''}${open > 0.35 ? `<ellipse cx="0" cy="${lo * 0.62}" rx="${w * 0.55}" ry="${22 + open * 14}" fill="#b84a58"/>` : ''}`}<path d="${shape}" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="10"/></g>
    <path d="${lowerPoly}" fill="url(#${gid}L)"/><path d="${lowerPoly}" fill="url(#${gid}H)"/><path d="${upperPoly}" fill="url(#${gid}U)"/><path d="${upperPoly}" fill="url(#${gid}H)"/>
    ${lipLine}${gloss}${outline}${buck}
    ${press > 0.4 ? `<path d="M${-w - 6},${cl.y - 6} q-6,8 0,16 M${w + 6},${cr.y - 6} q6,8 0,16" stroke="#3a1d10" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>` : ''}
  </g>`;
}
const shade2 = (hex, k) => { const A = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); const f = (v) => Math.max(0, Math.min(255, Math.round(k >= 0 ? v * (1 - k) : v + (255 - v) * -k))); return '#' + A.map((v) => f(v).toString(16).padStart(2, '0')).join(''); };

const PIM_DATA = [[-75, -20, 15], [-4, 20, 17], [-150, 78, 13], [148, 70, 14], [-22, -112, 11], [60, -132, 12], [112, -70, 11], [-40, 128, 11], [62, -42, 13], [108, 26, 16], [-118, 38, 12], [24, 56, 14], [-34, -78, 12], [88, -96, 13], [-98, -92, 11], [2, -4, 10], [54, 100, 12], [-60, 92, 10], [130, -20, 9]];
const FSH = { A: { cw: 188, fw: 92, jw: 132, chw: 66, cy: 246 }, B: { cw: 170, fw: 84, jw: 112, chw: 36, cy: 252 }, C: { cw: 184, fw: 98, jw: 100, chw: 46, cy: 242 } };
const femPathStr = (yaw) => { const S = FSH[(SKINT && SKINT.shape) || 'A'] || FSH.A, w = (1 - 0.07 * Math.min(SLIM, 1.4) - 0.03 * FACEW), x = yaw * 4, c = S.cw * w, f = S.fw * w, jw = S.jw * w, ch = S.chw * w;
  return `M${x},-210 C${x + f},-210 ${x + c},-130 ${x + c},-14 C${x + c},70 ${x + jw},168 ${x + ch},208 Q${x},${S.cy} ${x - ch},208 C${x - jw},168 ${x - c},70 ${x - c},-14 C${x - c},-130 ${x - f},-210 ${x},-210Z`; };
function femFace(F, tex, noNose) { if (F <= 0.02) return '';
  const k = F, sd = '#5a2a18', hl = '#ffe2c4';
  const sides = [-1, 1].map((s) => `
    <path d="M${s * 150},60 Q${s * 112},118 ${s * 58},150" stroke="${sd}" stroke-width="30" fill="none" stroke-linecap="round" opacity="${(0.2 * k).toFixed(2)}" filter="url(#blur8)"/>
    <ellipse cx="${s * 128}" cy="30" rx="44" ry="15" fill="${hl}" opacity="${(0.5 * k).toFixed(2)}" filter="url(#blur8)" transform="rotate(${s * -26} ${s * 128} 30)"/>
    <path d="M${s * 170},100 Q${s * 150},180 ${s * 70},214" stroke="${sd}" stroke-width="14" fill="none" stroke-linecap="round" opacity="${(0.28 * k).toFixed(2)}" filter="url(#blur8)"/>
    <ellipse cx="${s * 22}" cy="-34" rx="12" ry="40" fill="${hl}" opacity="${(0.22 * k).toFixed(2)}" filter="url(#blur8)"/>`).join('');
  const nose = `<path d="M-8,-30 Q0,10 -14,40 M8,-30 Q0,10 14,40" stroke="${sd}" stroke-width="8" fill="none" stroke-linecap="round" opacity="${(0.12 * k).toFixed(2)}" filter="url(#blur3)"/>`;
  const chin = `<ellipse cx="0" cy="196" rx="30" ry="12" fill="${hl}" opacity="${(0.28 * k).toFixed(2)}" filter="url(#blur8)"/><path d="M-64,190 Q0,232 64,190" stroke="${sd}" stroke-width="10" fill="none" opacity="${(0.15 * k).toFixed(2)}" filter="url(#blur8)"/>`;
  let t = '';
  if (tex === 'glass') t = `<ellipse cx="-24" cy="-92" rx="70" ry="22" fill="#fff" opacity="0.5" filter="url(#blur8)"/><ellipse cx="60" cy="-6" rx="26" ry="14" fill="#fff" opacity="0.45" filter="url(#blur8)"/><ellipse cx="0" cy="44" rx="14" ry="7" fill="#fff" opacity="0.6" filter="url(#blur3)"/><ellipse cx="0" cy="152" rx="26" ry="9" fill="#fff" opacity="0.4" filter="url(#blur8)"/>${[...Array(24)].map((_, i) => `<circle cx="${(i * 53) % 340 - 170}" cy="${(i * 37) % 280 - 90}" r="1.3" fill="#fff" opacity="0.28"/>`).join('')}`;
  if (tex === 'freckle') t = [-1, 1].map((s) => [...Array(16)].map((_, i) => `<circle cx="${s * (30 + (i * 11) % 78) + (i % 3)}" cy="${6 + (i * 7) % 30}" r="${1.6 + (i % 3) * 0.6}" fill="#7a3b1c" opacity="${0.45 + (i % 4) * 0.08}"/>`).join('')).join('') + `<ellipse cx="0" cy="-90" rx="80" ry="24" fill="#ffd9b0" opacity="0.28" filter="url(#blur8)"/>`;
  if (tex === 'pore') t = [...Array(120)].map((_, i) => `<circle cx="${(i * 61) % 330 - 165}" cy="${(i * 43) % 270 - 90}" r="0.95" fill="#6a3418" opacity="0.28"/>`).join('') + `<ellipse cx="-30" cy="-80" rx="60" ry="18" fill="#fff" opacity="0.18" filter="url(#blur8)"/><ellipse cx="0" cy="40" rx="150" ry="140" fill="url(#shim)" opacity="0.4"/>`;
  return `<g>${sides}${noNose ? '' : nose}${chin}${t}</g>`; }
function faceWrinkles(L, yaw) { if (L <= 0.02) return '';
  const k = L, dk = '#2a1208', ln = (d, w, o, col = dk) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${(o * k).toFixed(2)}"/>`, hl = (d, w, o) => ln(d, w, o, '#ffd9b8');
  const sides = [-1, 1].map((s) => `
    <ellipse cx="${s * 112}" cy="104" rx="40" ry="26" fill="#1a0a04" opacity="${0.2 * k}" filter="url(#blur8)"/><ellipse cx="${s * 132}" cy="40" rx="30" ry="12" fill="#ffd9b8" opacity="${0.22 * k}" filter="url(#blur8)" transform="rotate(${s * -24} ${s * 132} 40)"/>
    ${ln(`M${s * 36},66 Q${s * 62},86 ${s * 88},124`, 6, 0.5)}${hl(`M${s * 42},64 Q${s * 68},84 ${s * 94},120`, 3, 0.5)}${ln(`M${s * 40},72 Q${s * 58},90 ${s * 78},118`, 3, 0.35)}
    ${ln(`M${s * 84},132 Q${s * 78},150 ${s * 66},168`, 4, 0.2)}
    ${ln(`M${s * 52},38 Q${s * 78},56 ${s * 108},36`, 4, 0.4)}${ln(`M${s * 56},48 Q${s * 80},64 ${s * 104},46`, 3, 0.28)}
    ${ln(`M${s * 124},-14 l${s * 24},-8 M${s * 126},-2 l${s * 28},2 M${s * 124},10 l${s * 24},12`, 3.4, 0.4)}`).join('');
  const fore = [0, 1, 2].map((i) => ln(`M-90,${-122 + i * 16} Q0,${-136 + i * 16} 90,${-122 + i * 16}`, 3.4 - i * 0.4, 0.3 - i * 0.04)).join('');
  return `<g>${sides}${fore}${ln('M-44,172 Q0,186 44,172', 5, 0.35)}${ln('M-30,196 Q0,208 30,196', 3.4, 0.28)}${ln('M-50,112 Q-20,124 0,120', 2.4, 0.18)}</g>`; }
const SHIM_DEFS = '<linearGradient id="shim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9a8" stop-opacity="0"/><stop offset="0.5" stop-color="#fff3d8" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd9a8" stop-opacity="0"/></linearGradient>';
function pimplesSvg(acne) {
  const N = PIM_DATA.length;
  return PIM_DATA.map(([x, y, r], i) => { const k = clamp((acne - (i / N) * 0.75) / 0.25) * (0.45 + 0.55 * clamp(acne)); if (k < 0.05) return ''; const q = r * k;
    return `<g transform="translate(${x},${y})"><circle r="${q + 4}" fill="#8f1d14" opacity="0.35"/><circle r="${q}" fill="#d6453a" stroke="${OUT}" stroke-width="3"/><circle r="${q * 0.55}" cx="${-q * 0.25}" cy="${-q * 0.25}" fill="#ffb3a6" opacity="0.8"/><circle r="${q * 0.25}" cx="${-q * 0.3}" cy="${-q * 0.35}" fill="#fff"/></g>`; }).join('');
}
function patchesSvg(acne, patch) {
  if (patch <= 0.02) return '';
  const N = PIM_DATA.length;
  return PIM_DATA.map(([x, y, r], i) => { const k = clamp((acne - (i / N) * 0.75) / 0.25) * (0.45 + 0.55 * clamp(acne)); if (k < 0.3) return '';
    return `<g transform="translate(${x},${y}) scale(${clamp(patch * 1.2)})" opacity="${clamp(patch * 2)}"><circle r="${r * k + 9}" fill="#f6e2c4" stroke="#c9a67a" stroke-width="3"/><circle r="${r * k + 3}" fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/></g>`; }).join('');
}
const FOAM = [[-120, 40, 38], [-60, 74, 30], [120, 40, 38], [70, 78, 32], [0, 158, 42], [-70, 134, 34], [70, 134, 34], [-100, -70, 30], [0, -92, 36], [100, -70, 30], [-156, 4, 26], [156, 4, 26], [0, 64, 26], [-44, -12, 22], [44, -12, 22], [-176, 74, 24], [176, 74, 24], [-30, 110, 24], [30, 110, 24], [-130, -30, 24], [130, -30, 24]];
function foamSvg(foam, t) {
  if (foam <= 0.02) return '';
  return FOAM.map(([x, y, r], i) => { const k = clamp(foam * 1.4 - (i % 6) * 0.08); if (k <= 0.02) return ''; const jig = Math.sin(t * 4 + i * 1.7) * 3;
    return `<g transform="translate(${x + jig},${y + Math.cos(t * 3.4 + i) * 2.5})"><circle r="${r * k}" fill="#fff" stroke="#b9cde0" stroke-width="3"/><circle cx="${-r * k * 0.3}" cy="${-r * k * 0.3}" r="${r * k * 0.28}" fill="#dff1ff"/><circle cx="${r * k * 0.35}" cy="${r * k * 0.25}" r="${r * k * 0.12}" fill="#fff" stroke="#b9cde0" stroke-width="1.5"/></g>`; }).join('');
}
function maskSvg(m, dry) {
  if (m <= 0.02) return '';
  const k = 0.55 + 0.45 * clamp(m * 1.2);
  const cracks = dry > 0.05 ? `<g stroke="#4b6b3a" stroke-width="4" fill="none" stroke-linecap="round" opacity="${clamp(dry)}"><path d="M-120,-60 l30,24 l-14,28 l34,22 M60,-90 l-18,34 l30,20 l-12,30 M-30,80 l22,16 l-8,34 M110,50 l-28,10 l10,28 M-150,70 l30,-8 l6,30"/></g>` : '';
  return `<g opacity="${clamp(m * 1.5)}"><clipPath id="maskClip"><rect x="-230" y="-124" width="460" height="420"/></clipPath>
    <radialGradient id="clay" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#a4cf8f"/><stop offset="0.6" stop-color="#7fb069"/><stop offset="1" stop-color="#5d8f4c"/></radialGradient>
    <g clip-path="url(#maskClip)"><g transform="translate(0,40) scale(${k}) translate(0,-40)"><path d="M-176,30 C-190,-70 -120,-130 0,-134 C120,-130 190,-70 176,30 C178,120 110,210 0,216 C-110,210 -178,120 -176,30Z" fill="url(#clay)" stroke="#4b6b3a" stroke-width="5"/>
    ${[[-100,-30],[80,-60],[-40,60],[120,60],[0,150],[-110,100],[30,-100],[-60,-90]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${5 + (i % 3) * 3}" fill="#5d8f4c" opacity="0.5"/>`).join('')}${cracks}</g></g></g>`;
}
function redSvg(r) {
  if (r <= 0.02) return '';
  return `<g opacity="${clamp(r)}"><ellipse cx="-124" cy="52" rx="74" ry="52" fill="#e3342f" opacity="0.5" filter="url(#blur8)"/><ellipse cx="124" cy="52" rx="74" ry="52" fill="#e3342f" opacity="0.5" filter="url(#blur8)"/>
    <ellipse cx="0" cy="44" rx="40" ry="30" fill="#e3342f" opacity="0.55" filter="url(#blur8)"/><ellipse cx="0" cy="-92" rx="100" ry="34" fill="#e3342f" opacity="0.4" filter="url(#blur8)"/><ellipse cx="0" cy="150" rx="70" ry="26" fill="#e3342f" opacity="0.38" filter="url(#blur8)"/>
    ${[[-150, 90], [150, 90], [-100, -20], [100, -20], [-60, 120], [60, 120]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${12 + (i % 3) * 4}" fill="#ff5a4a" opacity="0.5"/>`).join('')}</g>`;
}
function glowSvg(g) {
  if (g <= 0.02) return '';
  const e = (cx, cy, rx, ry, op, t = 'glowR') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 1.5}" ry="${ry * 1.5}" fill="url(#${t})" opacity="${op}"/>`;
  return `<g opacity="${clamp(g)}"><defs><radialGradient id="glowR" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="glowT" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffe2b8"/><stop offset="1" stop-color="#ffe2b8" stop-opacity="0"/></radialGradient></defs>${e(0, 40, 190, 180, 0.12, 'glowT')}${e(-24, -92, 84, 26, 0.38)}${e(-120, 34, 46, 24, 0.34)}${e(120, 34, 46, 24, 0.3)}${e(0, 36, 18, 8, 0.5)}${e(0, 152, 44, 12, 0.3)}</g>`;
}
const CURLS = (() => { const a = []; for (let i = 0; i < 26; i++) { const t = Math.PI * (1.05 + (i / 25) * 0.9), r = 200 + (i % 3) * 18; a.push(`<circle cx="${Math.cos(t) * r * 1.02}" cy="${Math.sin(t) * r * 0.95 - 8}" r="${46 + (i % 4) * 7}" fill="${HAIR}" ${O8}/>`); } return a.join(''); })();
const HAIRHI = `<g opacity="0.35">${[...Array(8)].map((_, i) => `<path d="M${-150 + i * 40},${-215 - (i % 3) * 14} q25,-20 44,2" stroke="#9a8782" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>`;


function makeupSvg(mk, blinkOpen) {
  if (!mk) return '';
  const f = clamp(mk.found || 0), ghost = (mk.shade || 'pale') === 'pale', C = mk.cols || {};
  const base = f > 0.02 ? `<clipPath id="faceClip"><ellipse cx="0" cy="34" rx="198" ry="178"/></clipPath>${ghost ? '<defs><linearGradient id="fdG" gradientUnits="userSpaceOnUse" x1="0" y1="-130" x2="0" y2="-70"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="fdM" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="700"><rect x="-300" y="-300" width="600" height="700" fill="url(#fdG)"/></mask></defs>' : ''}<g ${ghost ? 'mask="url(#fdM)"' : ''}><g clip-path="${ghost ? 'url(#femClip)' : 'url(#faceClip)'}" opacity="${ghost ? 0.88 * f : 0.3 * f}"><ellipse cx="0" cy="40" rx="260" ry="260" fill="${ghost ? (mk.foundCol || '#f6efe6') : '#a96a42'}"/></g></g>` : '';
  const dew = f > 0.5 && !ghost ? `<ellipse cx="-70" cy="-96" rx="86" ry="30" fill="#fff" opacity="${0.16 * f}" filter="url(#blur8)"/>` : '';
  const bl = clamp(mk.blush || 0), bc = C.blush || '#ff8f7a', blx = mk.blushHigh ? 56 : 74;
  const blush = bl > 0.02 ? `<defs><filter id="blushSoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="18"/></filter></defs>` + [-1, 1].map((s) => `<ellipse cx="${s * 80}" cy="${blx}" rx="${mk.blushHigh ? 44 : 30}" ry="${mk.blushHigh ? 30 : 38}" fill="${bc}" opacity="${0.42 * bl}" filter="url(#blushSoft)" transform="rotate(${s * (mk.blushHigh ? -14 : 0)} ${s * 80} ${blx})"/>`).join('') : '';
  const ct = clamp(mk.contour || 0), contour = ct > 0.02 ? [-1, 1].map((s) => `<path d="M${s * 196},40 Q${s * 150},70 ${s * 108},118" stroke="${C.contour || '#4a2410'}" stroke-width="30" fill="none" stroke-linecap="round" opacity="${0.32 * ct}" filter="url(#blur8)"/>`).join('') + `<ellipse cx="0" cy="-190" rx="120" ry="26" fill="${C.contour || '#4a2410'}" opacity="${0.22 * ct}" filter="url(#blur8)"/>` : '';
  const hl = clamp(mk.highlight || 0), hc = C.hl || '#fff4d6', highlight = hl > 0.02 ? [-1, 1].map((s) => `<ellipse cx="${s * 150}" cy="18" rx="28" ry="9" fill="${hc}" opacity="${0.85 * hl}" transform="rotate(${s * -28} ${s * 150} 18)" filter="url(#blur8)"/>`).join('') + `<path d="M0,-30 L0,28" stroke="${hc}" stroke-width="12" stroke-linecap="round" opacity="${0.5 * hl}" filter="url(#blur8)"/><ellipse cx="0" cy="80" rx="16" ry="7" fill="${hc}" opacity="${0.5 * hl}" filter="url(#blur8)"/><ellipse cx="0" cy="136" rx="22" ry="8" fill="${hc}" opacity="${0.4 * hl}" filter="url(#blur8)"/>` : '';
  const sh = clamp(mk.shadow || 0), sc = C.shadow || ['#8a4b1e', '#e0a84a', '#f6d98a'];
  const shadow = sh > 0.02 ? `<defs><linearGradient id="shG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${sc[0]}"/><stop offset="0.5" stop-color="${sc[1]}"/><stop offset="1" stop-color="${sc[2]}"/></linearGradient></defs>` + [-78, 78].map((x) => `<ellipse cx="${x}" cy="${mk.lift ? -66 : -58}" rx="${mk.wide ? 64 : 54}" ry="${(mk.lift ? 30 : 24) + 8 * (1 - blinkOpen)}" fill="url(#shG)" opacity="${0.95 * sh}"/><ellipse cx="${x + (x < 0 ? 16 : -16)}" cy="-52" rx="18" ry="9" fill="${C.inner || '#fff6cf'}" opacity="${0.85 * sh}"/>`).join('') : '';
  const sp = clamp(mk.sparkle || 0), spark = sp > 0.02 ? [-1, 1].map((s) => [...Array(9)].map((_, i) => `<circle cx="${s * (50 + i * 9)}" cy="${-60 + (i % 3) * 9 - Math.sin(i) * 6}" r="${1.8 + (i % 3)}" fill="#fff" opacity="${0.9 * sp}"/>`).join('') + `<circle cx="${s * 62}" cy="-50" r="5" fill="${C.gem || '#fff'}" stroke="#fff" stroke-width="1.5" opacity="${sp}"/>`).join('') : '';
  const ln = clamp(mk.liner || 0), lc = C.liner || '#1a0d12', wing = mk.wing ?? 1;
  const liner = ln > 0.02 ? [[-1, -78, mk.linerL ?? 1], [1, 78, mk.linerR ?? 1]].map(([s, x, q]) => q < 0.02 ? '' : `<path d="M${x - s * 38},-36 Q${x},-58 ${x + s * 38},-36 Q${x + s * 62 * wing * q},-44 ${x + s * (40 + 40 * wing * q)},-${44 + 24 * wing * q}" stroke="${lc}" stroke-width="${(mk.thick || 5) * ln}" fill="none" stroke-linecap="round"/>`).join('') : '';
  const ls = clamp(mk.lash || 0), lashes = ls > 0.02 ? [[-1, -78], [1, 78]].map(([s, x]) => [...Array(8)].map((_, i) => `<path d="M${x - 36 + i * 10.5},${-44 - Math.sin(i / 7 * Math.PI) * 14} l${s * 11 * ls},${-20 * ls - (i % 2) * 8 * ls}" stroke="#0a0508" stroke-width="4.5" stroke-linecap="round"/>`).join('')).join('') : '';
  const fr = clamp(mk.freckles || 0), freckles = fr > 0.02 ? [-1, 1].map((s) => [...Array(14)].map((_, i) => `<circle cx="${s * (30 + (i * 13) % 70)}" cy="${34 + (i * 7) % 26}" r="${1.8 + (i % 3) * 0.7}" fill="#5a2d14" opacity="${0.55 * fr}"/>`).join('')).join('') : '';
  const gl = clamp(mk.glitter || 0), glit = gl > 0.02 ? [...Array(46)].map((_, i) => { const sd = ((i * 7919 + 13) % 1009) / 1009, sd2 = ((i * 104729 + 7) % 997) / 997; const x = (sd - 0.5) * 300, y = -120 + sd2 * 230; const cols = ['#ffe14d', '#ff9ad0', '#ffffff', '#c4b5fd']; return `<path transform="translate(${x.toFixed(1)},${y.toFixed(1)})" d="M0,-4 L1.6,0 L0,4 L-1.6,0Z" fill="${cols[i % 4]}" opacity="${(0.5 + 0.5 * ((i * 37) % 10) / 10) * gl}"/>`; }).join('') : '';
  const powderTex = (() => { if (!mk.tex) return ''; let g = ''; const R = (i) => { const sd = Math.sin(i * 91.7 + 5.3) * 43758.5; return sd - Math.floor(sd); };
    if (bl > 0.02) for (const sg of [-1, 1]) for (let i = 0; i < 42; i++) { const a = R(i + sg) * 6.283, rr = Math.sqrt(R(i + 50)) * 44; g += `<circle cx="${(sg * 80 + Math.cos(a) * rr * 0.95).toFixed(1)}" cy="${(blx + Math.sin(a) * rr * 0.8).toFixed(1)}" r="${(0.7 + R(i + 9) * 1.3).toFixed(1)}" fill="${bc}" opacity="${(0.18 + R(i + 3) * 0.3).toFixed(2)}"/>`; }
    if (EYEX.drape) for (const sg of [-1, 1]) for (let i = 0; i < 46; i++) { const ang = R(i + sg * 3) * 6.283, rr = Math.sqrt(R(i + 90)), ex = Math.cos(ang) * 78 * rr, ey = Math.sin(ang) * 23 * rr, th = sg * 26 * Math.PI / 180; g += `<circle cx="${(sg * 116 + ex * Math.cos(th) - ey * Math.sin(th)).toFixed(1)}" cy="${(44 + ex * Math.sin(th) + ey * Math.cos(th)).toFixed(1)}" r="${(0.6 + R(i + 9) * 1.3).toFixed(1)}" fill="${bc}" opacity="${(0.14 + R(i + 3) * 0.3).toFixed(2)}"/>`; }
    if (hl > 0.02) for (const sg of [-1, 1]) for (let i = 0; i < 16; i++) g += `<circle cx="${(sg * (126 + R(i + 70) * 52)).toFixed(1)}" cy="${(8 + R(i + 71) * 22).toFixed(1)}" r="${(0.6 + R(i + 72) * 1.1).toFixed(1)}" fill="#fff6dc" opacity="${(0.4 + R(i + 73) * 0.5).toFixed(2)}"/>`;
    return g; })();
  return `${base}${dew}${contour}${blush}${highlight}${powderTex}${freckles}${glit}`;
}

const NOSES = { A: { w: 21, tw: 11, ty: 40, ny: 56, lift: 4, nr: 5.5, hi: 0 }, B: { w: 17, tw: 12, ty: 41, ny: 56, lift: 2, nr: 4.2, hi: 0, round: 1 }, C: { w: 14, tw: 7, ty: 35, ny: 55, lift: 6, nr: 4.2, hi: 1 }, D: { w: 18, tw: 9, ty: 33, ny: 56, lift: 5, nr: 5, hi: 2 }, E: { w: 17, tw: 8, ty: 37, ny: 57, lift: 9, nr: 5.8, hi: 1, ski: 1 } };
let NOSEK = 1.35;
export function noseSvg(style, flare = 0, k = 1.35) { NOSEK = k; const S = NOSES[style] || NOSES.A, { w, tw, ty, ny, lift } = S, f = (n) => Math.round(n * 10) / 10, ln = '#4a2412';
  const body = `M${-tw * 0.8},-24 C${-tw * 0.9},${ty - 22} ${-tw - 2},${ny - 24} ${-w},${ny - 4} C${-w - 2},${ny + 6} ${f(-w * 0.6)},${ny + 9} ${f(-w * 0.34)},${ny + 5} Q0,${ny + 9 + lift} ${f(w * 0.34)},${ny + 5} C${f(w * 0.6)},${ny + 9} ${w + 2},${ny + 6} ${w},${ny - 4} C${tw + 2},${ny - 24} ${tw * 0.9},${ty - 22} ${tw * 0.8},-24Z`;
  const side = `<path d="M${-tw * 0.8},-22 C${-tw * 0.95},${ty - 20} ${-tw - 3},${ny - 24} ${-w + 1},${ny - 8} M${tw * 0.8},-22 C${tw * 0.95},${ty - 20} ${tw + 3},${ny - 24} ${w - 1},${ny - 8}" stroke="url(#nfS)" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="${S.hi ? 0.34 : 0.2}"/>`;
  const under = `<path d="M${-w},${ny - 6} C${-w - 2},${ny + 5} ${f(-w * 0.62)},${ny + 9} ${f(-w * 0.34)},${ny + 5} Q0,${ny + 9 + lift} ${f(w * 0.34)},${ny + 5} C${f(w * 0.62)},${ny + 9} ${w + 2},${ny + 5} ${w},${ny - 6}" stroke="${ln}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  const tipShade = `<ellipse cx="0" cy="${ty + 12}" rx="${f(tw * 1.1)}" ry="${f(tw * 0.7)}" fill="#7a3f1e" opacity="0.22"/><path d="M${f(-tw * 0.9)},${ty + 14} Q0,${ty + 22} ${f(tw * 0.9)},${ty + 14}" stroke="#5a2e16" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.45"/>`;
  const hiStrip = S.hi >= 1 ? `<path d="M-2,-30 Q-3,${ty - 18} -2,${ty - 2}" stroke="url(#nfH)" stroke-width="${S.hi === 2 ? 7 : 4.5}" fill="none" stroke-linecap="round" opacity="0.3"/>` : '';
  const ski = S.ski ? `<path d="M${-tw * 0.7},-14 Q${-tw * 1.4},${ty - 14} ${-tw * 0.4},${ty + 2} M${tw * 0.7},-14 Q${tw * 1.4},${ty - 14} ${tw * 0.4},${ty + 2}" stroke="#5a2e16" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.4"/>` : '';
  const nx = 4.2 + flare * 1.2 + (S.ski ? 1 : 0);
  const nost = (s) => `<path d="M${f(s * w * 0.46 - nx)},${ny + 1} Q${f(s * w * 0.46)},${ny - nx * 0.9} ${f(s * w * 0.46 + nx)},${ny + 1} Q${f(s * w * 0.46)},${ny + nx * 0.7} ${f(s * w * 0.46 - nx)},${ny + 1}Z" fill="#2e150a" opacity="0.88" transform="rotate(${s * -14} ${f(s * w * 0.46)} ${ny})"/>`;
  const wing = (s) => `<path d="M${f(s * (w - 2))},${ny - 12} Q${f(s * (w + 3))},${ny - 2} ${f(s * (w * 0.7))},${ny + 5}" stroke="${ln}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.55"/>`;
  const g = (id, col) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-30" x2="0" y2="${ty - 6}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="1"/></linearGradient>`;
  const fade = `<defs>${g('nfS', '#5a2e16')}${g('nfH', '#ffffff')}${g('nfB', '#b87648')}</defs>`;
  return `<g transform="translate(0,${NOSEDY.dy}) translate(0,46) scale(${NOSEK}) translate(0,-46)">${fade}<g><path d="${body}" fill="url(#nfB)" opacity="0.9"/>${side}${hiStrip}${ski}${tipShade}${wing(-1)}${wing(1)}${nost(-1)}${nost(1)}${under}<ellipse cx="${f(-tw * 0.25)}" cy="${ty + 4}" rx="${f(tw * 0.5)}" ry="${f(tw * 0.3)}" fill="#fff" opacity="0.5"/><path d="M${f(-tw * 0.3)},${ny + 6} Q0,${ny + 4 + lift * 0.4} ${f(tw * 0.3)},${ny + 6}" stroke="#fff" stroke-width="2" fill="none" opacity="0.35"/></g></g>`; }
function headSvg(p) {
  const hr = { ...HAIR_DEFAULT, ...(p.hair || {}) };
  const yaw = p.yaw || 0, jaw = clamp(p.mouth.open, 0, 1) * 26;
  const sm = clamp(p.mouth.smile, -1, 1), up = Math.max(0, sm);
  const sk = p.skin || { acne: 1, mask: 0, dry: 0, foam: 0, patch: 0, glow: 0 };
  const fx = yaw * 26;                                   // desplazamiento de rasgos por giro de cabeza
  const squint = clamp(p.squint + up * 0.45, 0, 1);      // AU6: mejillas suben al sonreir de verdad
  const brL = p.brow.l, brR = p.brow.r;
  const furrow = Math.max(0, -(brL.i + brR.i) / 2);
  const wrinkle = Math.max(0, (brL.r + brR.r) / 2 - 0.35);
  const ear = (s) => `<ellipse cx="${s * (205 * (1 - 0.07 * Math.min(SLIM, 1.4)) + (s > 0 ? -yaw * 24 : -yaw * 12))}" cy="8" rx="${32 * (s > 0 ? 1 - 0.3 * Math.max(0, yaw) : 1 + 0.1 * Math.max(0, yaw))}" ry="50" fill="${SKINB}" ${O8}/>`;
  return `<g>${hr.lacio ? (isBob(hr) ? bobBack(hr) : lacioBack(hr)) : hr.hd ? hdBack(hr) : hairBehind(hr)}
    ${FEM > 0.02 ? `` : `<ellipse cx="${yaw * 6}" cy="${60 + jaw * 0.6}" rx="${188 * (1 - 0.14 * Math.min(SLIM, 1.4) - 0.06 * FACEW)}" ry="${170 + jaw * 0.6}" fill="${SKINB}" ${O8}/>`}
    ${p.faceSvg ? '' : `<ellipse cx="${yaw * 4}" cy="${150 + jaw * 0.9}" rx="130" ry="22" fill="#000" opacity="0.16" filter="url(#blur8)"/>`}
    ${p.faceSvg ? p.faceSvg : FEM > 0.02 ? `<path d="${femPathStr(yaw)}" fill="${SKIN}" ${O8}/>` : `<ellipse cx="${yaw * 4}" cy="0" rx="${208 * (1 - 0.07 * Math.min(SLIM, 1.4) - 0.03 * FACEW)}" ry="210" fill="${SKIN}" ${O8}/>`}
    ${p.faceSvg ? '' : `    <ellipse cx="${-70 + yaw * 10}" cy="-70" rx="110" ry="80" fill="#fff" opacity="0.13" filter="url(#blur20)"/>
    <ellipse cx="${90 + yaw * 10}" cy="${130 + jaw * 0.6}" rx="150" ry="70" fill="#000" opacity="0.18" filter="url(#blur20)"/>`}
    ${p.faceSvg || p.hideEars ? '' : ear(-1) + ear(1)}
    ${hr.lacio ? (p.frontHair ? '' : (isBob(hr) ? bobTop(hr, yaw) : lacioTop(hr, yaw))) : hr.hd ? `<g transform="translate(${yaw * 10},0)">${hdTop(hr, yaw)}</g>` : `<g transform="translate(${yaw * 10},0)">${hairCurly(hr)}${hairTop(hr)}</g>`}
    <g transform="translate(${fx},${(p.pitch || 0) * 12})">
      <!-- pomulos / mejillas -->
      <defs><radialGradient id="rbG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${EYEX.blushCol || '#e0624a'}" stop-opacity="${EYEX.corner ? 0.5 : 1}"/><stop offset="0.55" stop-color="${EYEX.blushCol || '#e0624a'}" stop-opacity="${EYEX.corner ? 0.26 : 1}"/><stop offset="1" stop-color="${EYEX.blushCol || '#e0624a'}" stop-opacity="0"/></radialGradient></defs>${EYEX.corner ? (EYEX.nomk ? '' : (EYEX.drape ? `<g opacity="${(EYEX.nomk2 ?? 1) * (EYEX.blushK ?? 1)}"><ellipse cx="-116" cy="${44 - up * 14}" rx="78" ry="23" transform="rotate(-26 -116 ${44 - up * 14})" fill="url(#rbG)"/><ellipse cx="116" cy="${44 - up * 14}" rx="78" ry="23" transform="rotate(26 116 ${44 - up * 14})" fill="url(#rbG)"/></g>` : `<ellipse cx="-104" cy="${60 - up * 14}" rx="64" ry="48" fill="url(#rbG)" opacity="${EYEX.nomk2 ?? 1}"/><ellipse cx="104" cy="${60 - up * 14}" rx="64" ry="48" fill="url(#rbG)" opacity="${EYEX.nomk2 ?? 1}"/>`)) : `<ellipse cx="-124" cy="${58 - up * 14}" rx="${52 + up * 10}" ry="${34 + up * 6}" fill="${EYEX.blushCol || '#e0624a'}" opacity="${0.4 + up * 0.15}"/><ellipse cx="124" cy="${58 - up * 14}" rx="${52 + up * 10}" ry="${34 + up * 6}" fill="${EYEX.blushCol || '#e0624a'}" opacity="${0.4 + up * 0.15}"/>`}
      <ellipse cx="-138" cy="${22 - up * 10}" rx="46" ry="16" fill="#fff" opacity="${0.1 + up * 0.12}" filter="url(#blur8)"/><ellipse cx="138" cy="${22 - up * 10}" rx="46" ry="16" fill="#fff" opacity="${0.1 + up * 0.12}" filter="url(#blur8)"/>
      <!-- arrugas de expresion -->
      <g fill="none" stroke="#3a1d10" stroke-linecap="round" stroke-width="5">
        ${wrinkle > 0 ? `<g opacity="${clamp(wrinkle * 1.6) * 0.5}"><path d="M-110,-142 Q0,-158 110,-142"/><path d="M-96,-122 Q0,-136 96,-122"/></g>` : ''}
        ${furrow > 0.15 ? `<g opacity="${clamp(furrow) * 0.55}"><path d="M-14,-96 q-4,-16 0,-30 M14,-96 q4,-16 0,-30"/></g>` : ''}
        ${squint > 0.3 ? `<g opacity="${clamp(squint) * 0.5}"><path d="M-128,-12 l-18,-8 M-128,6 l-20,2 M128,-12 l18,-8 M128,6 l20,2"/></g>` : ''}
        ${NOSMILE.on ? '' : `<g opacity="${clamp(Math.abs(sm) * 0.6 + jaw / 60) * 0.55}"><path d="M-38,66 Q-92,96 -${86 + up * 10},${128 - up * 6}"/><path d="M38,66 Q92,96 ${86 + up * 10},${128 - up * 6}"/></g>`}
      </g>
      ${FEM > 0.02 ? `<clipPath id="femClip">${p.faceClip ? `<path d="${p.faceClip.d}" transform="${p.faceClip.tf}"/>` : `<path d="${femPathStr(yaw)}"/>`}</clipPath><g clip-path="url(#femClip)">` : ''}${makeupSvg(p.makeup, 1 - clamp(p.blink.l))}${pimplesSvg(sk.acne)}${patchesSvg(sk.acne, sk.patch)}${foamSvg(sk.foam, p.tearT || 0)}${maskSvg(sk.mask, sk.dry)}${FEM > 0.02 ? '</g>' : ''}
      ${eyeSvg(-78, p.lid.l, p.blink.l, squint, p.gaze.x, p.gaze.y, p.tears, p.tearT, 1, p.makeup)}${eyeSvg(78, p.lid.r, p.blink.r, squint, p.gaze.x, p.gaze.y, p.tears, p.tearT, -1, p.makeup)}
      ${(() => { const bs = p.browStyle || {}; const kl = bs.kl ?? bs.k ?? 0, kr = bs.kr ?? bs.k ?? 0, rd = bs.red || 0; return `${rd > 0.02 ? [-1, 1].map((s) => `<ellipse cx="${s * 76}" cy="-84" rx="72" ry="22" fill="#ff5a5a" opacity="${0.35 * rd}" filter="url(#blur8)"/>`).join('') : ''}${browSvg(-1, brL.r, brL.i, kl, bs.shortL || 0)}${browSvg(1, brR.r, brR.i, kr, bs.shortR || 0)}<ellipse cx="0" cy="${-70 + (brL.r + brR.r) * -10}" rx="18" ry="12" fill="#0f0a08" opacity="${clamp(1 - Math.max(kl, kr) * 2.2)}"/>`; })()}
      <g transform="translate(${yaw * 14},${(p.breath || 0) * 1.2})">
        ${p.noseStyle ? noseSvg(p.noseStyle, p.flare || 0, p.noseK || 1.35) : `        <ellipse cx="0" cy="48" rx="${34 + (p.flare || 0) * 3}" ry="26" fill="#7d4524" ${O8}/><ellipse cx="-9" cy="38" rx="10" ry="6" fill="#fff" opacity="0.4"/>
        <ellipse cx="-12" cy="58" rx="${7 + (p.flare || 0) * 2}" ry="5" fill="#2a130a"/><ellipse cx="12" cy="58" rx="${7 + (p.flare || 0) * 2}" ry="5" fill="#2a130a"/>`}
      </g>
      ${FEM > 0.02 ? '<g clip-path="url(#femClip)">' : ''}${glowSvg(sk.glow)}${redSvg(sk.red || 0)}${faceWrinkles(FACEW, yaw)}${p.faceSvg ? '' : femFace(FEM, SKINT && SKINT.tex, !!p.noseStyle)}${FEM > 0.02 ? '</g>' : ''}
      ${FEM > 0.02 && !p.faceSvg ? `<g clip-path="url(#femClip)" fill="none"><path d="${femPathStr(yaw)}" stroke="#3a1a0a" stroke-width="22" opacity="${0.34 * FEM * RIMK.k}" filter="url(#blur3)"/><path d="M${yaw * 4 - 128},112 C${yaw * 4 - 104},166 ${yaw * 4 - 64},196 ${yaw * 4 - 26},208 M${yaw * 4 + 128},112 C${yaw * 4 + 104},166 ${yaw * 4 + 64},196 ${yaw * 4 + 26},208" stroke="#ffe2c4" stroke-width="5" stroke-linecap="round" opacity="${0.32 * FEM}"/></g>` : ''}
      <g transform="translate(${yaw * 6},${102 + jaw * 0.8 + (p.mouth.lip ? 14 : 0) + MOUTHX.dy}) scale(${(1 - (p.mouthK ?? 0.3) * FEM) * MOUTHX.k})">${(p.mouth.lip && (p.mouth.lipP ?? 1) < 1) ? `<defs><clipPath id="lipSw"><rect x="-130" y="-90" width="${(260 * clamp(p.mouth.lipP)).toFixed(1)}" height="260"/></clipPath></defs>${mouthSvg({ ...p.mouth, lip: null }, yaw)}<g clip-path="url(#lipSw)">${mouthSvg(p.mouth, yaw)}</g>` : mouthSvg(p.mouth, yaw)}</g>
      ${(() => { const mk = p.makeup || {}; const m = mk.mole ?? 1, sc = mk.scab ?? 0; return `${m > 0.02 ? `<g transform="translate(108,70)" opacity="${m}"><circle r="9" fill="#2a1208" stroke="${OUT}" stroke-width="3"/><path d="M-2,-8 q-6,-18 -2,-28 M3,-8 q4,-16 12,-22 M6,-4 q16,-6 24,-4" stroke="#12090a" stroke-width="3" fill="none" stroke-linecap="round"/></g>` : ''}${sc > 0.02 ? `<g transform="translate(124,50)" opacity="${sc}"><circle r="12" fill="#e3342f" opacity="0.35"/><circle r="6.5" fill="#6b2a1a" stroke="#3a1409" stroke-width="2"/></g>` : ''}`; })()}
      ${FEM > 0.02 ? '<g clip-path="url(#femClip)">' : ''}<ellipse cx="-46" cy="-56" rx="30" ry="12" fill="#fff" opacity="0.14" filter="url(#blur8)"/>
      <ellipse cx="-130" cy="20" rx="40" ry="18" fill="#2e1a0c" opacity="0.3" filter="url(#blur8)"/><ellipse cx="110" cy="110" rx="46" ry="16" fill="#2e1a0c" opacity="0.3" filter="url(#blur8)"/>${FEM > 0.02 ? '</g>' : ''}
    </g>
  </g>`;
}

// ---------- cuerpo con anatomia ----------
// Miembro afilado (musculo/grasa) a lo largo de +y con tapas redondeadas. w0 base, wm medio, w1 punta.
function taper(len, w0, wm, w1) {
  return `M${-w0},0 A${w0},${w0} 0 0 1 ${w0},0 C${w0},${len * 0.25} ${wm},${len * 0.3} ${wm},${len * 0.5} C${wm},${len * 0.75} ${w1},${len * 0.85} ${w1},${len} A${w1},${w1} 0 0 1 ${-w1},${len} C${-w1},${len * 0.85} ${-wm},${len * 0.75} ${-wm},${len * 0.5} C${-wm},${len * 0.3} ${-w0},${len * 0.25} ${-w0},0Z`;
}
const SHADE_DEFS = `<defs>
  <linearGradient id="limbG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.3"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.34"/></linearGradient>
  <linearGradient id="pantG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.14"/><stop offset="0.65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.38"/></linearGradient>
  <clipPath id="shirtClip"><path d="${SHIRT_PATH()}"/></clipPath>
</defs>`;
function SHIRT_PATH() {
  if (BT && !GYM && SHIRT && (String(SHIRT).includes('gownG') || String(SHIRT).includes('redG'))) return femGownPath(BT);
  if (GYM) return `M-78,-96 C-150,-92 -262,-52 -312,34 C-352,110 -368,190 -364,270 C-362,340 -352,420 -330,500 Q0,540 330,500 C352,420 362,340 364,270 C368,190 352,110 312,34 C262,-52 150,-92 78,-96 Z`;
  const hem = []; for (let i = 0; i <= 15; i++) { const x = -330 + i * 44; hem.push(`L${x},${i % 2 ? 404 : 378}`); }
  return `M-78,-96 C-150,-92 -262,-52 -312,34 C-352,110 -368,190 -364,270 C-362,320 -350,352 -330,374 ${hem.join(' ')} L330,374 C350,352 362,320 364,270 C368,190 352,110 312,34 C262,-52 150,-92 78,-96 Z`;
}
const STRIPES = [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${-345 + i * 105}" y="-110" width="50" height="560" fill="#2ecc71" opacity="0.92"/>`).join('');
const DOTS = [[-230, 90], [-90, 160], [120, 90], [250, 220], [-190, 270], [50, 280], [-50, 350], [180, 340], [-270, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#ffd23f" stroke="${OUT}" stroke-width="3"/>`).join('');
const SHIRT_DETAIL = `
  <path d="M-300,40 C-330,120 -338,220 -334,300" stroke="#000" stroke-opacity="0.18" stroke-width="10" fill="none" filter="url(#blur8)"/>
  <path d="M300,40 C330,120 338,220 334,300" stroke="#000" stroke-opacity="0.28" stroke-width="12" fill="none" filter="url(#blur8)"/>
  <g fill="none" stroke="#000" stroke-opacity="0.2" stroke-width="6" stroke-linecap="round"><path d="M-230,250 Q-110,310 20,262"/><path d="M-90,330 Q60,372 220,320"/><path d="M-250,130 Q-170,168 -110,118"/><path d="M120,140 Q210,176 270,118"/></g>
  <ellipse cx="-110" cy="110" rx="170" ry="120" fill="#fff" opacity="0.12" filter="url(#blur20)"/>
  <ellipse cx="170" cy="330" rx="260" ry="150" fill="#000" opacity="0.22" filter="url(#blur20)"/>
  <ellipse cx="-190" cy="250" rx="58" ry="42" fill="#3a1d10" opacity="0.9"/>
  <path d="M-246,232 l16,-22 l14,18 l14,-24 l14,22 l16,-18 l14,22 l-8,26 l-18,10 l-24,-6Z" fill="${SKINB}" stroke="${OUT}" stroke-width="4"/>
  <g transform="translate(150,170) rotate(-6)"><rect x="-68" y="-58" width="136" height="116" fill="#4f7cac" stroke="${OUT}" stroke-width="5"/><path d="M-60,-50 H60 V50 H-60Z" stroke="#f4e9c8" stroke-width="5" stroke-dasharray="14 9" fill="none"/><path d="M-30,-20 h60 M-30,10 h40" stroke="#fff" stroke-opacity="0.25" stroke-width="8"/></g>
  <ellipse cx="-60" cy="300" rx="110" ry="44" fill="#4a2f14" opacity="0.32" filter="url(#blur8)"/>
  <g fill="#4a2f14" opacity="0.5">${[[-250, 120, 9], [-215, 150, 6], [40, 90, 8], [90, 310, 11], [-120, 350, 8], [250, 280, 7], [10, 345, 9], [-300, 300, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

function gymTopDetail(g) { const c = g.top === 'white' ? '#9ca3af' : g.top === 'black' ? '#ff4d8d' : '#fff';
  return `<rect x="-380" y="-110" width="760" height="520" fill="url(#gyKnit)" opacity="0.5"/><path d="M-120,-96 Q0,-40 120,-96 L120,-60 Q0,-6 -120,-60Z" fill="${c}" opacity="0.55"/><path d="M-330,150 Q0,230 330,150" stroke="#000" stroke-opacity="0.2" stroke-width="10" fill="none"/><path d="M-330,380 Q0,420 330,380" stroke="${c}" stroke-width="16" fill="none" opacity="0.8"/><path d="M-260,40 Q-300,200 -280,360" stroke="#fff" stroke-opacity="0.12" stroke-width="14" fill="none" stroke-linecap="round"/>${g.logo ? `<text x="0" y="250" font-family="Anton" font-size="84" text-anchor="middle" fill="${c}" opacity="0.9" letter-spacing="6">GYM</text>` : ''}`; }
function gymShoe(side, sty = 'A') { const s = side;
  const P = { A: { acc: '#ec4899', acc2: '#fbcfe8', dk: '#9d174d' }, B: { acc: '#64748b', acc2: '#cbd5e1', dk: '#334155' }, C: { acc: '#a855f7', acc2: '#e9d5ff', dk: '#6b21a8' } }[sty] || {};
  const chunky = sty === 'B', hi = sty === 'C'; const MS = chunky ? 30 : 20; const gid = 'sn' + sty + (s > 0 ? 'r' : 'l');
  const top = hi ? 540 : 590;                                            // altura del cuello
  const upper = `M-96,690 L-100,${top + 56} Q-102,${top + 14} -86,${top + 4} Q-66,${top - 4} -46,${top + 2} Q-28,${top + 16} -10,${top + 12} L4,${top - 12} Q18,${top - 20} 28,${top - 6} L58,${top + 40} Q98,${top + 52} 112,${top + 78} Q122,${top + 102} 110,696 L-92,696Z`;
  const mesh = `<pattern id="${gid}m" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.5" cy="1.5" r="0.95" fill="#8b95a5" fill-opacity="0.6"/><circle cx="4.5" cy="4.5" r="0.95" fill="#8b95a5" fill-opacity="0.6"/></pattern>`;
  const laceOn = (t) => ({ x: lerp(-6, 54, t), y: lerp(top + 6, top + 44, t) });
  const laces = [0, 1, 2, 3, 4].map((i) => { const t = (i + 0.4) / 5, p = laceOn(t), nx = 0.55, ny = -0.83; const x1 = p.x - nx * 11, y1 = p.y - ny * 11, x2 = p.x + nx * 11, y2 = p.y + ny * 11;
    return `<path d="M${(x1 - 6).toFixed(1)},${(y1 + 4).toFixed(1)} L${(x2 + 6).toFixed(1)},${(y2 - 4).toFixed(1)}" stroke="${OUT}" stroke-width="8" stroke-linecap="round"/><path d="M${(x1 - 6).toFixed(1)},${(y1 + 4).toFixed(1)} L${(x2 + 6).toFixed(1)},${(y2 - 4).toFixed(1)}" stroke="#fff" stroke-width="4.8" stroke-linecap="round"/><path d="M${(x1 - 4).toFixed(1)},${(y1 + 3).toFixed(1)} L${(x2 + 4).toFixed(1)},${(y2 - 5).toFixed(1)}" stroke="#cbd5e1" stroke-width="1" opacity="0.8"/><circle cx="${(p.x - 6).toFixed(1)}" cy="${(p.y + 9).toFixed(1)}" r="3.2" fill="#e5e7eb" stroke="${OUT}" stroke-width="1.8"/><circle cx="${(p.x + 9).toFixed(1)}" cy="${(p.y - 10).toFixed(1)}" r="3.2" fill="#e5e7eb" stroke="${OUT}" stroke-width="1.8"/>`; }).join('');
  const bow = `<g transform="translate(-14,${top + 4})"><path d="M0,0 C-26,-22 -40,-4 -24,8 C-14,12 -6,6 0,0Z" fill="#fff" stroke="${OUT}" stroke-width="3.2"/><path d="M0,0 C22,-26 38,-14 28,0 C20,8 8,6 0,0Z" fill="#fff" stroke="${OUT}" stroke-width="3.2"/><circle r="5" fill="#fff" stroke="${OUT}" stroke-width="3"/><path d="M-2,4 q-10,22 -20,30 M2,4 q8,22 16,32" stroke="${OUT}" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M-2,4 q-10,22 -20,30 M2,4 q8,22 16,32" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>`;
  const inner = `<g transform="scale(${s},1)"><defs>${mesh}<linearGradient id="${gid}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.65" stop-color="#eef2f6"/><stop offset="1" stop-color="#c3ccd8"/></linearGradient><linearGradient id="${gid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dbe4"/></linearGradient></defs>
    <ellipse cx="6" cy="${718 + (MS - 20) * 0.6}" rx="138" ry="20" fill="#000" opacity="0.3"/>
    <path d="M-104,${690 - 2} L116,${692} Q132,${704} 118,${698 + MS} L-98,${702 + MS} Q-112,${690 + MS / 2} -104,688Z" fill="url(#${gid}s)" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-100,${700 + MS - 6} L118,${696 + MS - 6}" stroke="#aab4c2" stroke-width="3" opacity="0.8"/><path d="M-100,${696} Q8,${704} 116,${698}" stroke="${P.acc}" stroke-width="6" fill="none"/>
    ${[...Array(12)].map((_, i) => `<path d="M${-86 + i * 17.5},${700 + MS - 14} v7" stroke="#8b95a5" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>`).join('')}
    <path d="M-98,${702 + MS} L118,${698 + MS}" stroke="#1f2937" stroke-width="7" stroke-linecap="round"/>
    <path d="${upper}" fill="url(#${gid}u)" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><path d="${upper}" fill="url(#${gid}m)"/>
    <path d="M60,${top + 42} Q100,${top + 54} 112,${top + 80} Q121,${top + 102} 109,694 L70,694 Q82,${top + 90} 60,${top + 42}Z" fill="#fff" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M64,${top + 50} Q96,${top + 62} 104,${top + 84}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3.4" fill="none"/>${[0, 1, 2, 3].map((i) => `<circle cx="${96 + i * 3}" cy="${top + 74 + i * 6}" r="1.8" fill="#8b95a5"/>`).join('')}
    <path d="M-92,${top + 72} Q-40,${top + 70} 10,${top + 84} Q52,${top + 96} 64,${top + 60} L72,${top + 62} Q60,${top + 112} 8,${top + 104} Q-44,${top + 92} -92,${top + 92}Z" fill="${P.acc}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-84,${top + 78} Q-36,${top + 76} 10,${top + 90} Q46,${top + 100} 60,${top + 66}" stroke="#fff" stroke-width="2.4" fill="none" opacity="0.7"/>
    <path d="M-100,${top + 56} L-100,${top + 8} Q-104,${top - 4} -86,${top - 6} L-84,${top + 56}Z" fill="#fff" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-98,${top + 50} L-98,${top + 14}" stroke="${P.acc}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-86,${top + 4} Q-66,${top - 10} -46,${top - 2} Q-28,${top + 12} -10,${top + 8} L4,${top - 16} Q18,${top - 24} 30,${top - 8}" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-86,${top + 4} Q-66,${top - 10} -46,${top - 2} Q-28,${top + 12} -10,${top + 8} L4,${top - 16} Q18,${top - 24} 30,${top - 8}" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
    <path d="M6,${top - 12} Q18,${top - 20} 26,${top - 6} L44,${top + 26} Q26,${top + 30} 8,${top + 18}Z" fill="#f8fafc" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><rect x="10" y="${top - 4}" width="20" height="9" rx="3" fill="${P.acc}" stroke="${OUT}" stroke-width="2.2" transform="rotate(32 20 ${top})"/>
    ${laces}${bow}
    <ellipse cx="26" cy="${top + 64}" rx="34" ry="8" fill="#fff" opacity="0.6" transform="rotate(14 26 ${top + 64})"/><path d="M-90,688 Q-92,${top + 100} -88,${top + 92}" stroke="#fff" stroke-width="3" opacity="0.5" fill="none"/>
  </g>`;
  return `<g transform="translate(${s * 10},0)">${inner}</g>`; }
function gymPantDetail(len, w1) { return `<rect x="${-w1}" y="0" width="${2 * w1}" height="${len}" fill="url(#gyKnit)" opacity="0.55"/>`; }
function legSvg(side, leg) {
  const hx = side * 100, hy = 520;
  const thighRot = leg.thigh || 0, kneeRot = leg.knee || 0;
  const pant = (len, w0, wm, w1) => `<path d="${taper(len, w0, wm, w1)}" fill="${PANTS}" ${O8}/><path d="${taper(len, w0, wm, w1)}" fill="url(#pantG)"/>${GYM ? `<clipPath id="lc${side}"><path d="${taper(len, w0, wm, w1)}"/></clipPath><g clip-path="url(#lc${side})">${gymPantDetail(len, w0)}<path d="M${-side * (w0 * 0.55)},0 L${-side * (w1 * 0.55)},${len}" stroke="#fff" stroke-width="8" opacity="0.85"/></g>` : ''}`;
  return `<g transform="translate(${hx},${hy}) rotate(${thighRot})">
    ${pant(112, 92, 88, 66)}
    <g transform="translate(0,108) rotate(${kneeRot})">
      <path d="${taper(96, 56, 56, 40)}" fill="${SKINB}" ${O8} transform="translate(0,20)"/><path d="${taper(96, 56, 56, 40)}" fill="url(#limbG)" transform="translate(0,20)"/>
      <path d="${taper(62, 70, 66, 62)}" fill="${PANTS}" ${O8} transform="translate(0,-8)"/><path d="${taper(62, 70, 66, 62)}" fill="url(#pantG)" transform="translate(0,-8)"/>
      ${GYM ? `<rect x="-62" y="52" width="124" height="22" rx="6" fill="#8a919d" stroke="${OUT}" stroke-width="5"/>${[...Array(9)].map((_, i) => `<path d="M${-54 + i * 13.5},54 v18" stroke="#fff" stroke-opacity="0.35" stroke-width="2.4"/>`).join('')}` : '<path d="M-62,62 l9,-8 l7,10 l8,-9 l9,10 l8,-9 l9,10 l8,-9 l8,10 l8,-9 l8,8" stroke="#e9d9b8" stroke-width="3" fill="none"/>'}
      ${GYM ? '' : `<ellipse cx="0" cy="-6" rx="38" ry="28" fill="${SKINB}" stroke="${OUT}" stroke-width="5"/><path d="M-30,-14 l8,6 l6,-8 l7,8 l7,-8 l7,8 l8,-6" stroke="#e9d9b8" stroke-width="3" fill="none"/>`}
      <path d="M-18,0 q18,12 36,0" stroke="#000" stroke-opacity="0.22" stroke-width="4" fill="none"/>
      <ellipse cx="${-side * 22}" cy="62" rx="9" ry="12" fill="#fff" opacity="0.1"/>
      <g transform="translate(0,120) rotate(${-(thighRot + kneeRot)}) translate(0,-650)">${GYM ? gymShoe(side, GYM.shoe) : foot(0, O8, SKINB, true, side < 0 ? '#e8629c' : '#7fb069')}</g>
    </g>
  </g>`;
}

// Brazo continuo (estilo videojuego): silueta unida (pasada de contorno + pasada de relleno), sin cortes ni bolas.
const AS = { A: { u: [27, 25, 21], f: [21, 18, 13], fl: 46, fw: 8.6, bones: 0, nail: '#e9aab9' }, B: { u: [26, 24, 20], f: [20, 17, 12], fl: 48, fw: 8.2, bones: 1, nail: '#e7b3b8' }, C: { u: [25, 23, 19], f: [19, 16, 11.5], fl: 54, fw: 7.6, bones: 1, nail: '#ff9fb8' } };
function fingerPath(w0, w1, len) { return `M${-w0},0 L${-w1},${len - w1} A${w1},${w1} 0 0 0 ${w1},${len - w1} L${w0},0Z`; }

function nailSvg(w, len, i, big = false) { const x = w * 0.8, y0 = len - w - 9, y1 = len - 2 + (NST === 'E' ? 7 : 0), id = 'nl' + i + (big ? 'b' : '') + NST;
  const shape = NST === 'E' ? `M${-x},${y0 + 8} Q${-x},${y0 - 2} 0,${y0 - 3} Q${x},${y0 - 2} ${x},${y0 + 8} L${x * 0.55},${y1} Q0,${y1 + 6} ${-x * 0.55},${y1}Z` : `M${-x},${y0 + 8} Q${-x},${y0 - 2} 0,${y0 - 3} Q${x},${y0 - 2} ${x},${y0 + 8} L${x * 0.9},${y1 - 6} Q0,${y1 + 3} ${-x * 0.9},${y1 - 6}Z`;
  const gold = 'url(#goldG)', red = 'url(#nailRed)'; let d = '';
  if (NST === 'A') d = `<rect x="${-x}" y="${y1 - 11}" width="${2 * x}" height="14" fill="${gold}"/>`;
  else if (NST === 'B') d = i === 2 ? `<rect x="${-x}" y="${y0 - 4}" width="${2 * x}" height="${y1 - y0 + 8}" fill="${gold}"/>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${(k % 2 ? 1 : -1) * x * 0.35}" cy="${y0 + 4 + k * 3.4}" r="1.4" fill="#fff6c0"/>`).join('')}` : '';
  else if (NST === 'C') d = [...Array(16)].map((_, k) => { const t = k / 15; return `<circle cx="${((k * 37) % 100 / 100 - 0.5) * 2 * x * 0.8}" cy="${y1 - 1 - t * (y1 - y0) * 0.75}" r="${(1.1 + (k % 3) * 0.55).toFixed(2)}" fill="${gold}" opacity="${(0.95 - t * 0.6).toFixed(2)}"/>`; }).join('');
  else if (NST === 'D') d = `<path d="M${-x},${y0 + 14} L${x},${y0 + 3} M${-x},${y0 + 22} L${x},${y0 + 11}" stroke="${gold}" stroke-width="2" fill="none"/><path d="M${-x * 0.9},${y0 + 6} Q0,${y0 - 3} ${x * 0.9},${y0 + 6}" stroke="${gold}" stroke-width="2.6" fill="none"/>`;
  else if (NST === 'E') d = `<path d="${shape}" fill="none" stroke="${gold}" stroke-width="2.4"/><path d="M0,${y0 + 2} L0,${y1 - 3}" stroke="${gold}" stroke-width="1.6" opacity="0.8"/>`;
  return `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="${red}" stroke="#4a0610" stroke-width="1.6"/><g clip-path="url(#${id})">${d}</g><path d="M${-x * 0.45},${y0 + 3} Q${-x * 0.5},${(y0 + y1) / 2} ${-x * 0.3},${y1 - 8}" stroke="#fff" stroke-opacity="0.7" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
function handF(sd, o, S, pass, curl, spread) {
  const fill = pass === 'o' ? OUT : SKINB, st = pass === 'o' ? `stroke="${OUT}" stroke-width="8" stroke-linejoin="round"` : '';
  const P = `fill="${fill}" ${st}`;
  const palm = `<path d="M-14,-4 C-20,16 -27,34 -26,52 C-24,64 24,64 26,52 C27,34 20,16 14,-4Z" ${P}/>`;
  const FING = [[-27, 52, 0.76, -8], [-9, 58, 1.0, -2.5], [9.5, 58, 0.96, 2.5], [27, 52, 0.7, 9]];
  const fin = FING.map(([dx, y, lk, rot], i) => { const cv = Math.min(1, Math.max(0, curl * (0.9 + 0.15 * i))); const len = S.fl * lk * (1.15 - 0.4 * cv) * 1.25; const rr = (rot + (i - 1.5) * 8 * spread) * sd;
    const w0 = S.fw * (i === 3 ? 0.85 : 1), w1 = w0 * 0.72;
    const g = `<g transform="translate(${dx * sd},${y - 4}) rotate(${rr})"><path d="${fingerPath(w0, w1, len)}" ${P}/>`;
    if (pass === 'o') return g + '</g>';
    return g + `<path d="M${-w1 + 2},${len * 0.5} h${2 * w1 - 4}" stroke="#000" stroke-opacity="0.22" stroke-width="2.4"/><path d="M${-w1 * 0.7},${len * 0.2} h${1.4 * w1}" stroke="#000" stroke-opacity="0.16" stroke-width="2"/>${NST ? nailSvg(w1, len, i) : `<path d="M${-w1 * 0.8},${len - w1 - 7} Q0,${len - w1 - 14} ${w1 * 0.8},${len - w1 - 7} L${w1 * 0.65},${len - 5} Q0,${len + 1} ${-w1 * 0.65},${len - 5}Z" fill="${S.nail}" stroke="#7a3b3b" stroke-opacity="0.35" stroke-width="1.5"/>`}</g>`; }).join('');
  const thumb = `<g transform="translate(${-sd * 24},22) rotate(${sd * -34})"><path d="${fingerPath(S.fw * 1.1, S.fw * 0.82, 44 - 10 * curl)}" ${P}/>${pass === 'o' ? '' : `${NST ? nailSvg(S.fw * 0.9, 44 - 10 * curl + 4, 9) : `<path d="M${-S.fw * 0.7},${44 - 10 * curl - 18} Q0,${44 - 10 * curl - 24} ${S.fw * 0.7},${44 - 10 * curl - 18} L${S.fw * 0.55},${44 - 10 * curl - 5} Q0,${44 - 10 * curl} ${-S.fw * 0.55},${44 - 10 * curl - 5}Z" fill="${S.nail}" stroke="#7a3b3b" stroke-opacity="0.35" stroke-width="1.5"/>`}`}</g>`;
  if (pass === 'o') return `${thumb}${fin}${palm}`;
  const dets = `<path d="M-20,28 q8,6 14,0 M-4,26 q8,6 14,0 M12,28 q8,6 14,0" stroke="#000" stroke-opacity="0.2" stroke-width="2.4" fill="none"/>${S.bones ? `<g fill="#fff" opacity="0.22">${[-16, -3, 10, 21].map((x) => `<ellipse cx="${x}" cy="40" rx="4.5" ry="3"/>`).join('')}</g><path d="M-8,0 L-8,38 M2,0 L2,38 M11,0 L12,36" stroke="#000" stroke-opacity="0.13" stroke-width="2.4"/>` : ''}<path d="M-10,10 Q0,18 10,10" stroke="#fff" stroke-opacity="0.14" stroke-width="4" fill="none"/>`;
  return `${thumb}${palm}${fin}${dets}`;
}
function armF(side, arm) {
  const S = AS[AST] || AS.A;
  const k = arm.rot1 !== undefined ? { S: { x: side * 296 * Math.max(0.46, 1 - 0.115 * SLIM), y: (SHT ? 22 : 58) }, rot1: arm.rot1, rot2: arm.rot2 } : solveArm(side, arm.t);
  const wrist = arm.w || 0, curl = arm.curl ?? 0.3, spread = arm.spread ?? 0.15, sw = Math.max(0.62, 1 - 0.07 * SLIM);
  const [u0, um, u1] = S.u, [f0, fm, f1] = S.f;
  const sleeve = `<g transform="translate(0,-26) scale(${sw},1)"><path d="${taper(112, 82, 84, 74)}" fill="${SHIRT}" ${O8}/><path d="${taper(112, 82, 84, 74)}" fill="url(#pantG)" opacity="0.55"/><path d="M-72,74 Q0,92 72,74" stroke="#2ecc71" stroke-width="16" fill="none" opacity="0.9"/></g>`;
  const longS = SHT === 'C';
  const shortSl = taper(96, u0 + 6, um + 5, u1 + 4);
  const sleeveX = SHT === 'A' ? `<path d="${shortSl}" fill="${SHIRT}" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><path d="${shortSl}" fill="url(#pantG)"/><path d="M${-u1 - 4},92 Q0,104 ${u1 + 4},92" stroke="#2ecc71" stroke-width="9" fill="none"/>` : SHT === 'B' ? `<circle cx="0" cy="2" r="${u0 + 3}" fill="${SKINB}"/><ellipse cx="${-side * 6}" cy="-6" rx="11" ry="7" fill="#fff" opacity="0.14"/>` : SHT === 'C' ? `<ellipse cx="0" cy="0" rx="${u0 + 3}" ry="${u0 + 3}" fill="${SHIRT}"/>` : sleeve;
  const pass = (ps) => { const o = ps === 'o', P = (pth) => `<path d="${pth}" fill="${o ? OUT : (longS ? SHIRT : SKINB)}" ${o ? `stroke="${OUT}" stroke-width="8" stroke-linejoin="round"` : ''}/>`;
    const up = taper(L1 + 4, u0, um, u1), fo = taper(L2 + 6, f0, fm, f1);
    const gG = longS ? 'url(#pantG)' : 'url(#limbG)'; const upD = o ? '' : `<path d="${up}" fill="${gG}"/>`, foD = o ? '' : `<path d="${fo}" fill="${gG}"/>`;
    const elbowBone = !o && S.bones && !longS ? `<ellipse cx="${-side * 6}" cy="2" rx="9" ry="7" fill="#000" opacity="0.14"/><path d="M${-side * 4},${-12} q${side * 8},12 0,24" stroke="#fff" stroke-opacity="0.18" stroke-width="3" fill="none"/>` : '';
    const wristBone = !o && S.bones && !longS ? `<circle cx="${side * 7}" cy="${L2 - 6}" r="5" fill="#fff" opacity="0.2"/><path d="M-5,${L2 - 28} L-4,${L2 - 4} M6,${L2 - 28} L5,${L2 - 4}" stroke="#000" stroke-opacity="0.12" stroke-width="2.4"/>` : '';
    return `<g transform="translate(${k.S.x},${k.S.y}) rotate(${k.rot1})">${P(up)}${upD}
      <g transform="translate(0,${L1}) rotate(${k.rot2})">${P(fo)}${foD}${elbowBone}${wristBone}
        <g transform="translate(0,${L2}) rotate(${wrist})"><g transform="scale(0.98)">${handF(side, O8, S, ps, curl, spread)}</g></g>${!o && RED ? `<g transform="translate(0,${L2 - 8})"><ellipse rx="${f1 + 3}" ry="6" fill="url(#goldG)" stroke="${OUT}" stroke-width="3"/><ellipse cx="0" cy="-2" rx="${f1 + 1}" ry="3" fill="#fff" opacity="0.35"/></g>` : ''}</g>${o ? '' : sleeveX}</g>`; };
  return pass('o') + pass('f');
}
function armSvg(side, arm) {
  if (AST) return armF(side, arm);
  const k = arm.rot1 !== undefined ? { S: { x: side * 296 * Math.max(0.46, 1 - 0.115 * SLIM), y: (SHT ? 22 : 58) }, rot1: arm.rot1, rot2: arm.rot2 } : solveArm(side, arm.t);
  const wrist = arm.w || 0;
  const aw0 = Math.max(0.5, 1 - 0.12 * SLIM), aw = Math.max(0.5, 1 - 0.12 * SLIM), sw = Math.max(0.62, 1 - 0.07 * SLIM), hs = 0.95 * Math.max(0.74, 1 - 0.06 * SLIM);
  const sleeve = `<g transform="translate(0,-26) scale(${sw},1)"><path d="${taper(112, 82, 84, 74)}" fill="${SHIRT}" ${O8}/><path d="${taper(112, 82, 84, 74)}" fill="url(#pantG)" opacity="0.55"/>
      ${GYM ? `<path d="M-76,96 Q0,116 76,96 L72,118 Q0,138 -72,118Z" fill="#8a919d" stroke="${OUT}" stroke-width="5"/>${[0,1,2,3,4,5].map((i) => `<path d="M${-58 + i * 23},100 v18" stroke="#fff" stroke-opacity="0.35" stroke-width="2.4"/>`).join('')}` : `<path d="M-72,74 Q0,92 72,74" stroke="#2ecc71" stroke-width="16" fill="none" opacity="0.9"/><path d="M-76,100 Q0,122 76,100 L72,122 Q0,144 -72,122Z" fill="#c95f12" stroke="${OUT}" stroke-width="5" transform="translate(0,-8)"/>`}</g>`;
  return `<g transform="translate(${k.S.x},${k.S.y}) rotate(${k.rot1})">
    <path d="${taper(L1 + 6, 58 * Math.max(0.5, 1 - 0.12 * SLIM), 62 * Math.max(0.5, 1 - 0.12 * SLIM), 46 * Math.max(0.55, 1 - 0.1 * SLIM))}" fill="${SKINB}" ${O8}/><path d="${taper(L1 + 6, 58 * Math.max(0.5, 1 - 0.12 * SLIM), 62 * Math.max(0.5, 1 - 0.12 * SLIM), 46 * Math.max(0.55, 1 - 0.1 * SLIM))}" fill="url(#limbG)"/>${BODYW > 0.02 ? `<g opacity="${(0.55 * BODYW).toFixed(2)}" stroke="#2a1208" stroke-linecap="round" fill="none">${[0,1,2,3,4,5].map((i) => `<path d="M${-18 * aw0},${40 + i * 18} q${18 * aw0},${6 + (i % 2) * 5} ${36 * aw0},${(i % 3) - 1}" stroke-width="${2.6 + (i % 2)}"/>`).join('')}<path d="M${-22 * aw0},${L1 - 30} q${20 * aw0},22 ${44 * aw0},0" stroke-width="4"/></g>` : ''}
    <g transform="translate(0,${L1}) rotate(${k.rot2})">
      <path d="${taper(L2 + 8, 46 * aw, 50 * aw, 34 * aw)}" fill="${SKINB}" ${O8}/><path d="${taper(L2 + 8, 46 * aw, 50 * aw, 34 * aw)}" fill="url(#limbG)"/>
      <path d="M-26,8 q26,18 52,0" stroke="#000" stroke-opacity="0.25" stroke-width="4" fill="none"/>${BODYW > 0.02 ? `<g opacity="${(0.5 * BODYW).toFixed(2)}" stroke="#2a1208" stroke-linecap="round" fill="none">${[0,1,2,3,4].map((i) => `<path d="M${-16 * aw},${30 + i * 20} q${16 * aw},${5 + (i % 2) * 4} ${32 * aw},${(i % 3) - 1}" stroke-width="${2.4 + (i % 2)}"/>`).join('')}</g>` : ''}<ellipse cx="${-side * 10}" cy="2" rx="14" ry="9" fill="#fff" opacity="0.12"/>
      <path d="M-26,70 q-6,26 0,52 M10,66 q8,28 2,56" stroke="#000" stroke-opacity="0.12" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g transform="translate(0,${L2}) rotate(${wrist})">
        <ellipse cx="0" cy="-4" rx="${38 * aw}" ry="10" fill="#ff7ab6" stroke="${OUT}" stroke-width="4"/>${[-24, -8, 8, 24].map((x) => `<circle cx="${x * aw}" cy="-4" r="4.5" fill="#ffe14d" stroke="${OUT}" stroke-width="1.5"/>`).join('')}
        <g transform="scale(${hs})">${hand(0, 34, side, O8, SKINB, true, arm.curl ?? 0.3, arm.spread ?? 0.15, arm.tt || 0)}</g>
      </g>
    </g>
    ${sleeve}
  </g>`;
}


// ---------- ropa elegante / traje neon / joyas / tacones ----------
const GOWN_PATH = 'M-78,-96 C-150,-92 -262,-52 -312,34 C-352,110 -368,190 -364,270 C-360,330 -346,380 -352,430 C-362,520 -396,640 -424,742 Q0,800 424,742 C396,640 362,520 352,430 C346,380 360,330 364,270 C368,190 352,110 312,34 C262,-52 150,-92 78,-96 Z';
const GYM_DEFS = `<defs><linearGradient id="gyPant" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7280"/><stop offset="0.45" stop-color="#a8afb9"/><stop offset="1" stop-color="#69707c"/></linearGradient>
  <pattern id="gyKnit" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="none"/><path d="M0,9 L4.5,0 L9,9" stroke="#fff" stroke-opacity="0.16" stroke-width="1.6" fill="none"/><circle cx="2" cy="3" r="0.8" fill="#3b4150" fill-opacity="0.5"/><circle cx="6.5" cy="6.5" r="0.8" fill="#fff" fill-opacity="0.25"/></pattern>
  <linearGradient id="gyTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fc6"/><stop offset="0.5" stop-color="#ec4899"/><stop offset="1" stop-color="#a21d63"/></linearGradient>
  <linearGradient id="gyTopW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#e5e7eb"/><stop offset="1" stop-color="#b6bcc6"/></linearGradient>
  <linearGradient id="gyTopK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3f4c"/><stop offset="0.5" stop-color="#1f232d"/><stop offset="1" stop-color="#0f1218"/></linearGradient></defs>`;
const OUTFIT_DEFS = `<defs>
  <linearGradient id="gownG" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#064e3b"/><stop offset="0.22" stop-color="#10b981"/><stop offset="0.38" stop-color="#6ee7b7"/><stop offset="0.52" stop-color="#059669"/><stop offset="0.8" stop-color="#065f46"/><stop offset="1" stop-color="#022c22"/></linearGradient>
  <linearGradient id="neonG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2bd6"/><stop offset="0.5" stop-color="#fff200"/><stop offset="1" stop-color="#00f0ff"/></linearGradient>
  <linearGradient id="redG" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#5a0711"/><stop offset="0.3" stop-color="#a8101f"/><stop offset="0.5" stop-color="#d12333"/><stop offset="0.75" stop-color="#8e0c1a"/><stop offset="1" stop-color="#4a050e"/></linearGradient>
  <linearGradient id="nailRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4a5c"/><stop offset="0.5" stop-color="#d0102a"/><stop offset="1" stop-color="#7a0716"/></linearGradient>
  <linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.5" stop-color="#d4a017"/><stop offset="1" stop-color="#8a6508"/></linearGradient>
  <clipPath id="gownClip"><path d="${GOWN_PATH}"/></clipPath></defs>`;
function jewelHead(of) {
  const j = of && of.jewel ? clamp(of.jewel) : 0; if (j <= 0.02) return '';
  const drop = (s) => `<g transform="translate(${s * 205},58)" opacity="${j}"><circle r="9" fill="url(#goldG)" stroke="${OUT}" stroke-width="3"/><path d="M0,9 L0,34" stroke="#d4a017" stroke-width="4"/><path d="M0,30 l-11,22 l11,16 l11,-16Z" fill="url(#goldG)" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><circle cx="-3" cy="48" r="4" fill="#fff" opacity="0.9"/></g>`;
  return `<g transform="translate(0,0)">${drop(-1)}${drop(1)}</g>`;
}
function gownWrinkles(L) { const o = 0.1 + 0.16 * L; const lines = [[-300,130,-120,230],[300,130,120,230],[-320,300,-150,380],[320,300,150,380],[-210,180,-60,300],[210,180,60,300],[-100,210,-30,330],[100,210,30,330]].map(([x1,y1,x2,y2]) => `<path d="M${x1},${y1} Q${(x1+x2)/2 + (x1<0?-18:18)},${(y1+y2)/2 + 26} ${x2},${y2}" stroke="#021f17" stroke-width="${7 + 4 * L}" fill="none" stroke-linecap="round" opacity="${o}"/><path d="M${x1 + (x1<0?10:-10)},${y1 - 2} Q${(x1+x2)/2 + (x1<0?-6:6)},${(y1+y2)/2 + 20} ${x2 + (x1<0?10:-10)},${y2 - 2}" stroke="#a7f3d0" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="${o * 0.8}"/>`).join('');
  const belt = [-1,1].map((s) => [0,1,2,3].map((i) => `<path d="M${s * (60 + i * 44)},392 q${s * 8},-30 ${s * 2},-66" stroke="#021f17" stroke-width="${6 + 3 * L}" fill="none" stroke-linecap="round" opacity="${o}"/>`).join('')).join('');
  const fine = [...Array(46)].map((_, i) => { const x = -330 + (i * 61) % 660, y = 60 + (i * 97) % 640, l = 40 + (i % 5) * 18, sg = i % 2 ? 1 : -1; return `<path d="M${x},${y} q${sg * 10},${l / 2} ${sg * 2},${l}" stroke="#021f17" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${(0.3 * L).toFixed(2)}"/><path d="M${x + 4},${y + 2} q${sg * 10},${l / 2} ${sg * 2},${l}" stroke="#b9f7dc" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="${(0.25 * L).toFixed(2)}"/>`; }).join('');
  const extra = L >= 1.5 ? [...Array(14)].map((_, i) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), x1 = s * (30 + k * 38), y1 = 330 + (k % 3) * 8; return `<path d="M${x1},${y1} Q${x1 + s * (30 + k * 6)},${y1 - 40} ${x1 + s * (90 + k * 8)},${y1 - 70 - k * 6}" stroke="#021f17" stroke-width="${6 + k}" fill="none" stroke-linecap="round" opacity="${0.4 + 0.05 * k}"/><path d="M${x1},${y1 + 8} Q${x1 + s * (30 + k * 6)},${y1 - 30} ${x1 + s * (90 + k * 8)},${y1 - 62 - k * 6}" stroke="#b9f7dc" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.4"/>`; }).join('') + [...Array(10)].map((_, i) => { const y = 120 + i * 22, s = i % 2 ? 1 : -1; return `<path d="M${-240 + (i * 31) % 80},${y} q120,${14 * s} 240,${-4 * s} t240,${6 * s}" stroke="#021f17" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.32"/>`; }).join('') + [...Array(12)].map((_, i) => `<path d="M${-300 + i * 54},${560 + (i % 3) * 20} q${i % 2 ? 14 : -14},70 ${i % 2 ? 4 : -4},150" stroke="#021f17" stroke-width="${8 + i % 3 * 2}" fill="none" stroke-linecap="round" opacity="0.38"/><path d="M${-292 + i * 54},${558 + (i % 3) * 20} q${i % 2 ? 14 : -14},70 ${i % 2 ? 4 : -4},150" stroke="#b9f7dc" stroke-width="3" fill="none" opacity="0.35"/>`).join('') : '';
  const sag = `<path d="M-330,400 Q-160,470 0,440 Q160,470 330,400 L330,430 Q160,500 0,470 Q-160,500 -330,430Z" fill="#064e3b" opacity="${0.3 * L}"/><path d="M-300,640 Q-150,690 0,670 Q150,690 300,640" stroke="#021f17" stroke-width="${6 + 3 * L}" fill="none" opacity="${0.3 * L}"/>`;
  return `<g clip-path="url(#${BT ? 'gownClipB' : 'gownClip'})">${fine}${sag}${lines}${belt}${extra}<path d="M-340,430 Q-150,486 0,470 Q150,486 340,430 L350,470 Q0,520 -350,470Z" fill="#064e3b" opacity="${0.25 * L}"/></g>`; }
const BTS = { A: { sh: 300, bu: 328, wa: 196, hp: 392, wy: 300 }, B: { sh: 280, bu: 352, wa: 150, hp: 410, wy: 292 }, C: { sh: 316, bu: 318, wa: 250, hp: 378, wy: 306 } };
function femGownPath(k) { const S = BTS[k] || BTS.A;
  const bare = SHT === 'B';
  const P0 = bare ? [S.sh - 26, 34] : [78, -96], seg = [bare ? [[S.sh - 6, 70], [S.bu + 4, 110], [S.bu, 160]] : [[130, -92], [S.sh - 40, -66], [S.sh, -6]], ...(bare ? [] : [[[S.sh + 6, 50], [S.bu + 6, 90], [S.bu, 160]]]), [[S.bu - 8, 215], [S.wa + 10, 252], [S.wa, S.wy]], [[S.wa - 2, S.wy + 56], [S.hp, 380], [S.hp, 450]], [[S.hp + 6, 560], [396, 640], [424, 742]]];
  const pts = [P0, ...seg.map((s) => s[2])]; const f = (a) => a.join(',');
  let d = `M${f(P0)}` + seg.map((s) => ` C${f(s[0])} ${f(s[1])} ${f(s[2])}`).join('') + ' Q0,800 -424,742';
  for (let i = seg.length - 1; i >= 0; i--) { const s = seg[i], e = pts[i]; d += ` C${f([-s[1][0], s[1][1]])} ${f([-s[0][0], s[0][1]])} ${f([-e[0], e[1]])}`; }
  return (bare ? d.replace(/^M/, 'M') + ` Q0,${P0[1] + 40} ${P0[0]},${P0[1]}` : d) + ' Z'; }
function redLayer(of, t) {
  const S = BTS[BT || 'C'] || BTS.C, xt = S.sh - 30, wa = S.wa, bu = S.bu, hp = S.hp;
  const f = (n) => n.toFixed(1);
  const mir = (pts) => pts;
  const corset = `M${-xt},46 Q${-xt * 0.55},18 ${-xt * 0.14},54 Q0,74 ${xt * 0.14},54 Q${xt * 0.55},18 ${xt},46 C${xt + 8},100 ${bu},112 ${bu - 4},152 C${bu - 12},205 ${wa + 10},232 ${wa + 6},266 L${-wa - 6},266 C${-wa - 10},232 ${-bu + 12},205 ${-bu + 4},152 C${-bu},112 ${-xt - 8},100 ${-xt},46Z`;
  const skin = `<path d="M-66,-136 L66,-136 C130,-118 ${xt - 20},-84 ${xt + 8},-30 L${xt + 12},80 L${-xt - 12},80 L${-xt - 8},-30 C${-xt + 20},-84 -130,-118 -66,-136Z" fill="${SKINB}" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><path d="M-66,-136 L66,-136 C130,-118 ${xt - 20},-84 ${xt + 8},-30" fill="none" stroke="#fff" stroke-opacity="0.1" stroke-width="10" transform="translate(0,12)"/>
    <path d="M${-wa - 6},262 L${wa + 6},262 L${wa + 2},310 L${-wa - 2},310Z" fill="${SKINB}" stroke="${OUT}" stroke-width="6"/><path d="M${-wa - 4},262 L${-wa - 2},310 M${wa + 4},262 L${wa + 2},310" stroke="${OUT}" stroke-width="7"/><ellipse cx="0" cy="292" rx="5" ry="7" fill="#2a1208" opacity="0.6"/>`;
  const bones = [-0.8, -0.55, -0.3, -0.1, 0.1, 0.3, 0.55, 0.8].map((k) => `<path d="M${f(k * xt)},${k === 0 ? 70 : 78} C${f(k * bu)},150 ${f(k * wa * 1.05)},215 ${f(k * wa)},258" stroke="#2a050a" stroke-opacity="0.45" stroke-width="4" fill="none"/>`).join('');
  const cor = `<path d="${corset}" fill="url(#redG)" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><clipPath id="corClip"><path d="${corset}"/></clipPath><g clip-path="url(#corClip)">${bones}<path d="M${-bu + 40},90 C${-bu + 50},170 ${-wa + 30},220 ${-wa + 30},258" stroke="#ff8a96" stroke-opacity="0.35" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M${-xt},46 Q${-xt * 0.55},18 ${-xt * 0.14},54 Q0,74 ${xt * 0.14},54 Q${xt * 0.55},18 ${xt},46" stroke="#ff8a96" stroke-opacity="0.4" stroke-width="6" fill="none"/></g>`;
  const skirtL = `M${-wa - 4},296 C${-wa - 12},350 ${-hp},400 ${-hp},452 C${-hp},560 ${-hp - 20},640 ${-hp - 50},684 C${-hp - 90},720 -330,742 -430,750`;
  const skirt = `${skirtL} Q0,806 430,750 C330,742 ${hp + 90},720 ${hp + 50},684 C${hp + 20},640 ${hp},560 ${hp},452 C${hp},400 ${wa + 12},350 ${wa + 4},296Z`;
  const legPath = `M66,456 C74,540 66,620 78,716 L132,722 C134,630 146,540 148,452Z`;
  const slit = `M52,460 C66,560 60,660 46,756 L196,756 C176,660 160,560 152,452Z`;
  const ruffle = (() => { let o = '', y = 452; const N = 9; const xs = (yy) => 168 + (yy - 452) * 0.2; for (let k = 0; k < 2; k++) { let d = `M${xs(452) - 4 + k * 6},${452 + k * 8}`; for (let i = 0; i < N; i++) { const y0 = 452 + k * 8 + i * 34, y1 = y0 + 34; d += ` Q${xs(y0) + 120 - k * 34 + i * 7},${y0 + 10} ${xs(y1) + 20 - k * 8},${y1}`; } d += ` L${xs(756) - 36},760 L${xs(452) - 6},452Z`; o += `<path d="${d}" fill="${k ? '#c11a2b' : '#8e0c1a'}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`; } return o + `<path d="M${xs(470) + 14},470 Q${xs(560) + 60},560 ${xs(700) + 40},740" stroke="#ff8a96" stroke-opacity="0.3" stroke-width="6" fill="none" stroke-linecap="round"/>`; })();
  const drape = [[-40, 330, -120, 640], [10, 330, -20, 700], [-100, 340, -250, 700], [-60, 400, -190, 720]].map(([a, b, c, d]) => `<path d="M${a},${b} Q${(a + c) / 2 - 24},${(b + d) / 2} ${c},${d}" stroke="#2a050a" stroke-opacity="0.35" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${a + 12},${b + 4} Q${(a + c) / 2 - 12},${(b + d) / 2} ${c + 12},${d - 4}" stroke="#ff8a96" stroke-opacity="0.22" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('') + `<path d="M${-hp - 20},560 q40,40 60,110 M${hp},560 q-10,60 20,120" stroke="#2a050a" stroke-opacity="0.3" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const rose = `<g transform="translate(62,318)"><circle r="40" fill="#7d0a17" stroke="${OUT}" stroke-width="5"/><circle r="31" fill="#b8132a" stroke="#4a050e" stroke-width="3"/><circle r="22" fill="#d1202f" stroke="#4a050e" stroke-width="3"/><path d="M-14,2 a14,14 0 1,1 16,13 a8,8 0 1,1 -9,-9" stroke="#4a050e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-26,-14 Q0,-40 28,-18" stroke="#ff8a96" stroke-opacity="0.5" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  const dots = [-1, -0.6, -0.2, 0.2, 0.6, 1].map((k) => `<circle cx="${f(k * 66)}" cy="${f(-100 + 30 * (1 - k * k) + 0)}" r="5.5" fill="url(#goldG)" stroke="${OUT}" stroke-width="2"/>`).join('');
  const necklace = `<g><path d="M-70,-102 Q0,-34 70,-102" stroke="url(#goldG)" stroke-width="6" fill="none" stroke-linecap="round"/>${[-52, -34, -16, 0, 16, 34, 52].map((x) => `<circle cx="${x}" cy="${-98 + 56 * (1 - Math.pow(x / 70, 2)) * 0.62 - 0}" r="5" fill="url(#goldG)" stroke="${OUT}" stroke-width="2"/>`).join('')}<path d="M0,-52 l-13,18 l13,22 l13,-22Z" fill="#d1202f" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M-6,-40 l5,-8" stroke="#ffd2d8" stroke-width="3" stroke-linecap="round"/></g>`;
  const lk = LOOSE ? 1 + 0.15 * LOOSE : 1;
  return `<g transform="scale(${lk.toFixed(3)},1)">${skin}<path d="${skirt}" fill="url(#redG)" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><clipPath id="skClip"><path d="${skirt}"/></clipPath><g clip-path="url(#skClip)">${drape}<path d="${slit}" fill="#3b0510"/><path d="${legPath}" fill="${SKINB}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="${legPath}" fill="url(#limbG)"/><path d="M${-hp},452 L${-hp - 60},700" stroke="#2a050a" stroke-opacity="0.2" stroke-width="10"/></g><path d="${slit}" fill="none" stroke="${OUT}" stroke-width="6" stroke-linejoin="round" opacity="0.0"/>${ruffle}${rose}${cor}${necklace}</g>`;
}
function outfitLayer(of, t) {
  if (of && of.kind === 'red') return redLayer(of, t);
  const GP = BT ? femGownPath(BT) : GOWN_PATH;
  const bareSkin = BT && SHT === 'B' ? (() => { const s = (BTS[BT] || BTS.A).sh - 4; return `<path d="M-66,-136 L66,-136 C130,-118 ${s - 30},-84 ${s},-30 L${s},70 L${-s},70 L${-s},-30 C${-s + 30},-84 -130,-118 -66,-136Z" fill="${SKINB}" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><path d="M-66,-136 L66,-136 C130,-118 ${s - 30},-84 ${s},-30" fill="none" stroke="#fff" stroke-opacity="0.12" stroke-width="10" transform="translate(0,12)"/>`; })() : '';
  if (!of || !of.kind) return '';
  const prog = of.prog ?? 1, neon = of.kind === 'neon', fill = neon ? 'url(#neonG)' : 'url(#gownG)';
  const wipe = `<clipPath id="wipeClip"><rect x="-480" y="-130" width="960" height="${Math.max(0, 900 * clamp(prog))}"/></clipPath>`;
  const sequins = neon ? '' : `<path d="M-340,70 C-200,200 40,330 350,420 L350,470 C60,380 -190,260 -352,128Z" fill="url(#goldG)" stroke="${OUT}" stroke-width="5" opacity="0.9"/>${[...Array(44)].map((_, i) => `<circle cx="${-330 + (i * 83) % 660}" cy="${-20 + (i * 47) % 740}" r="${2.5 + (i % 3)}" fill="#fff" opacity="${0.35 + (i % 4) * 0.12}"/>`).join('')}`;
  const folds = neon ? '' : `${sequins}<g fill="none" stroke="#000" stroke-opacity="0.22" stroke-width="7" stroke-linecap="round"><path d="M-40,430 Q-120,600 -200,742"/><path d="M40,430 Q130,610 220,742"/><path d="M0,440 Q10,600 0,745"/><path d="M-200,430 Q-280,590 -340,730"/><path d="M200,430 Q290,590 350,730"/></g><g fill="none" stroke="#fff" stroke-opacity="0.32" stroke-width="12" stroke-linecap="round"><path d="M-120,440 Q-170,600 -250,740"/><path d="M110,436 Q150,590 190,738"/><path d="M-250,60 Q-300,200 -300,330"/></g><path d="M-300,60 Q-330,200 -320,330" stroke="#000" stroke-opacity="0.18" stroke-width="14" fill="none" filter="url(#blur8)"/><ellipse cx="170" cy="560" rx="210" ry="180" fill="#000" opacity="0.2" filter="url(#blur20)"/>`;
  const neonStuff = neon ? `${[...Array(26)].map((_, i) => `<circle cx="${-300 + (i * 97) % 600}" cy="${-40 + (i * 61) % 760}" r="${9 + i % 3 * 4}" fill="${['#fff', '#ffe14d', '#ff4dd8', '#4df3ff'][i % 4]}" stroke="${OUT}" stroke-width="2.5"/>`).join('')}<path d="M-424,742 ${[...Array(14)].map((_, i) => `l${60},${i % 2 ? 24 : -24}`).join(' ')} L424,742 L424,700 L-424,700Z" fill="#ff2bd6" stroke="${OUT}" stroke-width="5" opacity="0.95"/>` : '';
  const feathers = neon ? `<g>${[-1, 1].map((s) => [...Array(9)].map((_, i) => `<ellipse cx="${s * (250 + i * 8)}" cy="${-30 + i * 34}" rx="60" ry="22" fill="${['#ff2bd6', '#fff200', '#00f0ff'][i % 3]}" stroke="${OUT}" stroke-width="4" transform="rotate(${s * (30 + i * 6)} ${s * (250 + i * 8)} ${-30 + i * 34})"/>`).join('')).join('')}</g>` : '';
  const belt = `<path d="M-346,392 Q0,430 346,392 L350,426 Q0,466 -350,426Z" fill="url(#goldG)" stroke="${OUT}" stroke-width="6"/><rect x="-34" y="396" width="68" height="46" rx="12" fill="url(#goldG)" stroke="${OUT}" stroke-width="6"/><circle cx="0" cy="419" r="9" fill="#10b981" stroke="${OUT}" stroke-width="3"/>`;
  const neck = FEM > 0.02 ? `<path d="M-66,-136 L66,-136 L96,-98 L0,60 L-96,-98Z" fill="${SKINB}"/>${BT ? `<g fill="none" stroke-linecap="round"><path d="M-14,-96 Q-52,-110 -90,-92 M14,-96 Q52,-110 90,-92" stroke="#5a2e14" stroke-opacity="0.55" stroke-width="6"/><path d="M-16,-100 Q-52,-116 -88,-98 M16,-100 Q52,-116 88,-98" stroke="#ffd9b0" stroke-opacity="0.5" stroke-width="3"/><path d="M-8,-92 Q0,-80 8,-92" stroke="#5a2e14" stroke-opacity="0.5" stroke-width="4"/><path d="M0,-70 L0,-10" stroke="#ffd9b0" stroke-opacity="0.18" stroke-width="5"/></g>` : ''}<path d="M-96,-98 L0,60 L96,-98" fill="none" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>` : `<path d="M-96,-98 L0,60 L96,-98 Q0,-50 -96,-98Z" fill="${SKINB}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  const necklace = of.jewel > 0.02 ? `<g opacity="${of.jewel}"><path d="M-84,-92 Q0,-6 84,-92" stroke="url(#goldG)" stroke-width="9" fill="none" stroke-linecap="round"/>${[-60, -30, 0, 30, 60].map((x) => `<circle cx="${x}" cy="${-72 + Math.abs(x) * -0.18 + 64 * (1 - Math.pow(x / 84, 2)) * 0.9 - 40}" r="7" fill="url(#goldG)" stroke="${OUT}" stroke-width="2.5"/>`).join('')}<path d="M0,-6 l-14,20 l14,22 l14,-22Z" fill="#10b981" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><circle cx="-3" cy="14" r="3" fill="#fff"/></g>` : '';
  const sparkle = prog > 0 && prog < 1 ? [...Array(7)].map((_, i) => { const y = -130 + 900 * prog, x = -380 + i * 126 + Math.sin(i * 2 + t * 8) * 20; return `<g transform="translate(${x},${y}) rotate(${t * 80 + i * 20}) scale(${0.7 + 0.3 * Math.sin(t * 9 + i)})"><path d="M0,-18 Q4,-4 18,0 Q4,4 0,18 Q-4,4 -18,0 Q-4,-4 0,-18Z" fill="#fff" stroke="${OUT}" stroke-width="3"/></g>`; }).join('') : '';
  const ag = LOOSE >= 1.5 ? LOOSE : 0;
  const aguadoWash = ag ? `<rect x="-450" y="-140" width="900" height="900" fill="#2f3f39" opacity="${0.12 + 0.05 * ag}"/><path d="M-330,160 Q-200,230 -120,330 M330,160 Q200,230 120,330 M-60,250 q-30,70 -10,150 M70,250 q30,70 10,150" stroke="#021f17" stroke-opacity="0.25" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-250,690 q60,26 120,0 t120,0 t120,0 t120,0" stroke="#021f17" stroke-opacity="0.35" stroke-width="12" fill="none" stroke-linecap="round"/>` : '';
  const beltX = ag ? `<g transform="translate(0,22) rotate(-4 0 420)">${belt}</g><path d="M26,452 Q58,540 20,640 L50,646 Q86,540 56,452Z" fill="url(#goldG)" stroke="${OUT}" stroke-width="5" opacity="0.95"/>` : belt;
  const lk = LOOSE ? 1 + 0.15 * LOOSE : 1; const wr = LOOSE ? gownWrinkles(LOOSE) : '';
  return `<g transform="scale(${lk.toFixed(3)},1)">${wipe}<g clip-path="url(#wipeClip)">${bareSkin}<path d="${GP}" fill="${fill}" ${O8}/>${wr}<clipPath id="gownClipB"><path d="${GP}"/></clipPath><g clip-path="url(#${BT ? 'gownClipB' : 'gownClip'})">${folds}${neonStuff}${aguadoWash}</g><path d="${GP}" fill="none" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/>${neck}${beltX}${feathers}${necklace}</g>${sparkle}</g>`;
}
function heelsLayer(of, p) {
  if (!of || !of.kind || (of.prog ?? 1) < 0.9) return '';
  const lift = p.heel || { l: 0, r: 0 }; const col = of.kind === 'neon' ? '#ff2bd6' : of.kind === 'red' ? '#a50f1f' : '#111827';
  const heel = (x, up, s) => `<g transform="translate(${x},${748 - up})"><path d="M${-s * 56},0 C${-s * 70},-26 ${-s * 20},-52 ${s * 14},-34 L${s * 90},-6 Q${s * 110},6 ${s * 80},16 L${-s * 48},16 Q${-s * 70},10 ${-s * 56},0Z" fill="${col}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M${-s * 52},12 L${-s * 66},58 L${-s * 46},58 L${-s * 30},16Z" fill="url(#goldG)" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M${-s * 30},-30 Q${s * 10},-44 ${s * 60},-12" stroke="#fff" stroke-opacity="0.35" stroke-width="5" fill="none"/></g>`;
  return `<g>${heel(-130, lift.l, 1)}${heel(130, lift.r, -1)}</g>`;
}


// ---- Exportes para el rig2d: la cabeza (rostro, ojos, cejas, nariz, boca, dientes) y el pelo de Lazy tal cual, origen = centro de la cabeza ----
function headGlobals(p) { LID = p.lidColor || '#a1613a'; const of = p.outfit && p.outfit.kind && p.outfit.kind !== 'gym' ? p.outfit : null; SLIM = p.slim || 0; LOOSE = 0; FACEW = p.faceWrinkle || 0; BODYW = 0; FEM = p.fem || 0; SKINT = p.skinTex || null; if (SKINT && typeof SKINT === 'object') SKINT = { ...SKINT }; GYM = null; BT = null; AST = null; SHT = null; RED = false; return of; }
export function drawLazyHeadBack(p) { headGlobals(p); const s = `${SHADE_DEFS}<defs>${SHIM_DEFS}</defs><defs>${hairDefs({ ...HAIR_DEFAULT, ...(p.hair || {}) })}${hdDefs(p.hair || {})}</defs><clipPath id="eyeClip"><ellipse rx="36" ry="40"/></clipPath><g transform="translate(0,${(p.pitch || 0) * 10}) scale(${1 - 0.2 * FEM},${1 - 0.14 * FEM})">${headSvg(p)}</g>`; return s; }
export function drawLazyHeadFront(p) { headGlobals(p); return `<g transform="translate(0,${(p.pitch || 0) * 10}) scale(${1 - 0.2 * FEM},${1 - 0.14 * FEM})">${(p.hair || {}).lacio ? (p.frontHair ? (isBob(p.hair) ? bobTop({ ...HAIR_DEFAULT, ...p.hair }, p.yaw || 0) : '') : '') : (p.hair || {}).hd ? hdFront(p.hair, p.yaw || 0, p.tearT || 0) : ''}${jewelHead(p.outfit)}</g>`; }
export function drawLazy(p) {
  const br = p.breath || 0, sh = (p.shoulders || 0) * 14;
  const of = p.outfit && p.outfit.kind && p.outfit.kind !== 'gym' ? p.outfit : null; const gownOn = of && (of.prog ?? 1) > 0.02; SHIRT = of && (of.prog ?? 1) >= 1 ? (of.kind === 'neon' ? 'url(#neonG)' : of.kind === 'red' ? 'url(#redG)' : 'url(#gownG)') : 'url(#shirt)';
  SLIM = p.slim || 0; LOOSE = (p.outfit && p.outfit.loose) || 0; FACEW = p.faceWrinkle || 0; BODYW = p.bodyWrinkle || 0; FEM = p.fem || 0; BT = p.bodyT || null; AST = p.armStyle || null; NST = p.nailStyle || null; SHT = p.shoulderT || (of && of.kind === 'red' ? 'B' : null); RED = !!(of && of.kind === 'red'); SKINT = p.skinTex || null; if (SKINT && typeof SKINT === 'object') { SKINT = { ...SKINT }; } GYM = (p.outfit && p.outfit.kind === 'gym') ? p.outfit : null; PANTS = GYM ? 'url(#gyPant)' : 'url(#pants)'; if (GYM) SHIRT = GYM.top === 'white' ? 'url(#gyTopW)' : GYM.top === 'black' ? 'url(#gyTopK)' : 'url(#gyTop)';
  const lg = p.legs || { l: {}, r: {} };
  const slimK = Math.max(0.46, 1 - 0.115 * (p.slim || 0));
  const chest = `<g transform="translate(0,230) scale(${(1 + 0.012 * br) * slimK},${1 + 0.016 * br}) translate(0,-230)">
    <!-- cadera + panza -->
    <path d="M-262,470 C-300,510 -296,556 -236,582 L236,582 C296,556 300,510 262,470 Z" fill="${PANTS}" ${O8}/><path d="M-262,470 C-300,510 -296,556 -236,582 L236,582 C296,556 300,510 262,470 Z" fill="url(#pantG)" opacity="0.6"/>
    <path d="M-334,368 C-362,420 -342,492 -262,520 C-120,548 120,548 262,520 C342,492 362,420 334,368 Z" fill="${SKINB}" ${O8}/>
    <path d="M-334,368 C-362,420 -342,492 -262,520 C-120,548 120,548 262,520 C342,492 362,420 334,368 Z" fill="url(#limbG)" opacity="0.8"/>
    <ellipse cx="0" cy="448" rx="24" ry="9" fill="#2a1608" opacity="0.7"/><path d="M-230,490 Q0,540 230,490" stroke="#000" stroke-opacity="0.25" stroke-width="7" fill="none"/><path d="M-300,420 Q-250,470 -170,478" stroke="#fff" stroke-opacity="0.14" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${GYM ? `<path d="M-262,500 Q0,548 262,500 L262,540 Q0,584 -262,540Z" fill="#7f8693" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>${[...Array(30)].map((_, i) => `<path d="M${-250 + i * 17.3},${512 + Math.sin(i * 0.11) * 4} v34" stroke="#fff" stroke-opacity="0.22" stroke-width="3"/>`).join('')}<path d="M-26,538 Q-48,600 -40,640 M26,538 Q50,596 42,636" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-40" cy="644" r="9" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="42" cy="640" r="9" fill="#fff" stroke="${OUT}" stroke-width="3"/>` : '<path d="M-262,520 Q0,560 262,520" stroke="#e9d9b8" stroke-width="12" fill="none" opacity="0.9"/>'}
    <!-- playera -->
    <path d="${SHIRT_PATH()}" fill="${SHIRT}" ${O8}/>
    <clipPath id="shirtClip2"><path d="${SHIRT_PATH()}"/></clipPath><g clip-path="url(#shirtClip2)">${GYM ? gymTopDetail(GYM) : STRIPES + DOTS + SHIRT_DETAIL}</g>
    <path d="${SHIRT_PATH()}" fill="none" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-118,-96 Q0,-50 118,-96" fill="${SKINB}" stroke="${OUT}" stroke-width="8"/>${GYM ? `<path d="M-122,-100 Q0,-54 122,-100" stroke="${GYM.top === 'white' ? '#9ca3af' : GYM.top === 'black' ? '#ff4d8d' : '#fff'}" stroke-width="16" fill="none"/>` : gownOn ? '' : `<path d="M-120,-100 Q0,-56 120,-100" stroke="#c95f12" stroke-width="16" fill="none"/>`}
    ${gownOn ? outfitLayer(of, p.tearT || 0) : ''}
  </g>`;
  const rollY = -100;
  return `<g transform="rotate(${p.sway || 0} 0 770)">
    ${SHADE_DEFS}${OUTFIT_DEFS}${GYM_DEFS}<defs>${SHIM_DEFS}</defs><defs>${hairDefs({ ...HAIR_DEFAULT, ...(p.hair || {}) })}${hdDefs(p.hair || {})}</defs>
    <clipPath id="eyeClip"><ellipse rx="36" ry="40"/></clipPath>
    <ellipse cx="0" cy="780" rx="420" ry="46" fill="#000" opacity="0.4" filter="url(#blur20)"/>
    <g transform="translate(0,${p.hop || 0})">${of && (of.prog ?? 1) >= 0.9 ? '' : legSvg(-1, lg.l) + legSvg(1, lg.r)}<g transform="translate(${p.lean || 0},0)">${chest}
    ${heelsLayer(of, p)}<g transform="translate(0,${-sh * 0.4})">
      ${FEM > 0.02 ? `<path d="M-54,-210 L54,-210 L54,-110 Q58,-100 66,-92 L-66,-92 Q-58,-100 -54,-110Z" fill="${(p.hair || {}).lacio ? SKIN : SKINB}"/><path d="M-54,-210 L-54,-110 Q-58,-100 -66,-92 M54,-210 L54,-110 Q58,-100 66,-92" stroke="${OUT}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-54,-190 L54,-190 L54,-130 Q0,-110 -54,-130Z" fill="#000" opacity="${(p.hair || {}).lacio ? 0.05 : 0.16}" filter="url(#blur8)"/><path d="M-12,-120 L12,-120" stroke="#fff" stroke-opacity="0.18" stroke-width="10" stroke-linecap="round"/>` : `<path d="M-62,-150 C-70,-110 -86,-96 -110,-84 L110,-84 C86,-96 70,-110 62,-150Z" fill="${SKINB}" ${O8}/>`}
      <path d="M-40,-90 C-30,-70 30,-70 40,-90" stroke="#000" stroke-opacity="0.2" stroke-width="6" fill="none"/>
      <ellipse cx="0" cy="-60" rx="104" ry="24" fill="#000" opacity="0.18" filter="url(#blur8)"/>
      <g transform="translate(0,${rollY}) rotate(${p.roll || 0}) translate(0,${-rollY}) translate(0,${-215 - 100 * FEM + (p.pitch || 0) * 10 + (p.bob || 0)}) scale(${1 - 0.2 * FEM},${1 - 0.14 * FEM}) ">${headSvg(p)}${(p.hair || {}).lacio ? '' : (p.hair || {}).hd ? hdFront(p.hair, p.yaw || 0, p.tearT || 0) : hairCurtains({ ...HAIR_DEFAULT, ...(p.hair || {}) }, p.yaw || 0) + hairRinglets({ ...HAIR_DEFAULT, ...(p.hair || {}) }, p.yaw || 0, p.tearT || 0)}${jewelHead(p.outfit)}</g>
    </g>
    <g transform="translate(0,${-sh})">${armSvg(-1, p.armL)}${armSvg(1, p.armR)}</g>
  </g></g></g>`;
}
export function drawHandOnly(style, curl = 0.1, spread = 0.5, sd = 1) { NST = style; AST = 'A'; const S = AS.A; return `<g>${handF(sd, 0, S, 'o', curl, spread)}${handF(sd, 0, S, 'f', curl, spread)}</g>`; }
export const HAND_DEFS = () => SHADE_DEFS + OUTFIT_DEFS;

export const LASHX = { style: null };
function lashHairP(x, y, a0, len, curlK, w, toward, col) { const N = 9, pts = []; let px = x, py = y; const a1 = a0 + (toward - a0) * Math.min(1.25, curlK); const wv = EYEX.corner ? 1 : 0; const ph = (Math.abs(x) * 0.37 + y * 0.21) % 6.28, wd = EYEX._dir || 1;
  for (let i = 0; i <= N; i++) { const u = i / N; const a = a0 + (a1 - a0) * Math.pow(u, 1.35) + wd * wv * 11 * Math.sin(u * 5.2 + ph) * u; if (i > 0) { px += Math.cos(a * Math.PI / 180) * len / N; py += Math.sin(a * Math.PI / 180) * len / N; } pts.push([px, py, w * (1 - 0.8 * Math.pow(u, 1.4))]); }
  let Lp = '', Rp = ''; pts.forEach(([X, Y, ww], i) => { const q = pts[Math.min(N, i + 1)], p = pts[Math.max(0, i - 1)]; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; const nx = -dy / l, ny = dx / l; Lp += `${(X + nx * ww).toFixed(1)},${(Y + ny * ww).toFixed(1)} `; Rp = `${(X - nx * ww).toFixed(1)},${(Y - ny * ww).toFixed(1)} ` + Rp; });
  const hl = wv ? `<path d="M${pts.slice(3).map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L')}" stroke="#6a5048" stroke-opacity="0.55" stroke-width="${(w * 0.5).toFixed(2)}" fill="none" stroke-linecap="round"/>` : '';
  return `<polygon points="${Lp}${Rp}" fill="${col}"/>${hl}`; }
function postizas(style, dir, PX, edge, c, yl) { EYEX._dir = dir; let seed = 131; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let up = '', lo = '';
  const C = { P1: { n: 22, fan: 3, len: 30, outer: 1.0, curl: 0.55, lo: 9, lfan: 2, llen: 5 }, P2: { n: 26, fan: 3, len: 36, outer: 0.5, curl: 0.8, lo: 11, lfan: 2, llen: 6 }, P3: { n: 26, fan: 3, len: 25, outer: 1.7, curl: 1.0, lo: 8, lfan: 2, llen: 4.5 }, P4: { n: 18, fan: 4, len: 31, outer: 1.2, curl: 0.7, lo: 10, lfan: 2, llen: 5.5 } }[style];
  for (let i = 0; i < C.n; i++) { const k = (i + 0.5) / C.n, u = -0.92 + k * 1.92; let x = PX(u), y = edge(u) - 0.5, nAng = -90; if (EYEX.corner) { const q = almondPt(dir, 0.04 + 0.92 * (u + 0.92) / 1.84, true); x = q.x - q.nx * 1.2; y = q.y - q.ny * 1.2; nAng = Math.atan2(q.ny, q.nx) * 180 / Math.PI; } const outer = Math.max(0, u), inner = Math.max(0, -u);
    const a0 = (EYEX.corner ? nAng + dir * u * 9 : -90 + dir * u * 50) + (R() - 0.5) * 6; let len = EYEX.corner ? C.len * 0.82 * (0.8 + 0.5 * Math.sin(Math.PI * Math.min(1, (u + 0.92) / 1.84 * 0.92 + 0.04)) + 0.25 * outer * C.outer * 0.5) * (1 - 0.3 * Math.pow(inner, 2)) * (0.92 + R() * 0.16) : C.len * (1 + C.outer * 0.5 * outer) * (1 - 0.35 * inner) * (0.9 + R() * 0.2); if (style === 'P4' && i % 3 === 0) len *= 1.3; len *= (1 - c);
    for (let q = 0; q < C.fan; q++) { const sp = (q - (C.fan - 1) / 2) * 9 * dir; up += lashHairP(x + (q - (C.fan - 1) / 2) * 0.8, y + 1, a0 + sp, len * (0.82 + R() * 0.3), C.curl, 1.5, -90 - dir * 12, '#0a0406'); } }
  if (c < 0.6) for (let i = 0; i < C.lo; i++) { const k = i / (C.lo - 1), u = -0.82 + k * 1.64; let x = PX(u), yb = Math.min(yl + 4, 40 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 0.95, 2)))) - 1, a0 = 90 + dir * u * 42; if (EYEX.corner) { const q = almondPt(dir, 0.08 + 0.84 * (u + 0.82) / 1.64, false); x = q.x; yb = q.y - 1; a0 = Math.atan2(q.ny, q.nx) * 180 / Math.PI + dir * u * 14; } for (let q = 0; q < C.lfan; q++) lo += lashHairP(x, yb, a0 + (q - (C.lfan - 1) / 2) * 9 * dir, C.llen * (0.85 + R() * 0.3) * (1 + 0.5 * Math.max(0, u)), 0.55, 1.0, 90 + dir * u * 70, '#0a0406'); }
  return `<g>${lo}</g>${up}`; }

export const NOSMILE = { on: false }; export const RIMK = { k: 1 }; export const NOSEDY = { dy: 0 };

export const EYEX = { side: 0, sideCol: null, shH: null, drape: 0, blushK: null, shK: null, glit: 0, glitCol: null, blushCol: null, nomk: 0, corner: 0, sx: 1, sy: 1, irK: 1, irX: 1, prK: 1, dx: 0, dy: 0, tilt: 0, tex: 0, pal: null, anime: 0, thick: null };
const f1x = (n) => Math.round(n * 10) / 10;
function irisTex(ix, iy, gx, side) { if (EYEX.anime) return irisAnime(ix, iy, gx, side); const P = EYEX.pal || ['#e0aa62', '#8a4a1e', '#2a1208'], k = EYEX.irK, sx = EYEX.sx, sy = EYEX.sy, pr = 11 * EYEX.prK; const id = 'ix' + (side > 0 ? 'L' : 'R');
  let fib = ''; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832, r0 = pr + 2, r1 = 21 + (i % 3) * 0.6; fib += `<path d="M${f1x(Math.cos(a) * r0)},${f1x(Math.sin(a) * r0)} L${f1x(Math.cos(a + 0.04) * r1)},${f1x(Math.sin(a + 0.04) * r1)}" stroke="${i % 2 ? '#f7d28a' : '#3a1a08'}" stroke-opacity="${i % 2 ? 0.35 : 0.5}" stroke-width="${i % 4 === 0 ? 1.6 : 0.9}"/>`; }
  let fl = ''; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832 + 0.2; fl += `<circle cx="${f1x(Math.cos(a) * (pr + 5))}" cy="${f1x(Math.sin(a) * (pr + 5))}" r="${(1.2 + (i % 3) * 0.5).toFixed(1)}" fill="#fff0b8" opacity="0.4"/>`; }
  return `<g transform="translate(${ix},${iy}) scale(${f1x((1 - Math.abs(gx) * 0.12) * k / sx)},${f1x(k / sy)})"><defs><radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0.3" stop-color="${P[0]}"/><stop offset="0.72" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></radialGradient><radialGradient id="${id}h" cx="0.5" cy="0.5" r="0.5"><stop offset="0.8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></radialGradient></defs>
    <circle r="22.5" fill="url(#${id})"/>${fib}<circle r="22.5" fill="url(#${id}h)"/><circle r="22.5" fill="none" stroke="#1a0a05" stroke-width="2.6"/><circle r="${f1x(pr + 3)}" fill="none" stroke="#f3c77a" stroke-opacity="0.55" stroke-width="2.4"/>${fl}
    <circle r="${f1x(pr)}" fill="#0a0503"/><circle r="${f1x(pr)}" fill="none" stroke="#000" stroke-width="1.2"/><path d="M-14,12 Q0,22 14,12" stroke="#fff3c8" stroke-opacity="0.45" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="8" cy="-9" r="7" fill="#fff"/><circle cx="-7" cy="10" r="3.4" fill="#fff" opacity="0.85"/><circle cx="12" cy="6" r="1.6" fill="#fff" opacity="0.8"/></g>`; }

function irisAnime(ix, iy, gx, side) { const P = EYEX.pal || ['#1c0f08', '#4a2e1a', '#9a6e40', '#d8aa70'], k = EYEX.irK, sx = EYEX.sx, sy = EYEX.sy, pr = 11 * EYEX.prK; const id = 'ia' + (side > 0 ? 'L' : 'R');
  let fib = ''; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832, r0 = pr + 1.5, r1 = 21.5 + (i % 3) * 0.5; fib += `<path d="M${f1x(Math.cos(a) * r0)},${f1x(Math.sin(a) * r0)} L${f1x(Math.cos(a + 0.03) * r1)},${f1x(Math.sin(a + 0.03) * r1)}" stroke="${i % 2 ? '#f3d49a' : '#1a0c06'}" stroke-opacity="${i % 2 ? 0.16 : 0.24}" stroke-width="${i % 5 === 0 ? 1.2 : 0.7}"/>`; }
  let sp = ''; for (let i = 0; i < 26; i++) { const a = 0.4 + i / 26 * 2.3, r = 14 + (i % 4) * 2; sp += `<circle cx="${f1x(Math.cos(a) * r)}" cy="${f1x(Math.sin(a) * r)}" r="${(0.8 + (i % 3) * 0.5).toFixed(1)}" fill="#fff2cc" opacity="${(0.3 + (i % 3) * 0.12).toFixed(2)}"/>`; }
  return `<g transform="translate(${ix},${iy}) scale(${f1x((1 - Math.abs(gx) * 0.1) * k * EYEX.irX / sx)},${f1x(k / sy)})"><defs><linearGradient id="${id}" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset="0.45" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient><radialGradient id="${id}b" cx="0.5" cy="1" r="0.75"><stop offset="0" stop-color="${P[3]}" stop-opacity="0.85"/><stop offset="1" stop-color="${P[3]}" stop-opacity="0"/></radialGradient><radialGradient id="${id}h" cx="0.5" cy="0.5" r="0.5"><stop offset="0.82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient></defs>
    <circle r="22.5" fill="url(#${id})"/><circle r="22.5" fill="url(#${id}b)"/>${fib}${sp}<circle r="22.5" fill="url(#${id}h)"/><circle r="22.5" fill="none" stroke="#150a05" stroke-width="2.2"/><circle r="${f1x(pr + 2.5)}" fill="none" stroke="#e4b878" stroke-opacity="0.45" stroke-width="2"/>
    <circle r="${f1x(pr)}" fill="#070302"/><circle cx="-8" cy="-9" r="7.2" fill="#fff"/><circle cx="-8" cy="-9" r="7.2" fill="none" stroke="#ffe9c0" stroke-opacity="0.5" stroke-width="1.2"/><circle cx="9" cy="9" r="3.6" fill="#fff" opacity="0.9"/><circle cx="1" cy="13" r="1.8" fill="#fff" opacity="0.7"/></g>`; }

// Ojo almendrado con esquinas: interna redondeada (lagrimal) y externa en punta ligeramente alzada.
function almond(d) { const f = (n) => Math.round(n * 10) / 10, A = almondSeg(d), q = [...A.up, ...A.lo]; let p = `M${f(q[0][0][0])},${f(q[0][0][1])}`; q.forEach((c) => { p += ` C${f(c[1][0])},${f(c[1][1])} ${f(c[2][0])},${f(c[2][1])} ${f(c[3][0])},${f(c[3][1])}`; }); return p + 'Z'; }
function creaseP(d) { const f = (n) => Math.round(n * 10) / 10; return `M${f(-d * 30)},-44 C${f(-d * 16)},-58 ${f(d * 12)},-60 ${f(d * 34)},-38`; }

const bz = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
// Formas de ojo: un solo arco superior y uno inferior (cubicas suaves) partidos a la mitad; esquina interna y externa en punta; la externa mas alta.
export const EYESHAPES = {
  clasico: { I: [-44, 8], O: [48, -6], u: [[-24, -62], [20, -62]], l: [[26, 52], [-22, 52]] },
  gatuno: { I: [-44, 10], O: [50, -14], u: [[-26, -58], [24, -66]], l: [[30, 40], [-20, 50]] },
  alargado: { I: [-48, 9], O: [52, -8], u: [[-30, -54], [22, -58]], l: [[30, 46], [-26, 46]] },
  abierto: { I: [-42, 8], O: [46, -4], u: [[-34, -66], [14, -70]], l: [[30, 60], [-18, 60]] } };
const split = (P) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ab = m(P[0], P[1]), bc = m(P[1], P[2]), cd = m(P[2], P[3]), abc = m(ab, bc), bcd = m(bc, cd), mid = m(abc, bcd); return [[P[0], ab, abc, mid], [mid, bcd, cd, P[3]]]; };
function almondSeg(d) {
  if (EYEX.shp && EYESHAPES[EYEX.shp]) { const S = EYESHAPES[EYEX.shp], X = (p) => [d * p[0], p[1]], I = X(S.I), O = X(S.O); return { up: split([I, X(S.u[0]), X(S.u[1]), O]), lo: split([O, X(S.l[0]), X(S.l[1]), I]) }; }
  const ip = EYEX.ip || 0, I = [-d * (41 + 5 * ip), 9 + 3 * ip], O = [d * 46, -5];
  return { up: [[I, [-d * 40, -8], [-d * 30, -36], [-d * 8, -43]], [[-d * 8, -43], [d * 14, -48], [d * 36, -28], O]], lo: [[O, [d * 36, 18], [d * 16, 40], [-d * 6, 41]], [[-d * 6, 41], [-d * 26, 41], [-d * 40, 26], I]] }; }
// punto y direccion normal (hacia afuera del ojo) sobre el borde superior (s=0 interna .. 1 externa) o inferior (s=0 interna .. 1 externa)
function almondPt(d, s, upper) { const A = almondSeg(d); const segs = upper ? A.up : A.lo.slice().reverse().map((q) => q.slice().reverse()); const k = s < 0.5 ? 0 : 1, t = s < 0.5 ? s * 2 : s * 2 - 1; const q = segs[k]; const p = bz(q[0], q[1], q[2], q[3], t), p2 = bz(q[0], q[1], q[2], q[3], Math.min(1, t + 0.02)), p1 = bz(q[0], q[1], q[2], q[3], Math.max(0, t - 0.02)); let tx = p2[0] - p1[0], ty = p2[1] - p1[1]; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L; const dirOut = upper ? (d > 0 ? 1 : -1) : (d > 0 ? -1 : 1); /* normal apuntando hacia afuera */ let nx = ty, ny = -tx; if (upper ? ny > 0 : ny < 0) { nx = -nx; ny = -ny; } return { x: p[0], y: p[1], nx, ny }; }

export const MOUTHX = { k: 1, dy: 0 };

// Sombra de ojos difuminada: degradado vertical (fuerte junto a la linea de pestanas, se desvanece hacia la ceja), degradado horizontal en las puntas,
// y recortada a la zona POR ENCIMA del contorno almendrado para no invadir el ojo.
function fadeWrap(shadow, d, side, extra) { const A = almondSeg(d); const I = A.up[0][0], O = A.up[1][3]; const pts = []; for (let i = 0; i <= 16; i++) { const q = almondPt(d, i / 16, true); pts.push(`${f1x(q.x)},${f1x(q.y + 1.5)}`); }
  const region = `M${pts.join(' L')} L${f1x(O[0] + d * 6)},-110 L${f1x(I[0] - d * 6)},-110Z`; const id = 'fd' + side; const xa = Math.min(I[0], O[0]) - 8, xb = Math.max(I[0], O[0]) + 10;
  return `<defs><clipPath id="${id}c"><path d="${region}"/></clipPath><linearGradient id="${id}y" gradientUnits="userSpaceOnUse" x1="0" y1="-38" x2="0" y2="-92"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="${id}x" gradientUnits="userSpaceOnUse" x1="${xa}" y1="0" x2="${xb}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.22" stop-color="#fff" stop-opacity="1"/><stop offset="0.78" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="${id}my" maskUnits="userSpaceOnUse" x="${xa - 10}" y="-120" width="${xb - xa + 20}" height="100"><rect x="${xa - 10}" y="-120" width="${xb - xa + 20}" height="100" fill="url(#${id}y)"/></mask><mask id="${id}mx" maskUnits="userSpaceOnUse" x="${xa - 10}" y="-120" width="${xb - xa + 20}" height="100"><rect x="${xa - 10}" y="-120" width="${xb - xa + 20}" height="100" fill="url(#${id}x)"/></mask><filter id="${id}b" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3.4"/></filter></defs><g clip-path="url(#${id}c)"><g mask="url(#${id}mx)"><g mask="url(#${id}my)" opacity="${EYEX.shK ?? 0.78}"><g filter="url(#${id}b)">${shadow}</g>${extra || ''}</g></g></g>`; }

export const LIPX = { tex: 0, gloss: 1, shimmer: 0 };

// Brillos al lado de cada ojo (esquina externa): puntos, estrellitas y pedreria
function sideSparkles(d, side) { const GC = EYEX.sideCol || ['#ffffff', '#ffc0e0', '#ff7ac0']; const O = almondPt(d, 0.98, true); const R = (n, i) => { const sd = Math.sin((i + 1) * n * 12.9 + side) * 43758.5; return sd - Math.floor(sd); }; let g = '';
  for (let i = 0; i < 16; i++) g += `<circle cx="${f1x(O.x + d * (8 + R(1.3, i) * 54))}" cy="${f1x(O.y - 34 + R(2.1, i) * 56)}" r="${(0.9 + R(3.3, i) * 1.7).toFixed(1)}" fill="${GC[i % 3]}" opacity="${(0.6 + R(4.1, i) * 0.4).toFixed(2)}"/>`;
  for (let k = 0; k < 4; k++) { const gx = O.x + d * (14 + k * 14), gy = O.y - 20 + ((k * 23) % 30), z = 4.5 + (k % 2) * 2.4; g += `<path d="M${f1x(gx)},${f1x(gy - z)} Q${f1x(gx + 0.6)},${f1x(gy - 0.6)} ${f1x(gx + z)},${f1x(gy)} Q${f1x(gx + 0.6)},${f1x(gy + 0.6)} ${f1x(gx)},${f1x(gy + z)} Q${f1x(gx - 0.6)},${f1x(gy + 0.6)} ${f1x(gx - z)},${f1x(gy)} Q${f1x(gx - 0.6)},${f1x(gy - 0.6)} ${f1x(gx)},${f1x(gy - z)}Z" fill="#fff" opacity="0.95"/>`; }
  for (const [kx, ky, rr, col] of [[30, -6, 3.6, '#ff4a9a'], [48, 12, 2.6, '#ff90c8'], [20, 18, 2.2, '#ffffff']]) g += `<circle cx="${f1x(O.x + d * kx)}" cy="${f1x(O.y + ky)}" r="${rr}" fill="${col}" stroke="#ffffff" stroke-width="0.8"/><circle cx="${f1x(O.x + d * kx - 0.9)}" cy="${f1x(O.y + ky - 0.9)}" r="${(rr * 0.35).toFixed(1)}" fill="#fff"/>`;
  return `<g>${g}</g>`; }

export const BROWX = { style: null, col: '#2a160c' };
// Cejas modernas (puntos: o = extremo externo, a = pico, n = inicio interno)
function browModernSvg(sg, o, a, n, style) { const lift = -12; const inner = [n.x, n.y + lift], outer = [o.x, o.y + lift + 4]; const mid = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2]; const fa = { straight: 0.13, arch: 0.4, fluffy: 0.24, ombre: 0.3 }[style] ?? 0.25; const peak = [mid[0] + (a.x - mid[0]) * fa + sg * (style === 'arch' ? 8 : 0), mid[1] + (a.y + lift - mid[1]) * fa]; const S = 1.1;
  const C = [2 * peak[0] - (inner[0] + outer[0]) / 2, 2 * peak[1] - (inner[1] + outer[1]) / 2]; const Pt = (t) => { const u = 1 - t; return [u * u * inner[0] + 2 * u * t * C[0] + t * t * outer[0], u * u * inner[1] + 2 * u * t * C[1] + t * t * outer[1]]; };
  const Tg = (t) => { const p = Pt(Math.max(0, t - 0.02)), q = Pt(Math.min(1, t + 0.02)); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }; const tp = (t, s0, k) => Math.pow(Math.max(0, (t - s0) / (1 - s0)), k);
  const Wd = { straight: (t) => ((t < 0.1 ? 9 + t * 60 : 15) * (1 - 0.62 * tp(t, 0.5, 1.5)) + 1.5) * S, arch: (t) => (9 * (1 - 0.65 * Math.pow(t, 1.6)) + 1.5) * S, fluffy: (t) => ((t < 0.12 ? 10 + t * 70 : 19) * (1 - 0.5 * tp(t, 0.55, 1.4)) + 2) * S, ombre: (t) => ((t < 0.1 ? 11 + t * 60 : 18) * (1 - 0.58 * tp(t, 0.45, 1.3)) + 1.5) * S }[style] || (() => 20);
  const Lp = [], Rp = []; for (let i = 0; i <= 18; i++) { const t = i / 18, p = Pt(t), tg = Tg(t), nx = -tg[1], ny = tg[0], w = Wd(t) / 2; Lp.push(`${f1x(p[0] + nx * w)},${f1x(p[1] + ny * w)}`); Rp.unshift(`${f1x(p[0] - nx * w)},${f1x(p[1] - ny * w)}`); }
  const col = BROWX.col, a0 = { straight: 0.8, arch: 0.9, fluffy: 0.5, ombre: 0.22 }[style] ?? 0.85, gid = 'bgx' + (sg > 0 ? 'p' : 'm');
  const cnt = { straight: 22, arch: 10, fluffy: 42, ombre: 28 }[style] || 16; let hairs = ''; for (let i = 0; i < cnt; i++) { const t = (i + 0.5) / cnt, p = Pt(t), tg = Tg(t), up = style === 'fluffy' ? 0.95 : 0.5, len = ((style === 'fluffy' ? 9 : 6) + (i % 4) * 2) * S, w0 = Wd(t) * 0.3, off = ((i * 7) % 5 - 2) * w0 * 0.35;
    const x0 = p[0] - tg[1] * off, y0 = p[1] + tg[0] * off, vx = tg[0] * 0.85, vy = tg[1] * 0.85 - up, l = Math.hypot(vx, vy); hairs += `<path d="M${f1x(x0)},${f1x(y0)} L${f1x(x0 + vx / l * len)},${f1x(y0 + vy / l * len)}" stroke="${i % 3 ? '#4e301c' : '#120804'}" stroke-opacity="${(0.45 + (i % 3) * 0.2).toFixed(2)}" stroke-width="${style === 'fluffy' ? 2.2 : 1.7}" stroke-linecap="round"/>`; }
  return `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1x(inner[0])}" y1="0" x2="${f1x(outer[0])}" y2="0"><stop offset="0" stop-color="${col}" stop-opacity="${a0}"/><stop offset="0.38" stop-color="${col}" stop-opacity="0.96"/><stop offset="1" stop-color="${col}" stop-opacity="0.85"/></linearGradient></defs><path d="M${Lp.join(' L')} L${Rp.join(' L')}Z" fill="url(#${gid})" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/>${hairs}`; }
