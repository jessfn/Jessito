# Ensambla render_dia28.mjs = render_dia28.base.mjs (cabecera + utilidades de dias anteriores) + partes r28_p1..p5 (escenas del dia 28) + parches.
base = open('render_dia28.base.mjs').read()
def rep(a, b, cnt=1):
    global base
    assert a in base, a[:60]
    base = base.replace(a, b, cnt)
rep("const ICON = ICON25;", "const ICON = { ...ICON25 };")
rep("import { handsToTargets } from './chars.mjs';", "import { handsToTargets, drawDante } from './chars.mjs';")
rep("const tl = ['TRES MESES DESPUÉS', 'ESTA NOCHE TODO ARDE'];", "const tl = ['LA FOTO QUEMADA', 'UNOS PIES TACHADOS'];")
new_bg = ("const bgNew = `<defs><linearGradient id=\"slBg28\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#04050c\"/><stop offset=\"0.55\" stop-color=\"#0b1220\"/><stop offset=\"1\" stop-color=\"#1a1018\"/></linearGradient></defs><g><rect width=\"${W}\" height=\"${H}\" fill=\"url(#slBg28)\"/>"
 "<ellipse cx=\"-100\" cy=\"500\" rx=\"900\" ry=\"900\" fill=\"url(#glowR)\" opacity=\"${(0.3 * (Math.sin(t * 5) > 0 ? 1 : 0.2)).toFixed(2)}\"/><ellipse cx=\"1180\" cy=\"1300\" rx=\"900\" ry=\"900\" fill=\"url(#glowB)\" opacity=\"${(0.3 * (Math.sin(t * 5) > 0 ? 0.2 : 1)).toFixed(2)}\"/>"
 "${beam(-40, 1960, -72 + 18 * Math.sin(t * 0.8), 2300, 260, 'rayW', 0.34)}${beam(1120, 1960, -108 - 18 * Math.sin(t * 0.7 + 1), 2300, 260, 'rayC', 0.3)}${beam(540, 1990, -90 + 30 * Math.sin(t * 1.1), 2300, 200, 'rayO', 0.2)}"
 "<path d=\"M140,500 L940,1500 M940,500 L140,1500\" stroke=\"#c4162a\" stroke-width=\"36\" opacity=\"${(0.1 + 0.05 * Math.sin(t * 3)).toFixed(3)}\" stroke-linecap=\"round\"/>"
 "${Array.from({ length: 9 }, (_, i) => `<g transform=\"translate(${f(rnd(i + 70) * W)},${f(((t * (40 + i * 9) + rnd(i) * 2200) % 2300) - 200)}) rotate(${f(t * 20 * (i % 2 ? 1 : -1) + i * 40)}) scale(${f(0.8 + rnd(i + 5) * 0.9)})\" opacity=\"0.5\"><path d=\"M0,0 L60,10 L70,70 L40,90 L-5,60Z\" fill=\"#2a1c12\" stroke=\"#ff8a3a\" stroke-width=\"3\"/></g>`).join('')}${ashFall(t, 90, 0.8, 11, 55)}${dust(t, 40, 0, 0, W, H, 0.5, 4, '#ffd9a0')}</g>`;")
i = base.index("const bgNew = `"); j = base.index("\n", i); base = base[:i] + new_bg + base[j:]
rep("y=\"-176\" font-family=\"Bungee\" font-size=\"${fitFs('LAZY DAWNS', 640, 50)}\"", "y=\"-186\" font-family=\"Bungee\" font-size=\"${fitFs('LAZY DAWNS', 640, 40)}\"")
rep("y=\"-112\" font-family=\"Bungee\" font-size=\"${fitFs('DÍAS 25 · 26 · 27', 640, 50)}\" fill=\"#ffb84a\">DÍAS 25 · 26 · 27", "y=\"-92\" font-family=\"Bungee\" font-size=\"${fitFs('DÍA 28', 640, 96)}\" fill=\"#ffb84a\">DÍA 28")
rep("TRES MESES EN UN SOLO VIDEO", "UNA PISTA ENTRE LAS CENIZAS")
rep("|| groups[groups.length - 1];", "|| (groups.filter((gr) => gr[0].s <= t).pop() || groups[0]);")
rep("const mCache = new Map();", "const charDefs = defs('e3d');\nconst mCache = new Map();")
pre = "const GC0 = JSON.parse(JSON.stringify(EYEX.glitCol ?? null)), SC0 = JSON.parse(JSON.stringify(EYEX.sideCol ?? null));\nconst applyBare = () => { LOOK.shadow = 0.12; LOOK.liner = 0.3; LOOK.lash = 0.55; LOOK.blush = 0.15; MK.lipColor = '#c98a84'; EYEX.glit = 0; EYEX.side = 0; };\n"
parts = [open(f'r28_p{i}.mjs').read() for i in range(1, 6)]
body = base.replace('//@@NEW@@', pre + '\n'.join(parts))
body = body.replace('clip-path="inset(0)"', 'clip-path="url(#pcl)"')
body = body.replace('<filter id="sepia28"', '<clipPath id="pcl"><rect x="-155" y="-190" width="310" height="320"/></clipPath><clipPath id="postC"><rect x="-250" y="-340" width="500" height="520"/></clipPath><filter id="sepia28"', 1)
a = '<g filter="url(#sepia28)"><g clip-path="url(#pcl)" transform="translate(0,150) scale(0.78)">${dante}</g></g><text x="0" y="300"'
assert a in body
body = body.replace(a, '<g clip-path="url(#postC)"><g filter="url(#sepia28)"><g transform="translate(0,150) scale(0.78)">${dante}</g></g></g><text x="0" y="300"', 1)
open('render_dia28.mjs', 'w').write(body)
print('assembled', len(body))
