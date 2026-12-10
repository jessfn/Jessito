
// ================= DIA 28 — "LA FOTO" =================
SPEAK.P = { col: '#9ad0ff', name: 'DETECTIVE' }; SPEAK.A = { col: '#ffcf9a', name: 'PAPÁ' };
ICON.VERDAD = `<g><circle r="30" fill="#34d399" stroke="${OUT}" stroke-width="5"/><path d="M-14,2 L-4,13 L16,-12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
ICON.MIENTE = `<g><circle r="30" fill="#f87171" stroke="${OUT}" stroke-width="5"/><circle cx="-10" cy="-8" r="4" fill="#fff"/><circle cx="6" cy="-8" r="4" fill="#fff"/><path d="M-4,0 L34,8 L-2,14Z" fill="#fff" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M-14,18 q8,-6 14,-2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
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
  const fireglow = `<ellipse cx="250" cy="1080" rx="640" ry="330" fill="url(#glowO)" opacity="${f4(0.85 * fk)}"/><ellipse cx="250" cy="1020" rx="300" ry="150" fill="url(#glowW)" opacity="${f4(0.25 * fk)}"/>${smoke(t, 250, 1060, 6, 0.8, 300, 700, 5)}`;
  const sk = (base, amp, seed, col, lit) => { let d = `M-20,${H}`; let x = -20, wins = ''; for (let i = 0; i < 14; i++) { const wd = 60 + rnd(i + seed) * 110, hh = base - rnd(i * 3 + seed) * amp; d += `L${f(x)},${f(hh)}L${f(x + wd)},${f(hh)}`; if (lit) for (let k = 0; k < 4; k++) if (rnd(i * 9 + k + seed) > 0.55) wins += `<rect x="${f(x + 10 + k * 22)}" y="${f(hh + 24 + (k % 2) * 40)}" width="9" height="13" fill="#ffd98a" opacity="0.7"/>`; x += wd; } return `<path d="${d}L${f(x)},${H}Z" fill="${col}"/>${wins}`; };
  const city = sk(1150, 240, 1, '#150f1e', false) + `<rect x="0" y="1100" width="${W}" height="200" fill="url(#glowO)" opacity="${f4(0.1 * fk)}"/>` + sk(1230, 260, 7, '#0a0810', true);
  const floor = `<rect y="1260" width="${W}" height="${H - 1260}" fill="#0c0b12"/><rect y="1260" width="${W}" height="12" fill="#1a1824"/><ellipse cx="400" cy="1480" rx="620" ry="120" fill="url(#glowO)" opacity="${f4(0.22 * fk)}"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${200 + i * 260}" cy="${1560 + (i % 2) * 120}" rx="${150 + i * 14}" ry="22" fill="#2a2030" opacity="0.7"/><ellipse cx="${200 + i * 260}" cy="${1560 + (i % 2) * 120}" rx="${90 + i * 10}" ry="8" fill="#ff8a3a" opacity="${f4(0.25 * fk)}"/>`).join('')}`;
  const tank = `<g fill="#07060b"><rect x="-10" y="860" width="260" height="400"/><ellipse cx="120" cy="860" rx="130" ry="30"/><path d="M40,860 V780 M200,860 V780 M120,780 V560" stroke="#07060b" stroke-width="10"/></g><path d="M-10,860 V1260" stroke="#ff9040" stroke-width="4" opacity="${f4(0.4 * fk)}"/>`;
  const ac = `<rect x="820" y="1130" width="280" height="140" fill="#08070c" stroke="#1c1a26" stroke-width="5"/>`;
  const rail = `<path d="M-20,1330 H${W + 20}" stroke="#0a0910" stroke-width="12"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${i * 86 - 10},1330 V1262" stroke="#0a0910" stroke-width="8"/>`).join('');
  return sky + clouds + fireglow + city + tank + ac + floor + rail; };

// ---------- primer plano del bolsillo vacio ----------
const pocketClose = (t, u) => { const pull = smooth((u - 0.2) / 0.5);
  return `<rect width="${W}" height="${H}" fill="#07060a"/><g transform="rotate(-8 540 960)">
  <path d="M-100,200 C300,160 800,240 1200,180 L1200,1900 L-100,1900Z" fill="#0f0e14"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-100 + i * 200},200 C${i * 200 + 40},700 ${i * 200 - 40},1200 ${i * 200},1900" stroke="#1a1822" stroke-width="10" fill="none" opacity="0.7"/>`).join('')}
  <path d="M120,760 C400,720 700,790 960,740 L980,1180 C700,1230 400,1190 140,1240Z" fill="#17151e" stroke="#050408" stroke-width="10"/>
  <path d="M130,770 C400,740 700,800 950,752" stroke="#2a2836" stroke-width="12" fill="none"/>${Array.from({ length: 26 }, (_, i) => `<path d="M${150 + i * 31},${770 - i * 0.6 + (i % 2) * 8} v14" stroke="#9aa0b0" stroke-width="5" opacity="0.5"/>`).join('')}
  <g transform="translate(0,${f(pull * 260)})"><path d="M200,800 C400,780 640,830 900,800 L880,${f(1080 + pull * 320)} C640,${f(1120 + pull * 320)} 420,${f(1080 + pull * 320)} 220,${f(1100 + pull * 320)}Z" fill="#cfc9d6" opacity="${f4(0.55 + 0.4 * pull)}" stroke="#050408" stroke-width="7"/><path d="M360,820 C380,${f(1000 + pull * 260)} 360,${f(1060 + pull * 300)} 370,${f(1090 + pull * 320)} M700,830 C720,${f(980 + pull * 260)} 700,${f(1060 + pull * 300)} 720,${f(1100 + pull * 320)}" stroke="#7a7486" stroke-width="5" fill="none"/></g>
  <g transform="translate(${f(Math.sin(t * 9) * 30 * (1 - pull) + 20)},${f(Math.cos(t * 7) * 24 * (1 - pull) + 40)})"><path d="M360,900 C340,760 420,700 500,720 C560,730 600,780 590,860 C586,960 520,1020 450,1010 C400,1000 372,960 360,900Z" fill="#06050a" stroke="#ff9040" stroke-width="4" opacity="0.95"/>${[0, 1, 2, 3].map((i) => `<path d="M${400 + i * 56},730 C${400 + i * 56 + 4},${640 - (i === 1 ? 20 : 0)} ${420 + i * 56},620 ${416 + i * 56},${690}" stroke="#06050a" stroke-width="40" stroke-linecap="round" fill="none"/>`).join('')}</g></g>
  <ellipse cx="${f(720 + Math.sin(t * 3) * 20)}" cy="${f(1180 + (u * 900) % 600)}" rx="9" ry="14" fill="#2a2a2e" opacity="${f4(0.6 * pull)}"/>`; };
