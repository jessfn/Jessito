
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
<filter id="sepia28" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0"/></filter>
<filter id="bl20" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="bl8" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
</defs>`;
const GRAYJ = { zBlk: '<stop offset="0" stop-color="#9aa3b4"/><stop offset="0.5" stop-color="#7b8498"/><stop offset="1" stop-color="#58607a"/>', zBlk2: '<stop offset="0" stop-color="#7f879a"/><stop offset="0.5" stop-color="#6a7388"/><stop offset="1" stop-color="#4c546a"/>', zRib: '<stop offset="0" stop-color="#6a7388"/><stop offset="1" stop-color="#4c546a"/>' };

// ---------- utilidades de cine ----------
const LGT = [1.3, 3.2, 4.9, 5.95, 71.4, 74.9, 83.4];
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
