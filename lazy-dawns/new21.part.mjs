// ---------------- DIA 21: escenas y actores ----------------
const OUTL = '#12090a';
const mkLayer = (wd, hh, body) => b64(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${wd}" height="${hh}" viewBox="0 0 ${wd} ${hh}">${body}</svg>`, ropt).render().asPng());
const BODY21 = { legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 };
applyBody(BODY21); const LB = SK2.ankleL[1] + 127;                 // base de los pies de Lazy en su sistema local
const MS = 0.77, MFEET = 1082, LS0 = (1219 * MS) / (LB - 124);        // Lazy y Mari del MISMO tamano
const MOUTHW = (who, t) => { const l = DATA.lines.find((q) => q.who === who && t >= q.start - 0.05 && t <= q.end + 0.1); if (!l) return 0; for (const [ww, s, e] of l.words) if (t >= s - 0.02 && t <= e + 0.04) { const k = (t - s) / Math.max(0.12, e - s); return 0.28 + 0.62 * Math.abs(Math.sin((t - s) * 21 + ww.length)) * (0.7 + 0.3 * Math.sin(k * 3.14)); } return 0.04; };
const blinkOf = (t, seed) => { const m = (t + seed) % 3.4; return m < 0.14 ? Math.sin((m / 0.14) * Math.PI) : 0; };
const hairAt = (t, sway) => ({ hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1, sway });
const sceneAt = (t) => (t < T.slateA + 2.0 ? 'roof' : t < T.travelA ? 'home' : 'taller');
const GK = (sc, t = 0) => (sc === 'taller' ? lerp(0.8, 0.72, smooth((t - (T.willA - 0.8)) / 0.4)) : 1);
// ---- inserts de celular (todas las pantallas: un solo contacto / feed de comentarios coherente) ----
const phoneBody = (t, sw, sh, inner, tremble = 0, rot = 0, sc = 1.35, cy = 880) => `<g transform="translate(540,${f(cy + tremble)}) rotate(${rot}) scale(${sc})"><rect x="${-sw / 2 - 16}" y="${-sh / 2 - 16}" width="${sw + 32}" height="${sh + 32}" rx="56" fill="#2a2a34" stroke="${OUTL}" stroke-width="7"/><defs><clipPath id="cpS"><rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" rx="42"/></clipPath></defs><g clip-path="url(#cpS)">${inner}</g><rect x="-44" y="${-sh / 2 + 10}" width="88" height="24" rx="12" fill="#05050a"/></g>`;
const SW = 340, SH = 700, ST = -SH / 2;
const AVC = ['#ff7ab6', '#7dd3fc', '#ffd98a', '#a78bfa', '#6ee7b7', '#fb923c'];
const avatar = (x, y, r, i, ch) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${AVC[i % 6]}" stroke="#000" stroke-width="2"/><text x="${x}" y="${f(y + r * 0.36)}" font-family="Inter" font-weight="800" font-size="${f(r * 1.05)}" text-anchor="middle" fill="#12090a">${ch}</text>`;
const COMMENTS = [['@maya_style', 'M', 'Entonces nunca serás modelo', 412], ['@lauraf', 'L', 'Qué mala declaración', 288], ['@diego.tv', 'D', 'Todos se burlan de ti', 905], ['@sofi_x', 'S', 'Ya lo guardé jaja', 176]];
const commentCard = (y, k, i, c, hl = false, big = 1) => { const [u, ch, txt, lk] = c; const ls = wrapTxt(txt, SW - 130, 24 * big, 700); const hgt = 54 + ls.length * 30 * big;
  return `<g transform="translate(0,${f(y)})" opacity="${k.toFixed(2)}"><rect x="${-SW / 2 + 14}" y="0" width="${SW - 28}" height="${hgt}" rx="18" fill="${hl ? '#3a0a18' : '#1a2132'}" stroke="${hl ? '#ff2a3a' : '#2a3350'}" stroke-width="${hl ? 4 : 2}"/>${avatar(-SW / 2 + 52, 34, 20, i, ch)}<text x="${-SW / 2 + 84}" y="30" font-family="Inter" font-weight="800" font-size="${20 * big}" fill="${hl ? '#ff6a7a' : '#9fb4d8'}">${esc(u)}</text>${ls.map((l, q) => `<text x="${-SW / 2 + 84}" y="${f(58 * big + q * 30 * big)}" font-family="Inter" font-weight="700" font-size="${24 * big}" fill="#fff">${esc(l)}</text>`).join('')}<text x="${SW / 2 - 30}" y="${hgt - 14}" font-family="Inter" font-weight="800" font-size="18" text-anchor="end" fill="#ff7a9a">♥ ${lk}</text></g>`; };
const notifPhone = (t) => { const a = T.notifA, b = T.l3A + 0.15, k = win(t, a, b, 0.2, 0.25); if (k <= 0) return '';
  const buzz = Math.sin(t * 58) * (t < a + 1.0 ? 3.2 : 1.0); const n = Math.min(12, Math.floor((t - a) * 6)), cnt = Math.floor(1240 * Math.pow(clamp((t - a) / 3.0), 1.5));
  const bn = Array.from({ length: 6 }, (_, i) => { const ap = clamp((t - a - i * 0.28) / 0.25); if (ap <= 0) return ''; const c = COMMENTS[i % 4]; return `<g transform="translate(0,${f(ST + 160 + i * 84 + 20 * (1 - ap))})" opacity="${ap.toFixed(2)}"><rect x="${-SW / 2 + 12}" y="0" width="${SW - 24}" height="74" rx="20" fill="#fff" fill-opacity="0.94"/>${avatar(-SW / 2 + 48, 37, 18, i, c[1])}<text x="${-SW / 2 + 78}" y="28" font-family="Inter" font-weight="800" font-size="19" fill="#12090a">${esc(c[0])}</text><text x="${-SW / 2 + 78}" y="54" font-family="Inter" font-weight="600" font-size="18" fill="#444">comentó tu video</text></g>`; }).join('');
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0e0a1c"/><defs><radialGradient id="nkg" cx="0.5" cy="0.2" r="0.8"><stop offset="0" stop-color="#4a1a5a"/><stop offset="1" stop-color="#07050c"/></radialGradient></defs><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="url(#nkg)"/><text x="0" y="${ST + 90}" font-family="Inter" font-weight="800" font-size="78" text-anchor="middle" fill="#fff">7:02</text><text x="0" y="${ST + 124}" font-family="Inter" font-weight="600" font-size="20" text-anchor="middle" fill="#fff" opacity="0.7">${cnt} notificaciones nuevas</text>${bn}`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, buzz, 0)}</g>`; };
const commentsPhone = (t) => { const a = T.l3A - 0.1, b = T.delA - 0.05, k = win(t, a, b, 0.2, 0.2); if (k <= 0) return '';
  const times = [w('l3', 'entonces') - 0.1, w('l3', 'mala') - 0.1, w('l3', 'burlan') - 0.1, w('l3', 'burlan') + 1.2]; let y = ST + 150, cards = '';
  COMMENTS.forEach((c, i) => { const ap = clamp((t - times[i]) / 0.3); if (ap <= 0) return; const hh = 54 + wrapTxt(c[2], SW - 130, 24, 700).length * 30; cards += commentCard(y + 24 * (1 - ap), ap, i, c, i === 2 && t > times[2]); y += hh + 12; });
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="86" fill="#161b26"/><text x="0" y="${ST + 56}" font-family="Inter" font-weight="800" font-size="26" text-anchor="middle" fill="#fff">Comentarios</text><text x="${SW / 2 - 24}" y="${ST + 56}" font-family="Inter" font-weight="800" font-size="22" text-anchor="end" fill="#ff7a9a">${Math.floor(2000 + 400 * Math.min(6, t - a))}</text><rect x="${-SW / 2 + 14}" y="${ST + 96}" width="${SW - 28}" height="46" rx="14" fill="#1a2132"/><text x="${-SW / 2 + 30}" y="${ST + 126}" font-family="Inter" font-weight="700" font-size="20" fill="#9fb4d8">Jamás estaría en una pasarela…</text>${cards}`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, Math.sin(t * 3) * 1.2, Math.sin(t * 1.7) * 0.8)}</g>`; };
const deletePhone = (t) => { const a = T.delA - 0.4, b = T.l5A - 0.1, k = win(t, a, b, 0.2, 0.25); if (k <= 0) return '';
  const menu = clamp((t - (T.delA - 0.3)) / 0.25), tap = clamp((t - T.delA) / 0.12), gone = clamp((t - (T.delA + 0.35)) / 0.45), shares = Math.floor(48200 * Math.pow(clamp((t - T.repostA) / 2.2), 1.3)), shots = Math.floor(9300 * Math.pow(clamp((t - T.repostA) / 2.2), 1.3));
  const vidK = 1 - gone, title = wrapTxt('Jamás estaría en una pasarela de modelo', SW - 90, 24, 800);
  const card = `<g opacity="${vidK.toFixed(2)}" transform="translate(0,${f(ST + 260)}) scale(${f(0.5 + 0.5 * vidK)})"><rect x="${-SW / 2 + 20}" y="-110" width="${SW - 40}" height="250" rx="22" fill="#1a2132"/><rect x="${-SW / 2 + 20}" y="-110" width="${SW - 40}" height="250" rx="22" fill="#2a1a40" opacity="0.8"/><path d="M-26,-30 L34,0 L-26,30Z" fill="#fff"/>${title.map((l, q) => `<text x="${-SW / 2 + 36}" y="${88 + q * 28}" font-family="Inter" font-weight="800" font-size="21" fill="#fff">${esc(l)}</text>`).join('')}</g>`;
  const mn = `<g opacity="${(menu * (1 - gone)).toFixed(2)}" transform="translate(${SW / 2 - 232},${ST + 360})"><rect width="210" height="150" rx="16" fill="#232a3c" stroke="#3a4560" stroke-width="2"/><text x="20" y="46" font-family="Inter" font-weight="700" font-size="22" fill="#fff">Compartir</text><text x="20" y="92" font-family="Inter" font-weight="700" font-size="22" fill="#fff">Editar</text><rect x="8" y="104" width="194" height="38" rx="10" fill="${tap > 0.3 ? '#ff2a3a' : '#5a1a22'}"/><text x="20" y="132" font-family="Inter" font-weight="800" font-size="22" fill="#fff">Eliminar video</text></g>`;
  const gone2 = gone > 0.8 ? `<text x="0" y="${ST + 280}" font-family="Inter" font-weight="800" font-size="26" text-anchor="middle" fill="#9fb4d8" opacity="${(gone - 0.8) * 5}">Video eliminado</text>` : '';
  const counters = `<g opacity="${clamp((t - T.repostA + 0.1) / 0.3).toFixed(2)}"><text x="0" y="${ST + 450}" font-family="Anton" font-size="34" text-anchor="middle" fill="#ff7a9a">YA LO VIERON</text>${[['COMPARTIDO', shares, '#7dffcf'], ['CAPTURAS GUARDADAS', shots, '#ffd98a']].map(([lab, v, col], i) => `<g transform="translate(0,${ST + 500 + i * 90})"><rect x="${-SW / 2 + 20}" y="0" width="${SW - 40}" height="76" rx="18" fill="#1a2132"/><text x="${-SW / 2 + 36}" y="30" font-family="Inter" font-weight="700" font-size="18" fill="#9fb4d8">${lab}</text><text x="${-SW / 2 + 36}" y="62" font-family="Anton" font-size="34" fill="${col}">${(v + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</text></g>`).join('')}</g>`;
  const rp = [...Array(8)].map((_, i) => { const ap = ((t - T.repostA) * 0.8 + i / 8) % 1; return t > T.repostA ? `<path d="M0,0 l12,-12 v8 h14 v8 h-14 v8Z" transform="translate(${f(-SW / 2 + 40 + (i * 83) % (SW - 80))},${f(ST + 420 - ap * 200)})" fill="#7dffcf" opacity="${((1 - ap) * 0.8).toFixed(2)}"/>` : ''; }).join('');
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="86" fill="#161b26"/><text x="0" y="${ST + 56}" font-family="Inter" font-weight="800" font-size="26" text-anchor="middle" fill="#fff">Mi video</text>${card}${mn}${gone2}${counters}${rp}`;
  const fx = lerp(190, SW / 2 - 60, ease(clamp((t - (T.delA - 0.45)) / 0.4))), fy = lerp(300, ST + 450, ease(clamp((t - (T.delA - 0.45)) / 0.4)));
  const finger = (t > T.delA - 0.5 && t < T.delA + 0.6) ? `<g transform="translate(${f(fx)},${f(fy + 40)}) rotate(-20)"><path d="M-26,140 L-24,6 Q-24,-26 0,-28 Q24,-26 24,6 L26,140Z" fill="#c58a5c" stroke="${OUTL}" stroke-width="6"/><ellipse cx="0" cy="-6" rx="17" ry="12" fill="#f0c8a0" opacity="0.7"/></g>` : '';
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner + finger, Math.sin(t * 2.5) * 1.0, 0)}</g>`; };
const photoPhone = (t) => { const a = T.photoA - 0.2, b = T.willA - 0.3, k = win(t, a, b, 0.25, 0.3); if (k <= 0) return '';
  const likes = Math.floor(21400 * Math.pow(clamp((t - T.photoA) / 3.5), 1.4)), anon = clamp((t - T.anonA) / 0.35), zoom = ease(clamp((t - T.l12A) / 0.5));
  const POS = [['@camii_s', 'C', 'Estás increíble', 640], ['@pau.moda', 'P', 'Eso sí es una modelo', 512]];
  let cards = '', y = ST + 362; POS.forEach((c, i) => { const ap = clamp((t - (T.photoA + 1.2 + i * 0.9)) / 0.3); if (ap > 0) { cards += commentCard(y + 20 * (1 - ap), ap * (1 - 0.7 * zoom), i + 1, c); y += 100; } });
  const an = ['@anónimo_77', 'W', 'Sé lo que hay detrás de tu video.', 0]; const anonCard = anon > 0 ? `<g transform="translate(0,${f(lerp(ST + 560, ST + 250, zoom))}) scale(${f(1 + 0.18 * zoom)})"><rect x="${-SW / 2 + 12}" y="-6" width="${SW - 24}" height="132" rx="20" fill="#3a0a18" stroke="#ff2a3a" stroke-width="${f(4 + 2 * Math.sin(t * 9))}" opacity="${anon.toFixed(2)}"/><g opacity="${anon.toFixed(2)}"><circle cx="${-SW / 2 + 56}" cy="42" r="26" fill="#1a1a22" stroke="#ff2a3a" stroke-width="3"/><g transform="translate(${-SW / 2 + 56},50) rotate(180)"><text x="0" y="0" font-family="Anton" font-size="34" text-anchor="middle" fill="#ff6a7a">W</text></g><text x="${-SW / 2 + 94}" y="34" font-family="Inter" font-weight="800" font-size="20" fill="#ff6a7a">${an[0]}</text>${wrapTxt(an[2], SW - 120, 21, 800).map((l, q) => `<text x="${-SW / 2 + 94}" y="${62 + q * 28}" font-family="Inter" font-weight="800" font-size="21" fill="#fff">${esc(l)}</text>`).join('')}</g></g>` : '';
  const inner = `<rect x="${-SW / 2}" y="${ST}" width="${SW}" height="${SH}" fill="#0c0f16"/><rect x="${-SW / 2}" y="${ST}" width="${SW}" height="70" fill="#161b26"/><text x="0" y="${ST + 46}" font-family="Inter" font-weight="800" font-size="24" text-anchor="middle" fill="#fff">Nueva publicación</text>
    <g opacity="${(1 - 0.85 * zoom).toFixed(2)}"><rect x="${-SW / 2 + 14}" y="${ST + 84}" width="${SW - 28}" height="232" rx="16" fill="#241430"/><svg x="${-SW / 2 + 14}" y="${ST + 84}" width="${SW - 28}" height="232" viewBox="0 0 ${SW - 28} 232"><image href="${PLATE_TALLER}" x="${-(540 - (SW - 28) / 2) * 0.4}" y="-340" width="${W * 0.4 * 1.8}" height="${H * 0.4 * 1.8}" opacity="0.8"/><g transform="translate(${(SW - 28) / 2 - 4},262) scale(0.22) translate(-512,-1500)"><use href="#lzSrc"/></g></svg>
    <text x="${-SW / 2 + 24}" y="${ST + 346}" font-family="Inter" font-weight="800" font-size="24" fill="#ff6a8a">♥ ${(likes + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</text></g>${cards}${anonCard}`;
  return `<g opacity="${k.toFixed(2)}"><rect width="${W}" height="${H}" fill="#04030a" opacity="0.84"/>${phoneBody(t, SW, SH, inner, Math.sin(t * 2.6) * (anon > 0 && zoom < 1 ? 2.2 : 0.8), 0)}</g>`; };
// ---- M en la azotea: silueta con capucha mirando el contador de vistas; otra silueta pequena detras ----
const roofFg = (t) => { const Pm = poseClip('idle', t), s = 0.82, ground = 1540, x = 640, sc = 1 + 0.01 * Math.sin(t);
  const views = Math.floor(1800000 + 950000 * t), vt = (views + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  const tab = `<g transform="translate(${x - 140},${ground - 520 * s - 20}) rotate(-8)"><defs><linearGradient id="tbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a2a60"/><stop offset="1" stop-color="#6a1a60"/></linearGradient><radialGradient id="tgl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9ad8ff" stop-opacity="0.5"/><stop offset="1" stop-color="#9ad8ff" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="0" rx="300" ry="240" fill="url(#tgl)" opacity="${(0.5 + 0.3 * pulse).toFixed(2)}"/><rect x="-130" y="-92" width="260" height="184" rx="14" fill="#0b0f1a" stroke="${OUTL}" stroke-width="6"/><rect x="-120" y="-82" width="240" height="164" rx="8" fill="url(#tbg)"/><path d="M-30,-40 L22,-10 L-30,20Z" fill="#fff" opacity="0.85"/><text x="0" y="62" font-family="Anton" font-size="${fitFs(vt + ' VISTAS', 220, 34)}" text-anchor="middle" fill="#fff">${vt} VISTAS</text></g>`;
  const dude = `<g opacity="0.85" transform="translate(220,${ground - 64}) scale(0.34)"><g filter="url(#mdk21)"><path d="M-110,420 Q-130,40 -40,-10 L40,-10 Q130,40 110,420Z" fill="#000"/><ellipse cx="0" cy="-60" rx="62" ry="68" fill="#000"/><path d="M-80,-64 Q0,-140 80,-64" fill="#000"/></g></g>`;
  const eyes = [[558, 392], [650, 392]].map(([ex, ey]) => `<ellipse cx="${ex - 640 + x}" cy="${ey - 30}" rx="0" ry="0" fill="none"/>`).join('');
  return `${dude}<g transform="translate(${f(x - 520 * s * sc)},${f(ground - 1420 * s * sc)}) scale(${f(s * sc)})"><g filter="url(#mdk21)">${renderM(Pm)}</g></g>${tab}${eyes}<circle cx="150" cy="${852}" r="${f(26 + 10 * pulse)}" fill="#ff2a3a" opacity="${(0.25 + 0.4 * pulse).toFixed(2)}" filter="url(#b10)"/>`; };
// ---- cierre: zapatilla / unas ----
const ICON = ICON21;
const CAM = [[0, 1.0, 540, 960], [L.i1.start, 1.12, 640, 1040], [L.i2.start - 0.2, 1.35, 640, 900], [T.slateA, 1.0, 540, 960], [T.slateA + 2.0, 1.0, 540, 960], [T.hookA, 1.06, 400, 1000], [T.notifA, 1.2, 380, 900], [T.l3A + 1.5, 1.1, 400, 980], [T.delA, 1.2, 400, 930], [T.l5A - 0.3, 1.0, 540, 980], [T.l5A + 0.8, 1.04, 560, 960], [T.l6A, 1.06, 540, 950], [T.travelA - 0.2, 1.0, 540, 960],
  [T.tallerA, 1.0, 540, 960], [T.measureA - 0.1, 1.15, 520, 960], [T.velvetA, 1.2, 560, 940], [T.cutA - 0.1, 1.1, 540, 1000], [T.sewA, 1.05, 540, 980], [T.beltA - 0.1, 1.15, 540, 1000], [T.dressA - 0.3, 1.02, 300, 1000], [T.dressA + 0.2, 1.4, 300, 880], [T.l10A, 1.3, 330, 900], [T.l10A + 3.0, 1.1, 300, 980], [T.photoA, 1.05, 540, 980], [T.l12A, 1.0, 540, 980], [T.willA - 0.2, 1.0, 540, 990], [T.willA + 0.5, 1.0, 540, 990], [T.l14A, 1.0, 540, 990], [T.vote, 1.0, 540, 980], [DUR, 1.0, 540, 980]];
function camAt(t) {
  let i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)]; const u = smooth((t - a[0]) / Math.max(1e-3, b[0] - a[0]));
  const shake = win(t, T.slateA + 0.55, T.slateA + 1.1, 0.02, 0.4) * 8 + win(t, T.dressA - 0.05, T.dressA + 0.4, 0.02, 0.3) * 8 + win(t, T.anonA, T.anonA + 0.6, 0.02, 0.4) * 6 + win(t, T.notifA, T.notifA + 1.0, 0.05, 0.4) * 3;
  return { z: lerp(a[1], b[1], u) * (1 + 0.012 * Math.sin(t * 0.7)), x: lerp(a[2], b[2], u) + Math.sin(t * 61) * shake * 0.6, y: lerp(a[3], b[3], u) + Math.cos(t * 53) * shake * 0.6 };
}
// ---- Lazy: gestos naturales con IK de los dos brazos (codos reales); L bendSign +1, R -1 ----
const gesture = (t) => {
  const HOLD = [[488, 600], [536, 600]], CLASP = [[500, 640], [524, 640]], OUTS = [[300, 520], [724, 520]], LOW = [[455, 760], [569, 760]], CHIN = [null, [548, 420]];
  if (t < T.hookA) return null;
  if (t < T.notifA - 0.2) return { L: HOLD[0], R: HOLD[1] };
  if (t < T.l5A - 0.2) return { L: HOLD[0], R: HOLD[1], bob: 1 };
  if (t < T.travelA) return { L: CLASP[0], R: CLASP[1] };
  if (t >= T.measureA - 0.2 && t < T.velvetA) return { L: OUTS[0], R: OUTS[1] };
  if (t >= T.velvetA && t < T.dressA - 0.3) return { L: CLASP[0], R: CLASP[1] };
  if (t >= T.dressA && t < T.photoA - 0.4) return { L: LOW[0], R: LOW[1] };
  if (t >= T.photoA - 0.4 && t < T.anonA) return { L: HOLD[0], R: HOLD[1] };
  if (t >= T.anonA && t < T.willA) return { L: [468, 450], R: CHIN[1] };
  return { L: CLASP[0], R: CLASP[1] };
};
const PLATE_TALLER = b64(readFileSync(path.join(here, 'plates2d', 'taller21.png')));
function frame(t) {
  const P = pose(t), cam = camAt(t), sc = sceneAt(t); CURPLATE = sc === 'taller' ? platePng.taller : platePng.home; NAILS.on = true;
  const dress = t >= T.dressA;
  const mkLazy = () => { setFace(); FIT.on = true; FIT.kind = dress ? 'dressA' : 'vest'; FIT.mud = dress ? 0 : 0.85;
    const P2 = defPose2(); const e = P2.eyes; e.blinkL = P.blink.l; e.blinkR = P.blink.r; e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
    P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.open > 0.2 ? 1 : 0.2;
    P2.head.yaw = (P.yaw || 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0); P2.hairOv = hairAt(t, P.hair.sway); P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1;
    P2.noseStyle = 'D'; P2.noseK = 1.35;
    const g = gesture(t);
    if (g) { const kk = (a, b) => (a ? smooth(clamp((t - a) / 0.35)) : 1); const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1); const sw = 6 * Math.sin(t * 1.6);
      P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = g.L && g.L[1] > 580 && g.L[1] < 620 ? [0.6, 0.6, 0.6, 0.6, 0.6] : [0.25, 0.25, 0.25, 0.25, 0.25]; }
    if (t > T.cta3 - 0.3) { const k = clamp((t - T.cta3 + 0.3) / 0.3); const kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, [800, 330], -1); P2.armR.r1 = kR.r1 * k; P2.armR.r2 = kR.r2 * k; P2.handR.spread = 1.2; }
    return renderCharacter(P2); };
  const lzInner = sc === 'roof' ? '' : mkLazy();
  const gk = GK(sc, t), ls = LS0 * gk; let lx = sc === 'home' ? 320 : 200; const ly = 1655;
  if (sc === 'taller' && t >= T.willA - 0.4) lx = lerp(200, 190, ease((t - T.willA + 0.4) / 0.5));
  const lazyG = sc !== 'roof' ? `<g transform="translate(${f(lx - 512 * ls)},${f(ly - LB * ls)}) scale(${f(ls)})"><use href="#lzSrc"/></g>` : '';
  const shadow = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="${f(22 * gk)}" fill="#000" opacity="0.32"/>`;
  const shLazy = sc !== 'roof' ? shadow(lx, ly, 300 * ls) : '';
  // Mari (mismo tamano que Lazy)
  const mariIn = t >= T.l5A - 0.9 && t < T.vote + 5; let mariG = '';
  if (mariIn) { const mx = sc === 'home' ? lerp(1400, 790, ease((t - T.l5A + 0.9) / 1.0)) : (t >= T.willA - 0.4 ? lerp(520, 410, ease((t - T.willA + 0.4) / 0.5)) : 520);
    const talkM = MOUTHW('M', t), mood = t < T.l6A + 3 ? 'worry' : t >= T.dressA ? 'happy' : 'happy';
    const arms = { L: { x: -150, y: 520 }, R: { x: 150, y: 520 } };
    const body = drawMariFront({ mood, t, part: 'body', ph: 0, amp: 0, mouthOpen: talkM, blink: blinkOf(t, 1.3), armL: arms.L, armR: arms.R, bob: Math.sin(t * 1.9) * 2, roll: 0, hands: 'none', look: 0 });
    const s = MS * gk; mariG = `${shadow(mx, ly, 230 * s / MS * 0.77)}<g transform="translate(${f(mx)},${f(ly - MFEET * s)}) scale(${f(s)})">${body}</g>`; }
  // Vero
  let veroG = ''; if (sc === 'taller') { const vx = t >= T.willA - 0.4 ? lerp(830, 630, ease((t - T.willA + 0.4) / 0.5)) : 830; const sv = 939 * gk / 911 * 0.97; const talk = MOUTHW('V', t); const mood = t >= T.beltA - 0.2 && t < T.l10A ? 'proud' : 'happy';
    const meas = t >= T.measureA - 0.3 && t < T.velvetA; const bodyV = drawVero({ mood, t, part: 'body', mouthOpen: talk, blink: blinkOf(t, 0.4), hands: 'none', armL: { x: meas ? -190 : -140, y: meas ? 420 : 560 }, armR: { x: meas ? 100 : 140, y: meas ? 480 : 540 } });
    veroG = `${shadow(vx, ly, 230 * sv * 0.8)}<g transform="translate(${f(vx)},${f(ly - 790 * sv)}) scale(${f(sv)})">${bodyV}</g>`; }
  // Will al final (protector)
  let willG = ''; if (sc === 'taller' && t >= T.willA - 0.2) { const k = ease((t - T.willA + 0.2) / 0.9), sw2 = 939 * gk / 911, wx = lerp(1350, 860, k);
    const bodyW = drawWill({ mood: t >= T.willA + 0.8 ? 'worry' : 'calm', t, part: 'body', mouthOpen: MOUTHW('Y', t), hands: 'none', blink: blinkOf(t, 0.9) });
    willG = `${shadow(wx, ly, 230 * sw2)}<g transform="translate(${f(wx)},${f(ly - 774 * sw2)}) scale(${f(sw2)})">${bodyW}</g>`; }
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const bgImg = sc === 'roof' ? platePng.roof : sc === 'home' ? platePng.home : platePng.taller;
  const bg = `<g transform="${par(0.85)}"><image href="${bgImg}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/></g>`;
  const worldInner = `${bg}<g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${sc === 'roof' ? roofFg(t) : ''}${veroG}${mariG}${shLazy}${lazyG}${willG}</g>`;
  const tr = transitionAt(t); const wrapW = (scl, dx, op) => `<g opacity="${op}" transform="translate(${540 + dx},960) scale(${scl}) translate(-540,-960)">${worldInner}</g>`;
  const world0 = tr.on ? wrapW(tr.sc, 0, 1) + `<rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const vk = sc === 'roof' ? 0.7 : 0.35;
  const vignette = `<defs><radialGradient id="vgn" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05000a" stop-opacity="${vk}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vgn)"/>`;
  // destello de la transformacion (sin espejos): halo + brillos que cruzan a Lazy
  const tk = Math.max(0, 1 - Math.abs(t - (T.dressA + 0.05)) / 0.45);
  const burst = tk > 0.01 ? `<g opacity="${tk.toFixed(2)}"><rect width="${W}" height="${H}" fill="#fff" opacity="${(0.6 * tk).toFixed(2)}"/>${SPK(t, 22, 60, 300, 960, 1300, tk)}</g>` : '';
  const flashR = Math.max(0, 1 - Math.abs(t - T.dressA) / 0.14) * 0.5 + Math.max(0, 1 - Math.abs(t - T.anonA) / 0.1) * 0.35;
  const alarm = (t >= T.anonA && t < T.willA) ? `<rect width="${W}" height="${H}" fill="#ff1a2a" opacity="${(0.05 + 0.06 * (0.5 + 0.5 * Math.sin(t * 8))).toFixed(3)}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${ALLDEFS}${MDEFS}${FDEFS}<defs><g id="lzSrc">${lzInner}</g><filter id="mdk21"><feColorMatrix values="0.14 0 0 0 0  0 0.14 0 0 0  0 0 0.2 0 0  0 0 0 1 0"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter><filter id="b6"><feGaussianBlur stdDeviation="6"/></filter></defs>${world0}${vignette}${alarm}${burst}${slateIntro(t - T.slateA)}
    ${insAll(t)}${notifPhone(t)}${commentsPhone(t)}${deletePhone(t)}${photoPhone(t)}
    ${t < T.vote ? captions(t) : ''}${endCard(t)}<rect width="${W}" height="${H}" fill="#fff" opacity="${flashR.toFixed(3)}"/>
    <image href="${grainPng}" width="${W}" height="${H}"/></svg>`;
  return new Resvg(svg, ropt).render().asPng();
}
