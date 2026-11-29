import re
src = open('render_dia20.mjs').read().split('\n')
def L(a, b): return '\n'.join(src[a-1:b])   # 1-based inclusive
out = []
out.append("// Lazy Dawns - DIA 21: \"Ella borro el video... pero ya lo habian visto\" (comentarios, taller de Vero, vestido rojo oscuro, comentario anonimo, voto zapatillas o unas). Todo 2D.")
out.append("// Uso: node render_dia21.mjs preview 5 12 ...   |   node render_dia21.mjs <inicio> <fin> <salida.mp4>   |   node render_dia21.mjs audit")
imp = L(3, 17)
imp = imp.replace("import { MDEFS } from './rig2d/m_character.mjs';", "import { MDEFS } from './rig2d/m_character.mjs'; import { drawVero, ICON21 } from './chars21.mjs';")
imp = imp.replace("applyDay18Face }", "applyDay18Face, applyFaceD }").replace("ik2, SK as SK2, ALLDEFS, NAILS }", "ik2, SK as SK2, ALLDEFS, NAILS, applyBody }")
imp = imp.replace("director_d20.mjs", "director_d21.mjs")
out.append(imp)
out.append(L(18, 19).replace('dia20', 'dia21'))
out.append(L(20, 46))
out.append("""const T = { SIGN: 1,
  slateA: L.i2.end + 0.2, hookA: L.l1.start, notifA: L.l2.start - 0.1, l3A: L.l3.start, delA: w('l4', 'borre') - 0.3, repostA: w('l4', 'visto') - 0.1, l5A: L.l5.start, l6A: L.l6.start,
  travelA: L.l6.end + 0.15, tallerA: L.l7.start - 0.5, measureA: w('l7', 'medidas') - 0.45, velvetA: w('l7', 'terciopelo') - 0.45, cutA: w('l8', 'Cortaron') - 0.45, sewA: w('l8', 'cosieron') - 0.45, beltA: w('l9', 'Cinturon') - 0.45, trimA: w('l9', 'ribete') - 0.45,
  dressA: L.l10.start - 1.15, l10A: L.l10.start, photoA: L.l11.start, anonA: w('l11', 'distinto') - 0.3, l12A: L.l12.start, willA: L.l13.start - 0.9, l14A: L.l14.start,
  vote: w('l14', 'Que') - 0.1, optA: w('l14', 'Zapatillas'), optB: w('l14', 'uñas'), cta1: w('l15', 'Comenta'), cta2: w('l15', 'comparte'), cta3: w('l15', 'sigueme'),
};
T.slateEnd = T.slateA + 3.7; T.homeA = T.hookA; T.closeA = 9999; T.openA = 9999; T.walks = [[0, 0.01]]; T.mirrorA = 9999;
T.scenes = [T.slateEnd, T.hookA, T.notifA, T.l3A, T.delA, T.l5A, T.travelA, T.measureA, T.velvetA, T.cutA, T.sewA, T.beltA, T.trimA, T.dressA, T.photoA, T.anonA, T.willA, T.vote];""")
out.append(L(57, 61))
out.append(L(62, 65))
out.append("const platePng = { home: PL('home21'), taller: PL('taller21'), roof: PL('roof21') };")
out.append(L(67, 67))
out.append(L(80, 91))
out.append("""const T_INS_RAW = [[T.measureA, 'tape21', 'TOMA DE MEDIDAS', '#ffe2a0'], [T.velvetA, 'velvet21', 'TERCIOPELO ROJO OSCURO', '#ff9ab0'], [T.cutA, 'scissors21', 'CORTE DEL PATRÓN', '#a5e4ff'], [T.sewA, 'machine21', 'COSTURA', '#ffc8e4'], [T.beltA, 'belt21', 'CINTURÓN DORADO', '#ffe2a0'], [T.trimA, 'trim21', 'RIBETE EN LAS MANGAS', '#ffe2a0']];
const T_INS = T_INS_RAW.map(([a, k, l, c], i) => { const nxt = i < T_INS_RAW.length - 1 ? T_INS_RAW[i + 1][0] - 0.05 : 1e9; return [a, Math.min(a + 1.25, nxt, T.dressA - 0.1), k, l, c]; });
const insAll = (t) => T_INS.map(([a, b, k, l, c]) => ins18(t, a, b, k, l, c)).join('');""")
out.append(L(95, 124))
out.append(L(129, 195))
out.append("const TRANS = [[T.travelA, 'cut2', 0.5], [T.dressA, 'cut2', 0.4], [T.willA, 'cut2', 0.3], [T.photoA, 'cut2', 0.3]];")
out.append(open('new21.part.mjs').read())
out.append(L(391, 395))
out.append(L(398, 407))
txt = '\n'.join(out)
# --- reemplazos de contenido ---
txt = txt.replace("D: { col: '#ff5a6a', name: 'M' }", "D: { col: '#ff5a6a', name: 'M' }, V: { col: '#ff9ad0', name: 'VERO' }")
txt = txt.replace("pill(960, '#22d3ee', '', OUT, 'ROPA', 'A · ARREGLAR LA ROPA', a)", "pill(960, '#ff4d8d', '', '#fff', 'ZAPATILLAS', 'A · ARREGLAR LAS ZAPATILLAS', a)")
txt = txt.replace("pill(1136, '#ff4d8d', '', '#fff', 'ZAPATILLAS', 'B · ARREGLAR LAS ZAPATILLAS', b)", "pill(1136, '#a78bfa', '', OUT, 'UNAS', 'B · ARREGLAR LAS UÑAS', b)")
txt = txt.replace("SÍGUEME PARA EL DÍA 21", "SÍGUEME PARA EL DÍA 22")
txt = txt.replace("['ELLA LLEGÓ AL BOSQUE', 'PERO NO ESTABA SOLA']", "['ELLA BORRÓ EL VIDEO', 'PERO YA LO HABÍAN VISTO']")
txt = txt.replace("applyDay18Face(); EYEX.nomk = 0; EYEX.nomk2 = 1; JAW.fxK = 1; LOOK.found = 1; BROWX.style = 'ombre';", "applyFaceD(); applyBody(BODY21); EYEX.nomk = 0; EYEX.nomk2 = 1; JAW.fxK = 1; LOOK.found = 1;")
# nuevo fondo de claqueta
i = txt.index("const bgNew = `"); j = txt.index("  const board", i)
newbg = """const bgNew = `<defs><linearGradient id="slBg21" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12041c"/><stop offset="0.55" stop-color="#3a0a3c"/><stop offset="1" stop-color="#0b0614"/></linearGradient><radialGradient id="pkG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff5aa8" stop-opacity="0.55"/><stop offset="1" stop-color="#ff5aa8" stop-opacity="0"/></radialGradient></defs><g><rect width="${W}" height="${H}" fill="url(#slBg21)"/><ellipse cx="540" cy="1000" rx="700" ry="700" fill="url(#pkG)"/>
  ${[0, 1, 2, 3].map((i) => { const ph = ((t * 0.4 + i / 4) % 1); return `<circle cx="540" cy="1000" r="${f(80 + ph * 900)}" fill="none" stroke="#ff7ac0" stroke-width="${f(10 * (1 - ph) + 2)}" opacity="${(0.5 * (1 - ph)).toFixed(2)}"/>`; }).join('')}
  ${Array.from({ length: 18 }, (_, i) => { const age = (t * (0.1 + (i % 4) * 0.03) + rnd(i + 7)) % 1, x = rnd(i + 2) * W + Math.sin(t * 1.1 + i) * 40, y = H + 80 - age * (H + 200), s = 0.8 + rnd(i + 9) * 0.9, o = (0.55 * Math.sin(age * Math.PI)).toFixed(2);
    const g = i % 3 === 0 ? `<rect x="-70" y="-40" width="140" height="80" rx="24" fill="#ffd0ec" stroke="#12090a" stroke-width="5"/><path d="M-30,40 l-10,30 l34,-30Z" fill="#ffd0ec" stroke="#12090a" stroke-width="5" stroke-linejoin="round"/><path d="M-44,-14 h88 M-44,8 h60" stroke="#a02a6a" stroke-width="8" stroke-linecap="round"/>` : i % 3 === 1 ? `<path d="M0,26 C-52,-8 -34,-46 0,-22 C34,-46 52,-8 0,26Z" fill="#ff5a8a" stroke="#12090a" stroke-width="5" stroke-linejoin="round"/>` : `<circle r="40" fill="#7dd3fc" stroke="#12090a" stroke-width="5"/><path d="M-14,-22 L24,0 L-14,22Z" fill="#fff"/>`;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(Math.sin(t + i) * 14)}) scale(${f(s)})" opacity="${o}">${g}</g>`; }).join('')}
  </g>`;
"""
txt = txt[:i] + newbg + txt[j:]
txt = txt.replace('20/30', '21/30')
open('render_dia21.mjs', 'w').write(txt)
print('ok', len(txt.split('\n')), 'lineas')
