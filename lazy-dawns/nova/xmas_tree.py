"""Árbol de Navidad gigante procedural: ramas con agujas, sombras por capas, guirnaldas,
esferas con brillo/reflejo, luces con parpadeo animado, estrella con rayos. render(t) -> RGBA."""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np

W, H = 1100, 1700            # tamaño del árbol (cabe en la sala)
CX = W // 2
TOP, BASE = 150, 1540        # punta y base del follaje
S = 2                         # supersample estático
NT = 11                       # pisos
R = random.Random(7)

def tier_geom():
    g = []
    for k in range(NT):
        f = k / (NT - 1)
        y0 = TOP + (BASE - TOP) * (f ** 0.92) * 0.86
        w = 70 + 430 * (f ** 0.9)
        drop = 150 + 90 * f
        g.append((y0, w, drop))
    return g
GEO = tier_geom()

def shade(base, k):
    return tuple(max(0, min(255, int(c * k))) for c in base)

def bez(p0, p1, p2, n):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1], t) for t in [i / n for i in range(n + 1)]]

def build_static():
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    # tronco
    d.polygon([((CX - 46) * S, (BASE - 60) * S), ((CX + 46) * S, (BASE - 60) * S), ((CX + 58) * S, (BASE + 120) * S), ((CX - 58) * S, (BASE + 120) * S)], fill=(78, 46, 26, 255))
    for i in range(14):
        x = CX - 50 + i * 7.5; d.line([(x * S, (BASE - 40) * S), ((x + R.uniform(-4, 4)) * S, (BASE + 118) * S)], fill=(52, 30, 16, 255), width=3 * S)
    base_cols = [(6, 36, 24), (9, 52, 32), (13, 70, 40), (20, 92, 50), (34, 118, 64)]
    d.polygon([(CX * S, (TOP - 10) * S), ((CX - 300) * S, (BASE + 20) * S), ((CX + 300) * S, (BASE + 20) * S)], fill=(5, 30, 20, 255))
    for k, (y0, w, drop) in enumerate(GEO):
        d.polygon([(CX * S, (y0 - 20) * S), ((CX - w * 0.9) * S, (y0 + drop) * S), ((CX + w * 0.9) * S, (y0 + drop) * S)], fill=(8, 40, 26, 255))
    for k, (y0, w, drop) in enumerate(GEO):
        f = k / (NT - 1)
        for layer in range(5):                      # de atrás (oscuro) a adelante (claro)
            n = int(40 + 44 * f)
            for _ in range(n):
                side = R.choice([-1, 1]); reach = w * R.uniform(0.35, 1.0) * (0.55 + 0.1 * layer)
                sy = y0 + R.uniform(-10, 40) + layer * 10
                ex = CX + side * reach; ey = sy + drop * R.uniform(0.55, 1.0) * (0.7 + 0.12 * layer)
                mx = CX + side * reach * 0.55; my = sy + (ey - sy) * 0.15 - 14
                pts = bez((CX + side * R.uniform(0, 16), sy), (mx, my), (ex, ey), 26)
                col = base_cols[layer]; bright = R.uniform(0.85, 1.12)
                for (x, y, t) in pts:
                    th = max(1.5, 13 * (1 - t) + 2)
                    d.ellipse([(x - th) * S, (y - th * 0.6) * S, (x + th) * S, (y + th * 0.6) * S], fill=shade(col, 0.62 + 0.5 * t) + (255,))
                # agujas
                for (x, y, t), (x2, y2, _) in zip(pts[2:], pts[3:] + [pts[-1]]):
                    ang = math.atan2(y2 - y, x2 - x)
                    for a in (-1, 1):
                        for _j in range(3):
                            la = ang + a * R.uniform(0.5, 1.2); ln = R.uniform(14, 30) * (0.5 + 0.7 * (1 - t) + 0.3)
                            ox = x + R.uniform(-3, 3); oy = y + R.uniform(-3, 3)
                            c = shade(col, bright * (0.8 + 0.5 * t + R.uniform(-0.1, 0.1)))
                            d.line([(ox * S, oy * S), ((ox + math.cos(la) * ln) * S, (oy + math.sin(la) * ln + 4) * S)], fill=c + (255,), width=max(1, int(1.6 * S)))
        # sombra bajo cada piso (profundidad)
    # punta de arriba
    for i in range(40):
        a = R.uniform(-0.6, 0.6) - math.pi / 2; ln = R.uniform(30, 90)
        d.line([(CX * S, (TOP + 20) * S), ((CX + math.cos(a) * ln) * S, (TOP + 20 + math.sin(a) * ln * -1 * -1 + ln * 0.8) * S)], fill=shade((30, 124, 66), R.uniform(0.8, 1.2)) + (255,), width=3 * S)
    # sombra interior por piso: oscurecer debajo de cada piso
    arr = np.array(img).astype(np.float32); a = arr[..., 3:4] / 255.0
    yy = np.arange(H * S)[:, None, None]; xx = np.arange(W * S)[None, :, None]
    shade_map = np.ones((H * S, W * S, 1), np.float32)
    for (y0, w, drop) in GEO:
        edge = (y0 + drop * 0.95) * S
        shade_map *= 1 - 0.0 * (yy > edge)
        band = np.clip(1 - np.abs(yy - edge) / (60 * S), 0, 1) * (yy < edge + 0) * 0.0
    # viñeta lateral: los bordes más oscuros, centro más cálido
    cxn = np.abs(xx - CX * S) / (520 * S)
    arr[..., :3] *= (1.05 - 0.28 * np.clip(cxn, 0, 1) ** 1.5)
    # luz cálida desde dentro
    glow = np.exp(-(((xx - CX * S) / (260 * S)) ** 2 + ((yy - 900 * S) / (700 * S)) ** 2))
    arr[..., 0] += 16 * glow[..., 0]; arr[..., 1] += 10 * glow[..., 0]
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)
    return img

def swag_pts(k, n=None):
    y0, w, drop = GEO[k]; f = k / (NT - 1)
    half = w * 0.92; sag = 70 + 40 * f; yb = y0 + drop * 0.78
    n = n or int(8 + 16 * f)
    pts = []
    for i in range(n + 1):
        u = i / n; x = CX - half + 2 * half * u; y = yb + sag * (1 - (2 * u - 1) ** 2) - sag * 0.1 + 28 * math.sin(u * math.pi * 3 + k)
        pts.append((x, y, u))
    return pts

ORN_COLS = [(214, 30, 52), (240, 196, 64), (60, 150, 255), (230, 80, 170), (230, 230, 245), (70, 205, 160), (255, 130, 40)]
def ornament(img, x, y, r, c):
    s = int(r * 2 + 8); o = Image.new('RGBA', (s * 4, s * 4), (0, 0, 0, 0)); od = ImageDraw.Draw(o); cc = s * 2
    R4 = r * 4 / 2 * 1.0
    for i in range(30, 0, -1):          # degradado esférico
        f = i / 30; rr = R4 * f; ox = -R4 * 0.28 * (1 - f); oy = -R4 * 0.30 * (1 - f)
        col = tuple(int(min(255, ch * (0.45 + 0.75 * (1 - f)))) for ch in c)
        od.ellipse([cc + ox - rr, cc + oy - rr, cc + ox + rr, cc + oy + rr], fill=col + (255,))
    od.ellipse([cc - R4 * 0.46, cc - R4 * 0.62, cc - R4 * 0.12, cc - R4 * 0.30], fill=(255, 255, 255, 235))
    od.arc([cc - R4 * 0.8, cc - R4 * 0.8, cc + R4 * 0.8, cc + R4 * 0.8], 20, 90, fill=(255, 255, 255, 110), width=int(R4 * 0.07))
    od.rectangle([cc - R4 * 0.12, cc - R4 * 1.18, cc + R4 * 0.12, cc - R4 * 0.9], fill=(232, 184, 74, 255))
    od.ellipse([cc - R4 * 0.12, cc - R4 * 1.3, cc + R4 * 0.12, cc - R4 * 1.08], outline=(232, 184, 74, 255), width=int(R4 * 0.05))
    o = o.resize((s, s), Image.LANCZOS); img.alpha_composite(o, (int(x - s / 2), int(y - s / 2 + r * 0.9)))

def build_decor(base):
    img = base.copy(); d = ImageDraw.Draw(img)
    rr = random.Random(11)
    for k in range(1, NT):                                   # guirnaldas doradas
        pts = swag_pts(k, 60)
        for (x, y, _), (x2, y2, _) in zip(pts, pts[1:]):
            d.line([(x, y), (x2, y2)], fill=(232, 184, 74, 255), width=7)
        for i, (x, y, _) in enumerate(pts):
            if i % 2 == 0: d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 238, 170, 255), outline=(150, 100, 20, 255))
    for k in range(2, NT):                                   # esferas colgando de las guirnaldas
        pts = swag_pts(k)
        for i, (x, y, u) in enumerate(pts):
            if False:
                c = rr.choice(ORN_COLS); r = rr.randint(17, 28)
                ornament(img, x, y + 6, r, c)
    # esferas grandes colgadas por todo el árbol (con hilito)
    ORN.clear(); rr2 = random.Random(5)
    for k in range(1, NT):
        y0, w, drop = GEO[k]; f = k / (NT - 1); n = int(3 + 2.4 * k)
        for i in range(n):
            u = (i + rr2.uniform(0.1, 0.9)) / n; side = (u - 0.5) * 2
            x = CX + side * w * 0.86 * rr2.uniform(0.7, 1.0)
            y = y0 + drop * rr2.uniform(0.35, 0.95) + (abs(side) * 20)
            r = int((24 + 22 * f) * rr2.uniform(0.85, 1.15)); c = ORN_COLS[(i + k) % len(ORN_COLS)] if rr2.random() < 0.8 else (232, 184, 74)
            d.line([(x, y - r * 1.25), (x, y - r * 0.9)], fill=(232, 220, 170, 255), width=2) if False else None
            ornament(img, x, y, r, c); ORN.append((x, y + r * 0.9, r))
    return img

ORN = []

def lights(t):
    """capa aditiva de luces; cada bombilla parpadea con su fase."""
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    G = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(G)
    cols = [(255, 214, 90), (255, 90, 120), (90, 200, 255), (130, 255, 160), (255, 150, 60), (200, 130, 255)]
    j = 0
    for k in range(NT):
        pts = swag_pts(k, int(14 + 22 * k / (NT - 1)))
        for i, (x, y, u) in enumerate(pts):
            ph = j * 1.7; j += 1
            on = 0.55 + 0.45 * math.sin(t * 4.18879 + ph) * (0.6 + 0.4 * math.sin(t * 2.0944 + k))
            c = cols[(i + k) % len(cols)]; a = int(255 * on)
            gd.ellipse([x - 22, y - 22, x + 22, y + 22], fill=c + (int(130 * on),))
            d.ellipse([x - 7, y - 7 + 5, x + 7, y + 7 + 5], fill=tuple(min(255, ch + 70) for ch in c) + (a,))
    G = G.filter(ImageFilter.GaussianBlur(14))
    L.alpha_composite(G); L.alpha_composite(G.filter(ImageFilter.GaussianBlur(10)))
    for i, (x, y, r) in enumerate(ORN):                       # destellos que brillan en las esferas
        v = max(0, math.sin(t * 2.0944 + i * 2.1)) ** 24
        if v > 0.05:
            gx, gy = x - r * 0.35, y - r * 0.55; ln = r * (0.5 + 0.8 * v); a = int(255 * v)
            d.line([(gx - ln, gy), (gx + ln, gy)], fill=(255, 255, 255, a), width=3); d.line([(gx, gy - ln), (gx, gy + ln)], fill=(255, 255, 255, a), width=3)
            d.ellipse([gx - 5, gy - 5, gx + 5, gy + 5], fill=(255, 255, 255, a))
    return L

def star_topper(t):
    S2 = Image.new('RGBA', (500, 500), (0, 0, 0, 0)); d = ImageDraw.Draw(S2); c = 250
    pulse = 0.85 + 0.15 * math.sin(t * 4.18879)
    g = Image.new('RGBA', (500, 500), (0, 0, 0, 0)); gd = ImageDraw.Draw(g); gd.ellipse([c - 170 * pulse, c - 170 * pulse, c + 170 * pulse, c + 170 * pulse], fill=(255, 226, 120, 150))
    S2.alpha_composite(g.filter(ImageFilter.GaussianBlur(50)))
    for i in range(8):                                        # rayos
        a = i * math.pi / 4; ln = (230 if i % 2 == 0 else 150) * pulse
        d.polygon([(c + math.cos(a) * 12, c + math.sin(a) * 12), (c + math.cos(a + 0.07) * ln, c + math.sin(a + 0.07) * ln), (c + math.cos(a - 0.07) * ln, c + math.sin(a - 0.07) * ln)], fill=(255, 244, 190, 55))
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5; r = 82 if i % 2 == 0 else 36; pts.append((c + math.cos(a) * r, c + math.sin(a) * r))
    d.polygon(pts, fill=(255, 216, 80, 255), outline=(150, 100, 10, 255))
    d.polygon([(c, c), pts[0], pts[1]], fill=(255, 245, 190, 255)); d.polygon([(c, c), pts[2], pts[3]], fill=(255, 238, 150, 255))
    d.line(pts + [pts[0]], fill=(255, 255, 255, 220), width=3)
    return S2

def gifts():
    g = Image.new('RGBA', (W + 400, 260), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    boxes = [(90, 60, 170, 150, (200, 30, 50), (240, 196, 64)), (270, 100, 150, 110, (40, 120, 220), (240, 240, 250)), (440, 40, 190, 170, (30, 150, 90), (230, 60, 80)), (660, 90, 160, 120, (235, 200, 70), (200, 30, 50)), (850, 60, 150, 150, (150, 60, 190), (255, 230, 150)), (1050, 110, 150, 100, (220, 80, 150), (255, 255, 255))]
    for (x, y, w, h, c, rb) in boxes:
        d.rectangle([x, y + 60, x + w, y + 60 + h], fill=c, outline=(20, 10, 10), width=4)
        d.rectangle([x, y + 60, x + w, y + 60 + 22], fill=tuple(int(v * 0.75) for v in c))
        d.rectangle([x + w / 2 - 12, y + 60, x + w / 2 + 12, y + 60 + h], fill=rb); d.rectangle([x, y + 60 + h / 2 - 12, x + w, y + 60 + h / 2 + 12], fill=rb)
        d.ellipse([x + w / 2 - 38, y + 22, x + w / 2 - 2, y + 66], outline=rb, width=9); d.ellipse([x + w / 2 + 2, y + 22, x + w / 2 + 38, y + 66], outline=rb, width=9)
    return g

_cache = {}
def render(t, with_gifts=True):
    if 'base' not in _cache:
        _cache['base'] = build_decor(build_static())
    out = Image.new('RGBA', (W, H + 280), (0, 0, 0, 0)); out.alpha_composite(_cache['base'], (0, 0))
    out.alpha_composite(lights(t), (0, 0))
    st = star_topper(t); out.alpha_composite(st, (CX - 250, TOP - 90 - 250 + 160 - 80 + 80)) if False else out.alpha_composite(st, (CX - 250, TOP - 250 + 40))
    if with_gifts: out.alpha_composite(gifts().crop((100, 0, 100 + W, 260)), (0, H - 40))
    return out

if __name__ == '__main__':
    import sys
    bg = Image.new('RGBA', (W, H + 280), (20, 14, 40, 255))
    for i, t in enumerate([0.0, 0.5]):
        f = bg.copy(); f.alpha_composite(render(t)); f.convert('RGB').resize((550, 990)).save(f'/tmp/claude-0/s/915962965382/scratchpad/tree{i}.png')
