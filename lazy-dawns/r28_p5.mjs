
// ---------- Lazy (ropa prestada gris, sin maquillaje, peinado HAIR_25) ----------
const GK = [[0, 'clasp'], [T.l1A, 'hug'], [T.l2A, 'hold'], [T.l3A - 0.1, 'mouth'], [T.l3A + 2.0, 'hold'], [T.l4A, 'clasp'], [T.l5A, 'hold'], [T.l6A, 'hug'], [T.l7A, 'mouth'], [T.l7A + 1.2, 'clasp'], [T.l8A, 'hold'], [T.l9A, 'low'], [T.l10A, 'hug'], [T.l11A, 'clasp'], [T.l12A, 'fist'], [T.phoneA, 'hold'], [T.phoneA + 1.2, 'phone'], [T.l15A, 'mouth'], [T.vote, 'clasp']];
const GPOS = { clasp: [[500, 640], [524, 640]], hold: [[488, 600], [536, 600]], hug: [[560, 610], [464, 610]], mouth: [[488, 560], [536, 560]], low: [[455, 760], [569, 760]], fist: [[470, 700], [554, 700]], phone: [[470, 640], [598, 400]] };
const gestureAt = (t) => { let i = 0; while (i < GK.length - 1 && GK[i + 1][0] <= t) i++; const a = GPOS[GK[i][1]], b = GPOS[GK[Math.min(i + 1, GK.length - 1)][1]]; const u = smooth((t - GK[Math.min(i + 1, GK.length - 1)][0] + 0.45) / 0.45) * (i < GK.length - 1 ? 1 : 0);
  const mix = (p, q) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; const g = { L: mix(a[0], b[0]), R: mix(a[1], b[1]) };
  const up = (GK[i][1] === 'mouth' || GK[i][1] === 'phone' || (u > 0.5 && (GK[i + 1]?.[1] === 'mouth' || GK[i + 1]?.[1] === 'phone'))); g.up = up; return g; };
function lazySvg(t, ov = {}) {
  const P = pose(t); setFace(0.46, 1); MK.lipColor = null; if (GC0) EYEX.glitCol = GC0; if (SC0) EYEX.sideCol = SC0; applyBare();
  FIT.on = true; FIT.mud = 0; NAILS.on = true; NAILS.style = 'red'; OUTLN.none = true; SHOE.on = false; FIT.kind = 'hoodie'; FIT.pal = null; FIT.tex = null; SHOE.sand = null; SHOE.tex = null;
  const P2 = defPose2(); const e = P2.eyes;
  e.blinkL = P.blink.l; e.blinkR = P.blink.r; e.lookX = P.gaze.x; e.lookY = P.gaze.y; e.wide = Math.max(0, (P.lid.l - 1) * 2); e.squint = P.squint || 0;
  P2.brows.Lraise = P.brow.l.r; P2.brows.Rraise = P.brow.r.r; P2.brows.Lfrown = -P.brow.l.i; P2.brows.Rfrown = -P.brow.r.i; P2.mouth.open = Math.min(0.35, P.mouth.open); P2.mouth.wide = P.mouth.wide; P2.mouth.smile = P.mouth.smile; P2.mouth.upperTeeth = P.mouth.teeth ? 0.3 : 0;
  P2.head.yaw = (ov.yaw ?? P.yaw ?? 0); P2.head.rot = (P.roll || 0) * 0.6; P2.chest.breath = (P.breath || 0);
  const g = ov.gest || gestureAt(t);
  P2.hairOv = { ...HAIR_25, over: !g.up, sway: P.hair.sway }; P2.hair.t = t; P2.hair.swayL = (P.hair.sway || 0) * 6; P2.hair.swayR = (P.hair.sway || 0) * 6; P2.skirt.t = 1; P2.noseStyle = 'D'; P2.noseK = 1.35;
  const kL = ik2(SK2.shoulderL, SK2.elbowL, SK2.wristL, g.L, 1), kR = ik2(SK2.shoulderR, SK2.elbowR, SK2.wristR, g.R, -1);
  P2.armL.r1 = kL.r1; P2.armL.r2 = kL.r2; P2.armR.r1 = kR.r1; P2.armR.r2 = kR.r2; P2.handL.curl = P2.handR.curl = [0.3, 0.3, 0.3, 0.3, 0.3];
  let svgL = renderCharacter(P2); svgL = skinLight(svgL);
  const phone = ov.phone ? `<g transform="translate(${g.R[0] + 4},${g.R[1] - 30}) rotate(-8) scale(0.5)"><rect x="-60" y="-120" width="120" height="240" rx="20" fill="#0a0b10" stroke="#2a2c38" stroke-width="8"/><rect x="-50" y="-108" width="100" height="216" rx="12" fill="#0e1c34" opacity="0.9"/></g>` : '';
  return svgL + phone;
}
const worldAlldefs = () => skinLight(ALLDEFS).replace(/(<linearGradient id="(zBlk|zBlk2|zRib)"[^>]*>)(.*?)(<\/linearGradient>)/gs, (m, a, id, b, c) => a + GRAYJ[id] + c);
const LCAL = (() => { const sv = lazySvg(T.l4A); return bboxOf(sv, 0, 0); })();
const LS = marilH() / (LCAL.bottom - LCAL.top), LBX = LCAL.bottom, LTOP = LCAL.top, LY = 1655;
const FACEY = (lyy = LY) => lyy - (LBX - 330) * LS;
const standT = (lx, k = 1, ly = LY) => `translate(${f(lx - 512 * LS * k)},${f(ly - LBX * LS * k)}) scale(${f4(LS * k)})`;
const s2 = 939 / 911;
const shadowE = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y - 6)}" rx="${f(rx)}" ry="22" fill="#000" opacity="0.35"/>`;
const extra = (drawer, x, props, sc = s2, flip = 1, ly = LY) => `${shadowE(x, ly, 220 * sc)}<g transform="translate(${f(x)},${f(ly - 790 * sc)}) scale(${f4(flip * sc)},${f4(sc)})">${drawer({ t: props.t, part: 'body', hands: 'none', blink: blinkOf(props.t, props.seed ?? 0.5), ...props })}</g>`;
const FY = FACEY(); const EFY = LY - 790 * s2 + 10;   // altura de la cara de Lazy / de un extra

// ---------- lista de planos ----------
const PROP_BAG = (uid, s) => `<g transform="translate(0,0) scale(${s}) translate(-300,-380)">${photoSvg(0, { uid, xk: 1 })}</g>`;
const SHOTS = [];
const S_ = (a, b, id, c0, c1, o = {}) => SHOTS.push({ a, b, id, c0, c1, ...o });
S_(0, 1.7, 'roofW', [1.0, 540, 960], [1.18, 620, 1060], { sh: 1 }); S_(1.7, 3.3, 'roofM', [2.3, 650, 1120], [2.6, 650, 1090], { sh: 7 }); S_(3.3, 4.95, 'pocket', [1.0, 540, 960], [1.14, 540, 960], { sh: 4 }); S_(4.95, T.slateA, 'roofH', [2.5, 650, 880], [3.8, 650, 870], { sh: 3 });
S_(T.slateEnd, T.l1A + 4.9, 'ruinW', [1.0, 540, 960], [1.3, 540, 1090]); S_(T.l1A + 4.9, T.l2A, 'lazyCU', [2.0, 540, FY - 20], [2.25, 540, FY - 10], { sh: 1 });
S_(T.l2A, T.uncovA, 'fireman', [1.15, 460, 1000], [1.3, 640, 990], { sh: 1 }); S_(T.uncovA, T.l3A, 'glove', [1.0, 540, 960], [1.35, 540, 1000], { sh: 4 });
S_(T.l3A, T.xA, 'photoA', [1.0, 540, 900], [1.3, 540, 1000], { sh: 2 }); S_(T.xA, T.l4A, 'photoB', [1.3, 540, 1020], [1.85, 540, 1070], { sh: 5 });
S_(T.l4A, T.l5A, 'stDet', [1.1, 640, 900], [1.3, 640, 900], { sh: 0 }); S_(T.l5A, T.l6A, 'stSus', [1.18, 540, 1000], [1.32, 600, 960]); S_(T.l6A, T.falseA - 0.3, 'stDad', [1.15, 540, 1000], [1.3, 640, 960]);
S_(T.falseA - 0.3, T.l7A, 'bag', [1.0, 540, 960], [1.25, 540, 960], { sh: 2 }); S_(T.l7A, T.circA, 'stDet2', [1.2, 560, 960], [1.3, 600, 940]); S_(T.circA, T.l8A, 'circ', [1.0, 540, 900], [1.4, 540, 880], { sh: 3 });
S_(T.l8A, T.feetA - 0.7, 'board', [1.0, 540, 700], [1.25, 330, 840]); S_(T.feetA - 0.7, T.l9A, 'board', [1.25, 330, 840], [1.7, 540, 1260], { sh: 2 });
S_(T.l9A, T.l9A + 2.7, 'stDet3', [1.9, 560, 860], [2.3, 560, 850], { sh: 1 }); S_(T.l9A + 2.7, T.l10A, 'stLazy', [2.0, 540, FY - 20], [2.4, 540, FY - 20]);
const SQ = (68.74 - 63.411) / 4; for (let i = 0; i < 4; i++) S_(T.l10A + i * SQ, T.l10A + (i + 1) * SQ + (i === 3 ? 0.5 : 0), 'search' + i, [1.0, 540, 960], [1.12 + 0.04 * i, 540, 960], { sh: 2 });
S_(T.l11A, T.l11A + 2.6, 'will1', [1.15, 540, 1060], [1.35, 540, 1020]); S_(T.l11A + 2.6, T.l12A, 'will2', [2.1, 780, EFY], [2.4, 780, EFY], { sh: 1 }); S_(T.l12A, T.phoneA, 'will3', [2.2, 330, FY - 10], [2.6, 330, FY - 10], { sh: 2 });
S_(T.phoneA, T.l13A, 'phoneCU', [1.0, 540, 960], [1.3, 540, 960], { sh: 2 }); S_(T.l13A, T.hotelA, 'lazyPhone', [1.5, 540, FY + 30], [1.9, 540, FY + 20], { sh: 1 });
S_(T.hotelA, T.kickA - 1.2, 'hotelExt', [1.0, 540, 960], [1.12, 540, 960]); S_(T.kickA - 1.2, T.kickA, 'corr', [1.0, 540, 960], [1.4, 540, 940], { sh: 6 });
S_(T.kickA, T.revealA, 'roomW', [1.0, 540, 1000], [1.35, 540, 960], { sh: 8 }); S_(T.revealA, T.l14A, 'danteM', [1.2, 540, 940], [1.55, 540, 880], { sh: 3 });
S_(T.l14A, T.l14A + 1.6, 'danteFace', [2.4, 540, 830], [2.9, 540, 830], { sh: 3 }); S_(T.l14A + 1.6, T.l14A + 3.1, 'danteHands', [1.8, 540, 1250], [2.2, 540, 1250], { sh: 4 }); S_(T.l14A + 3.1, T.l15A, 'danteEyes', [3.4, 540, 800], [4.4, 540, 790], { sh: 4 });
S_(T.l15A, T.heartA, 'lazyHeart0', [1.4, 540, FY + 40], [1.55, 540, FY + 30], { sh: 1 }); S_(T.heartA, T.vote + 0.3, 'lazyHeart', [1.8, 540, FY], [2.8, 540, FY - 10], { sh: 2 });
const shotAt = (t) => SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const TRANS = SHOTS.filter((s) => s.a > 0.5 && !String(s.id).startsWith('search')).map((s) => [s.a, 'cut2', 0.16]).concat(SHOTS.filter((s) => String(s.id).startsWith('search') && s.a > T.l10A + 0.1).map((s) => [s.a, 'cut2', 0.1]));

function camAt(t) { const s = shotAt(t); const u = clamp((t - s.a) / Math.max(0.01, s.b - s.a)); const e = smooth(u);
  const pulse = (t >= T.heartA && t < T.vote + 0.3) ? 0.05 * Math.pow(Math.max(0, Math.sin(t * 7.4)), 6) + 0.03 * Math.pow(Math.max(0, Math.sin(t * 7.4 + 1.3)), 6) : 0;
  const sh = (s.sh || 0) + win(t, T.xA, T.xA + 0.9, 0.02, 0.5) * 10 + win(t, T.kickA, T.kickA + 0.7, 0.01, 0.4) * 24 + win(t, T.heartA, T.heartA + 0.6, 0.01, 0.4) * 14 + win(t, 1.3, 1.5, 0.01, 0.2) * 14 + win(t, 5.95, 6.3, 0.01, 0.1) * 20 + win(t, T.danteA, T.danteA + 0.5, 0.01, 0.3) * 10;
  return { z: lerp(s.c0[0], s.c1[0], e) * (1 + pulse), x: lerp(s.c0[1], s.c1[1], e) + Math.sin(t * 61) * sh * 0.6, y: lerp(s.c0[2], s.c1[2], e) + Math.cos(t * 53) * sh * 0.6 }; }

// ---------- dibujo de cada plano ----------
function drawShot(S, t, u) { let bg = '', fg = '', fx = '', tn = null; const id = S.id;
  const lazyAt = (lx, o = {}) => `${shadowE(lx, LY, 300 * LS)}<g transform="${standT(lx)}"><use href="#lzSrc"/></g>`;
  const talk = (who) => MOUTHW(who, t);
  if (id === 'roofW' || id === 'roofM' || id === 'roofH') { bg = roofBg(t); const mx = 640, my = 1500; const eyes = id === 'roofH' ? clamp((t - 5.2) / 0.3) : 0;
    fg = `<g transform="translate(${mx},${my}) scale(${id === 'roofH' ? 1.0 : 1.0})">${mFigure(t, { pat: id === 'roofW' ? (t > 0.9 ? 1 : 0) : 1, eyes: eyes })}</g>`;
    fx = rainLayer(t, 150, 0.42, 58, 0.2, 2, 2.2) + rainLayer(t, 60, 0.3, 120, 0.2, 40, 4, '#e0eaff', 2100) + flare(250, 1070, 1.0, 0.25 + 0.2 * Math.sin(t * 9));
    tn = '#0a1230'; }
  else if (id === 'pocket') { bg = pocketClose(t, u); fx = rainLayer(t, 60, 0.35, 90, 0.2, 5, 3, '#cfe0ff', 1800) + flare(900, 300, 0.6, 0.2); tn = '#0a1230'; }
  else if (id === 'ruinW' || id === 'lazyCU') { bg = ruinsBg(t); fg = lazyAt(540); fx = ashFall(t, 40, 0.6, 2, 70) + dust(t, 30, 0, 0, W, H, 0.4, 3, '#ffd9a0'); if (id === 'lazyCU') fx += `<ellipse cx="60" cy="1100" rx="520" ry="520" fill="url(#glowO)" opacity="${f4(0.26 + 0.1 * Math.sin(t * 8))}"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${f(rnd(i + 3) * W)}" cy="${f(((t * (90 + i * 40) + i * 300) % 2000) - 40)}" r="${f(14 + rnd(i) * 22)}" fill="#cfd3dc" opacity="0.18" filter="url(#bl8)"/>`).join(''); tn = '#2a3a5a'; }
  else if (id === 'fireman') { bg = ruinsBg(t); fg = fireman(t, 360, 1.05, 1, { seed: 0.2 }) + fireman(t, 800, 0.9, -1, { seed: 1.4 }); fx = beam(560, 960 + 40, 74, 1100, 170, 'rayW', 0.55) + beam(560, 1010, 110, 1000, 150, 'rayW', 0.0) + beam(630, 1000, 102, 1100, 170, 'rayW', 0.5) + dust(t, 50, 0, 600, W, 1100, 0.6, 7, '#fff2d0') + ashFall(t, 30, 0.5, 4, 60) + flare(580, 1000, 0.6, 0.35); tn = '#2a3a5a'; }
  else if (id === 'glove') { const rise = smooth(u * 1.5); bg = `<rect width="${W}" height="${H}" fill="#08080c"/><ellipse cx="540" cy="900" rx="620" ry="760" fill="url(#glowO)" opacity="${f4(0.22 + 0.06 * Math.sin(t * 10))}"/>${beam(300, -40, 62, 2000, 330, 'rayW', 0.25)}`;
    fg = `<g transform="translate(540,${f(1180 - rise * 120)}) scale(1.5)">${glove(t, u)}</g><g transform="translate(540,${f(840 - rise * 90)}) rotate(${f(-4 + Math.sin(t * 3) * 1.5)}) scale(0.9) translate(-300,-380)">${photoSvg(t, { uid: 'pg' })}</g><g transform="translate(540,${f(1180 - rise * 120)}) scale(1.5)"><path d="M-60,300 C-90,200 -80,100 -50,70 C-20,50 10,70 8,110 C8,170 -4,230 6,290Z" fill="#d8b02a" stroke="${OUT}" stroke-width="8" transform="translate(0,-80) scale(1,0.5)"/></g>`;
    fx = ashFall(t, 50, 0.7, 6, 40) + embers(t, 200, 900, 1500, 24, 0.8, 900) + dust(t, 30, 0, 200, W, 1400, 0.4, 5); tn = '#1a1208'; }
  else if (id === 'photoA' || id === 'photoB') { const xk = clamp((t - T.xA) / 0.6); bg = `<rect width="${W}" height="${H}" fill="#0a0806"/><ellipse cx="540" cy="900" rx="780" ry="860" fill="url(#glowO)" opacity="${f4(0.2 + 0.08 * Math.sin(t * 12))}"/><rect x="-200" y="1250" width="1500" height="900" fill="#1a1612"/>`;
    fg = `<g transform="translate(540,880) rotate(${f(-3 + 1.2 * Math.sin(t * 1.3))}) scale(1.35) translate(-300,-380)">${photoSvg(t, { xk, uid: 'pa' })}</g>`;
    fx = ashFall(t, 60, 0.75, 8, 45) + embers(t, 100, 980, 1500, 36, 0.9, 1200) + (id === 'photoB' ? `<rect width="${W}" height="${H}" fill="#ff0000" opacity="${f4(0.05 + 0.05 * Math.sin(t * 14))}"/>` : '') + dust(t, 30, 0, 100, W, 1500, 0.4, 9); tn = '#1a0e06'; }
  else if (id === 'stDet' || id === 'stDet2' || id === 'stDet3') { bg = stationBg(t, 'A'); const dx = id === 'stDet3' ? 540 : id === 'stDet2' ? 720 : 640; const tk = talk('P');
    const ar = id === 'stDet' ? { x: 150, y: 120 } : id === 'stDet3' ? { x: 130, y: 160 } : { x: 60, y: 330 };
    fg = `${extra(drawDetective, dx, { t, mood: id === 'stDet3' ? 'serious' : 'calm', mouthOpen: tk, armR: ar, armL: { x: -120, y: 440 }, look: 0 })}${id === 'stDet' ? `<g transform="translate(${f(dx + 150 * s2)},${f(LY - 790 * s2 + 120 * s2)}) rotate(-4)">${PROP_BAG('pd', 0.34)}</g>` : ''}${id === 'stDet2' ? lazyAt(250) : ''}${deskFg(t)}`;
    fx = beam(150, 480, 22, 1400, 200, 'rayO', 0.12) + dust(t, 40, 0, 200, W, 1300, 0.5, 2) + (id === 'stDet3' ? flare(900, 1380, 0.7, 0.25) : ''); tn = '#3a2a10'; }
  else if (id === 'stSus' || id === 'stDad') { bg = stationBg(t, 'B'); const who = id === 'stSus' ? 'S' : 'A'; const tk = talk(who);
    fg = `${lazyAt(id === 'stSus' ? 300 : 280)}${extra(id === 'stSus' ? drawSusan : drawDad, 760, { t, mood: id === 'stSus' ? 'worry' : 'serious', mouthOpen: tk, armL: { x: -110, y: 400 }, armR: { x: 110, y: 400 }, look: 0 }, s2, 1)}${deskFg(t, { lamp: 0.5 })}`;
    fx = dust(t, 40, 0, 200, W, 1300, 0.45, 3) + beam(900, 300, 160, 1400, 200, 'rayC', 0.1); tn = '#102018'; }
  else if (id === 'bag') { bg = `<rect width="${W}" height="${H}" fill="#130e08"/><rect y="1100" width="${W}" height="900" fill="url(#wood28)"/><ellipse cx="540" cy="1000" rx="800" ry="560" fill="url(#glowW)" opacity="0.28"/>`;
    fg = `<g transform="translate(540,1000) rotate(-7) scale(1.0) translate(-300,-380)"><rect x="-30" y="-24" width="660" height="808" rx="10" fill="#e8f0ff" opacity="0.18" stroke="#ffffff" stroke-opacity="0.35" stroke-width="6"/>${photoSvg(t, { xk: 1, uid: 'pb' })}</g>`;
    fx = ashFall(t, 40, 0.8, 3, 30) + `<path d="M${f(lerp(300, 780, u))},-20 L${f(lerp(250, 840, u))},1200" stroke="#fff" stroke-width="3" opacity="0"/>` + dust(t, 40, 0, 200, W, 1300, 0.5, 4); tn = '#2a1c08'; }
  else if (id === 'circ') { const pr = clamp((t - T.circA) / 0.7); const dpr = clamp((t - T.circA - 0.6) / 0.3);
    bg = `<rect width="${W}" height="${H}" fill="#130e08"/><ellipse cx="540" cy="900" rx="780" ry="640" fill="url(#glowW)" opacity="0.22"/>`;
    fg = `<g transform="translate(540,900) scale(1.3) translate(-300,-380)">${photoSvg(t, { xk: 1, uid: 'pc' })}<circle cx="150" cy="262" r="${f(112 * pr)}" fill="none" stroke="#d0121e" stroke-width="9" opacity="${f4(pr)}" stroke-dasharray="${f(704 * pr)} 900" transform="rotate(-100 150 262)"/></g>`;
    fx = dust(t, 30, 0, 100, W, 1500, 0.4, 8); tn = '#2a1c08'; }
  else if (id === 'board') { bg = boardShot(t, u); fx = beam(60, -60, 55, 2200, 420, 'rayW', 0.18) + dust(t, 40, 0, 0, W, H, 0.4, 6) + ''; tn = '#2a1a08'; }
  else if (id === 'stLazy') { bg = stationBg(t, 'B'); fg = lazyAt(540) + deskFg(t, { lamp: 0.5 }); fx = dust(t, 30, 0, 200, W, 1300, 0.4, 3) + beam(1000, 200, 150, 1500, 230, 'rayC', 0.14); tn = '#102018'; }
  else if (id.startsWith('search')) { const k = +id.slice(6); bg = searchShot(k, t, u); fx = (k === 1 || k === 2 ? rainLayer(t, 110, 0.4, 70, 0.18, 4, 2.4) : '') + `<g transform="translate(60,380)"><rect x="-10" y="-62" width="${WEEKS[k].length * 34 + 30}" height="88" fill="#000" opacity="0.55" transform="rotate(-3)"/><text x="10" y="2" font-family="Anton" font-size="64" fill="#ffe14d" stroke="${OUT}" stroke-width="10" paint-order="stroke" transform="rotate(-3)" letter-spacing="3">${WEEKS[k]}</text></g>`; tn = k === 0 ? null : '#0a1230'; }
  else if (id === 'will1' || id === 'will2' || id === 'will3') { bg = streetNightBg(t); const wt = talk('Y'); const wx = lerp(1250, 770, ease((t - S.a) / 0.6)) * (id === 'will1' ? 1 : 0) + (id === 'will1' ? 0 : 770);
    fg = `${lazyAt(300)}${extra(drawWill, wx, { t, mood: wt > 0.1 ? 'calm' : 'worry', mouthOpen: wt, armL: { x: -120, y: 440 }, armR: { x: 120, y: 440 } })}`;
    fx = rainLayer(t, 150, 0.4, 60, 0.15, 11, 2.2) + rainLayer(t, 40, 0.28, 130, 0.15, 51, 4, '#e0eaff', 2000) + `<rect width="${W}" height="${H}" fill="${Math.sin(t * 5.5) > 0 ? '#ff2a3a' : '#2a5aff'}" opacity="${id === 'will3' ? 0.16 : 0.05}"/>`; tn = '#0a1a3a'; }
  else if (id === 'phoneCU') { const ring = t > T.phoneA + 0.35; bg = roomBg(t, ring);
    fg = `<g transform="translate(540,1180) scale(2.2)"><rect x="-340" y="60" width="680" height="400" fill="#2a1e2c" opacity="0"/>${phoneProp(t, { ring, rot: -6 })}</g>`;
    fx = (ring ? [0, 1, 2].map((i) => { const ph = ((t * 1.6 + i / 3) % 1); return `<circle cx="540" cy="1180" r="${f(180 + ph * 520)}" fill="none" stroke="#7ac0ff" stroke-width="${f(7 * (1 - ph) + 1)}" opacity="${f4(0.5 * (1 - ph))}"/>`; }).join('') : '') + dust(t, 20, 0, 400, W, 1200, 0.3, 3, '#cfe2ff'); tn = '#0a1230'; }
  else if (id === 'lazyPhone') { bg = roomBg(t, false); fg = lazyAt(540) + `<ellipse cx="760" cy="900" rx="320" ry="300" fill="#7ac0ff" opacity="${f4(0.1 + 0.05 * Math.sin(t * 6))}"/>`; fx = rainLayer(t, 60, 0.25, 80, 0.15, 21, 2); tn = '#0a1230'; }
  else if (id === 'hotelExt') { bg = hotelExt(t, u); tn = null; }
  else if (id === 'corr') { bg = corridor(t, u); fx = `<rect width="${W}" height="${H}" fill="#fff" opacity="${f4(0.9 * Math.max(0, (u - 0.9) / 0.1))}"/>`; tn = '#1a0a2a'; }
  else if (id === 'roomW' || id === 'danteM' || id === 'danteFace' || id === 'danteHands' || id === 'danteEyes') { bg = hotelRoomBg(t); const dxp = 540;
    fg = `<g transform="translate(${dxp},${LY - 790 * s2 + 120}) scale(${f4(s2)})">${danteHotel(t, { trem: id === 'danteFace' ? 1.4 : 1 })}</g>`;
    fx = hotelDark(t) + (id === 'roomW' ? beam(40, 1700, -64, 1500, 170, 'rayW', 0.7) + beam(1040, 1700, -116, 1500, 170, 'rayW', 0.55) + beam(300, 1800, -70, 1500, 130, 'rayW', 0.0) : '') + dust(t, 40, 0, 200, W, 1300, 0.5, 2, '#ffe9a8') + (id === 'danteEyes' ? `<rect width="${W}" height="${H}" fill="#ff2a8a" opacity="${f4(0.05 + 0.04 * Math.sin(t * 9))}"/>` : ''); tn = '#12061a'; }
  else if (id === 'lazyHeart0' || id === 'lazyHeart') { bg = roomBg(t, false); fg = lazyAt(540); fx = (id === 'lazyHeart' ? `<rect width="${W}" height="${H}" fill="#000" opacity="${f4(0.25 + 0.25 * Math.pow(Math.max(0, Math.sin(t * 7.4)), 4))}"/>` : '') + rainLayer(t, 50, 0.2, 80, 0.15, 33, 2); tn = '#0a1230'; }
  return { bg, fg, fx, tn }; }

const endBg28 = (t, k) => { const bx = 540 + Math.sin(t * 1.7) * 360, by = 420 + Math.abs(Math.sin(t * 1.7)) * 30;
  return `<defs><radialGradient id="ec28" cx="0.5" cy="0.4" r="0.85"><stop offset="0" stop-color="#2a0c18"/><stop offset="0.6" stop-color="#0e0612"/><stop offset="1" stop-color="#03030a"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ec28)" opacity="${k}"/>
  <g opacity="${k}">${beam(-40, 1960, -68 + 8 * Math.sin(t * 1.3), 2300, 240, 'rayW', 0.28)}${beam(1120, 1960, -112 - 8 * Math.sin(t * 1.1), 2300, 240, 'rayC', 0.24)}${beam(540, -60, 90 + 12 * Math.sin(t * 1.9), 1700, 200, 'rayRd', 0.14)}
  <path d="M${f(bx)},-20 V${f(by - 40)}" stroke="#0a0a0e" stroke-width="5"/><ellipse cx="${f(bx)}" cy="${f(by)}" rx="22" ry="30" fill="#ffe9a8"/><ellipse cx="${f(bx)}" cy="${f(by)}" rx="520" ry="620" fill="url(#glowW)" opacity="0.32"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<g transform="translate(${f(rnd(i + 70) * W)},${f(((t * (30 + i * 9) + rnd(i) * 2000) % 2200) - 150)}) rotate(${f(Math.sin(t * 0.7 + i) * 24)}) scale(${f(0.35 + rnd(i + 5) * 0.4)})" opacity="0.32"><rect width="190" height="230" fill="#e6d8b8"/><path d="M20,50 L170,200 M170,50 L20,200" stroke="#c4162a" stroke-width="22" stroke-linecap="round"/></g>`).join('')}${ashFall(t, 50, 0.7, 5, 50)}</g>`; };
function endCard(t) {
  const k = clamp((t - T.vote) / 0.6); if (k <= 0) return '';
  let s = endBg28(t, k);
  const hd = (txt, y, fs, col) => `<text x="540" y="${y - 24 * (1 - ease(k))}" font-family="Anton" font-size="${fitFs(txt, 900, fs)}" text-anchor="middle" fill="${col}" stroke="${OUT}" stroke-width="14" paint-order="stroke" opacity="${k}" letter-spacing="2">${txt}</text>`;
  s += hd('¿DANTE DICE', 590, 92, '#fff') + hd('LA VERDAD O MIENTE?', 690, 86, '#ffb040');
  const a = pop(t, T.optA, 0.35), b = pop(t, T.optB, 0.35);
  if (a > 0) s += pill(960, '#34d399', '', OUT, 'VERDAD', 'A · DICE LA VERDAD', a);
  if (b > 0) s += pill(1136, '#f87171', '', OUT, 'MIENTE', 'B · MIENTE', b);
  const c1 = pop(t, T.cta1, 0.3), c2 = pop(t, T.cta2, 0.3), c3 = pop(t, T.cta3, 0.3);
  const chat = `<path d="M-352,-18 h60 a10,10 0 0 1 10,10 v22 a10,10 0 0 1 -10,10 h-34 l-16,14 v-14 h-10 a10,10 0 0 1 -10,-10 v-22 a10,10 0 0 1 10,-10Z" fill="#fff" stroke="${OUT}" stroke-width="5" transform="translate(0,-4)"/>`;
  const share = `<g transform="translate(-338,0)"><circle r="32" fill="#1fd0a0" stroke="${OUT}" stroke-width="5"/><circle cx="-11" cy="0" r="6.5" fill="#fff"/><circle cx="10" cy="-12" r="6.5" fill="#fff"/><circle cx="10" cy="12" r="6.5" fill="#fff"/><path d="M-11,0 L10,-12 M-11,0 L10,12" stroke="#fff" stroke-width="3.6"/></g>`;
  const fol = `<circle cx="-338" cy="0" r="30" fill="#ff4d8d" stroke="${OUT}" stroke-width="5"/><path d="M-338,-14 v28 M-352,0 h28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  if (c1 > 0) s += cta(1330, '#ffe14d', chat, 'COMENTA TU ELECCIÓN', c1);
  if (c2 > 0) s += cta(1440, '#7dffcf', share, 'COMPARTE ESTE VIDEO', c2 * (1 + 0.04 * Math.sin(t * 8) * clamp((t - T.cta2) / 0.6)));
  if (c3 > 0) s += cta(1550, '#fff', fol, 'SÍGUEME PARA EL DÍA 29', c3);
  const ex = clamp((t - T.cta2) / 0.5); if (ex > 0) { const pu = 1 + 0.06 * Math.sin(t * 7);
    s += `<g opacity="${ex.toFixed(2)}">${[0, 1, 2].map((i) => { const ph = ((t * 0.7 + i / 3) % 1); return `<circle cx="540" cy="1770" r="${f(80 + ph * 150)}" fill="none" stroke="#7dffcf" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.7 * (1 - ph)).toFixed(2)}"/>`; }).join('')}<g transform="translate(540,1770) scale(${pu.toFixed(3)})"><circle r="74" fill="#1fd0a0" stroke="${OUT}" stroke-width="8"/><circle r="74" fill="#fff" opacity="0.12" cx="-12" cy="-14"/><circle cx="-26" cy="0" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="24" cy="-26" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="24" cy="26" r="13" fill="#fff" stroke="${OUT}" stroke-width="4"/><path d="M-26,0 L24,-26 M-26,0 L24,26" stroke="#fff" stroke-width="6"/></g></g>`; }
  return s;
}

function frame(t) {
  const cam = camAt(t); const inSlate = t >= T.slateA && t < T.slateEnd; const S = shotAt(t);
  let lzInner = ''; const needLazy = !inSlate && ['ruinW', 'lazyCU', 'stDet2', 'stSus', 'stDad', 'stLazy', 'will1', 'will2', 'will3', 'lazyPhone', 'lazyHeart0', 'lazyHeart'].includes(S.id);
  if (needLazy) lzInner = lazySvg(t, { phone: S.id === 'lazyPhone' || S.id === 'lazyHeart0', yaw: undefined });
  const u = clamp((t - S.a) / Math.max(0.01, S.b - S.a));
  let r = { bg: '', fg: '', fx: '', tn: null }; if (!inSlate) r = drawShot(S, t, u);
  const par = (f2) => `translate(540,960) scale(${1 + (cam.z - 1) * f2}) translate(${-(540 + (cam.x - 540) * f2)},${-(960 + (cam.y - 960) * f2)})`;
  const worldInner = `<g transform="${par(0.85)}">${r.bg}</g><g transform="translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})">${r.fg}</g>`;
  const tr = transitionAt(t); const world0 = tr.on ? `<g transform="translate(540,960) scale(${tr.sc}) translate(-540,-960)">${worldInner}</g><rect width="${W}" height="${H}" fill="#fff" opacity="${tr.fl}"/>` : worldInner;
  const lg = lightning(t); const rainy = ['roofW', 'roofM', 'roofH', 'will1', 'will2', 'will3', 'hotelExt'].includes(S.id);
  const vk = ['roomW', 'danteM', 'danteFace', 'danteHands', 'danteEyes', 'roofM', 'roofH', 'pocket'].includes(S.id) ? 1.0 : 0.8;
  const hasCap = t < T.vote && !inSlate;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${charDefs}${worldAlldefs()}${MDEFS}${FDEFS}${DEFS25}${DEFS28}${DADDEF}<defs><g id="lzSrc">${lzInner}</g></defs>
    ${inSlate ? slateIntro(t - T.slateA) : world0}${inSlate ? '' : (r.tn ? tint(r.tn, 0.16) : '')}${inSlate ? '' : r.fx}${inSlate ? '' : vignette28(vk)}
    ${rainy ? `<rect width="${W}" height="${H}" fill="#dfe8ff" opacity="${f4(lg * 0.75)}"/>` : `<rect width="${W}" height="${H}" fill="#dfe8ff" opacity="${f4(lg * 0.5)}"/>`}
    ${hasCap ? captions(t) : ''}${t >= T.vote ? endCard(t) : ''}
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
