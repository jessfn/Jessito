const DATA = JSON.parse(readFileSync(path.join(B, 'lines.json'), 'utf8'));
const L = Object.fromEntries(DATA.lines.map((l) => [l.id, l]));
const w = (id, word, n = 0) => { const r = L[id].words.filter((x) => nm(x[0]) === nm(word))[n]; if (!r) throw new Error('palabra no encontrada ' + id + ' ' + word); return r[1]; };
const DUR = L.l16.end + 1.6;
const T = { slateA: L.i1.end + 0.2, hookA: L.l1.start, l2A: L.l2.start, l3A: L.l3.start, l4A: L.l4.start,
  hairA: w('l2', 'rizos') - 0.3, makeA: w('l3', 'ahumado') - 0.35, collarA: w('l4', 'collar') - 0.3,
  mes1: w('l1', 'veinticinco'), mes2: w('l1', 'veintiséis'), mes3: w('l1', 'veintisiete'), calA: w('l1', 'Pasaron') - 0.15, boardA: w('l1', 'policía') - 0.25,
  l5A: L.l5.start, willA: w('l5', 'Will') - 0.35, l6A: L.l6.start, l7A: L.l7.start, airA: w('l7', 'viaje') - 0.3,
  nightA: L.l8.start, bedA: w('l8', 'dormí') - 0.7, intrA: w('l8', 'alguien') - 0.6, flameA: L.l8.end + 0.7, l9A: L.l9.start, bigA: w('l9', 'fuego') - 0.3,
  l10A: L.l10.start, l11A: L.l11.start, doorA: L.l11.start - 0.8, l12A: L.l12.start, ashA: w('l12', 'casa') - 0.4,
  ambA: L.l13.start - 0.3, explA: w('l13', 'explosión') - 0.2, mA: L.l14.start - 1.6, mBigA: w('l14', 'enorme'),
  vote: L.l15.start - 0.2, optA: w('l15', 'pista'), optB: w('l15', 'porqué'), cta1: w('l16', 'Comenta'), cta2: w('l16', 'comparte'), cta3: w('l16', 'sígueme'),
  outroA: 9999, outroEnd: 9999 };
T.slateEnd = T.slateA + 3.7; T.homeA = T.hookA; T.closeA = T.bedA; T.openA = T.flameA + 1.4; T.walks = [[0, 0.01]]; T.mirrorA = 9999;
T.m1A = T.hookA; T.m2A = T.l5A; T.m3A = T.l7A; T.dressA = T.collarA; T.fileA = T.l5A; T.glowA = T.hairA; T.dustinA = T.l5A; T.will2A = T.willA; T.l8A = T.nightA; T.anonA = T.l9A; T.msgA = T.explA;
T.scenes = [T.slateEnd, T.hookA, T.l2A, T.l3A, T.l4A, T.l5A, T.willA, T.l7A, T.nightA, T.bedA, T.l9A, T.l11A, T.l12A, T.ashA, T.ambA, T.mA, T.vote];
const OBJN = {};
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
const pose = makeDirector({ L, T, DUR });
const FULL = JSON.parse(JSON.stringify(LOOK));
