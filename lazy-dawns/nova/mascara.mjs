// "La Mascara": mujer misteriosa, pelo blanco largo y lacio que se mueve, abrigo negro largo, mascara blanca (solo se ven los ojos)
import { figure5, DEFS, P, OL } from './fig5.mjs'; import { SKIN } from './head2.mjs';
SKIN.mascara = { base: '#15151d', dark: '#08080c', lite: '#2a2a38' };
const HW = ['#e9ecf5', '#ffffff', '#b8bfd2'], COAT = '#0d0d13', COATL = '#232331', SIL = '#c9cdd8';
const sway = (t, y, k = 1) => Math.sin(t * 1.5 + y / 150) * (6 + y / 28) * k + Math.sin(t * 2.7 + y / 90) * (2 + y / 90) * k;
const hairBack = (t) => {
  const ys = [40, 140, 260, 380, 500, 620, 740, 860]; const L = ys.map((y) => [-176 + (y > 200 ? 14 : 0) + sway(t, y), y]), R = ys.map((y) => [176 - (y > 200 ? 14 : 0) + sway(t, y, 0.9), y]);
  const edge = (a) => a.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1]).join(' ');
  const body = `M-176,40 Q-196,-110 -90,-178 Q0,-216 90,-178 Q196,-110 176,40 ${edge(R).replace(/^M[^L]+/, '')} L${(R[7][0] - 70 + sway(t, 900, 0.5)).toFixed(1)},900 Q${(sway(t, 940, 0.4)).toFixed(1)},935 ${(L[7][0] + 70 + sway(t, 900, 0.5)).toFixed(1)},900 ${edge(L.slice().reverse()).replace(/^M/, 'L')}Z`;
  let s = `<path d="${body}" fill="${HW[0]}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) { const x0 = -150 + i * 37.5, pts = ys.map((y) => [x0 * (1 - 0.0 * y) + sway(t, y, 0.8 + (i % 3) * 0.1) * (0.5 + i / 18), y]); s += `<path d="M${x0},-120 ` + pts.map((p) => `L${p[0].toFixed(1)},${p[1]}`).join(' ') + `" fill="none" stroke="${i % 2 ? HW[1] : HW[2]}" stroke-width="${i % 2 ? 4 : 3}" stroke-opacity=".55" stroke-linecap="round"/>`; }
  return s;
};
const eye = (sx, blink, lk) => `<g transform="scale(${sx},1) translate(-17,4)"><path d="M26,-40 Q72,-72 112,-46 Q76,-8 28,-18Z" fill="#07070c" stroke="#050508" stroke-width="7" stroke-linejoin="round"/><path d="M24,-40 Q72,-76 116,-46 Q76,-4 26,-16Z" fill="none" stroke="#b6b2c6" stroke-width="3" transform="translate(0,0)"/>` + (blink > 0.6 ? '' : `<ellipse cx="${70 + lk * 10}" cy="-36" rx="${22}" ry="${19 * (1 - blink * 1.2)}" fill="#e8f3ff"/><circle cx="${70 + lk * 10}" cy="-36" r="${15 * (1 - blink * 0.6)}" fill="#8fd0ff"/><circle cx="${70 + lk * 10}" cy="-36" r="12" fill="none" stroke="#d6f0ff" stroke-width="2"/><circle cx="${70 + lk * 10}" cy="-36" r="8" fill="#0a0e18"/><circle cx="${64 + lk * 10}" cy="-43" r="4.5" fill="#fff"/>`) + `<path d="M26,-20 Q72,-74 114,-44" fill="none" stroke="#050508" stroke-width="7" stroke-linecap="round"/><path d="M104,-52 L124,-62 M92,-60 L106,-76 M76,-64 L84,-82" stroke="#050508" stroke-width="5" stroke-linecap="round"/></g>`;
const face = ({ t = 0, mouth = 0, blink = 0 }) => {
  const mo = Math.max(0, Math.min(1, mouth)), lk = Math.sin(t * 0.7) * 0.6;
  return `<path d="M-116,-30 Q-124,-150 0,-160 Q124,-150 116,-30 Q120,50 88,118 Q50,170 0,172 Q-50,170 -88,118 Q-120,50 -116,-30Z" fill="#f6f3f9" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>
<path d="M-92,100 Q0,172 92,100 Q50,156 0,162 Q-50,156 -92,100Z" fill="${SIL}" fill-opacity=".5"/>
<path d="M-102,-34 Q-108,-132 0,-142 Q108,-132 102,-34 Q106,44 78,108 Q44,156 0,158 Q-44,156 -78,108 Q-106,44 -102,-34Z" fill="none" stroke="#9a96ac" stroke-width="4"/>
<path d="M-60,-110 Q-96,-70 -88,-10 M64,-120 Q100,-76 92,-8" fill="none" stroke="#ffffff" stroke-width="9" stroke-opacity=".7" stroke-linecap="round"/>
<path d="M-4,-10 Q-6,30 -12,52 Q0,66 14,52" fill="none" stroke="${SIL}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-98,-96 Q-58,-122 -22,-96 M98,-96 Q58,-122 22,-96" fill="none" stroke="#9a96ac" stroke-width="5" stroke-linecap="round"/>
<path d="M70,-4 Q74,26 66,52" fill="none" stroke="#6d6a82" stroke-width="3.5" stroke-linecap="round"/><circle cx="66" cy="56" r="4" fill="#9a96ac"/>
<path d="M-70,70 Q-56,96 -34,108 M70,70 Q56,96 34,108" fill="none" stroke="${SIL}" stroke-width="3.5" stroke-opacity=".7"/>
<path d="M0,86 L0,128" stroke="#b6b2c6" stroke-width="3" stroke-opacity=".7"/>${mo > 0.1 ? `<path d="M-24,104 Q0,${104 + 38 * mo} 24,104 Q0,110 -24,104Z" fill="#14121c" stroke="#7d7992" stroke-width="3"/>` : ''}
${eye(-1, blink, lk)}${eye(1, blink, lk)}`;
};
const front = (t) => { const s = (y, k) => sway(t, y, k) * 0.5; return `<path d="M-150,-52 Q-134,-176 0,-182 Q134,-176 150,-52 Q100,-110 0,-100 Q-100,-110 -150,-52Z" fill="${HW[0]}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><path d="M0,-176 Q-20,-120 -62,-90 M0,-176 Q24,-118 70,-88" fill="none" stroke="${HW[1]}" stroke-width="5" stroke-opacity=".7"/>
<path d="M-152,-44 Q-170,80 -150${''},260 Q${-146 + s(260, 1)},330 ${-126 + s(330, 1)},380 L-100,300 Q-124,160 -120,-20Z M152,-44 Q170,80 150,260 Q${146 + s(260, 1)},330 ${126 + s(330, 1)},380 L100,300 Q124,160 120,-20Z" fill="${HW[0]}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-138,0 Q-146,120 -134,260 M138,0 Q146,120 134,260" fill="none" stroke="${HW[1]}" stroke-width="4" stroke-opacity=".6"/>`; };
const lower = P('M-62,-1010 Q0,-1020 62,-1010 C96,-900 118,-700 126,-520 C130,-340 134,-200 138,-92 L-138,-92 C-134,-200 -130,-340 -126,-520 C-118,-700 -96,-900 -62,-1010Z', COAT, 5.5) + `<path d="M0,-1000 L0,-96" stroke="${SIL}" stroke-width="4" stroke-opacity=".7"/><path d="M-130,-96 L130,-96" stroke="${SIL}" stroke-width="7" stroke-opacity=".8"/><path d="M-98,-880 C-112,-600 -122,-300 -128,-110 M98,-880 C112,-600 122,-300 128,-110" stroke="${COATL}" stroke-width="6" fill="none"/>` + [-760, -640, -520].map((y) => `<circle cx="-14" cy="${y}" r="7" fill="${SIL}" stroke="${OL}" stroke-width="3"/><circle cx="14" cy="${y}" r="7" fill="${SIL}" stroke="${OL}" stroke-width="3"/>`).join('');
const upper = P('M-44,-1300 Q-82,-1286 -108,-1258 Q-102,-1190 -92,-1130 Q-80,-1060 -62,-1006 Q0,-992 62,-1006 Q80,-1060 92,-1130 Q102,-1190 108,-1258 Q82,-1286 44,-1300 L0,-1180Z', COAT, 5.5) + `<path d="M-44,-1330 L-86,-1244 L-14,-1160 L-8,-1290Z M44,-1330 L86,-1244 L14,-1160 L8,-1290Z" fill="${COATL}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M-72,-1010 Q0,-990 72,-1010 L70,-982 Q0,-962 -70,-982Z" fill="#07070b" stroke="${SIL}" stroke-width="4"/><rect x="-16" y="-1008" width="32" height="22" rx="5" fill="${SIL}" stroke="${OL}" stroke-width="4"/>`;
const boots = [-1, 1].map((sd) => `<g transform="translate(${sd * 40},-40) scale(${sd},1)"><path d="M-30,-60 L-26,0 Q-40,14 -30,20 L50,20 Q76,14 68,-2 Q54,-12 28,-18 L14,-60Z" fill="#08080c" stroke="${OL}" stroke-width="5.5" stroke-linejoin="round"/></g>`).join('');
export function mascara(o = {}) { return figure5('mascara', { ...o, custom: { lower, upper, sleeve: COAT, sleeveD: COATL, shoes: boots, hairB: (t) => hairBack(o.t ?? t), head: (a) => face(a) + front(a.t) } }); }
export { DEFS };
