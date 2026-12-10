# Ensambla render_dia29.mjs = cabecera de render_dia28.mjs (utilidades y personajes) parcheada + r29_scenes.mjs (escenas del dia 29)
src = open('render_dia28.mjs').read().split('\n')
idx = next(i for i, l in enumerate(src) if l.startswith('// ---------- lista de planos'))
head = '\n'.join(src[:idx])
def rep(a, b, cnt=1):
    global head
    assert a in head, a[:70]
    head = head.replace(a, b, cnt)
rep("./director_d28.mjs", "./director_d29.mjs"); rep("build/dia28", "build/dia29")
i = head.index("const DUR = L.l16.end + 1.6;"); j = head.index("const pose = makeDirector({ L, T, DUR });")
newT = """const T = Object.fromEntries(Object.keys(L).map((k) => [k + 'A', L[k].start]));
Object.assign(T, { slateA: L.i1.end + 0.15 });
T.slateEnd = T.slateA + 3.7; T.homeA = 9999; T.closeA = 9999; T.openA = 9999; T.walks = [[0, 0.01]];
T.crashA = w('e4', 'estruendo') - 0.12; T.g0 = L.f0.end - 0.6; T.g1 = L.f0.end + 1.0; T.glitchA = T.g0 + 0.9; T.vote = L.f0.end + 1.9;
T.cta1 = T.vote + 3.4; T.cta2 = T.vote + 4.8; T.cta3 = T.vote + 6.2;
const DUR = T.vote + 10.5;
T.scenes = [T.slateEnd, T.a2A, T.a3A, T.a4A, T.a5A, T.a6A, T.a7A, T.a8A, T.a9A, T.a10A, T.a11A, T.a12A, T.c1A, T.c2A, T.c3A, T.c4A, T.c5A, T.c6A, T.c7A, T.c8A, T.c9A, T.b1A, T.b2A, T.b3A, T.c10A, T.c11A, T.d1A, T.d2A, T.d3A, T.d4A, T.d5A, T.d6A, T.d7A, T.e1A, T.e3A, T.e4A, T.e5A, T.f0A];
writeFileSync(path.join(B, 'timeline.json'), JSON.stringify({ T, DUR }));
"""
head = head[:i] + newT + head[j:]
rep("const tl = ['LA FOTO QUEMADA', 'UNOS PIES TACHADOS'];", "const tl = ['LA AZOTEA', 'BAJO LA TORMENTA'];")
rep("DÍA 28', 640, 96)}\" fill=\"#ffb84a\">DÍA 28", "DÍA 29', 640, 96)}\" fill=\"#ffb84a\">DÍA 29")
rep("UNA PISTA ENTRE LAS CENIZAS", "UNA NOCHE SIN RETORNO")
# nuevo fondo animado del slate: tormenta, lluvia, relampagos, edificios con ventanas
a = head.index("const bgNew = `"); b = head.index("\n", a)
head = head[:a] + open('r29_slatebg.txt').read().strip() + head[b:]
# lazy gestures + relampagos de este dia
a = head.index("const GK = ["); b = head.index("\n", a); head = head[:a] + "const GK = [[0, 'clasp'], [T.a3A, 'hold'], [T.a4A, 'mouth'], [T.a5A, 'hug'], [T.a8A, 'hold'], [T.a9A, 'clasp'], [T.a12A, 'low'], [T.c1A, 'back'], [T.c8A, 'back']];" + head[b:]
a = head.index("const GPOS = {"); b = head.index("\n", a); head = head[:a] + "const GPOS = { clasp: [[500, 640], [524, 640]], hold: [[488, 600], [536, 600]], hug: [[560, 610], [464, 610]], mouth: [[488, 560], [536, 560]], low: [[455, 760], [569, 760]], back: [[470, 760], [554, 760]], fist: [[470, 700], [554, 700]], phone: [[470, 640], [596, 345]] };" + head[b:]
a = head.index("const LGT = ["); b = head.index("\n", a)
head = head[:a] + "const LGT = [1.2, 3.0, T.slateA + 0.6, T.slateA + 2.2, T.a9A + 1.0, T.a12A + 1.0, T.c1A + 0.7, T.c1A + 4.4, T.c3A + 0.2, T.c5A + 3.0, T.c7A + 2.6, T.c9A + 1.4, T.c9A + 8.0, T.c10A + 1.0, T.c11A + 3.0, T.d1A - 0.3, T.d3A + 2.5, T.d5A + 1.0, T.d6A + 3.0, T.e1A + 0.5, T.e3A + 4.4, T.e4A + 0.05];" + head[b:]
rep("const LCAL = (() => { const sv = lazySvg(T.l4A);", "const LCAL = (() => { const sv = lazySvg(T.a4A);")
open('render_dia29.head.mjs', 'w').write(head)
tail = open('r29_scenes.mjs').read()
open('render_dia29.mjs', 'w').write(head + '\n' + tail)
print('assembled', len(head) + len(tail))
