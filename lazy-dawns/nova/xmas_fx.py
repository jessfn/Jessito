"""Efectos y utilería del especial: título animado, nieve, destellos, escalera, regalo, foto, estrella, textos."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
W, H = 1080, 1920
FONT = '/home/user/Jessito/assets/fonts/Anton-Regular.ttf'
def F(sz): return ImageFont.truetype(FONT, sz)
def lay(w=W, h=H): return Image.new('RGBA', (w, h), (0, 0, 0, 0))
def ease(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def outb(u):
    u = max(0.0, min(1.0, u)); c1 = 1.70158; c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2
def blur(im, r): return im.filter(ImageFilter.GaussianBlur(r))
def put(base, im, cx, cy, sc=1.0, op=1.0, rot=0):
    if sc <= 0.01 or op <= 0: return
    if abs(sc - 1) > 0.004: im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
    if rot: im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    if op < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * op)))
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2))) if (cx - im.width / 2 > -im.width and cy - im.height / 2 > -im.height) else None
GOLD1, GOLD2 = (255, 240, 170), (214, 150, 40)
# ---------- texto dorado con degradado ----------
_tc = {}
def gold_text(txt, size, stroke=10, grad=(GOLD1, GOLD2), glow=True):
    key = (txt, size, stroke)
    if key in _tc: return _tc[key]
    f = F(size); tmp = Image.new('L', (10, 10)); dd = ImageDraw.Draw(tmp); tw = int(dd.textlength(txt, font=f)) + stroke * 4 + 60; th = int(size * 1.35) + stroke * 4 + 60
    m = Image.new('L', (tw, th), 0); ImageDraw.Draw(m).text((tw // 2, th // 2), txt, font=f, fill=255, anchor='mm')
    out = lay(tw, th); g = np.zeros((th, tw, 4), np.uint8); ys = np.linspace(0, 1, th)[:, None]
    for c in range(3): g[..., c] = (grad[0][c] * (1 - ys) + grad[1][c] * ys).astype(np.uint8)
    g[..., 3] = 255; fill = Image.fromarray(g); fill.putalpha(m)
    st = Image.new('L', (tw, th), 0); ImageDraw.Draw(st).text((tw // 2, th // 2), txt, font=f, fill=255, anchor='mm', stroke_width=stroke, stroke_fill=255)
    ol = lay(tw, th); ol.paste(Image.new('RGBA', (tw, th), (70, 24, 10, 255)), (0, 0), st)
    if glow:
        gl = Image.new('RGBA', (tw, th), (255, 200, 90, 0)); gl.putalpha(blur(st, 18).point(lambda v: int(v * .75))); out.alpha_composite(gl)
    out.alpha_composite(ol); out.alpha_composite(fill); _tc[key] = out; return out
def snow_sprite(r, soft):
    s = int(r * 2 + 8); im = lay(s, s); d = ImageDraw.Draw(im); d.ellipse([4, 4, s - 4, s - 4], fill=(255, 255, 255, 235))
    return blur(im, soft) if soft else im
_sn = {}
def snow(t, n=120, speed=1.0, seed=3, big=0.25, wind=18, alpha=1.0):
    L = lay(); rs = random.Random(seed)
    for i in range(n):
        near = rs.random() < big; r = rs.uniform(7, 14) if near else rs.uniform(1.6, 4.2); sp = (rs.uniform(150, 260) if near else rs.uniform(60, 140)) * speed
        x0 = rs.random() * (W + 200) - 100; y = (rs.random() * (H + 200) + t * sp) % (H + 200) - 100; x = x0 + wind * math.sin(t * rs.uniform(0.6, 1.4) + i) + t * wind * 0.3 * speed
        x = (x + 100) % (W + 200) - 100; key = (int(r), near)
        if key not in _sn: _sn[key] = snow_sprite(r, 3 if near else 0)
        sp_ = _sn[key]
        if alpha < 1: sp_ = sp_.copy(); sp_.putalpha(sp_.split()[3].point(lambda v: int(v * alpha)))
        L.alpha_composite(sp_, (int(x - sp_.width / 2), int(y - sp_.height / 2))) if -sp_.width < x < W and -sp_.height < y < H else None
    return L
def sparkle(d, x, y, r, a, col=(255, 240, 190)):
    if a <= 0: return
    d.line([(x - r, y), (x + r, y)], fill=col + (int(a),), width=max(2, int(r / 6))); d.line([(x, y - r), (x, y + r)], fill=col + (int(a),), width=max(2, int(r / 6)))
    d.line([(x - r * .55, y - r * .55), (x + r * .55, y + r * .55)], fill=col + (int(a * .6),), width=2); d.line([(x - r * .55, y + r * .55), (x + r * .55, y - r * .55)], fill=col + (int(a * .6),), width=2)
    d.ellipse([x - r * .22, y - r * .22, x + r * .22, y + r * .22], fill=(255, 255, 255, int(a)))
def sparks(t, t0, n=40, cx=540, cy=960, spread=520, life=1.6, seed=1, col=(255, 224, 140), g=260):
    L = lay(); d = ImageDraw.Draw(L); u = t - t0
    if u < 0 or u > life: return L
    rs = random.Random(seed)
    for i in range(n):
        a = rs.uniform(0, 2 * math.pi); v = rs.uniform(0.25, 1.0) * spread; x = cx + math.cos(a) * v * (1 - math.exp(-u * 3)) / 1.0; y = cy + math.sin(a) * v * (1 - math.exp(-u * 3)) + 0.5 * g * u * u * 0.3
        fade = max(0, 1 - u / life); r = rs.uniform(5, 15) * (0.6 + 0.4 * fade)
        sparkle(d, x, y, r, 255 * fade * (0.6 + 0.4 * math.sin(u * 18 + i)), col)
    return L
# ---------- Título: logo pequeño + ESPECIAL NAVIDEÑO ----------
_logo = None
def logo():
    global _logo
    if _logo is None:
        im = Image.open('../logo_lazydawns_euphoria.png').convert('RGBA'); _logo = im.resize((340, int(im.height * 340 / im.width)), Image.LANCZOS)
    return _logo
def title_card(t, t0):
    """t0 = inicio. Se ve de t0 a t0+7.0; sale hacia t0+6.4."""
    L = lay(); u = t - t0
    if u < 0 or u > 7.2: return L
    out = 1 - ease((u - 6.2) / 0.9); cx, cy = 540, 1060
    # velo oscuro suave detrás para legibilidad
    v = lay(); vd = ImageDraw.Draw(v); vd.ellipse([-200, cy - 520, W + 200, cy + 520], fill=(4, 6, 20, int(150 * ease(u / 0.8) * out))); L.alpha_composite(blur(v, 90))
    # líneas doradas que se expanden
    d = ImageDraw.Draw(L); lw = int(300 * ease((u - 0.5) / 0.9)) * out
    for dy, w in ((cy - 175, 3), (cy + 175, 3)):
        if lw > 1: d.line([(cx - lw * 1.4, dy), (cx + lw * 1.4, dy)], fill=(255, 226, 140, int(230 * out)), width=w); sparkle(d, cx - lw * 1.4, dy, 14, 220 * out); sparkle(d, cx + lw * 1.4, dy, 14, 220 * out)
    # logo
    lp = outb((u - 0.15) / 0.8); lg = logo()
    if lp > 0: put(L, lg, cx, cy - 300 + 12 * math.sin(u * 2.2), lp * (1 + 0.02 * math.sin(u * 3)), min(1, lp) * out)
    # texto por letras
    for row, (txt, size, y0, d0) in enumerate((('ESPECIAL', 150, cy - 90, 0.9), ('NAVIDEÑO', 150, cy + 80, 1.35))):
        f = F(size); dd = ImageDraw.Draw(L); tot = dd.textlength(txt, font=f) + 8 * (len(txt) - 1); x = cx - tot / 2
        for i, ch in enumerate(txt):
            cw = dd.textlength(ch, font=f); lt = u - d0 - i * 0.055; p = ease(lt / 0.45)
            if p > 0:
                gi = gold_text(ch, size, 8); yy = y0 + (1 - outb(lt / 0.55)) * 90; sc = 1 + (1 - p) * 0.35
                put(L, gi, x + cw / 2, yy, sc, p * out)
            x += cw + 8
    # barrido de luz sobre el texto
    sw = (u - 2.3) / 1.0
    if 0 <= sw <= 1:
        s = lay(); sd = ImageDraw.Draw(s); px = -200 + sw * (W + 400); sd.polygon([(px, cy - 200), (px + 70, cy - 200), (px - 60, cy + 260), (px - 130, cy + 260)], fill=(255, 255, 255, 140)); L.alpha_composite(Image.composite(blur(s, 6), lay(), L.split()[3].point(lambda v: 255 if v > 40 else 0)))
    # destellos y copos
    rs = random.Random(4); d = ImageDraw.Draw(L)
    for i in range(18):
        x = rs.uniform(120, 960); y = cy + rs.uniform(-330, 330); ph = rs.uniform(0, 6.28); a = max(0, math.sin(u * 3 + ph)) ** 3 * 255 * ease((u - 0.8) / 0.5) * out
        sparkle(d, x, y, rs.uniform(10, 26), a)
    return L
def merry(t, t0):
    """FELIZ NAVIDAD final"""
    L = lay(); u = t - t0
    if u < 0: return L
    p = ease(u / 1.4); cy = 900
    if p <= 0: return L
    for row, (txt, size, y0) in enumerate((('FELIZ', 210, cy - 140), ('NAVIDAD', 210, cy + 130))):
        im = gold_text(txt, size, 12); put(L, im, 540, y0 + (1 - p) * 40 + 6 * math.sin(u * 1.5 + row), 1 + (1 - p) * 0.15, p)
    d = ImageDraw.Draw(L); rs = random.Random(11)
    for i in range(26):
        x = rs.uniform(100, 980); y = cy + rs.uniform(-300, 300); a = max(0, math.sin(u * 2.6 + i)) ** 3 * 255 * p; sparkle(d, x, y, rs.uniform(10, 30), a)
    return L
# ---------- Subtítulos pequeños "Neón" ----------
FN, FS = F(28), F(44)
def words_at(DATA, t, ids=None):
    for L in DATA['lines']:
        if ids and L['id'] not in ids: continue
        if L['start'] - 0.05 <= t <= L['end'] + 0.25 and L['words']:
            ws = L['words']; chunks = [ws[i:i + 4] for i in range(0, len(ws), 4)]; cur = None
            for c in chunks:
                if t >= c[0][1] - 0.05: cur = c
            return L, cur
    return None, None
def subbox(base, DATA, t, WHO, skip=()):
    L, ch = words_at(DATA, t)
    if L and L['id'] in skip: L, ch = None, None
    if not ch: return base
    nm, col = WHO.get(L['who'], ('', (255, 255, 255)))
    if L['id'] == 'c0': nm, col = 'TODOS', (255, 224, 120)
    k = min(ease((t - L['start']) / 0.2), 1) if t < L['start'] + 0.3 else 1
    if t > L['end']: k = max(0, 1 - (t - L['end']) / 0.25)
    if k <= 0: return base
    d0 = ImageDraw.Draw(base); txt = ' '.join(w[0] for w in ch); f = FS
    while d0.textlength(txt, font=f) > 700: f = ImageFont.truetype(FONT, f.size - 3)
    bw = int(d0.textlength(txt, font=f)) + 80; yo = int((1 - k) * 26); box = (540 - bw // 2, 1500 + yo, 540 + bw // 2, 1608 + yo)
    m = Image.new('L', base.size, 0); ImageDraw.Draw(m).rounded_rectangle(box, 26, fill=int(255 * k))
    base.paste(base.filter(ImageFilter.GaussianBlur(14)), (0, 0), m)
    g = lay(); ImageDraw.Draw(g).rounded_rectangle(box, 26, outline=col + (int(255 * k),), width=6); base.alpha_composite(blur(g, 8))
    base.alpha_composite(Image.composite(Image.new('RGBA', base.size, (14, 8, 34, int(175 * k))), lay(), m))
    d = ImageDraw.Draw(base); d.rounded_rectangle(box, 26, outline=col + (int(255 * k),), width=4)
    tw = int(d.textlength(nm, font=FN)) + 48; tab = (box[0] + 28, box[1] - 44, box[0] + 28 + tw, box[1] + 3); d.rounded_rectangle(tab, 16, fill=col + (int(255 * k),)); d.text(((tab[0] + tab[2]) / 2, tab[1] + 24), nm, font=FN, fill=(14, 8, 34), anchor='mm')
    x = 540 - d0.textlength(txt, font=f) / 2
    for w in ch:
        on = w[1] - 0.03 <= t <= w[2] + 0.1; d.text((x, (box[1] + box[3]) / 2 + 4), w[0], font=f, fill=(255, 226, 130) if on else (255, 255, 255), anchor='lm'); x += d.textlength(w[0] + ' ', font=f)
    return base
# ---------- Utilería ----------
def ladder_img(h=640):
    w = 300; im = lay(w, h); d = ImageDraw.Draw(im)
    for xx in (40, w - 40):
        d.rectangle([xx - 11, 0, xx + 11, h], fill=(138, 94, 52, 255), outline=(52, 30, 16, 255), width=4); d.line([xx - 4, 6, xx - 4, h - 6], fill=(190, 140, 90, 255), width=3)
    for i in range(1, 9):
        y = i * h / 9; d.rectangle([40, y - 9, w - 40, y + 9], fill=(170, 118, 66, 255), outline=(52, 30, 16, 255), width=4); d.line([46, y - 3, w - 46, y - 3], fill=(214, 160, 100, 255), width=2)
    return im
def gift_imgs():
    w, h = 330, 250; box = lay(w, h + 40); d = ImageDraw.Draw(box)
    d.rounded_rectangle([10, 60, w - 10, h + 30], 10, fill=(190, 24, 48, 255), outline=(60, 8, 16, 255), width=6)
    for xx in range(24, w - 24, 22): d.line([xx, 70, xx - 6, h + 22], fill=(220, 50, 76, 255), width=4)
    d.rectangle([w // 2 - 24, 60, w // 2 + 24, h + 30], fill=(240, 196, 64, 255), outline=(110, 76, 10, 255), width=4); d.line([w // 2 - 8, 66, w // 2 - 8, h + 24], fill=(255, 238, 150, 255), width=5)
    d.polygon([(14, 150), (w - 14, 150), (w - 14, 176), (14, 176)], fill=(0, 0, 0, 40)); d.rectangle([14, 140, w - 14, 166], fill=(240, 196, 64, 255), outline=(110, 76, 10, 255), width=4)
    lid = lay(w + 30, 90); ld = ImageDraw.Draw(lid); ld.rounded_rectangle([6, 30, w + 24, 84], 10, fill=(214, 34, 60, 255), outline=(60, 8, 16, 255), width=6); ld.rectangle([w // 2 - 24 + 15, 30, w // 2 + 24 + 15, 84], fill=(240, 196, 64, 255), outline=(110, 76, 10, 255), width=4)
    ld.ellipse([w // 2 - 60 + 15, 0, w // 2 + 15, 50], outline=(240, 196, 64, 255), width=12); ld.ellipse([w // 2 + 15, 0, w // 2 + 75 + 15, 50], outline=(240, 196, 64, 255), width=12); ld.ellipse([w // 2 + 15 - 14, 22, w // 2 + 15 + 14, 50], fill=(255, 220, 100, 255), outline=(110, 76, 10, 255), width=3)
    return box, lid
def photo_img():
    g = Image.open('Reparto_Navidad.png').convert('RGB'); g = g.resize((1000, 625), Image.LANCZOS)
    a = np.asarray(g, np.float32); a[..., 0] *= 1.06; a[..., 2] *= 0.9; a = (a - 128) * 1.05 + 128 + 6; g = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    fr = lay(1060, 800); d = ImageDraw.Draw(fr); d.rectangle([0, 0, 1059, 799], fill=(250, 246, 236, 255), outline=(180, 170, 150, 255), width=4); fr.paste(g, (30, 30))
    d.text((530, 725), 'Navidad · todos juntos', font=F(48), fill=(120, 100, 90, 255), anchor='mm')
    return fr
def star_prop(sz=170):
    s = lay(sz * 3, sz * 3); d = ImageDraw.Draw(s); c = sz * 1.5; pts = []
    for i in range(10): a = -math.pi / 2 + i * math.pi / 5; r = sz / 2 if i % 2 == 0 else sz / 5.2; pts.append((c + math.cos(a) * r, c + math.sin(a) * r))
    g = lay(sz * 3, sz * 3); ImageDraw.Draw(g).ellipse([c - sz, c - sz, c + sz, c + sz], fill=(255, 226, 120, 170)); s.alpha_composite(blur(g, sz / 3))
    d.polygon(pts, fill=(255, 214, 80, 255), outline=(150, 100, 10, 255)); d.polygon([(c, c), pts[0], pts[1]], fill=(255, 246, 190, 255)); d.polygon([(c, c), pts[2], pts[3]], fill=(255, 238, 150, 255)); d.line(pts + [pts[0]], fill=(255, 255, 255, 230), width=4)
    return s
