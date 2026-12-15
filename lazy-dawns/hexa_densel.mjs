// Densel (serie HEXA) - personaje nuevo, dibujo 2D propio. Origen = centro de la cabeza.
const OL = '#1a0f0a', SK = '#f6d3b8', SKD = '#e3b494', HAIR = '#3b2416', HAIRL = '#5d3b25';
export function densel({ t = 0, mouth = 0, mood = 'warm', look = 0, part = 'all' }) {
  const sway = part === 'head' ? 0 : Math.sin(t * 1.3) * 4, bob = part === 'head' ? 0 : Math.sin(t * 2.1) * 3;
  const bl = (() => { const k = (t % 4.1); return k < 0.12 ? Math.abs(Math.cos(k / 0.12 * Math.PI)) * 0.0 + (1 - Math.sin(k / 0.12 * Math.PI)) : 1; })();
  const ey = Math.max(0.08, bl);
  const brow = mood === 'sad' ? 8 : mood === 'warm' ? -2 : 0;
  // ---- PELO con textura: base con degradado + mechones ondulados + hebras finas ----
  const rn = (n) => { const x = Math.sin(n * 91.3 + 17.7) * 43758.5; return x - Math.floor(x); };
  const blobs = [[-146,-30,34],[-152,-80,38],[-122,-128,42],[-72,-160,44],[-14,-176,46],[46,-172,44],[98,-148,42],[138,-100,38],[150,-48,34],[146,-8,26],[-100,-100,40],[-40,-130,42],[20,-134,42],[78,-108,38]];
  const hairStroke = blobs.map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HAIR}" stroke="${OL}" stroke-width="9"/>`).join('');
  const hairFill = blobs.map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r - 1}" fill="url(#hg)"/>`).join('');
  // linea ondulada desde (x0,y0) hacia (x1,y1)
  const wave = (x0, y0, x1, y1, amp, n, ph) => { let d = `M${x0.toFixed(1)},${y0.toFixed(1)}`; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; let px = x0, py = y0; for (let i = 1; i <= n; i++) { const u = i / n, m = Math.sin(u * Math.PI * 2 * 1.5 + ph) * amp * (1 - 0.3 * u), qx = x0 + dx * u + nx * m, qy = y0 + dy * u + ny * m, cx_ = (px + qx) / 2 + nx * amp * 0.5 * (i % 2 ? 1 : -1), cy_ = (py + qy) / 2 + ny * amp * 0.5 * (i % 2 ? 1 : -1); d += ` Q${cx_.toFixed(1)},${cy_.toFixed(1)} ${qx.toFixed(1)},${qy.toFixed(1)}`; px = qx; py = qy; } return d; };
  let locks = ''; // mechones gruesos (tonos) desde la coronilla hacia afuera
  for (let i = 0; i < 26; i++) { const ang = (-168 + i * (156 / 25)) * Math.PI / 180, r0 = 0.25 + rn(i) * 0.2, r1 = 0.78 + rn(i + 40) * 0.14; const x0 = Math.cos(ang) * 150 * r0, y0 = -90 + Math.sin(ang) * 120 * r0, x1 = Math.cos(ang) * 150 * r1, y1 = -90 + Math.sin(ang) * 118 * r1;
    const tone = ['#5d3b25', '#4a2d1b', '#6e4730', '#3b2416'][i % 4]; locks += `<path d="${wave(x0, y0, x1, y1, 13 + rn(i + 9) * 9, 4, i)}" fill="none" stroke="${tone}" stroke-width="${8 + rn(i + 5) * 7}" stroke-linecap="round" stroke-opacity=".9"/>`; }
  let strands = ''; // hebras finas claras y oscuras
  for (let i = 0; i < 46; i++) { const ang = (-172 + rn(i + 70) * 164) * Math.PI / 180, r0 = 0.3 + rn(i + 3) * 0.3, r1 = Math.min(0.9, r0 + 0.25 + rn(i + 8) * 0.25); const x0 = Math.cos(ang) * 148 * r0, y0 = -90 + Math.sin(ang) * 118 * r0, x1 = Math.cos(ang) * 148 * r1, y1 = -90 + Math.sin(ang) * 118 * r1;
    strands += `<path d="${wave(x0, y0, x1, y1, 6 + rn(i + 2) * 7, 3, i * 1.7)}" fill="none" stroke="${i % 3 ? '#8a5a38' : '#25140b'}" stroke-width="${2 + rn(i + 6) * 2.4}" stroke-linecap="round" stroke-opacity="${i % 3 ? 0.7 : 0.55}"/>`; }
  const rim = `<path d="M-112,-146 Q-60,-186 20,-184 Q96,-180 128,-130" fill="none" stroke="#9a6a44" stroke-width="9" stroke-linecap="round" stroke-opacity=".55"/><path d="M-90,-160 Q-40,-180 8,-176" fill="none" stroke="#c28a5c" stroke-width="5" stroke-linecap="round" stroke-opacity=".6"/>`;
  const hairBack = `<defs><linearGradient id="hg" x1="0" y1="-220" x2="0" y2="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a4328"/><stop offset=".55" stop-color="#3f2617"/><stop offset="1" stop-color="#26150c"/></linearGradient></defs>${hairStroke}${hairFill}${locks}${strands}${rim}`;
  // flequillo: 5 mechones ondulados con puntas finas, peinados hacia un lado, con hebras internas
  const lockShape = (x0, y0, x1, y1, w, ph) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, m = Math.sin(u * Math.PI * 1.6 + ph) * 9, ww = w * Math.sin(Math.min(1, u * 1.3 + 0.2) * Math.PI * 0.5) * (1 - u * u * 0.85); pts.push([x0 + dx * u + nx * m, y0 + dy * u + ny * m, ww]); } const A = pts.map(([x, y, ww]) => `${(x + nx * ww).toFixed(1)},${(y + ny * ww).toFixed(1)}`), B = pts.map(([x, y, ww]) => `${(x - nx * ww).toFixed(1)},${(y - ny * ww).toFixed(1)}`).reverse(); return `<path d="M${A.join(' L')} L${B.join(' L')}Z" fill="url(#hg2)" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="${wave(x0 + dx * 0.1, y0 + dy * 0.1, x0 + dx * 0.85, y0 + dy * 0.85, 8, 3, ph)}" fill="none" stroke="#9a6a44" stroke-width="3.5" stroke-linecap="round" stroke-opacity=".75"/><path d="${wave(x0 + nx * w * 0.4 + dx * 0.15, y0 + ny * w * 0.4 + dy * 0.15, x0 + nx * w * 0.2 + dx * 0.7, y0 + ny * w * 0.2 + dy * 0.7, 7, 3, ph + 1)}" fill="none" stroke="#25140b" stroke-width="3" stroke-linecap="round" stroke-opacity=".55"/>`; };
  const bangs = `<defs><linearGradient id="hg2" x1="0" y1="-190" x2="0" y2="-40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6b4429"/><stop offset="1" stop-color="#34200f"/></linearGradient></defs>` + [[-134, -118, -138, -42, 30, 0.3], [-78, -150, -60, -58, 40, 1.2], [-8, -160, 30, -62, 44, 2.0], [64, -148, 104, -60, 42, 0.8], [118, -116, 142, -34, 28, 2.4]].map((a) => lockShape(...a)).join('');
  const waves = '';
  const mo = Math.max(0, Math.min(1, mouth));
  const mw = 44 + mo * 6, mh = 4 + mo * 40;
  const smile = mood === 'sad' ? 1 : 10;
  const mouthSvg = mo < 0.06
    ? `<path d="M${-mw * .8},70 Q0,${70 + smile * 1.6} ${mw * .8},70" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M${-mw},68 Q0,${68 + smile} ${mw},68 Q${mw * .8},${68 + mh + 8} 0,${68 + mh + 12} Q${-mw * .8},${68 + mh + 8} ${-mw},68Z" fill="#5a1a22" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M${-mw * .7},71 Q0,${72 + smile * .6} ${mw * .7},71 L${mw * .6},${78 + mo * 4} Q0,${80 + mo * 4} ${-mw * .6},${78 + mo * 4}Z" fill="#fff"/>${mo > .35 ? `<ellipse cx="0" cy="${68 + mh * .8}" rx="${mw * .5}" ry="${mh * .28}" fill="#c4545f"/>` : ''}`;
  const eye = (x) => `<g transform="translate(${x},-8)"><g transform="scale(1,${ey})"><ellipse rx="28" ry="27" fill="#fff" stroke="${OL}" stroke-width="6"/><circle cx="${look * 6}" cy="2" r="19" fill="#3a2314"/><circle cx="${look * 6}" cy="2" r="10" fill="#110805"/><circle cx="${look * 6 - 7}" cy="-8" r="6.5" fill="#fff"/><circle cx="${look * 6 + 8}" cy="9" r="3.2" fill="#fff" opacity=".8"/></g><path d="M-33,${-2 * ey - 6} Q0,${-42 * ey - 8} 33,${-2 * ey - 6}" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${sway},${bob})">

${part === 'head' ? '' : `<!-- torso: sudadera verde salvia con capucha caida -->
<path d="M-250,520 Q-262,300 -170,250 Q-90,222 -60,215 L60,215 Q90,222 170,250 Q262,300 250,520Z" fill="#6c8a7a" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>
<path d="M-175,255 Q-150,330 -90,300 Q0,330 90,300 Q150,330 175,255 Q150,215 90,215 L-90,215 Q-150,215 -175,255Z" fill="#587566" stroke="${OL}" stroke-width="8"/>
<path d="M-40,235 Q0,300 40,235" fill="none" stroke="#e8e2d0" stroke-width="7" stroke-linecap="round"/><circle cx="-40" cy="240" r="6" fill="#e8e2d0"/><circle cx="40" cy="240" r="6" fill="#e8e2d0"/>
<path d="M-62,340 Q0,372 62,340" fill="none" stroke="#4f6a5b" stroke-width="6" stroke-opacity=".6"/>
`}
<!-- cuello -->
<path d="M-48,120 L-52,225 Q0,262 52,225 L48,120Z" fill="${SKD}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>
<!-- pelo trasero -->
${hairBack}
<!-- orejas -->
<ellipse cx="-152" cy="22" rx="20" ry="30" fill="${SK}" stroke="${OL}" stroke-width="7"/><ellipse cx="152" cy="22" rx="20" ry="30" fill="${SK}" stroke="${OL}" stroke-width="7"/>
<!-- cabeza -->
<path d="M-150,-30 Q-156,-150 0,-158 Q156,-150 150,-30 Q152,70 112,128 Q60,176 0,178 Q-60,176 -112,128 Q-152,70 -150,-30Z" fill="${SK}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>
<path d="M-132,60 Q-100,150 0,160 Q100,150 132,60 Q100,120 0,128 Q-100,120 -132,60Z" fill="${SKD}" fill-opacity=".35"/>
<!-- cachetes -->
<ellipse cx="-96" cy="52" rx="30" ry="17" fill="#f09090" fill-opacity=".55"/><ellipse cx="96" cy="52" rx="30" ry="17" fill="#f09090" fill-opacity=".55"/>
<!-- cejas -->
<path d="M-98,${-52 + brow} Q-58,${-74 + brow} -20,${-56 + brow}" fill="none" stroke="${HAIR}" stroke-width="12" stroke-linecap="round"/>
<path d="M98,${-52 + brow} Q58,${-74 + brow} 20,${-56 + brow}" fill="none" stroke="${HAIR}" stroke-width="12" stroke-linecap="round"/>
${eye(-58)}${eye(58)}
<!-- nariz -->
<path d="M-4,10 Q-20,44 -4,52 Q10,56 20,48" fill="none" stroke="${SKD}" stroke-width="7" stroke-linecap="round"/><path d="M-14,50 Q0,58 14,50" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round" opacity=".5"/>
${mouthSvg}
<!-- flequillo ondulado -->
${bangs}${waves}
</g>`;
}
