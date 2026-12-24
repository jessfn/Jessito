"""Cielo nocturno, silueta de Santa con 8 renos, casa de Hanna por fuera (placa vertical)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W, H = 1080, 1920
PH = 3700
def noise(w, h, scale, seed=0, octaves=3):
    rs = np.random.RandomState(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        sw, sh = max(2, int(w / scale * (2 ** o))), max(2, int(h / scale * (2 ** o)))
        im = Image.fromarray((rs.rand(sh, sw) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC); out += np.asarray(im, np.float32) / 255 * amp; tot += amp; amp *= .5
    return out / tot
SIL = (5, 6, 16, 255)
# ---------------- renos y trineo (mirando a la izquierda) ----------------
def reindeer(phase, S=3):
    w, h = 460, 340; im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def P(*pts): return [(x * S, y * S) for x, y in pts]
    def line(pts, wd, c=SIL): d.line(P(*pts), fill=c, width=int(wd * S), joint='curve')
    ox, oy = 250, 170                                         # centro del cuerpo
    # patas (2 fases de galope)
    if phase == 0: fl = [(-50, 20), (-100, 55), (-150, 80)]; fl2 = [(-40, 22), (-70, 70), (-60, 120)]; hl = [(55, 20), (100, 50), (150, 70)]; hl2 = [(45, 24), (85, 76), (110, 118)]
    else: fl = [(-50, 20), (-60, 70), (-95, 112)]; fl2 = [(-40, 22), (-30, 78), (-45, 118)]; hl = [(55, 20), (45, 72), (60, 116)]; hl2 = [(45, 24), (20, 74), (-10, 110)]
    for leg, wd in ((fl2, 11), (hl2, 11), (fl, 13), (hl, 13)):
        line([(ox + a, oy + b) for a, b in leg], wd); d.ellipse([(ox + leg[-1][0] - 8) * S, (oy + leg[-1][1] - 5) * S, (ox + leg[-1][0] + 10) * S, (oy + leg[-1][1] + 7) * S], fill=SIL)
    d.ellipse(P((ox - 78, oy - 38), (ox + 78, oy + 38)), fill=SIL)                                         # cuerpo
    d.polygon(P((ox - 58, oy - 24), (ox - 112, oy - 92), (ox - 90, oy - 104), (ox - 36, oy - 40)), fill=SIL)   # cuello
    d.polygon(P((ox + 70, oy - 22), (ox + 98, oy - 38), (ox + 84, oy - 6)), fill=SIL)                           # cola
    hx, hy = ox - 128, oy - 100                                                                              # cabeza
    d.ellipse(P((hx - 26, hy - 16), (hx + 28, hy + 18)), fill=SIL); d.polygon(P((hx - 20, hy - 6), (hx - 62, hy + 8), (hx - 54, hy + 22), (hx - 14, hy + 16)), fill=SIL)
    d.polygon(P((hx + 4, hy - 12), (hx + 22, hy - 38), (hx + 28, hy - 8)), fill=SIL)                          # oreja
    for sgn, base in ((1, (hx + 6, hy - 14)), (0.6, (hx + 14, hy - 12))):                                    # astas
        bx, by = base; line([(bx, by), (bx + 18 * sgn, by - 46), (bx + 8 * sgn, by - 96), (bx - 6 * sgn, by - 128)], 6)
        line([(bx + 14 * sgn, by - 38), (bx - 14 * sgn, by - 62), (bx - 34 * sgn, by - 70)], 4); line([(bx + 12 * sgn, by - 74), (bx + 40 * sgn, by - 96), (bx + 52 * sgn, by - 92)], 4)
        line([(bx + 4 * sgn, by - 104), (bx - 20 * sgn, by - 118)], 3)
    return im.resize((w, h), Image.LANCZOS)
def sleigh(S=3):
    w, h = 560, 330; im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def P(*pts): return [(x * S, y * S) for x, y in pts]
    def line(pts, wd, c=SIL): d.line(P(*pts), fill=c, width=int(wd * S), joint='curve')
    # patines con rizo delantero
    line([(60, 292), (150, 300), (300, 302), (420, 296), (470, 280), (492, 248), (476, 226), (456, 232)], 11)
    line([(150, 300), (156, 250)], 9); line([(300, 302), (300, 250)], 9); line([(420, 296), (420, 256)], 9)
    # cuerpo del trineo
    d.polygon(P((90, 258), (110, 190), (150, 150), (190, 144), (250, 160), (330, 150), (400, 120), (452, 96), (470, 112), (446, 170), (440, 250), (300, 262)), fill=SIL)
    d.ellipse(P((424, 82), (480, 128)), fill=SIL); line([(452, 100), (468, 84), (476, 96)], 6)                 # voluta frontal
    # saco de regalos y paquetes
    d.ellipse(P((96, 92), (218, 206)), fill=SIL); d.polygon(P((140, 100), (170, 66), (194, 104)), fill=SIL); d.rectangle(P((44, 168), (96, 220)), fill=SIL)
    d.rectangle(P((60, 130), (104, 172)), fill=SIL); d.rectangle(P((196, 122), (236, 160)), fill=SIL)
    # Santa
    d.ellipse(P((250, 62), (352, 172)), fill=SIL)                                                             # torso
    d.ellipse(P((282, 22), (328, 70)), fill=SIL)                                                              # cabeza
    d.polygon(P((282, 36), (304, -4), (356, 24), (330, 34), (322, 30), (300, 38)), fill=SIL); d.ellipse(P((350, 14), (372, 36)), fill=SIL)  # gorro + pompón
    d.polygon(P((294, 56), (312, 76), (330, 56), (322, 96), (302, 96)), fill=SIL)                            # barba
    line([(340, 100), (390, 118), (428, 112)], 14)                                                            # brazo con riendas
    line([(430, 112), (500, 150), (560, 170)], 2)                                                              # rienda
    return im.resize((w, h), Image.LANCZOS)
_sl = {}
def team_sprites():
    if 'r0' not in _sl: _sl['r0'] = reindeer(0); _sl['r1'] = reindeer(1); _sl['sl'] = sleigh()
    return _sl
def santa_frame(t, size=(W, H), scale=0.82):
    """capa RGBA con la silueta de Santa+renos cruzando de derecha a izquierda; t desde 0.8 s"""
    L = Image.new('RGBA', size, (0, 0, 0, 0)); T0, T1 = 0.8, 8.8
    u = (t - T0) / (T1 - T0)
    if u <= -0.05 or u >= 1.15: return L
    sp = team_sprites(); spd = (W + 1500) ; x0 = W + 760 - spd * u * 1.0
    ys = lambda xx: 500 - 130 * math.sin(((xx + 700) / (W + 1500)) * math.pi * 0.9) + 20 * math.sin(t * 1.3)
    ang = lambda xx: math.degrees(math.atan2(ys(xx + 20) - ys(xx - 20), 40)) * 0.8
    items = []; xs = []
    for i in range(4):                                       # 4 pares de renos
        xx = x0 - 860 + i * 205; xs.append(xx)
        for rowi, (dy, dx, sc) in enumerate(((0, 0, 1.0), (34, 74, 0.94))):
            ph = int((t * 7.0 + i * 0.37 + rowi * 0.5) % 2); bob = 16 * math.sin(t * 7.0 + i * 0.37 + rowi * 0.5)
            items.append((xx + dx, ys(xx) + dy + bob - 20 * rowi, 'r%d' % ph, sc, ang(xx) - 4 * math.sin(t * 7 + i)))
    items.append((x0 + 260, ys(x0 + 260) + 30, 'sl', 1.0, ang(x0 + 260)))
    dd = ImageDraw.Draw(L)
    # arneses
    pts = [(it[0] - 90 * scale, it[1] - 10) for it in items[:-1]]
    sx, sy = x0 + 260 + 40, ys(x0 + 260) + 30 - 40
    for (cx, cy, _, sc, _a) in items[:-1:2]:
        dd.line([(cx + 60 * scale, cy + 8), (sx - 120, sy + 70)], fill=SIL, width=3)
    for (cx, cy, key, sc, a) in sorted(items, key=lambda z: -z[1] if z[2] != 'sl' else 1e9):
        im = sp[key]; k = scale * sc; im2 = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS).rotate(-a, expand=True, resample=Image.BICUBIC)
        L.alpha_composite(im2, (int(cx - im2.width / 2), int(cy - im2.height / 2)))
    return L
# ---------------- cielo + casa (placa vertical 1080 x 3700) ----------------
def vgrad(h, stops):
    out = np.zeros((h, 3), np.float32); ys = np.linspace(0, 1, h)
    for c in range(3): out[:, c] = np.interp(ys, [s[0] for s in stops], [s[1][c] for s in stops])
    return out
def sky_plate():
    a = np.broadcast_to(vgrad(PH, [(0, (3, 5, 18)), (0.25, (8, 14, 46)), (0.45, (22, 28, 82)), (0.62, (52, 56, 118)), (0.71, (120, 104, 168)), (1, (60, 56, 104))])[:, None, :], (PH, W, 3)).copy()
    n = noise(W, PH, 220, 5, 3); a *= (0.9 + 0.2 * n[..., None])
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA'); full = im; im = full.crop((0, 0, W, 1900))
    # auroras suaves
    au = Image.new('RGBA', (W, 1900), (0, 0, 0, 0)); ad = ImageDraw.Draw(au)
    for k, (c, y0) in enumerate([((60, 255, 190), 420), ((120, 160, 255), 520), ((190, 120, 255), 620)]):
        pts = [(x, y0 + 90 * math.sin(x / 190 + k * 1.7) + 40 * math.sin(x / 70 + k)) for x in range(-20, W + 40, 20)]
        for (x, y) in pts: ad.line([(x, y - 240), (x, y + 140)], fill=c + (14,), width=22)
    im.alpha_composite(au.filter(ImageFilter.GaussianBlur(30)))
    # luna enorme con halo
    mx, my, mr = 690, 520, 190; g = Image.new('RGBA', (W, 1900), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for r, al in ((620, 26), (440, 40), (320, 64)): gd.ellipse([mx - r, my - r, mx + r, my + r], fill=(190, 215, 255, al))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(60)))
    md = ImageDraw.Draw(im); yy, xx = np.mgrid[0:2 * mr, 0:2 * mr]; rr = np.sqrt((xx - mr) ** 2 + (yy - mr) ** 2) / mr
    mn = noise(2 * mr, 2 * mr, 30, 9, 3); mc = np.zeros((2 * mr, 2 * mr, 4), np.float32); base = np.array([252, 250, 232], np.float32)
    mc[..., :3] = base * (0.82 + 0.3 * mn[..., None]) * (1.0 - 0.18 * rr[..., None] ** 2); mc[..., 3] = np.clip((1 - rr) * mr * 0.6, 0, 1) * 255
    for (cx_, cy_, r_) in ((-60, -40, 38), (50, 30, 52), (-20, 80, 26), (70, -60, 24), (0, -10, 16), (-90, 40, 20)):
        m2 = np.clip(1 - np.sqrt((xx - mr - cx_) ** 2 + (yy - mr - cy_) ** 2) / r_, 0, 1)[..., None]; mc[..., :3] *= (1 - 0.16 * m2)
    im.alpha_composite(Image.fromarray(np.clip(mc, 0, 255).astype(np.uint8)), (mx - mr, my - mr))
    # nubes en dos capas con borde iluminado por la luna
    def clouds(seed, y0, hh, op, col):
        cl = np.zeros((1900, W), np.float32); rs = random.Random(seed); c = Image.new('L', (W, 1900), 0); cd = ImageDraw.Draw(c)
        for _ in range(26):
            x = rs.randint(-100, W + 100); y = y0 + rs.randint(0, hh); rx = rs.randint(150, 340); ry = rs.randint(34, 80); cd.ellipse([x - rx, y - ry, x + rx, y + ry], fill=255)
        c = c.filter(ImageFilter.GaussianBlur(34)); nz = (noise(W, 1900, 90, seed, 3) * 1.3 - 0.15).clip(0, 1); arr = np.asarray(c, np.float32) / 255 * nz
        lit = np.clip(1 - np.hypot(np.arange(W)[None, :] - mx, np.arange(1900)[:, None] - my) / 760, 0, 1)
        rgb = np.zeros((1900, W, 4), np.float32); rgb[..., :3] = np.array(col, np.float32) + lit[..., None] * np.array([120, 130, 110], np.float32); rgb[..., 3] = np.clip(arr * op, 0, 1) * 255
        return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    im.alpha_composite(clouds(3, 560, 360, 0.75, (26, 32, 74))); im.alpha_composite(clouds(8, 940, 520, 0.9, (30, 36, 88)))
    full.paste(im, (0, 0)); return full
def pines(d, x, base, h, col, snow=True):
    for j in range(9):
        y = base - h + j * h / 8.2; w = 24 + j * h / 12
        d.polygon([(x, y - h / 9), (x - w, y + h / 8), (x + w, y + h / 8)], fill=col)
        if snow: d.polygon([(x, y - h / 9), (x - w * .55, y + h / 28), (x - w * .1, y + h / 70), (x + w * .3, y + h / 22), (x + w * .6, y + h / 32)], fill=(196, 210, 238, 255))
    d.rectangle([x - 9, base, x + 9, base + h / 10], fill=(24, 16, 14, 255))
LIGHTS = []     # posiciones de luces de la casa para animar twinkle: (x,y_en_placa,color)
def house_plate():
    h = PH - 1500; im = Image.new('RGBA', (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im, 'RGBA')
    d = ImageDraw.Draw(im, 'RGBA')
    for x, b, hh in ((60, 1260, 560), (170, 1230, 430), (940, 1270, 600), (1030, 1220, 460), (-20, 1180, 380), (1100, 1200, 360)): pines(d, x, b, hh, (8, 28, 34, 255))   # fondo
    # colinas con nieve
    d.polygon([(0, 1180), (260, 1120), (560, 1160), (820, 1110), (1080, 1150), (1080, h), (0, h)], fill=(168, 184, 222, 255)); d.polygon([(0, 1260), (300, 1230), (700, 1250), (1080, 1220), (1080, h), (0, h)], fill=(210, 224, 250, 255))
    # mansión
    hx0, hx1 = 120, 960; base = 1300; wall = (58, 38, 44, 255)
    d.rectangle([hx0, 760, hx1, base], fill=wall)                                              # cuerpo
    d.rectangle([hx0 + 270, 560, hx1 - 270, base], fill=(66, 44, 50, 255))                    # cuerpo central
    d.polygon([(hx0 - 30, 760), (hx0 + 100, 650), (hx0 + 280, 650), (hx0 + 280, 760)], fill=(40, 26, 34, 255)); d.polygon([(hx1 + 30, 760), (hx1 - 100, 650), (hx1 - 280, 650), (hx1 - 280, 760)], fill=(40, 26, 34, 255))
    d.polygon([(hx0 + 230, 566), (540, 380), (hx1 - 230, 566)], fill=(36, 24, 34, 255))       # frontón
    d.polygon([(hx0 + 230, 566), (540, 380), (hx1 - 230, 566), (hx1 - 250, 566), (540, 404), (hx0 + 250, 566)], fill=(222, 232, 250, 255))   # nieve en el tejado
    for xx in (hx0 + 60, hx1 - 60): d.rectangle([xx - 30, 520, xx + 30, 700], fill=(70, 46, 50, 255)); d.rectangle([xx - 38, 504, xx + 38, 526], fill=(222, 232, 250, 255))   # chimeneas
    # ladrillos/ textura
    rs = random.Random(2)
    for _ in range(900):
        x = rs.randint(hx0, hx1); y = rs.randint(760, base); d.rectangle([x, y, x + rs.randint(10, 24), y + 5], fill=(rs.randint(44, 80), rs.randint(26, 46), rs.randint(32, 54), 90))
    # ventanas
    wins = [(hx0 + 60, 820), (hx0 + 160, 820), (hx1 - 210, 820), (hx1 - 110, 820), (hx0 + 60, 1040), (hx0 + 160, 1040), (hx1 - 210, 1040), (hx1 - 110, 1040), (hx0 + 320, 960), (hx1 - 420, 960)]
    for (wx, wy) in wins:
        d.rectangle([wx - 8, wy - 8, wx + 64, wy + 140], fill=(214, 200, 176, 255)); d.rectangle([wx, wy, wx + 56, wy + 132], fill=(255, 196, 96, 255)); d.rectangle([wx + 26, wy, wx + 30, wy + 132], fill=(176, 120, 60, 255)); d.rectangle([wx, wy + 62, wx + 56, wy + 66], fill=(176, 120, 60, 255))
        d.rectangle([wx - 14, wy + 140, wx + 70, wy + 152], fill=(224, 234, 252, 255))
    # ventana grande central (por donde entra la cámara)
    d.rectangle([450, 700, 630, 1000], fill=(214, 200, 176, 255)); d.rectangle([462, 712, 618, 988], fill=(255, 205, 110, 255)); d.rectangle([536, 712, 544, 988], fill=(176, 120, 60, 255)); d.rectangle([462, 800, 618, 808], fill=(176, 120, 60, 255)); d.rectangle([462, 900, 618, 908], fill=(176, 120, 60, 255))
    d.arc([450, 640, 630, 760], 180, 360, fill=(214, 200, 176, 255), width=14)
    # puerta con corona
    d.rounded_rectangle([470, 1090, 610, base], radius=10, fill=(120, 26, 40, 255), outline=(222, 188, 100, 255), width=6); d.ellipse([523, 1130, 557, 1164], fill=(240, 200, 90, 255))
    d.ellipse([500, 1160, 580, 1240], outline=(24, 100, 52, 255), width=14); d.ellipse([532, 1224, 548, 1240], fill=(214, 30, 50, 255))
    d.polygon([(450, 1090), (540, 1020), (630, 1090)], fill=(40, 26, 34, 255)); d.rectangle([440, 1086, 640, 1096], fill=(222, 232, 250, 255))
    # luz de la puerta en la nieve
    gl = Image.new('RGBA', (W, h), (0, 0, 0, 0)); gd = ImageDraw.Draw(gl); gd.polygon([(480, base), (600, base), (760, h), (320, h)], fill=(255, 200, 110, 90)); im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(26)))
    d = ImageDraw.Draw(im, 'RGBA')
    # camino y farolas
    d.polygon([(480, base), (600, base), (820, h), (260, h)], fill=(214, 226, 250, 255))
    for lx in (330, 750): d.rectangle([lx - 5, 1130, lx + 5, 1330], fill=(24, 24, 30, 255)); d.ellipse([lx - 22, 1090, lx + 22, 1134], fill=(255, 226, 150, 255))
    # pinos grandes iluminados frente
    for (x, b, hh) in ((50, 1560, 760), (1030, 1580, 800)):
        pines(d, x, b, hh, (10, 52, 40, 255))
    # guirnalda de luces en aleros y ventanas
    LIGHTS.clear(); cols = [(255, 214, 90), (255, 90, 120), (90, 200, 255), (130, 255, 160), (255, 150, 60)]
    for k, (x0, x1, y0, sag) in enumerate(((hx0 - 30, hx1 + 30, 764, 18), (hx0 + 230, hx1 - 230, 566, 12))):
        n = 34
        for i in range(n + 1):
            u = i / n; x = x0 + (x1 - x0) * u; y = y0 + sag * math.sin(u * math.pi * 6) * 0.5 + 6; LIGHTS.append((x, y, cols[(i + k) % 5]))
    for (x, b, hh) in ((50, 1560, 760), (1030, 1580, 800)):
        for j in range(30):
            yy = b - hh + 60 + j * (hh - 80) / 30; ww = 30 + (j / 30) * (hh / 5.0); LIGHTS.append((x + ww * math.sin(j * 2.3) , yy, cols[j % 5]))
    for (x, y, c) in LIGHTS: d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=c + (255,))
    return im
def plate():
    if 'p' in _sl: return _sl['p']
    sky = sky_plate(); hp = house_plate(); P = sky.copy(); P.alpha_composite(hp, (0, 1500))
    # fundido sky -> house (desde la parte baja del cielo)
    _sl['p'] = P; return P
if __name__ == '__main__':
    P = plate(); P.convert('RGB').resize((270, 925)).save('/tmp/claude-0/s/915962965382/scratchpad/plate.png')
    f = P.crop((0, 0, W, H)); f.alpha_composite(santa_frame(4.0)); f.convert('RGB').resize((540, 960)).save('/tmp/claude-0/s/915962965382/scratchpad/santa.png')
