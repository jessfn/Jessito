"""Sala de Hanna navideña 1080x1920: papel tapiz damasco, boiserie, molduras, ventana con cortinas y nevada,
chimenea de piedra con fuego animado, repisa con guirnalda/medias/velas, piso de madera con reflejo, alfombra,
lámpara de araña, cuadros. build() -> imagen estática RGBA; fire_layer(t) y window_snow(t) animados."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W, H = 1080, 1920
FLOOR_Y = 1430
R = random.Random(4); NR = np.random.RandomState(4)

def noise(w, h, scale, seed=0, octaves=3):
    rs = np.random.RandomState(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        sw, sh = max(2, int(w / scale * (2 ** o))), max(2, int(h / scale * (2 ** o)))
        g = rs.rand(sh, sw).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(im, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot

def tint(arr_rgb, base, var, n):  # color base + variación por ruido
    return np.clip(np.array(base, np.float32)[None, None, :] + var * (n[..., None] - 0.5) * 2, 0, 255)

def vgrad(h, c0, c1):
    t = np.linspace(0, 1, h)[:, None, None]; return np.array(c0, np.float32) * (1 - t) + np.array(c1, np.float32) * t

def wall():
    h = FLOOR_Y
    base = np.zeros((h, W, 3), np.float32) + vgrad(h, (22, 58, 48), (14, 38, 32))
    n = noise(W, h, 40, 1)
    base *= (0.9 + 0.2 * n[..., None])
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im, 'RGBA')
    # damasco dorado tenue
    for row in range(0, 14):
        for col in range(-1, 8):
            cx = col * 160 + (80 if row % 2 else 0); cy = 40 + row * 100
            for sgn in (-1, 1):
                d.ellipse([cx + sgn * 22 - 12, cy - 30, cx + sgn * 22 + 12, cy + 30], outline=(212, 175, 90, 38), width=3)
            d.polygon([(cx, cy - 40), (cx + 16, cy), (cx, cy + 40), (cx - 16, cy)], outline=(212, 175, 90, 44))
            d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(212, 175, 90, 50))
    # boiserie (paneles) inferior
    pan_top = 1010
    d.rectangle([0, pan_top, W, h], fill=(34, 24, 20, 255))
    pn = noise(W, h - pan_top, 120, 3, 2)
    wood = np.zeros((h - pan_top, W, 3), np.float32) + np.array((72, 44, 30), np.float32)
    wood *= (0.78 + 0.45 * pn[..., None]); im.paste(Image.fromarray(np.clip(wood, 0, 255).astype(np.uint8)), (0, pan_top))
    d = ImageDraw.Draw(im, 'RGBA')
    for x in range(20, W, 270):
        d.rectangle([x, pan_top + 50, x + 230, h - 40], outline=(24, 14, 10, 255), width=6)
        d.rectangle([x + 10, pan_top + 60, x + 220, h - 50], outline=(150, 100, 60, 170), width=3)
        d.rectangle([x + 22, pan_top + 72, x + 208, h - 62], fill=(0, 0, 0, 30))
    d.rectangle([0, pan_top - 16, W, pan_top + 22], fill=(96, 62, 42, 255)); d.line([0, pan_top - 16, W, pan_top - 16], fill=(180, 130, 90, 255), width=4); d.line([0, pan_top + 22, W, pan_top + 22], fill=(30, 18, 12, 255), width=5)
    # zócalo
    d.rectangle([0, h - 56, W, h], fill=(86, 54, 36, 255)); d.line([0, h - 56, W, h - 56], fill=(190, 140, 100, 255), width=4)
    # moldura de techo
    for i, (y, c) in enumerate([(0, (210, 190, 150)), (22, (150, 120, 80)), (44, (96, 70, 46)), (62, (40, 28, 20))]):
        d.rectangle([0, y, W, y + 22], fill=c + (255,))
    d.line([0, 66, W, 66], fill=(0, 0, 0, 120), width=3)
    return im

def window_cut(img):
    """ventana grande con vista nocturna nevada (estática); la nieve cae en window_snow(t)"""
    x0, y0, x1, y1 = 470, 200, 770, 900
    w, h = x1 - x0, y1 - y0
    sky = vgrad(h, (8, 14, 46), (40, 56, 110)).astype(np.uint8)
    v = Image.fromarray(np.broadcast_to(sky, (h, w, 3)).copy()); d = ImageDraw.Draw(v, 'RGBA')
    rs = random.Random(9)
    for _ in range(70): x, y = rs.randint(0, w), rs.randint(0, h // 2); d.ellipse([x - 1, y - 1, x + 2, y + 2], fill=(255, 255, 255, rs.randint(90, 230)))
    d.ellipse([200, 70, 262, 132], fill=(255, 248, 215, 255)); g = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse([160, 30, 302, 172], fill=(255, 240, 190, 110)); v.paste(g.filter(ImageFilter.GaussianBlur(26)), (0, 0), g.filter(ImageFilter.GaussianBlur(26)))
    d = ImageDraw.Draw(v, 'RGBA')
    d.polygon([(0, h - 220), (w, h - 260), (w, h), (0, h)], fill=(210, 222, 246, 255))     # colina nevada
    for k, (px, ph, c) in enumerate([(40, 300, (10, 34, 40)), (110, 220, (14, 44, 50)), (190, 340, (8, 30, 36)), (260, 250, (12, 40, 46))]):
        by = h - 230 + (k % 2) * 20
        for j in range(8): d.polygon([(px, by - ph + j * ph / 8), (px - 40 - j * 6, by - ph + (j + 1.5) * ph / 8), (px + 40 + j * 6, by - ph + (j + 1.5) * ph / 8)], fill=c + (255,)); d.polygon([(px, by - ph + j * ph / 8), (px - 14, by - ph + (j + .7) * ph / 8), (px + 14, by - ph + (j + .7) * ph / 8)], fill=(235, 242, 255, 200))
        d.rectangle([px - 7, by - 6, px + 7, by + 30], fill=(40, 26, 20, 255))
    for i in range(14):                                                                         # casitas lejanas con luz
        cx = 20 + i * 22; cy = h - 235 + (i % 3) * 8; d.rectangle([cx, cy, cx + 14, cy + 10], fill=(30, 28, 50, 255)); d.rectangle([cx + 4, cy + 3, cx + 8, cy + 7], fill=(255, 210, 110, 255))
    img.paste(v, (x0, y0))
    d = ImageDraw.Draw(img, 'RGBA')
    # marco, travesaños, alféizar con nieve
    for (a, b, c, e) in [(x0 - 22, y0 - 22, x1 + 22, y0), (x0 - 22, y1, x1 + 22, y1 + 22), (x0 - 22, y0, x0, y1), (x1, y0, x1 + 22, y1)]:
        d.rectangle([a, b, c, e], fill=(236, 226, 206, 255), outline=(120, 100, 76, 255), width=3)
    d.rectangle([x0 + w // 2 - 7, y0, x0 + w // 2 + 7, y1], fill=(236, 226, 206, 255)); d.rectangle([x0, y0 + h // 3 - 6, x1, y0 + h // 3 + 6], fill=(236, 226, 206, 255)); d.rectangle([x0, y0 + 2 * h // 3 - 6, x1, y0 + 2 * h // 3 + 6], fill=(236, 226, 206, 255))
    d.rectangle([x0 - 40, y1 + 22, x1 + 40, y1 + 46], fill=(250, 244, 230, 255), outline=(130, 110, 80, 255), width=3)
    d.rounded_rectangle([x0 - 36, y1 + 6, x1 + 36, y1 + 30], radius=14, fill=(248, 250, 255, 255))
    # reflejo en el vidrio
    gl = Image.new('RGBA', (w, h), (0, 0, 0, 0)); gd = ImageDraw.Draw(gl); gd.polygon([(30, 0), (110, 0), (30, h), (-50, h)], fill=(255, 255, 255, 22)); img.alpha_composite(gl, (x0, y0))
    # cortinas de terciopelo
    for side in (1,):
        xs = x0 - 36 if side == -1 else x1 + 36
        for i in range(9):
            fx = xs + side * (i * 17) - (0 if side == 1 else 0); col = (150 - i * 3 + (i % 2) * 22, 20 + (i % 2) * 8, 34 + (i % 2) * 8)
            top = y0 - 60; bot = 1380
            d.polygon([(fx, top), (fx + side * 17, top), (fx + side * 17 + side * 6, bot), (fx + side * 6, bot)], fill=col + (255,))
        # recogida
        d.ellipse([xs + side * 60 - 14, 640 - 14, xs + side * 60 + 14, 640 + 14], fill=(232, 184, 74, 255), outline=(120, 80, 20, 255), width=3)
    d.rectangle([x0 - 40, y0 - 82, x1 + 220, y0 - 54], fill=(214, 170, 70, 255), outline=(110, 76, 20, 255), width=3)
    for cx in (x1 + 220,): d.ellipse([cx - 18, y0 - 90, cx + 18, y0 - 46], fill=(232, 190, 90, 255), outline=(110, 76, 20, 255), width=3)
    return img

def stones(w, h, seed):
    rs = random.Random(seed); im = Image.new('RGB', (w, h), (60, 52, 48)); d = ImageDraw.Draw(im); y = 0; row = 0
    while y < h:
        bh = rs.randint(46, 66); x = -rs.randint(0, 60)
        while x < w:
            bw = rs.randint(70, 130); g = rs.randint(-14, 14); c = (118 + g, 104 + g, 92 + g * 0.8)
            d.rounded_rectangle([x + 3, y + 3, x + bw - 3, y + bh - 3], radius=9, fill=tuple(int(v) for v in c), outline=(46, 38, 34), width=3)
            d.line([x + 8, y + 8, x + bw - 14, y + 8], fill=tuple(min(255, int(v + 26)) for v in c), width=3)
            d.line([x + 10, y + bh - 8, x + bw - 10, y + bh - 8], fill=tuple(int(v * 0.7) for v in c), width=3)
            x += bw
        y += bh; row += 1
    arr = np.asarray(im, np.float32) * (0.85 + 0.3 * noise(w, h, 14, seed, 3)[..., None])
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

FIRE = (70, 760, 470, 1380)   # hogar
def fireplace(img):
    d = ImageDraw.Draw(img, 'RGBA')
    x0, y0, x1, y1 = 40, 640, 500, FLOOR_Y
    st = stones(x1 - x0, y1 - y0, 3); img.paste(st, (x0, y0))
    d = ImageDraw.Draw(img, 'RGBA')
    # sombra proyectada hacia el piso y lados
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([x0 - 10, y0, x1 + 10, y1], fill=(0, 0, 0, 0))
    # boca del hogar
    fx0, fy0, fx1, fy1 = 100, 800, 440, FLOOR_Y - 20
    d.rounded_rectangle([fx0 - 14, fy0 - 14, fx1 + 14, fy1 + 6], radius=20, fill=(30, 22, 20, 255)); d.rounded_rectangle([fx0, fy0, fx1, fy1], radius=14, fill=(14, 8, 8, 255))
    for i in range(7): d.line([fx0 + 12 + i * 48, fy0 + 10, fx0 + 12 + i * 48, fy1 - 10], fill=(80, 60, 50, 90), width=2)
    # ladrillo refractario dentro
    for r in range(8):
        for c in range(7):
            ox = (c * 52) + (26 if r % 2 else 0); d.rectangle([fx0 + 8 + ox, fy0 + 12 + r * 38, fx0 + 8 + ox + 48, fy0 + 12 + r * 38 + 34], outline=(60, 36, 30, 160), width=2)
    # leños
    for (a, b, cc, dd) in [(130, 1330, 410, 1296), (150, 1300, 400, 1330), (190, 1310, 380, 1270)]:
        d.line([a, b, cc, dd], fill=(26, 14, 10, 255), width=34); d.line([a, b - 8, cc, dd - 8], fill=(88, 52, 30, 255), width=14)
    # parrilla de cobre y morillos
    # repisa (mantel)
    d.rectangle([x0 - 40, y0 - 56, x1 + 40, y0 + 6], fill=(98, 62, 40, 255), outline=(30, 18, 12, 255), width=4)
    d.rectangle([x0 - 40, y0 - 56, x1 + 40, y0 - 40], fill=(160, 110, 74, 255)); d.line([x0 - 40, y0 - 40, x1 + 40, y0 - 40], fill=(60, 36, 24, 255), width=3)
    d.rectangle([x0 - 10, y0 + 6, x1 + 10, y0 + 30], fill=(80, 50, 34, 255), outline=(30, 18, 12, 255), width=3)
    for i in range(12): d.line([x0 + i * 40, y0 + 8, x0 + i * 40, y0 + 28], fill=(130, 90, 60, 150), width=3)
    # campana superior con espejo/cuadro
    d.rectangle([x0 + 30, 280, x1 - 30, y0 - 56], fill=(42, 32, 28, 255))
    d.rounded_rectangle([x0 + 70, 320, x1 - 70, 600], radius=14, fill=(214, 170, 70, 255), outline=(100, 70, 20, 255), width=5)
    d.rounded_rectangle([x0 + 92, 342, x1 - 92, 578], radius=8, fill=(34, 58, 96, 255))
    mir = Image.new('RGBA', (x1 - x0 - 184, 236), (0, 0, 0, 0)); md = ImageDraw.Draw(mir)
    for i in range(236): md.line([0, i, 276, i], fill=(70 + i // 4, 96 + i // 5, 140 + i // 6, 255))
    md.polygon([(40, 0), (110, 0), (30, 236), (-40, 236)], fill=(255, 255, 255, 34)); img.alpha_composite(mir, (x0 + 92, 342))
    return img

def decor_static(img):
    d = ImageDraw.Draw(img, 'RGBA')
    x0, y0 = 40, 640
    # guirnalda de pino sobre la repisa + luces
    pts = [(x0 - 40 + i * 28, y0 - 60 + 22 * math.sin(i / 19 * math.pi * 2.2) * 0 + 36 * (1 - ((i / 19) * 2 - 1) ** 2) * -1 + 28) for i in range(20)]
    rs = random.Random(8)
    for (px, py) in pts:
        for _ in range(26):
            a = rs.uniform(0, 2 * math.pi); r = rs.uniform(0, 26); ex, ey = px + math.cos(a) * r, py + math.sin(a) * r * 0.6 + 6
            d.line([(ex, ey), (ex + math.cos(a) * 20, ey + math.sin(a) * 14)], fill=(rs.randint(14, 36), rs.randint(80, 130), rs.randint(40, 70), 255), width=3)
    for i, (px, py) in enumerate(pts):
        if i % 3 == 1: c = [(214, 30, 52), (240, 196, 64), (230, 230, 245)][i % 3 if False else (i // 3) % 3]; d.ellipse([px - 11, py - 4, px + 11, py + 18], fill=c + (255,), outline=(0, 0, 0, 120)); d.ellipse([px - 6, py, px - 1, py + 5], fill=(255, 255, 255, 220))
    # medias colgando
    for k, (sx, c1) in enumerate([(120, (200, 30, 50)), (270, (30, 130, 80)), (420, (200, 30, 50))]):
        top = y0 + 30; d.rectangle([sx - 4, top - 4, sx + 4, top + 2], fill=(232, 184, 74, 255))
        d.polygon([(sx - 34, top), (sx + 34, top), (sx + 34, top + 100), (sx + 78, top + 140), (sx + 70, top + 178), (sx - 34, top + 134)], fill=c1 + (255,), outline=(0, 0, 0, 160))
        d.rounded_rectangle([sx - 40, top - 8, sx + 40, top + 24], radius=12, fill=(250, 250, 255, 255), outline=(0, 0, 0, 100), width=3)
        d.polygon([(sx + 34, top + 100), (sx + 78, top + 140), (sx + 70, top + 178), (sx + 40, top + 150)], fill=(255, 255, 255, 40))
    # velas + piñas + estatuilla sobre la repisa
    for (cx, hgt) in [(70, 70), (110, 100), (400, 110), (450, 70)]:
        d.rectangle([cx - 11, y0 - 56 - hgt, cx + 11, y0 - 56], fill=(250, 240, 220, 255), outline=(150, 130, 100, 255), width=2); d.ellipse([cx - 4, y0 - 56 - hgt - 20, cx + 4, y0 - 56 - hgt], fill=(255, 190, 60, 255))
    d.polygon([(270, y0 - 56), (252, y0 - 110), (270, y0 - 190), (288, y0 - 110)], fill=(30, 110, 60, 255), outline=(0, 0, 0, 100)); d.polygon([(270, y0 - 190), (278, y0 - 205), (262, y0 - 205)], fill=(240, 200, 70, 255))
    return img

def floor_rug(img):
    d = ImageDraw.Draw(img, 'RGBA'); h = H - FLOOR_Y
    vp = (W * 0.5, FLOOR_Y - 700)
    pn = noise(W, h, 60, 7, 3)
    base = np.zeros((h, W, 3), np.float32) + np.array((122, 80, 50), np.float32) * (0.8 + 0.5 * pn[..., None])
    fl = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)); fd = ImageDraw.Draw(fl, 'RGBA')
    y = 0; bh = 22
    while y < h:                                                   # tablones: filas que crecen con la perspectiva
        k = 1 + y / h * 2.4; bh = 20 * k; ty = y
        fd.line([0, ty, W, ty], fill=(34, 20, 12, 220), width=3)
        for j in range(-8, 28):
            off = (j * 150 + (60 if int(y / 20) % 2 else 0)); xx = W / 2 + (off - W / 2 * 0.0 - 1500) * k * 0.5 + 0; xx = (off - 500) * (0.9 + 0.55 * y / h) + W / 2 - 100
            fd.line([xx, ty, xx + (xx - W / 2) * 0.04, ty + bh], fill=(34, 20, 12, 190), width=3)
        y += bh
    # brillo / reflejo del suelo
    gl = Image.new('RGBA', (W, h), (0, 0, 0, 0)); gd = ImageDraw.Draw(gl)
    for i in range(h): a = int(60 * max(0, 1 - i / (h * 0.9))); gd.line([0, i, W, i], fill=(255, 226, 180, a))
    fl.paste(gl, (0, 0), gl); img.paste(fl, (0, FLOOR_Y))
    d = ImageDraw.Draw(img, 'RGBA')
    # alfombra ovalada con patrón
    cx, cy, rx, ry = 560, 1640, 520, 150
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([cx - rx - 20, cy - ry + 14, cx + rx + 20, cy + ry + 34], fill=(0, 0, 0, 120)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(img, 'RGBA')
    for i, (sc, c) in enumerate([(1.0, (74, 14, 24)), (0.94, (150, 20, 40)), (0.86, (232, 200, 120)), (0.82, (110, 16, 32)), (0.62, (22, 70, 54)), (0.58, (160, 24, 44)), (0.3, (232, 200, 120)), (0.26, (74, 14, 24))]):
        d.ellipse([cx - rx * sc, cy - ry * sc, cx + rx * sc, cy + ry * sc], fill=c + (255,))
    for a in range(0, 360, 15):
        r = math.radians(a); px, py = cx + math.cos(r) * rx * 0.72, cy + math.sin(r) * ry * 0.72; d.polygon([(px, py - 10), (px + 8, py), (px, py + 10), (px - 8, py)], fill=(232, 200, 120, 255))
    for a in range(0, 360, 6):                                      # flecos
        r = math.radians(a); d.line([cx + math.cos(r) * rx, cy + math.sin(r) * ry, cx + math.cos(r) * (rx + 14), cy + math.sin(r) * (ry + 6)], fill=(240, 226, 190, 255), width=2)
    return img

def chandelier(img):
    d = ImageDraw.Draw(img, 'RGBA'); cx = 560; G = (214, 172, 72, 255); GD = (110, 76, 20, 255)
    d.line([cx, 66, cx, 150], fill=G, width=6)
    for y in range(80, 150, 14): d.ellipse([cx - 7, y, cx + 7, y + 14], outline=GD, width=3)
    d.ellipse([cx - 22, 146, cx + 22, 190], fill=G, outline=GD, width=3)
    d.polygon([(cx - 10, 186), (cx + 10, 186), (cx + 16, 280), (cx - 16, 280)], fill=G, outline=GD)
    d.ellipse([cx - 20, 270, cx + 20, 306], fill=G, outline=GD, width=3)
    for side in (-1, 1):
        pts = [(cx + side * (10 + i * 5.5), 214 + (i / 20) ** 2 * 80 + 10 * math.sin(i / 20 * math.pi)) for i in range(0, 41)]
        pts = [(cx + side * t * 190, 214 + 90 * (1 - math.cos(t * math.pi / 2)) * 0.0 + 70 * math.sin(t * math.pi * 0.5) ** 2 * 0.0 + 56 * t * t + 24 * (1 - t)) for t in [i / 30 for i in range(31)]]
        d.line(pts, fill=G, width=7)
        ex, ey = pts[-1]
        for j in range(1, 4):
            bx, by = cx + side * 190 * j / 3, pts[int(30 * j / 3)][1] if j < 3 else ey
            d.rectangle([bx - 8, by - 36, bx + 8, by - 6], fill=(252, 246, 228, 255), outline=(150, 130, 100, 255)); d.ellipse([bx - 11, by - 12, bx + 11, by + 4], fill=G)
            d.ellipse([bx - 6, by - 58, bx + 6, by - 34], fill=(255, 196, 80, 255))
        for i in range(0, 31, 2):
            x, y = pts[i]; ln = 26 + 14 * math.sin(i * 1.3)
            d.line([x, y + 4, x, y + ln], fill=(225, 238, 255, 140), width=2); d.polygon([(x, y + ln), (x + 6, y + ln + 12), (x, y + ln + 28), (x - 6, y + ln + 12)], fill=(225, 238, 255, 200), outline=(255, 255, 255, 230))
    for i in range(8):
        d.line([cx, 300, cx + (i - 3.5) * 8, 330 + abs(i - 3.5) * 6], fill=(225, 238, 255, 150), width=2)
    d.polygon([(cx, 306), (cx + 10, 332), (cx, 372), (cx - 10, 332)], fill=(225, 238, 255, 220), outline=(255, 255, 255, 240))
    gl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(gl)
    for j in (-3, -2, -1, 1, 2, 3):
        gd.ellipse([cx + j * 63 - 50, 230 - 40, cx + j * 63 + 50, 230 + 60], fill=(255, 200, 100, 70))
    img.alpha_composite(gl.filter(ImageFilter.GaussianBlur(24)))
    return img

def lighting(img):
    """sombras ambientales: techo y esquinas, base de paredes, viñeta y piscina de luz cálida del fuego"""
    a = np.asarray(img.convert('RGB'), np.float32)
    yy = np.arange(H)[:, None]; xx = np.arange(W)[None, :]
    ao = (1 - 0.38 * np.clip(1 - yy / 240.0, 0, 1) ** 1.6) * np.ones((1, W))
    ao *= 1 - 0.30 * np.clip((np.abs(xx - W / 2) - 330) / 210.0, 0, 1)
    ao *= 1 - 0.30 * np.clip((yy - 1850) / 70.0, 0, 1)
    a *= ao[..., None]
    fire = np.exp(-(((xx - 270) / 420.0) ** 2 + ((yy - 1220) / 560.0) ** 2))   # luz de chimenea
    a[..., 0] += 62 * fire; a[..., 1] += 26 * fire; a[..., 2] -= 12 * fire
    win = np.exp(-(((xx - 620) / 260.0) ** 2 + ((yy - 560) / 520.0) ** 2))      # luna fría
    a[..., 0] -= 4 * win; a[..., 1] += 6 * win; a[..., 2] += 26 * win
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')

_st = {}
def build():
    if 'img' in _st: return _st['img']
    img = wall().convert('RGBA'); full = Image.new('RGBA', (W, H), (14, 10, 10, 255)); full.paste(img, (0, 0))
    full = window_cut(full); full = fireplace(full); full = decor_static(full); full = floor_rug(full); full = chandelier(full)
    _st['img'] = lighting(full); return _st['img']

def fire_layer(t):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    fx0, fx1, fb = 130, 410, FLOOR_Y - 60
    rs = random.Random(int(t * 12))
    for layer, (col, hh, ww) in enumerate([((190, 40, 10), 440, 200), ((255, 110, 20), 360, 150), ((255, 190, 60), 260, 100), ((255, 245, 190), 150, 52)]):
        for k in range(9):
            cx = (fx0 + fx1) / 2 + (k - 4) * 30 + 14 * math.sin(t * 5 + k * 2.1 + layer)
            h = hh * (0.55 + 0.45 * abs(math.sin(t * 7.3 + k * 1.7 + layer))) * (1 - abs(k - 4) / 9.0)
            sw = 22 * math.sin(t * 6 + k)
            d.polygon([(cx - ww * 0.22, fb), (cx - ww * 0.14 + sw * 0.5, fb - h * 0.5), (cx + sw, fb - h), (cx + ww * 0.14 + sw * 0.5, fb - h * 0.5), (cx + ww * 0.22, fb)], fill=col + (200,))
    L = L.filter(ImageFilter.GaussianBlur(5))
    G = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(G); gi = 0.75 + 0.25 * math.sin(t * 9) * math.sin(t * 5.3)
    gd.ellipse([20, 900, 520, 1500], fill=(255, 140, 40, int(110 * gi)))
    G = G.filter(ImageFilter.GaussianBlur(70)); G.alpha_composite(L)
    d2 = ImageDraw.Draw(G)
    for i in range(10):                                            # chispas
        p = (t * 0.9 + i * 0.37) % 1; x = 200 + 120 * math.sin(i * 3.1 + p * 4) + i * 6; y = fb - 40 - p * 300
        d2.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(255, 210, 100, int(255 * (1 - p))))
    return G

def window_snow(t):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); rs = random.Random(3)
    for i in range(70):
        x0 = 470 + rs.random() * 300; sp = 50 + rs.random() * 90; r = 1.5 + rs.random() * 3
        y = 200 + (rs.random() * 700 + t * sp) % 700; x = x0 + 12 * math.sin(t * 1.5 + i)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 230))
    return L

def frame(t):
    f = build().copy(); f.alpha_composite(window_snow(t)); f.alpha_composite(fire_layer(t)); return f

if __name__ == '__main__':
    frame(0.4).convert('RGB').resize((540, 960)).save('/tmp/claude-0/s/915962965382/scratchpad/room.png')
