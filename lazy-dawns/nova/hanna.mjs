import { figure5, DEFS, P, OL, seg, taper } from './fig5.mjs'; import { SKIN } from './head2.mjs';
SKIN.hanna = { base: '#f1d2b8', dark: '#cfa285', lite: '#fbe6d4' };
const SK = SKIN.hanna;
const HAIRS = { black: ['#0e0c12', '#4a4658'], silver: ['#cfd3dc', '#f4f6fa'], auburn: ['#7a2a1a', '#c0603a'], plat: ['#e9e4d6', '#fffdf4'] };
const glassesSvg = (kind) => {
  const lens = { square: `M-120,-46 Q-122,-52 -112,-52 L-16,-50 Q-4,-48 -6,-30 Q-8,34 -34,40 Q-70,46 -98,36 Q-122,26 -120,-46Z M120,-46 Q122,-52 112,-52 L16,-50 Q4,-48 6,-30 Q8,34 34,40 Q70,46 98,36 Q122,26 120,-46Z`,
    round: `M-112,-6 a52,52 0 1,0 104,0 a52,52 0 1,0 -104,0Z M8,-6 a52,52 0 1,0 104,0 a52,52 0 1,0 -104,0Z`,
    cat: `M-122,-58 Q-60,-70 -8,-34 Q-8,30 -44,38 Q-92,42 -112,10 Q-124,-14 -122,-58Z M122,-58 Q60,-70 8,-34 Q8,30 44,38 Q92,42 112,10 Q124,-14 122,-58Z`,
    visor: `M-124,-52 L124,-52 L118,22 Q70,50 24,28 Q0,10 -24,28 Q-70,50 -118,22Z` }[kind];
  return `<path d="${lens}" fill="#09090e" stroke="#000" stroke-width="7" stroke-linejoin="round"/><path d="M-96,-34 L-52,-34 M24,-34 L68,-34" stroke="#fff" stroke-opacity=".32" stroke-width="7" stroke-linecap="round"/><path d="M-124,-30 L-142,-24 M124,-30 L142,-24" stroke="#09090e" stroke-width="9" stroke-linecap="round"/>`;
};
const faceH = (gl, lip = '#c8102e') => ({ t = 0, mouth = 0, blink = 0 }) => {
  const mo = Math.max(0, Math.min(1, mouth));
  const m = mo < 0.08 ? `<path d="M-36,100 Q-14,88 0,96 Q14,88 36,100 Q0,120 -36,100Z" fill="${lip}" stroke="#7a0a1a" stroke-width="5" stroke-linejoin="round"/><path d="M-30,100 Q0,108 30,100" stroke="#7a0a1a" stroke-width="3" fill="none"/>`
   : `<path d="M-38,98 Q-14,86 0,94 Q14,86 38,98 Q22,${100 + 38 * mo} 0,${104 + 40 * mo} Q-22,${100 + 38 * mo} -38,98Z" fill="#5a0a14" stroke="#7a0a1a" stroke-width="5" stroke-linejoin="round"/><path d="M-30,100 Q0,92 30,100 Q0,108 -30,100Z" fill="${lip}"/>`;
  return `<path d="M-116,-30 Q-124,-150 0,-160 Q124,-150 116,-30 Q120,50 88,118 Q50,170 0,172 Q-50,170 -88,118 Q-120,50 -116,-30Z" fill="${SK.base}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>
<path d="M-92,100 Q0,172 92,100 Q50,156 0,162 Q-50,156 -92,100Z" fill="${SK.dark}" fill-opacity=".28"/>
<ellipse cx="-80" cy="52" rx="30" ry="16" fill="#e88a7a" fill-opacity=".25"/><ellipse cx="80" cy="52" rx="30" ry="16" fill="#e88a7a" fill-opacity=".25"/>
<path d="M-4,0 Q-10,36 -16,56 Q-4,70 10,62 Q22,66 28,54" fill="${SK.lite}" fill-opacity=".5" stroke="#9a6a52" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-70,64 Q-84,92 -66,114 M70,64 Q84,92 66,114" fill="none" stroke="#b07a62" stroke-width="3.5" stroke-opacity=".6" stroke-linecap="round"/>${m}${glassesSvg(gl)}`;
};
const bobBack = (h) => `<path d="M-168,40 Q-190,-110 -90,-176 Q0,-214 90,-176 Q190,-110 168,40 L150,176 Q0,192 -150,176Z" fill="${h[0]}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`;
const bobFront = (h, style) => {
  const fr = style === 'sleek' ? `<path d="M-150,-60 Q-130,-168 0,-176 Q130,-168 150,-60 Q96,-92 0,-86 Q-96,-92 -150,-60Z" fill="${h[0]}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><path d="M-120,-120 Q0,-150 120,-120" fill="none" stroke="${h[1]}" stroke-width="7" stroke-linecap="round" stroke-opacity=".7"/>`
    : `<path d="M-156,-40 Q-140,-176 0,-182 Q140,-176 156,-40 Q150,-84 112,-98 Q56,-90 0,-96 Q-56,-90 -112,-98 Q-150,-84 -156,-40Z" fill="${h[0]}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><path d="M-120,-134 Q0,-166 120,-134" fill="none" stroke="${h[1]}" stroke-width="7" stroke-linecap="round" stroke-opacity=".7"/>`;
  return fr + `<path d="M-158,-30 Q-166,60 -150,176 L-112,170 Q-126,70 -124,-22Z M158,-30 Q166,60 150,176 L112,170 Q126,70 124,-22Z" fill="${h[0]}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
};
const RD = { m: '#d6142b', d: '#8f0c1a', e: '#7a0a1a', l: '#ff6a7c' }; const GOLD = '#e8b84a';
const necklaces = `<path d="M-40,-1298 Q0,-1236 40,-1298" fill="none" stroke="${GOLD}" stroke-width="5"/><path d="M-30,-1296 Q0,-1214 30,-1296" fill="none" stroke="#fff3cc" stroke-width="3.5"/>` + [-30, -15, 0, 15, 30].map((x, i) => `<circle cx="${x}" cy="${-1262 + 52 * (1 - Math.pow(x / 38, 2)) * 0.9}" r="${i === 2 ? 11 : 7}" fill="${i % 2 ? '#fff3cc' : '#ff4f6e'}" stroke="${GOLD}" stroke-width="3"/>`).join('');
const pumps = (c = '#0e0c12') => [-1, 1].map((sd) => `<g transform="translate(${sd * 40},-40) scale(${sd},1)"><path d="M-30,-30 Q-40,0 -30,14 L50,16 Q74,10 68,-4 Q54,-14 24,-18 L10,-50Z" fill="${c}" stroke="${OL}" stroke-width="5.5" stroke-linejoin="round"/><path d="M-26,16 L-30,34 L-22,34 L-14,16Z" fill="${c}" stroke="${OL}" stroke-width="4"/></g>`).join('');
const OPT = {
  // A: vestido lapiz + hombreras
  A: { hair: 'black', style: 'bangs', gl: 'square', shoes: pumps('#c8102e'), sleeve: RD.m, sleeveD: RD.e,
    lower: P('M-62,-1010 Q0,-1020 62,-1010 Q118,-940 118,-850 C122,-700 100,-560 88,-440 L-88,-440 C-100,-560 -122,-700 -118,-850 Q-118,-940 -62,-1010Z', RD.m, 5.5) + `<path d="M-60,-980 C-80,-800 -80,-600 -70,-450 M60,-980 C80,-800 80,-600 70,-450" stroke="${RD.e}" stroke-width="8" fill="none" stroke-opacity=".4"/><path d="M-88,-440 L88,-440" stroke="${RD.d}" stroke-width="6"/><path d="M8,-440 L60,-640" stroke="#000" stroke-width="6" stroke-opacity=".45"/>`,
    upper: P('M-60,-1306 Q0,-1280 60,-1306 Q104,-1290 112,-1250 Q100,-1190 90,-1130 Q76,-1060 62,-1004 Q0,-990 -62,-1004 Q-76,-1060 -90,-1130 Q-100,-1190 -112,-1250 Q-104,-1290 -60,-1306Z', RD.m, 5.5) + `<path d="M-112,-1250 Q-130,-1262 -118,-1280 M112,-1250 Q130,-1262 118,-1280" stroke="${OL}" stroke-width="6" fill="none"/><path d="M-64,-1020 Q0,-1004 64,-1020 L64,-990 Q0,-974 -64,-990Z" fill="#0e0c12" stroke="${OL}" stroke-width="5"/><rect x="-14" y="-1016" width="28" height="22" rx="5" fill="${GOLD}" stroke="${OL}" stroke-width="4"/>` + necklaces },
  // B: traje pantalon rojo
  B: { hair: 'silver', style: 'sleek', gl: 'cat', shoes: pumps('#0e0c12'), sleeve: RD.m, sleeveD: RD.e,
    lower: P('M-64,-1010 Q0,-1020 64,-1010 Q112,-940 114,-860 C118,-700 112,-420 112,-60 L24,-60 C22,-300 12,-560 0,-760 C-12,-560 -22,-300 -24,-60 L-112,-60 C-112,-420 -118,-700 -114,-860 Q-112,-940 -64,-1010Z', RD.m, 5.5) + `<path d="M-70,-760 L-66,-80 M70,-760 L66,-80" stroke="${RD.d}" stroke-width="5" stroke-opacity=".6"/><path d="M-112,-60 L-24,-60 M24,-60 L112,-60" stroke="${RD.d}" stroke-width="6"/>`,
    upper: P('M-30,-1294 Q-76,-1284 -108,-1256 Q-104,-1190 -94,-1130 Q-86,-1080 -78,-1010 L-30,-1004 L-22,-1200Z M30,-1294 Q76,-1284 108,-1256 Q104,-1190 94,-1130 Q86,-1080 78,-1010 L30,-1004 L22,-1200Z', RD.m, 5.5) + `<path d="M-30,-1294 L-8,-1200 L-24,-1130 L-6,-1004 M30,-1294 L8,-1200 L24,-1130 L6,-1004" fill="none" stroke="${RD.d}" stroke-width="6"/><path d="M-22,-1262 L0,-1190 L22,-1262 L0,-1280Z" fill="#0e0c12" stroke="${OL}" stroke-width="4"/>` + necklaces },
  // C: gabardina roja con cinturon
  C: { hair: 'auburn', style: 'sleek', gl: 'round', shoes: pumps('#0e0c12'), sleeve: '#16161e', sleeveD: '#2c2c3a',
    lower: P('M-60,-1010 Q0,-1020 60,-1010 C100,-940 170,-800 206,-560 C214,-420 222,-330 226,-300 L-226,-300 C-222,-330 -214,-420 -206,-560 C-170,-800 -100,-940 -60,-1010Z', '#16161e', 5.5) + `<path d="M-100,-900 C-150,-700 -190,-460 -210,-310 M100,-900 C150,-700 190,-460 210,-310 M0,-990 L0,-310" stroke="${'#c9a13c'}" stroke-width="7" fill="none" stroke-opacity=".75"/><path d="M-226,-300 L226,-300" stroke="#e8b84a" stroke-width="10"/><path d="M-222,-322 L222,-322" stroke="#e8b84a" stroke-width="3" stroke-opacity=".8"/>`,
    upper: P('M-40,-1300 Q-80,-1286 -108,-1258 Q-102,-1190 -92,-1130 Q-80,-1060 -62,-1006 Q0,-992 62,-1006 Q80,-1060 92,-1130 Q102,-1190 108,-1258 Q80,-1286 40,-1300 L0,-1180Z', '#16161e', 5.5) + `<path d="M-40,-1300 L-70,-1230 L-12,-1170 M40,-1300 L70,-1230 L12,-1170" fill="#2c2c3a" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M-70,-1012 Q0,-992 70,-1012 L68,-980 Q0,-960 -68,-980Z" fill="#08080c" stroke="#e8b84a" stroke-width="4"/><rect x="-16" y="-1008" width="32" height="24" rx="5" fill="${GOLD}" stroke="${OL}" stroke-width="4"/>` },
  // D: vestido A con estola blanca y botas
  D: { hair: 'plat', style: 'bangs', gl: 'visor', shoes: pumps('#c8102e'), sleeve: RD.m, sleeveD: RD.e,
    lower: P('M-60,-1010 C-90,-900 -240,-640 -250,-480 Q0,-440 250,-480 C240,-640 90,-900 60,-1010Z', RD.m, 5.5) + `<path d="M-52,-990 C-100,-820 -180,-640 -214,-480 M4,-990 C8,-800 4,-620 8,-452 M58,-990 C110,-840 190,-650 226,-470" stroke="${RD.e}" stroke-width="9" fill="none" stroke-opacity=".45"/><path d="M-250,-480 Q0,-440 250,-480" fill="none" stroke="${GOLD}" stroke-width="7"/>`,
    upper: P('M-50,-1300 Q-84,-1272 -94,-1196 Q-90,-1140 -82,-1100 Q-72,-1040 -62,-1004 Q0,-990 62,-1004 Q72,-1040 82,-1100 Q90,-1140 94,-1196 Q84,-1272 50,-1300 Q0,-1236 -50,-1300Z', RD.m, 5.5) + `<path d="M-120,-1270 Q-130,-1190 -96,-1176 Q-60,-1190 -40,-1240 Q0,-1200 40,-1240 Q60,-1190 96,-1176 Q130,-1190 120,-1270 Q60,-1320 0,-1290 Q-60,-1320 -120,-1270Z" fill="#fbf7ff" stroke="${OL}" stroke-width="5.5" stroke-linejoin="round"/><path d="M-100,-1250 Q-100,-1200 -86,-1190 M100,-1250 Q100,-1200 86,-1190 M-40,-1262 Q-40,-1220 -30,-1216 M40,-1262 Q40,-1220 30,-1216" stroke="#cfc4e0" stroke-width="4" fill="none"/><path d="M-64,-1020 Q0,-1004 64,-1020 L64,-990 Q0,-974 -64,-990Z" fill="#0e0c12" stroke="${OL}" stroke-width="5"/>` },
};
export function hanna(opt, o = {}) { const c = OPT[opt]; return figure5('hanna', { ...o, custom: { lower: c.lower, upper: c.upper, sleeve: c.sleeve, sleeveD: c.sleeveD, shoes: c.shoes, hairB: () => bobBack(HAIRS[c.hair]), head: (a) => faceH(c.gl)(a) + bobFront(HAIRS[c.hair], c.style) } }); }
export { DEFS, faceH, bobBack, bobFront, HAIRS, pumps };
