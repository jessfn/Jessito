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
