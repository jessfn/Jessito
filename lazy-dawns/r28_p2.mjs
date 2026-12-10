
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

// ---------- guante de bombero sosteniendo la foto ----------
const glove = (t, u) => `<g><path d="M-120,520 C-140,380 -100,300 -40,280 L40,280 C110,300 150,380 120,520Z" fill="#c9a21a" stroke="${OUT}" stroke-width="8"/><path d="M-110,430 H110" stroke="#2a2a30" stroke-width="22"/><path d="M-100,432 H100" stroke="#e9e9ee" stroke-width="5" opacity="0.8"/>
  <path d="M-60,300 C-90,200 -80,100 -50,70 C-20,50 10,70 8,110 C8,170 -4,230 6,290Z" fill="#d8b02a" stroke="${OUT}" stroke-width="8"/><path d="M12,290 C0,200 30,110 62,100 C90,96 100,130 88,170 C76,220 68,260 76,300Z" fill="#d8b02a" stroke="${OUT}" stroke-width="8"/>
  <path d="M-120,360 C-170,330 -200,300 -190,250 C-182,220 -150,230 -140,260 C-130,300 -100,330 -80,340Z" fill="#c9a21a" stroke="${OUT}" stroke-width="8"/>
  <path d="M-110,300 L-60,320 M60,330 L100,300" stroke="#000" stroke-width="5" opacity="0.4"/><ellipse cx="0" cy="360" rx="90" ry="36" fill="#000" opacity="0.28"/></g>`;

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
