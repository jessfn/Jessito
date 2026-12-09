// ---------------- Dias 25-27: Lazy (looks), personajes y composicion ----------------
const gem = (x, y, r, c = '#9fe0ff') => `<path d="M${x},${y - r} l${r * 0.8},${r * 0.8} l${-r * 0.8},${r * 1.2} l${-r * 0.8},${-r * 1.2}Z" fill="${c}"/><path d="M${x},${y - r} l${r * 0.3},${r * 0.7} l${-r * 0.3},${r * 0.3}Z" fill="#fff" opacity="0.7"/>`;
const GOLD = 'url(#acG)';
const ACCDEF = `<defs><linearGradient id="acG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.5" stop-color="#e2b23a"/><stop offset="1" stop-color="#8a5e10"/></linearGradient></defs>`;
const COLLAR = `<g><path d="M440,478 Q512,540 584,478" stroke="${GOLD}" stroke-width="5" fill="none"/>${Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 446 + t * 132, y = 478 + Math.sin(t * Math.PI) * 52; return gem(x, y + 6, 7 + Math.sin(t * Math.PI) * 4, i % 2 ? '#ffd6e8' : '#bfe8ff'); }).join('')}${gem(512, 548, 16, '#ff8fb8')}<path d="M512,512 L512,534" stroke="${GOLD}" stroke-width="3"/></g>`;
const HAIR_OLD = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 };
const GC0 = JSON.parse(JSON.stringify(EYEX.glitCol ?? null)), SC0 = JSON.parse(JSON.stringify(EYEX.sideCol ?? null));
const applyMakeup = () => { LOOK.cols = { ...LOOK.cols, shadow: ['#3a2208', '#b8862e', '#f6e2a2'], liner: '#140a02' }; MK.lipColor = '#7a1830'; EYEX.glitCol = ['#fff0b8', '#ffd86a', '#ffffff']; EYEX.sideCol = ['#ffffff', '#ffe08a', '#d4a02a']; LOOK.thick = 5; };
const applyBare = () => { LOOK.shadow = 0.12; LOOK.liner = 0.3; LOOK.lash = 0.55; LOOK.blush = 0.15; MK.lipColor = '#c98a84'; EYEX.glit = 0; EYEX.side = 0; };
const PJST = { zBlk: '<stop offset="0" stop-color="#efe6ff"/><stop offset="0.5" stop-color="#c9b8f2"/><stop offset="1" stop-color="#9984d4"/>', zBlk2: '<stop offset="0" stop-color="#cdbcf2"/><stop offset="0.5" stop-color="#b4a0e6"/><stop offset="1" stop-color="#8f7acc"/>', zRib: '<stop offset="0" stop-color="#b4a0e6"/><stop offset="1" stop-color="#8f7acc"/>' };
const PJ_PAL = ['#e9e0ff', '#c4b2f2', '#8e78c8'];
const lookAt = (t) => ({ newHair: t >= T.hairA, makeup: t >= T.makeA && t < T.nightA, collar: t >= T.collarA && t < T.nightA, night: t >= T.nightA, bare: t >= T.nightA });
const dMark = {};
function lazySvg(t, ov = {}) {
  const st = lookAt(t), P = pose(t);
  setFace(0.46, 1); MK.lipColor = null; if (GC0) EYEX.glitCol = GC0; if (SC0) EYEX.sideCol = SC0;
  if (st.makeup) applyMakeup(); else if (st.bare) applyBare();
  FIT.on = true; FIT.mud = 0; NAILS.on = true; NAILS.style = 'red'; OUTLN.none = true; SHOE.on = false;
  if (st.night) { FIT.kind = 'hoodie'; FIT.pal = null; FIT.tex = null; SHOE.sand = null; SHOE.tex = null; } else { FIT.kind = 'gownE'; FIT.pal = null; FIT.tex = 'foil'; SHOE.sand = ['#e8ebf1', '#cfd3dc', '#8d92a3']; SHOE.tex = 'chrome'; }
  const P2 = defPose2(); const e = P2.eyes; const sleep = ov.sleep ? 1 : 0;
  e.blinkL = Math.max(P.blink.l, sleep); e.blinkR = Math.max(P.blink.r, sleep); e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
  if (ov.weak) { e.blinkL = e.blinkR = Math.max(e.blinkL, 0.55 + 0.25 * Math.sin(t * 1.3)); }
  P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.teeth ? 0.3 : 0;
  P2.head.yaw = (ov.yaw ?? P.yaw ?? 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0);
  const handsUp = (t >= T.collarA && t < T.collarA + 1.6);
  P2.hairOv = st.newHair ? { ...HAIR_25, over: !handsUp, sway: P.hair.sway } : { ...HAIR_OLD, sway: P.hair.sway };
  P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1; P2.noseStyle = 'D'; P2.noseK = 1.35;
  const g = ov.gest || gestureAt(t);
  if (g) { const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1);
    P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = [0.3, 0.3, 0.3, 0.3, 0.3]; }
  let svgL = renderCharacter(P2); svgL = skinLight(svgL); 
  return svgL + ACCDEF + (st.collar ? COLLAR : '');
}
const HOLD = [[488, 600], [536, 600]], CLASP = [[500, 640], [524, 640]], LOW = [[455, 760], [569, 760]], MOUTH = [[488, 560], [536, 560]], FRONT = [[466, 660], [558, 660]];
function gestureAt(t) {
  if (t >= T.collarA && t < T.collarA + 1.6) return { L: CLASP[0], R: [560, 505] };
  if (t >= T.bedA && t < T.doorA) return { L: LOW[0], R: LOW[1] };
  if (t >= T.l10A && t < T.l11A) return { L: LOW[0], R: [560, 600] };
  if (t >= T.ambA && t < T.mA) return { L: HOLD[0], R: HOLD[1] };
  if (t >= T.mA) return { L: MOUTH[0], R: MOUTH[1] };
  if (t >= T.willA && t < T.l7A) return { L: HOLD[0], R: HOLD[1] };
  return { L: CLASP[0], R: CLASP[1] };
}
// calibracion (una sola vez): escala de Lazy para medir igual que Mari
const LCAL = (() => { const sv = lazySvg(T.collarA + 3); return bboxOf(sv, 0, 0); })();
const LS = marilH() / (LCAL.bottom - LCAL.top), LBX = LCAL.bottom, LTOP = LCAL.top, LY = 1655;
const FACEY = (lyy = LY) => lyy - (LBX - 330) * LS;       // centro de la cara (aprox.)
const standT = (lx, k = 1, ly = LY) => `translate(${f(lx - 512 * LS * k)},${f(ly - LBX * LS * k)}) scale(${f4(LS * k)})`;
const MOUTHN = (t) => 0;
const paramedic = (p) => drawNuria(p);

const sceneAt = (t) => (t < T.slateA ? 'garage' : t < T.slateEnd ? 'slate' : t < T.l5A ? 'room' : t < T.willA ? 'date' : t < T.l7A ? 'room' : t < T.nightA ? 'date'
  : t < T.bedA ? 'street0' : t < T.l12A ? 'bed' : t < T.ashA ? 'street1' : t < T.ambA ? 'ash' : 'amb');
const TRANS = [[T.l5A, 'cut2', 0.3], [T.willA, 'cut2', 0.3], [T.l7A, 'cut2', 0.3], [T.nightA, 'cut2', 0.5], [T.bedA, 'cut2', 0.3], [T.l12A, 'cut2', 0.25], [T.ashA, 'cut2', 0.25], [T.ambA, 'cut2', 0.4], [T.vote, 'cut2', 0.2]];
// camara (z, cx, cy)
const FC = (z, lx = 540, dy = 0) => [z, lx, FACEY() + dy];
const CAMK = [[0, 1.0, 540, 960], [T.slateA - 0.4, 1.38, 540, 1160],
  [T.slateEnd, 1.0, 540, 960], [T.hookA, 1.0, 540, 1000], [T.l2A - 0.3, 1.12, 540, 1030], [T.l2A, ...FC(1.5)], [T.hairA + 0.4, ...FC(2.0, 540, -30)], [T.l3A - 0.2, ...FC(1.45)], [T.makeA - 0.1, ...FC(2.5, 540, -10)], [T.l4A - 0.2, ...FC(1.5)],
  [T.collarA - 0.2, ...FC(1.9, 540, 150)], [T.collarA + 1.8, 1.0, 540, 1000], [T.l5A, 1.0, 540, 980], [T.l5A + 2.2, 1.12, 540, 960], [T.willA, 1.0, 540, 980], [T.l6A, 1.12, 520, 960], [T.l7A, 1.0, 540, 980], [T.l7A + 3.5, 1.15, 420, 940],
  [T.nightA, 1.0, 540, 960], [T.bedA - 0.3, 1.45, 280, 1020], [T.bedA, 1.0, 540, 1250], [T.intrA - 0.3, 1.25, 700, 1300], [T.flameA, 1.5, 840, 1400], [T.l9A, 1.25, 540, 1380], [T.l10A, 1.55, 300, 1380], [T.doorA, 1.1, 640, 1300], [T.l11A, 1.3, 620, 1360],
  [T.l12A, 1.0, 400, 1100], [T.l12A + 2.2, 1.15, 560, 1300], [T.ashA, 1.55, 300, 1120], [T.ambA, 1.0, 540, 1100], [T.explA - 0.4, 1.05, 640, 1000], [T.explA + 0.6, 1.2, 760, 900], [T.mA, 1.1, 800, 820], [w('l14', 'regresado') - 0.9, 1.25, 820, 800], [w('l14', 'había') - 0.1, ...FC(1.6, 190)], [T.vote - 0.2, ...FC(1.9, 190)], [DUR, 1.0, 540, 960]];
function camAt(t) {
  let i = 0; while (i < CAMK.length - 1 && CAMK[i + 1][0] <= t) i++; const a = CAMK[i], b = CAMK[Math.min(i + 1, CAMK.length - 1)]; const u = smooth((t - a[0]) / Math.max(1e-3, b[0] - a[0]));
  const shake = win(t, T.explA - 0.02, T.explA + 1.6, 0.02, 0.8) * 22 + win(t, T.flameA, T.vote, 0.5, 0.5) * 1.6 + win(t, T.bigA, T.l12A, 0.3, 0.4) * 5 + win(t, T.slateA + 0.55, T.slateA + 1.1, 0.02, 0.4) * 8 + win(t, T.mBigA - 0.1, T.mBigA + 0.6, 0.02, 0.3) * 8;
  return { z: lerp(a[1], b[1], u) * (1 + 0.01 * Math.sin(t * 0.7)), x: lerp(a[2], b[2], u) + Math.sin(t * 61) * shake * 0.6, y: lerp(a[3], b[3], u) + Math.cos(t * 53) * shake * 0.6 };
}
const T_INS2 = [[T.calA, T.calA + 1.5, (u) => `<ellipse cx="540" cy="780" rx="380" ry="380" fill="url(#fGlow)" opacity="0.55"/><g transform="translate(540,740) rotate(${f(-14 + 6 * Math.sin(u * 6))}) scale(2.9)">${TOOLS.calendar22(u)}</g>${insLabel('TRES MESES DESPUÉS', '#ffe2a0', 1450)}`],
  [T.boardA, T.l2A - 0.1, boardIns], [T.airA, T.airA + 2.6, airportIns], [T.l10A + 0.0, T.l10A + 1.9, smokeAlarmIns]];
const insAll2 = (t) => T_INS2.map(([a, b, fn]) => wrapIns(t, a, b, fn)).join('');

const flash25 = (t) => Math.max(0, 1 - Math.abs(t - T.explA) / 0.16) * 0.95 + Math.max(0, 1 - Math.abs(t - (T.slateA + 0.55)) / 0.12) * 0.0 + Math.max(0, 1 - Math.abs(t - T.mBigA) / 0.1) * 0.22;
const exploT = (t) => (t >= T.explA ? t - T.explA : -1);
const mK = (t) => clamp((t - T.mA) / 1.8);

function frame(t) {
  const cam = camAt(t), sc = sceneAt(t); CURPLATE = platePng.dark;
  const lazyLx = { room: 540, date: 0, street0: 0, bed: 540, street1: 0, ash: 0, amb: 190 }[sc];
  const showLazy = sc === 'room' || sc === 'bed' || sc === 'street1' || sc === 'amb';
  const sleepNow = sc === 'bed' && t < T.l9A + 0.4;
  const weak = sc === 'bed' && t >= T.l9A + 0.4 || (sc === 'amb' && t < T.mA);
  const scaredYaw = (sc === 'amb' && t >= T.mA - 0.5 && t < w('l14', 'había') - 0.3) ? -0.5 : null;
  let lzInner = showLazy ? lazySvg(t, { sleep: sleepNow, weak: weak && sc === 'bed', yaw: (sc === 'amb' && t >= T.explA && t < w('l14', 'había')) ? -0.5 : undefined }) : '';
  const shadow = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="22" fill="#000" opacity="0.32"/>`;
  const s2 = 939 / 911; let fg = '', bg = '';
  // ---------- escenas ----------
  if (sc === 'garage') { bg = garageBg(t); fg = garageFg(t); }
  else if (sc === 'slate') { bg = '<rect width="1080" height="1920" fill="#000"/>'; }
  else if (sc === 'room' || sc === 'date') {
    bg = `<image href="${sc === 'room' ? platePng.home : platePng.roof}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none"/>`;
    if (t >= T.hookA && t < T.l2A) { const pl = 0.5 + 0.5 * Math.sin(t * 7), pk = clamp((t - T.boardA) / 0.8) * 0.18; bg += `<rect width="${W}" height="${H}" fill="${Math.sin(t * 7) > 0 ? '#ff2a3a' : '#2a6aff'}" opacity="${(pk * pl).toFixed(3)}"/>`; }
    if (sc === 'room') {
      const lx = (t >= T.willA && t < T.l7A) ? 330 : 540; const ls = LS;
      fg += shadow(lx, LY, 300 * ls);
      if (t >= T.willA && t < T.l7A) { const a = clamp((t - T.willA) / 1.0); fg += `<ellipse cx="${lx}" cy="1200" rx="${f(520 * a)}" ry="${f(560 * a)}" fill="url(#glowW)" opacity="${(0.28 * smooth(clamp((t - T.l6A) / 0.8)) * a).toFixed(2)}"/>`; }
      fg += `<g transform="${standT(lx)}"><use href="#lzSrc"/></g>`;
      if (t >= T.willA) { const k = ease((t - T.willA) / 0.9), wx = lerp(1350, 730, k), talk = MOUTHW('Y', t); const bodyW = drawWill({ mood: talk > 0.1 ? 'calm' : 'worry', t, part: 'body', mouthOpen: talk, hands: 'none', blink: blinkOf(t, 0.9) }); fg += `${shadow(wx, LY, 230 * s2)}<g transform="translate(${f(wx)},${f(LY - 774 * s2)}) scale(${f4(s2)})">${bodyW}</g>`; }
    } else {
      const sm = MS, mx = 330, dx = 745; const talkM = MOUTHW('M', t);
      const bodyM = drawMariFront({ mood: 'happy', t, part: 'body', ph: 0, amp: 0, mouthOpen: talkM, blink: blinkOf(t, 1.3), armL: { x: -150, y: 520 }, armR: { x: 150, y: 520 }, bob: Math.sin(t * 1.9) * 2, roll: 0, hands: 'none', look: 0 });
      const bodyD = drawDustin({ mood: 'happy', t, part: 'body', mouthOpen: 0, hands: 'none', blink: blinkOf(t, 0.7) });
      fg += `${shadow(mx, LY, 190)}<g transform="translate(${f(mx)},${f(LY - MFEET * sm)}) scale(${f4(sm)})">${bodyM}</g>${shadow(dx, LY, 230)}<g transform="translate(${f(dx)},${f(LY - 790 * s2)}) scale(${f4(s2)})">${bodyD}</g>`;
      const hk = clamp((t - T.l5A - 0.2) / 0.5); fg += Array.from({ length: 7 }, (_, i) => { const age = (t * 0.35 + i / 7) % 1; return `<path d="M0,16 C-30,-6 -20,-30 0,-14 C20,-30 30,-6 0,16Z" transform="translate(${f(550 + Math.sin(t * 1.5 + i * 2) * 60 + (i - 3) * 14)},${f(900 - age * 420)}) scale(${f(0.9 + rnd(i) * 0.9)})" fill="#ff5a8a" opacity="${(0.8 * Math.sin(age * Math.PI) * hk).toFixed(2)}"/>`; }).join('');
    }
  } else if (sc === 'street0' || sc === 'street1' || sc === 'ash' || sc === 'amb') {
    const hs = sc === 'street0' ? 0 : sc === 'street1' ? 1 : 2; const hfk = sc === 'street1' ? clamp(0.55 + 0.45 * clamp((t - T.l12A) / 1.5)) : 1;
    const ex = exploT(t); const mk = sc === 'amb' ? mK(t) : 0;
    bg = streetBase(t, hs, sc === 'street0' ? 0 : hfk) + (sc === 'amb' ? buildingSvg(t, ex, mk) : '');
    if (sc === 'street0') bg += `<ellipse cx="280" cy="1010" rx="260" ry="120" fill="#ffd98a" opacity="${t > T.nightA + 3 ? 0.0 : 0.12}"/>`;
    if (sc === 'amb') {
      bg += ambulanceSvg(t) + `<rect width="${W}" height="${H}" fill="${Math.sin(t * 9) > 0 ? '#ff2a3a' : '#2a6aff'}" opacity="0.07"/>`;
      fg += shadow(190, LY, 300 * LS) + `<g transform="${standT(190)}"><use href="#lzSrc"/></g>`;
      const bl = `<g transform="${standT(190)}"><path d="M470,468 C430,480 360,500 336,560 C316,660 330,820 316,930 C350,960 400,940 440,960 C490,985 540,945 580,962 C630,975 680,945 712,930 C700,820 712,660 690,560 C664,500 596,480 556,468 C530,500 496,500 470,468Z" fill="url(#foilG)" stroke="#6a7080" stroke-width="5" stroke-linejoin="round"/><path d="M360,560 C380,700 372,820 380,930 M440,520 C450,700 440,840 450,950 M600,520 C590,700 600,840 590,955 M670,560 C650,700 660,820 650,925" stroke="#7a8090" stroke-width="4" fill="none" opacity="0.5"/></g>`;
      fg += bl;
      const talkP = 0; if (t < w('l14', 'había') - 0.3) { const bodyP = paramedic({ mood: 'calm', t, part: 'body', mouthOpen: talkP, hands: 'none', blink: blinkOf(t, 0.5) }); fg += `${shadow(420, LY, 220)}<g transform="translate(420,${f(LY - 790 * s2)}) scale(${f4(s2 * 0.96)})">${bodyP}</g>`; }
    }
    if (sc === 'street1') {
      // el bombero sale por la puerta de la casa cargando a Lazy
      const k = smooth((t - T.l12A) / 3.0), fx = lerp(390, 640, k), fy = LY;
      const bodyF = drawFire({ mood: 'serious', t, part: 'body', mouthOpen: 0, hands: 'none', blink: blinkOf(t, 0.3) });
      fg += `${shadow(fx, fy, 230)}<g transform="translate(${f(fx)},${f(fy - 790 * s2)}) scale(${f4(s2)})">${bodyF}</g>`;
      fg += `<g transform="translate(${f(fx - 20)},${f(fy - 560)}) rotate(-78) scale(${f4(LS * 0.9)}) translate(-512,${-f((LTOP + LBX) / 2)})"><use href="#lzSrc"/></g>`;
      fg += `<path d="M${f(fx - 150)},${f(fy - 480)} C${f(fx - 60)},${f(fy - 430)} ${f(fx + 80)},${f(fy - 430)} ${f(fx + 150)},${f(fy - 500)} L${f(fx + 140)},${f(fy - 440)} C${f(fx + 60)},${f(fy - 380)} ${f(fx - 70)},${f(fy - 380)} ${f(fx - 150)},${f(fy - 430)}Z" fill="#d2a424" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>`;
      fg += smoke(t, fx - 60, fy - 200, 5, 0.5, 300, 500, 21);
    }
    if (sc === 'ash') { fg += `<ellipse cx="560" cy="1400" rx="600" ry="260" fill="url(#glowO)" opacity="${(0.12 + 0.05 * Math.sin(t * 3)).toFixed(2)}"/>`; }
  } else if (sc === 'bed') {
    bg = bedBg(t);
    const bx = 560, by = 1478, lsb = LS * 0.86; const hurt = t >= T.l9A + 2.2;
    const doorEnter = clamp((t - T.doorA) / 1.4), lift = clamp((t - (T.l11A + 1.6)) / 0.9);
    const ffx = lerp(doorX + 260, 520, smooth(doorEnter)) + lift * 200;
    fg += `<g transform="translate(${bx},${by - lift * 0}) rotate(-90) scale(${f4(lsb)}) translate(-512,${-f((LTOP + LBX) / 2)})" ${lift > 0.5 ? 'visibility="hidden" opacity="0"' : ''}><use href="#lzSrc"/></g>`;
    fg += `<path d="M430,1430 C520,1400 760,1400 1000,1430 L1010,1590 C800,1620 520,1620 420,1590 C390,1540 390,1470 430,1430Z" fill="#6a4a98" stroke="#0a0614" stroke-width="7" stroke-linejoin="round" opacity="1"/><path d="M520,1430 C500,1500 520,1560 540,1600 M700,1420 C690,1500 700,1570 720,1610 M860,1424 C850,1500 860,1570 880,1610" stroke="#3a2a60" stroke-width="5" fill="none" opacity="${0.6}"/>`;
    fg += intruder(t);
    if (t >= T.doorA) { const bodyF = drawFire({ mood: t >= T.l11A ? 'serious' : 'worry', t, part: 'body', mouthOpen: MOUTHW('Q', t), hands: 'none', blink: blinkOf(t, 0.3) });
      fg += `${shadow(ffx, LY, 230)}<g transform="translate(${f(ffx)},${f(LY - 790 * s2)}) scale(${f4(s2)})">${bodyF}</g>`;
      if (lift > 0.5) fg += `<g transform="translate(${f(ffx - 40)},${f(LY - 560)}) rotate(-78) scale(${f4(LS * 0.9)}) translate(-512,${-f((LTOP + LBX) / 2)})" ><use href="#lzSrc"/></g><path d="M${f(ffx - 150)},${f(LY - 480)} C${f(ffx - 60)},${f(LY - 430)} ${f(ffx + 80)},${f(LY - 430)} ${f(ffx + 150)},${f(LY - 500)} L${f(ffx + 140)},${f(LY - 440)} C${f(ffx + 60)},${f(LY - 380)} ${f(ffx - 70)},${f(LY - 380)} ${f(ffx - 150)},${f(LY - 430)}Z" fill="#d2a424" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>`; }
    fg += bedFx(t);
  }
  // ---------- ensamblar ----------
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const bgG = `<g transform="${par(0.85)}">${bg}</g>`;
  const worldInner = `${bgG}<g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${fg}</g>`;
  const tr = transitionAt(t); const world0 = tr.on ? `<g opacity="1" transform="translate(540,960) scale(${tr.sc}) translate(-540,-960)">${worldInner}</g><rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const dark = sc === 'garage' || sc === 'bed' || sc === 'street0' || sc === 'amb' || sc === 'ash';
  const vk = dark ? 0.7 : 0.3;
  const vignette = `<defs><radialGradient id="vgn" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05000a" stop-opacity="${vk}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vgn)"/>`;
  const stamps = monthStamp25(t, T.mes1, 'MES 1', 'LA POLICÍA INVESTIGA', '#ffe14d') + monthStamp25(t, T.mes2, 'MES 2', 'EL CERCO SE CIERRA', '#ff9ac8') + monthStamp25(t, T.mes3, 'MES 3', 'M SIGUE SIN APARECER', '#9ae8c8');
  const burst = (t >= T.hairA - 0.1 && t < T.hairA + 0.8) ? SPK(t, 18, 150, 300, 780, 700, 1 - (t - T.hairA) / 0.9) : (t >= T.makeA - 0.1 && t < T.makeA + 0.8) ? SPK(t, 18, 200, 400, 680, 500, 1 - (t - T.makeA) / 0.9) : (t >= T.collarA - 0.1 && t < T.collarA + 0.8) ? SPK(t, 18, 200, 500, 680, 500, 1 - (t - T.collarA) / 0.9) : '';
  const fl = flash25(t);
  const alarm = (t >= T.l10A && t < T.l11A - 0.6 && !(t >= T.l10A && t < T.l10A + 1.9)) ? alarmDet(t, 1) : '';
  const redWash = (sc === 'bed' && t > T.bigA) ? `<rect width="${W}" height="${H}" fill="#ff2a0a" opacity="${(0.08 * Math.abs(Math.sin(t * 5))).toFixed(3)}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${(lookAt(t).night ? skinLight(ALLDEFS).replace(/(<linearGradient id="(zBlk|zBlk2|zRib)"[^>]*>)(.*?)(<\/linearGradient>)/gs, (m, a, id, b, c) => a + PJST[id] + c) : skinLight(ALLDEFS))}${MDEFS}${FDEFS}${DEFS25}<defs><g id="lzSrc">${lzInner}</g></defs>
    ${t >= T.slateA && t < T.slateEnd ? slateIntro(t - T.slateA) : world0}${vignette}${redWash}${alarm}${burst}
    ${stamps}${insAll2(t)}${t < T.vote ? captions(t) : ''}${t >= T.vote ? endCard(t) : ''}<rect width="${W}" height="${H}" fill="#fff" opacity="${fl.toFixed(3)}"/>
    <image href="${grainPng}" width="${W}" height="${H}"/></svg>`;
  return new Resvg(svg, ropt).render().asPng();
}
if (process.argv[2] === 'preview') {
  for (const s of process.argv.slice(3)) writeFileSync(path.join(B, `p_${s}.png`), frame(parseFloat(s)));
  console.log('preview ok', 'DUR', DUR.toFixed(2), 'frames', Math.round(DUR * FPS));
} else {
  const a0 = parseInt(process.argv[2] ?? '0'), total = Math.round(DUR * FPS), a1 = process.argv[3] && parseInt(process.argv[3]) >= 0 ? Math.min(parseInt(process.argv[3]), total) : total;
  const out = process.argv[4] || path.join(B, 'video_mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-g', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a0; i < a1; i++) { if (!ff.stdin.write(frame(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r)); if ((i - a0) % 60 === 0) console.log('frame', i, '/', a1); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('listo', out);
}
