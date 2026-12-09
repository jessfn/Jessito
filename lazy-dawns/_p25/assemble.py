L = open('render_dia22.mjs').read().split('\n')
def R(a, b): return '\n'.join(L[a-1:b])
def rd(n): return open('_p25/' + n).read()
head = R(1, 23)
head = head.replace("build/dia22", "build/dia25").replace("director_d22.mjs", "director_d25.mjs")
head = head.replace("import { ICON22 } from './chars22.mjs';", "import { ICON22 } from './chars22.mjs'; import { ICON25, drawFire } from './chars25.mjs'; import { drawNuria, drawMontes } from './chars13.mjs';")
head = head.replace("import { applyFinalFace, resetFace, applyDay16Face, applyDay18Face, applyFaceD } from './face_final.mjs';", "import { applyFinalFace, resetFace, applyDay16Face, applyDay18Face, applyFaceD, HAIR_25 } from './face_final.mjs';")
head += "\nconst ICON = ICON25;\n"
mid = R(24, 36) + '\n' + R(42, 42) + '\n' + rd('t_block.js')
mid += '\n' + R(63, 65) + "\nconst PL = (n) => b64(readFileSync(path.join(here, 'plates2d', n + '.png')));\nconst platePng = { home: PL('home21'), roof: PL('roof21'), street: PL('street17'), dark: b64(new Resvg(`<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1080\" height=\"1920\"><defs><radialGradient id=\"d\" cx=\"0.5\" cy=\"0.45\" r=\"0.8\"><stop offset=\"0\" stop-color=\"#2a1830\"/><stop offset=\"1\" stop-color=\"#05030a\"/></radialGradient></defs><rect width=\"1080\" height=\"1920\" fill=\"url(#d)\"/></svg>`, ropt).render().asPng()) };\n"
mid += R(68, 80) + '\n'
mid += R(86, 117) + '\n'
slate = R(139, 153)
slate = slate.replace("const tl = ['PASARON TRES MESES', 'PERO M SIGUE AHÍ'];", "const tl = ['TRES MESES DESPUÉS', 'ESTA NOCHE TODO ARDE'];")
bgnew = r'''const bgNew = `<defs><linearGradient id="slBg25" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0410"/><stop offset="0.6" stop-color="#2a0a10"/><stop offset="1" stop-color="#4a1208"/></linearGradient></defs><g><rect width="${W}" height="${H}" fill="url(#slBg25)"/><ellipse cx="540" cy="${H + 60}" rx="${f(820 + 40 * Math.sin(t * 2))}" ry="620" fill="url(#glowO)" opacity="0.7"/>${fireRow(-60, W + 60, H + 30, 9, t, 520, 101, 1)}${smoke(t, 540, 1500, 10, 0.8, 1000, 1300, 41)}${embers(t, 0, W, H, 70, 1, 1800)}${[0, 1, 2].map((i) => { const ph = ((t * 0.35 + i / 3) % 1); return `<circle cx="540" cy="900" r="${f(100 + ph * 800)}" fill="none" stroke="#ff7a3a" stroke-width="${f(8 * (1 - ph) + 1)}" opacity="${(0.3 * (1 - ph)).toFixed(2)}"/>`; }).join('')}</g>`;'''
rest = R(160, 164).replace('DÍAS 22 · 23 · 24', 'DÍAS 25 · 26 · 27').replace("fitFs('DÍA 21/30'", "fitFs('DÍAS 25 · 26 · 27'")
import re
mid = re.sub(r"Q: \{ col: '([^']*)', name: '[^']*' \}", r"Q: { col: '\1', name: 'BOMBERO' }", mid)
mid += slate + '\n' + bgnew + '\n' + rest + '\n'
mid += R(165, 169) + '\n' + R(170, 175) + '\n' + R(176, 182) + '\n' + R(185, 198) + '\n'
out = head + '\n' + mid + '\n' + rd('fx.js') + '\n' + rd('scenes2.js') + '\n' + rd('frame.js')
open('render_dia25.mjs', 'w').write(out)
print(len(out.split('\n')), 'lineas')
