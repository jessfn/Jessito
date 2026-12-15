// Densel cuerpo completo con ESQUELETO (FK). Origen = pies (0,0), y negativo hacia arriba.
import { densel } from './hexa_densel.mjs';
const OL = '#1a0f0a', SK = '#f6d3b8', SKD = '#e3b494', HOOD = '#6c8a7a', HOODD = '#587566', JEAN = '#3f5f8a', JEAND = '#2f4a70', CUFF = '#e8e2d0';
const R = (a) => a * Math.PI / 180;
const seg = (x, y, ang, len, side) => [x + Math.sin(R(ang)) * len * side, y + Math.cos(R(ang)) * len];
const limb = (pts, w, col, dark) => { const d = 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L'); return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w + 12}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` + (dark ? `<path d="${d}" fill="none" stroke="${dark}" stroke-width="${w * 0.28}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".55" transform="translate(${w * 0.22},0)"/>` : ''); };
const hand = (p, ang, side, open) => { const [hx, hy] = seg(p[0], p[1], ang, 24, side); const th = seg(p[0], p[1], ang + (open ? -55 : 40) * side * 1, 30, side); return `<ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="22" ry="27" transform="rotate(${(-ang * side + 0).toFixed(0)} ${hx.toFixed(1)} ${hy.toFixed(1)})" fill="${SK}" stroke="${OL}" stroke-width="6"/><ellipse cx="${th[0].toFixed(1)}" cy="${th[1].toFixed(1)}" rx="9" ry="15" fill="${SK}" stroke="${OL}" stroke-width="5"/><path d="M${(hx - 8 * side).toFixed(1)},${(hy + 6).toFixed(1)} l${5 * side},12 M${hx.toFixed(1)},${(hy + 9).toFixed(1)} l${3 * side},12" stroke="${SKD}" stroke-width="3" stroke-linecap="round"/>`; };
const shoe = (x, y, toe) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path d="M-34,-6 Q-40,-34 -16,-38 L20,-38 Q${toe + 36},-34 ${toe + 40},-8 Q${toe + 44},12 ${toe + 20},16 L-30,16 Q-44,14 -34,-6Z" fill="#f4f1ea" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-36,6 L${toe + 38},6" stroke="#d94f6b" stroke-width="7" stroke-linecap="round"/><path d="M-8,-30 l16,4 M0,-22 l16,4" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/></g>`;
export function body({ t = 0, mouth = 0, mood = 'warm', look = 0, p, walk = 0 }) {
  // p = {aR1,aR2,aL1,aL2,lean,tilt,openR,openL}
  const breath = Math.sin(t * 2.2) * 3, step = Math.sin(t * 9) * walk;
  const hipY = -332 + Math.abs(Math.sin(t * 9)) * -9 * walk + breath * 0.3;
  const hip = [0, hipY];
  // piernas
  const leg = (side) => { const ph = side * step, th = 4 * side + 26 * ph, knee = seg(side * 34, hipY + 6, th, 160, 1), kb = Math.max(0, -ph) * 20 + (walk ? 0 : 2), ank = seg(knee[0], knee[1], -th * 0.4 - kb * 0.6, 156, 1); const lift = Math.max(0, ph) * 38 * walk; return { knee, ank: [ank[0], ank[1] - lift + 0], th }; };
  const lg = leg(-1), rg = leg(1);
  const groundY = 0; const fix = (g) => [g.ank[0], Math.min(g.ank[1], -4)];
  const legSvg = (g, side) => limb([[side * 34, hipY + 6], g.knee, fix(g)], 56, JEAN, JEAND);
  const la = fix(lg), ra = fix(rg);
  // torso (rota con lean alrededor de la cadera)
  const sw = 66, shY = -548 + breath * 0.6;
  const torso = `<path d="M${-sw - 14},${shY + 8} Q${-sw - 18},${shY - 8} ${-48},${shY - 14} L48,${shY - 14} Q${sw + 18},${shY - 8} ${sw + 14},${shY + 8} L${sw + 8},${hipY - 12} Q0,${hipY - 2} ${-sw - 8},${hipY - 12}Z" fill="${HOOD}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><path d="M${-sw - 8},${hipY - 26} Q0,${hipY - 12} ${sw + 8},${hipY - 26} L${sw + 8},${hipY - 8} Q0,${hipY + 6} ${-sw - 8},${hipY - 8}Z" fill="${HOODD}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M-36,${shY - 10} Q0,${shY + 54} 36,${shY - 10}" fill="none" stroke="${CUFF}" stroke-width="6" stroke-linecap="round"/><path d="M-34,${shY + 28} L-34,${shY + 74} M34,${shY + 28} L34,${shY + 74}" stroke="${CUFF}" stroke-width="5" stroke-linecap="round"/><rect x="-40" y="${hipY - 118}" width="80" height="48" rx="12" fill="${HOODD}" stroke="${OL}" stroke-width="5" fill-opacity=".8"/>`;
  const arm = (side, a1, a2, open) => { const sh = [side * sw, shY + 12], el = seg(sh[0], sh[1], a1, 140, side), wr = seg(el[0], el[1], a2, 124, side); return `${limb([sh, el, wr], 46, HOOD, HOODD)}${limb([seg(wr[0], wr[1], a2, -6, side), wr], 52, CUFF, null)}${hand(wr, a2, side, open)}`; };
  const hs = 0.64, headBase = shY - 28;
  const head = `<g transform="translate(0,${shY - 150}) rotate(${p.tilt || 0} 0 ${150}) scale(${hs})">${densel({ t, mouth, mood, look, part: 'head' })}</g>`;
  const lean = p.lean || 0;
  const torsoG = `<g transform="rotate(${lean} 0 ${hipY})">${arm(-1, p.aL1, p.aL2, p.openL)}${torso}${head}${arm(1, p.aR1, p.aR2, p.openR)}</g>`;
  const hips = `<path d="M-72,${hipY - 6} Q0,${hipY + 16} 72,${hipY - 6} L68,${hipY + 54} Q0,${hipY + 70} -68,${hipY + 54}Z" fill="${JEAN}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  return `<ellipse cx="0" cy="8" rx="150" ry="22" fill="#000" fill-opacity=".35"/>${legSvg(lg, -1)}${legSvg(rg, 1)}${shoe(la[0] - 4, la[1] + 22, -6)}${shoe(ra[0] + 4, ra[1] + 22, 6)}${hips}${torsoG}`;
}
