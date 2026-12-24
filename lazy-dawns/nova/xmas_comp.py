import sys, json, math, subprocess, random, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import xmas_fx as FX, xmas_assets as AS, xmas_room as RM
from xmas_fx import lay, ease, outb, blur, put, sparkle, sparks
W, H, FPS = 1080, 1920, 60; B = '../build/xmas/'
DATA = json.load(open('../audio_xmas/lines.json')); TOT = DATA['total']
TR = json.load(open(B + 'tracks.json')); PL = json.load(open(B + 'place.json')); BODY = json.load(open(B + 'body.json')); NF = len(TR)
BY = {l['id']: l for l in DATA['lines']}; S = lambda i: BY[i]['start']; E = lambda i: BY[i]['end']
WHO = {'K': ('LAZY', (255, 200, 90)), 'M': ('MARI', (80, 220, 255)), 'SU': ('SUE', (255, 150, 220)), 'NO': ('NONI', (190, 150, 255)), 'Y': ('WILL', (120, 255, 170)), 'X': ('DUSTIN', (255, 160, 110)), 'HA': ('HANNA', (255, 90, 110)), 'SA': ('SANTA', (255, 80, 80))}
CHAR = {'K': 'l', 'M': 'm', 'SU': 's', 'NO': 'n', 'Y': 'w', 'X': 'x', 'HA': 'a'}
# ---------------- caches ----------------
_spr = {}
def spr(key):
    if key in _spr: return _spr[key]
    if len(_spr) > 140: _spr.pop(next(iter(_spr)))
    p = B + f'spr/{key}.png'
    if not os.path.exists(p): return lay(700, 1759)
    im = Image.open(p).convert('RGBA'); _spr[key] = im; return im
SHADOW = None
def shadow_img():
    global SHADOW
    if SHADOW is None:
        s = lay(500, 120); ImageDraw.Draw(s).ellipse([30, 30, 470, 92], fill=(0, 0, 0, 150)); SHADOW = blur(s, 16)
    return SHADOW
TREE = {}
def tree_assets():
    if not TREE:
        O = B + 'loops/'; TREE['base'] = Image.open(O + 'base.png').convert('RGBA')
        TREE['lights'] = [Image.open(O + f'lights_{i:02d}.png').convert('RGBA') for i in range(60)]; TREE['star'] = [Image.open(O + f'star_{i:02d}.png').convert('RGBA') for i in range(60)]
    return TREE
FIRE = []
def fire_loop():
    if not FIRE:
        for i in range(45): FIRE.append(RM.fire_layer(i / 15.0))
    return FIRE
STATIC_BG = None
def room_bg(t):
    global STATIC_BG
    if STATIC_BG is None: STATIC_BG = RM.build()
    f = STATIC_BG.copy(); f.alpha_composite(RM.window_snow(t * (0.15 if 119.4 < t < 124.8 else 1.0))); f.alpha_composite(fire_loop()[int(t * 15) % 45]); return f
# ---------------- cámara ----------------
def clampcam(z, cx, cy): return z, min(max(cx, 540 / z), 1080 - 540 / z), min(max(cy, 960 / z), 1920 - 960 / z)
def build_cam():
    K = []
    spk_x = {}
    for L in DATA['lines']:
        k = CHAR.get(L['who'])
        if L['start'] < 19.4: continue
        if L['id'] in ('c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c0'): continue
        if k:
            f = min(NF - 1, int((L['start'] + 0.3) * FPS)); x = PL[f][k]['x']; z = 1.55
            K.append((L['start'] - 0.3, z, x, 1260)); K.append((L['end'] + 0.1, z + 0.07, x + 6, 1250))
        elif L['who'] == 'SA':
            K.append((L['start'] - 0.2, 1.04, 540, 1050)); K.append((L['end'] + 0.1, 1.14, 600, 1120))
    MAN = [(19.0, 26.4, [(19.0, 1.0, 540, 960), (19.9, 1.28, 300, 1210), (26.3, 1.38, 260, 1230)]),
           (63.7, 69.0, [(63.7, 1.15, 800, 1330), (64.0, 1.2, 850, 1330), (68.4, 1.3, 860, 1300), (68.95, 1.25, 900, 1500)]),
           (69.0, 75.7, [(69.0, 1.35, 400, 1380), (72.5, 1.5, 380, 1300), (75.6, 1.3, 400, 1400)]),
           (75.7, 80.3, [(75.8, 1.2, 760, 1330), (79.0, 1.25, 820, 1250), (80.0, 1.2, 860, 1450)]),
           (80.3, 86.6, [(80.3, 1.1, 700, 1250), (86.2, 1.0, 540, 1000)]),
           (86.6, 105.0, [(86.6, 1.05, 540, 1200), (88.2, 1.15, 600, 1400), (93.0, 1.5, 620, 1560), (96.2, 1.9, 620, 1650), (97.6, 2.0, 620, 1650), (99.0, 1.0, 540, 1000), (104.6, 1.0, 540, 1000)]),
           (105.0, 108.7, [(105.0, 1.95, 284, 1200), (108.2, 2.05, 284, 1190)]),
           (108.7, 115.7, [(108.8, 1.7, 410, 1260), (110.4, 1.75, 410, 1250), (110.8, 1.3, 540, 1250), (115.0, 1.0, 540, 1000)]),
           (115.7, 125.5, [(115.7, 1.15, 640, 1150), (119.0, 1.2, 800, 700), (119.4, 1.15, 820, 640), (124.0, 1.1, 820, 660), (125.3, 1.9, 540, 1210)]),
           (128.0, 132.0, [(128.1, 1.95, 440, 1200), (131.0, 2.0, 440, 1190), (131.9, 1.0, 540, 1000)]),
           (132.0, 135.0, [(132.0, 1.0, 540, 1000), (133.8, 1.08, 540, 1100), (134.2, 1.5, 560, 1260)]),
           (135.0, 156.0, [(135.0, 1.5, 560, 1260), (139.0, 1.75, 560, 1250), (140.5, 1.75, 560, 1250), (145.5, 1.25, 560, 1200), (148.2, 1.2, 560, 1180), (155.0, 1.0, 540, 1000)]),
           (156.0, 200.0, [(156.0, 1.0, 540, 1000), (163.0, 1.0, 540, 960), (200, 1.0, 540, 960)])]
    for a, b, ks in MAN: K = [k for k in K if not (a - 0.4 <= k[0] <= b)]; K += ks
    K.sort(key=lambda k: k[0]); return K
CAMK = build_cam()
SHAKES = [(68.6, 1.0, 22), (75.0, 0.5, 14), (79.7, 1.2, 26), (80.3, 0.8, 16), (119.0, 1.2, 20), (132.3, 0.8, 14)]
def cam(t):
    ks = CAMK
    if t <= ks[0][0]: z, cx, cy = ks[0][1:]
    else:
        z, cx, cy = ks[-1][1:]
        for a, b in zip(ks, ks[1:]):
            if a[0] <= t < b[0]:
                u = ease((t - a[0]) / max(1e-6, b[0] - a[0])); z, cx, cy = (a[j] + (b[j] - a[j]) * u for j in (1, 2, 3)); break
    cx += 5 * math.sin(t * 0.63) + 2 * math.sin(t * 1.9); cy += 4 * math.sin(t * 0.51 + 1)
    sx = sy = 0
    for (te, amp, hz) in SHAKES:
        u = t - te
        if 0 <= u < 0.9: dec = math.exp(-u * 5.5) * amp; sx += 16 * dec * math.sin(u * hz * 6.28); sy += 12 * dec * math.cos(u * hz * 5.1)
    z, cx, cy = clampcam(z, cx, cy); return z, cx + sx, cy + sy
def blit(dst, im, wx0, wy0, zl, cxl, cyl, rs=Image.BILINEAR):
    x0 = (wx0 - cxl) * zl + 540; y0 = (wy0 - cyl) * zl + 960; w, h = im.width * zl, im.height * zl
    vx0, vy0, vx1, vy1 = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if vx1 <= vx0 or vy1 <= vy0: return
    sx0, sy0 = int((vx0 - x0) / zl), int((vy0 - y0) / zl); sx1, sy1 = min(im.width, math.ceil((vx1 - x0) / zl)), min(im.height, math.ceil((vy1 - y0) / zl))
    if sx1 <= sx0 or sy1 <= sy0: return
    c = im.crop((sx0, sy0, sx1, sy1)); sz = (max(1, round((sx1 - sx0) * zl)), max(1, round((sy1 - sy0) * zl))); r = c.resize(sz, rs) if abs(zl - 1) > 0.002 else c
    dx, dy = round(sx0 * zl + x0), round(sy0 * zl + y0); dst.alpha_composite(r, (max(0, dx), max(0, dy)), (max(0, -dx), max(0, -dy)))
def to_screen(wx, wy, z, cx, cy): return (wx - cx) * z + 540, (wy - cy) * z + 960
def rot_about(im, ax, ay, ang):
    th = math.radians(ang); c, s_ = math.cos(th), math.sin(th); r = im.rotate(ang, expand=True, resample=Image.BILINEAR)
    vx, vy = ax - im.width / 2, ay - im.height / 2
    return r, r.width / 2 + vx * c + vy * s_, r.height / 2 - vx * s_ + vy * c
# ---------------- personajes ----------------
def put_char(dst, k, f, z, cx, cy):
    p = PL[f][k]; key = TR[f][k]; im = spr(key); sc = p['sc'] * z; dxb, br = BODY[f][k]
    sw, sh = int(im.width * sc), int(im.height * sc * br)
    im2 = im.resize((max(1, sw), max(1, sh)), Image.BILINEAR)
    ax, ay = im2.width * 0.5, im2.height * (1703.9 / 1759.0)
    sx, sy = to_screen(p['x'] + dxb, p['y'], z, cx, cy)
    if abs(p['rot']) > 0.2:
        im2, ax, ay = rot_about(im2, ax, ay, p['rot'])
    # sombra de contacto
    ssz = shadow_img(); k2 = sc * 1.0; sh_ = ssz.resize((int(ssz.width * k2 * 0.62), int(ssz.height * k2 * 0.5)), Image.BILINEAR)
    lift = max(0, 1740 - 0) if False else 0
    dst.alpha_composite(sh_, (int(sx - sh_.width / 2), int(to_screen(0, 1745 if p['y'] < 1700 else p['y'] + 4, z, cx, cy)[1] - sh_.height / 2))) if (-sh_.width < sx < W + sh_.width) else None
    dx, dy = int(sx - ax), int(sy - ay)
    if dx > W or dy > H or dx + im2.width < 0 or dy + im2.height < 0: return
    dst.alpha_composite(im2, (max(0, dx), max(0, dy)), (max(0, -dx), max(0, -dy)))
# ---------------- utilería ----------------
LADDER = FX.ladder_img(); GBOX, GLID = FX.gift_imgs(); PHOTO = FX.photo_img(); STARP = FX.star_prop()
GIFT_AT = (620, 1840)
def put_world(dst, im, wx, wy, z, cx, cy, sc=1.0, rot=0, anchor=(0.5, 1.0), op=1.0):
    sx, sy = to_screen(wx, wy, z, cx, cy); k = sc * z; im2 = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.BILINEAR)
    ax, ay = im2.width * anchor[0], im2.height * anchor[1]
    if rot:
        im2, ax, ay = rot_about(im2, ax, ay, rot)
    if op < 1: im2 = im2.copy(); im2.putalpha(im2.split()[3].point(lambda v: int(v * op)))
    dx, dy = int(sx - ax), int(sy - ay)
    if dx > W or dy > H or dx + im2.width < 0 or dy + im2.height < 0: return
    dst.alpha_composite(im2, (max(0, dx), max(0, dy)), (max(0, -dx), max(0, -dy)))
def ladder_state(t):
    """(visible, x, rot) rot en grados alrededor de la base"""
    if t < 63.4 or t > 86.6: return None
    x = 835; rot = 6 + 0 * t; wob = 0
    if 67.0 < t < 68.9: wob = 2.5 * math.sin(t * 14) * ease((t - 67.0) / 0.8)
    if 77.2 < t < 79.5: wob = 4.5 * math.sin(t * 13) * ease((t - 77.2) / 1.0)
    rot = 4 + wob
    if t >= 79.5: rot = 4 + 86 * ease((t - 79.5) / 0.55) ** 1.6
    op = 1 - ease((t - 85.6) / 0.9) if t > 85.6 else (ease((t - 63.4) / 0.4))
    return x, -rot, op
def gift_state(t):
    if t < 86.9: return None
    drop = (t - 86.9) / 0.7; 
    if drop < 1: yoff = -1100 * (1 - drop) ** 2 * (1 if drop > 0 else 0)
    else:
        yb = t - 87.6; yoff = -44 * abs(math.sin(yb * 7)) * math.exp(-yb * 3.2) if yb < 1.6 else 0
    return yoff
def tree_layer(t, lightlvl, starvis, shake=0):
    A = tree_assets(); im = A['base'].copy(); idx = int(t * 20) % 60; L = A['lights'][idx]
    if lightlvl < 0.99:
        L = L.copy(); L.putalpha(L.split()[3].point(lambda v: int(v * lightlvl)))
    im.alpha_composite(L)
    if starvis > 0:
        s = A['star'][idx]
        if starvis < 0.99: s = s.copy(); s.putalpha(s.split()[3].point(lambda v: int(v * starvis)))
        im.alpha_composite(s, (240, 160))
    return im
TX0, TY0 = 360, 154            # esquina sup-izq del árbol en mundo
STAR_TOP = (800, 514)
def room_frame(t, f):
    f = min(f, NF - 1); z, cx, cy = cam(t)
    bgf = room_bg(t); dz = 0.92; zl = 1 + (z - 1) * dz; cxl = 540 + (cx - 540) * dz; cyl = 960 + (cy - 960) * dz
    out = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    src = bgf
    if z > 1.28: pass
    blit(out, src, 0, 0, zl, cxl, cyl, Image.BILINEAR)
    if z > 1.3:
        sm = out.filter(ImageFilter.GaussianBlur(1.6 + (z - 1.3) * 1.2)); out = sm
    # árbol
    ll = 0.8 if t < 119.0 else 0.8 + 0.2 * ease((t - 119.0) / 1.2)
    sv = 0.0 if t < 119.0 else ease((t - 119.0) / 0.5)
    tl = tree_layer(t, ll, sv)
    shake = 0
    if 79.7 < t < 86.4: shake = 1.2 * math.sin(t * 13) * math.exp(-(t - 79.7) * 0.4)
    if shake:
        pad = lay(tl.width + 200, tl.height + 100); pad.alpha_composite(tl, (100, 100)); tl2 = pad.rotate(shake, center=(100 + tl.width / 2, 100 + 1536), resample=Image.BILINEAR); blit(out, tl2, TX0 - 100, TY0 - 100, z, cx, cy)
    else: blit(out, tl, TX0, TY0, z, cx, cy)
    # destello de luz morada bajo el árbol (pista, solo Lazy lo nota)
    if 150.4 < t < 153.0:
        a = math.sin((t - 150.4) / 2.6 * math.pi) ** 2 * (0.6 + 0.4 * math.sin(t * 9)); g = lay(); gd = ImageDraw.Draw(g)
        gx, gy = to_screen(800, 1700, z, cx, cy); r = 190 * z; gd.ellipse([gx - r, gy - r * 0.35, gx + r, gy + r * 0.35], fill=(170, 70, 255, int(130 * a))); out.alpha_composite(blur(g, 38 * z * 0.6))
    # escalera
    ls = ladder_state(t)
    if ls and ls[2] > 0: put_world(out, LADDER, ls[0], 1750, z, cx, cy, 1.0, ls[1], (0.5, 1.0), ls[2])
    # regalo (base)
    gy = gift_state(t); opened = t > 96.8
    if gy is not None:
        put_world(out, GBOX, GIFT_AT[0], GIFT_AT[1] + gy, z, cx, cy)
        if not opened: put_world(out, GLID, GIFT_AT[0] + 8, GIFT_AT[1] + gy - 212, z, cx, cy)
    # personajes (por profundidad)
    order = sorted('lmsnwxa', key=lambda k: PL[f][k]['y'] + (0 if PL[f][k]['rot'] == 0 else 0))
    for k in order: put_char(out, k, f, z, cx, cy)
    if gy is not None and opened:
        u = t - 96.8; lx = GIFT_AT[0] + 8 + 60 * u; ly = GIFT_AT[1] - 212 - 260 * u + 420 * u * u
        if u < 1.4: put_world(out, GLID, lx, ly, z, cx, cy, 1.0, -40 * u)
    # estrella volando a la copa
    if 115.9 <= t < 119.1:
        u = ease((t - 116.0) / 3.0); x0, y0 = 640, 1230; x1, y1 = STAR_TOP; x = x0 + (x1 - x0) * u + 60 * math.sin(u * math.pi) * -1; y = y0 + (y1 - y0) * u - 120 * math.sin(u * math.pi)
        sx, sy = to_screen(x, y, z, cx, cy); put(out, STARP, sx, sy, z * 0.9 * (1 - 0.35 * u), 1.0, (t * 120) % 360 * 0)
        tr = lay(); td = ImageDraw.Draw(tr)
        for j in range(14):
            uu = max(0, u - j * 0.02); xx = x0 + (x1 - x0) * uu - 60 * math.sin(uu * math.pi); yy = y0 + (y1 - y0) * uu - 120 * math.sin(uu * math.pi); qx, qy = to_screen(xx, yy, z, cx, cy); sparkle(td, qx, qy, 14 * (1 - j / 14) * z, 200 * (1 - j / 14))
        out.alpha_composite(tr)
    return out
def photo_layer(t):
    L = lay()
    if not (96.9 <= t < 104.9): return L
    u = ease((t - 97.0) / 1.5); d = 1 - ease((t - 104.0) / 0.8)
    dim = lay(); ImageDraw.Draw(dim).rectangle([0, 0, W, H], fill=(10, 6, 20, int(165 * min(u, d)))); L.alpha_composite(dim)
    ray = lay(); rd = ImageDraw.Draw(ray)
    for i in range(14):
        a = math.radians(i * 360 / 14 + t * 8); rd.polygon([(540, 860), (540 + math.cos(a - 0.07) * 1500, 860 + math.sin(a - 0.07) * 1500), (540 + math.cos(a + 0.07) * 1500, 860 + math.sin(a + 0.07) * 1500)], fill=(255, 226, 150, int(46 * min(u, d))))
    L.alpha_composite(blur(ray, 6))
    x = GIFT_AT[0] + (540 - GIFT_AT[0]) * u; y = 1700 + (860 - 1700) * u; sc = (0.10 + 0.78 * outb(u)) * (1 + 0.5 * (1 - d)) * 1.0
    put(L, PHOTO, x, y, sc * d + 0.001, min(1, u * 3) * d, 2.2 * math.sin(t * 1.3))
    return L
def vignette_grain():
    v = Image.new('L', (W, H), 0); ImageDraw.Draw(v).ellipse((-W * 0.2, -H * 0.1, W * 1.2, H * 1.1), fill=255); v = blur(v, 200)
    a = np.asarray(v, np.float32) / 255; al = ((1 - a) * 175).astype(np.uint8)
    vg = Image.new('RGBA', (W, H), (6, 4, 14, 0)); vg.putalpha(Image.fromarray(al)); return vg
VIG = None; GRAIN = None
def post(img, t, warm=True, bloom=1.0):
    global VIG, GRAIN
    if VIG is None:
        VIG = vignette_grain(); rs = np.random.RandomState(1); GRAIN = [Image.fromarray(rs.randint(0, 22, (H // 2, W // 2), np.uint8)).resize((W, H), Image.BILINEAR) for _ in range(4)]
    im = img.convert('RGB')
    small = im.resize((W // 4, H // 4), Image.BILINEAR); a = np.asarray(small, np.float32); lum = a.mean(2, keepdims=True); m = np.clip((lum - 150) / 105, 0, 1) * a
    bl = Image.fromarray(np.clip(m, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR)
    im = ImageChops.add(im, bl.point(lambda v: int(v * 0.55 * bloom)))
    if warm: im = ImageChops.blend(im, ImageChops.multiply(im, Image.new('RGB', (W, H), (255, 238, 214))), 0.35)
    im = im.convert('RGBA'); im.alpha_composite(VIG); g = GRAIN[int(t * 24) % 4]; im = ImageChops.add(im.convert('RGB'), Image.merge('RGB', (g, g, g)).point(lambda v: v // 3))
    return im
# ---------------- cielo ----------------
STARS = [(random.Random(i).uniform(0, W), random.Random(i + 99).uniform(0, 1700), random.Random(i + 7).uniform(0, 6.28), random.Random(i + 3).uniform(0.8, 2.6)) for i in range(150)]
_smoke = None
def sky_frame(t):
    P = AS.plate(); lights = AS.LIGHTS
    u = ease((t - 13.8) / 4.2); y0 = 40 + (1780 - 40) * u
    zu = ease((t - 17.0) / 2.0) ** 1.4; z = 1 + 2.7 * zu
    cyc = (y0 + 960) + (2350 - (y0 + 960)) * ease((t - 16.6) / 2.4); cxc = 540
    x0, y1 = cxc - 540 / z, cyc - 960 / z
    crop = P.crop((int(x0), int(y1), math.ceil(x0 + 1080 / z), math.ceil(y1 + 1920 / z))).resize((W, H), Image.BILINEAR if z > 1.01 else Image.NEAREST) if z > 1.001 or True else None
    out = crop.convert('RGBA'); d = ImageDraw.Draw(out)
    S_ = lambda wx, wy: ((wx - cxc) * z + 540, (wy - cyc) * z + 960)
    for (sx, sy, ph, r) in STARS:
        x, y = S_(sx, sy)
        if -10 < x < W + 10 and -10 < y < H + 10:
            a = 120 + 135 * (0.5 + 0.5 * math.sin(t * 2.2 + ph)); sparkle(d, x, y, r * 3.2 * z ** 0.3, a * 0.9, (230, 238, 255))
    if t < 9.3:
        out.alpha_composite(AS.santa_frame(t))
        tr = lay(); td = ImageDraw.Draw(tr); u2 = (t - 0.8) / 8.0
        if 0 <= u2 <= 1.1:
            hx = W + 760 - (W + 1500) * u2 - 860 + 10 * 205
            rs = random.Random(int(t * 20))
            for i in range(26):
                xx = hx + 700 + rs.uniform(0, 520); yy = 560 + rs.uniform(-70, 120) - 60 * math.sin(u2 * 3); sparkle(td, xx, yy, rs.uniform(5, 13), rs.uniform(90, 230), (255, 226, 150))
        out.alpha_composite(tr)
    if t > 11.5:
        gl = lay(); gd = ImageDraw.Draw(gl); tw = t * 3.1
        for i, (lx, ly, c) in enumerate(lights):
            x, y = S_(lx, ly + 1500)
            if -20 < x < W + 20 and -20 < y < H + 20:
                a = 0.55 + 0.45 * math.sin(tw + i * 1.7); r = 5.5 * z ** 0.6; gd.ellipse([x - r * 2.6, y - r * 2.6, x + r * 2.6, y + r * 2.6], fill=c + (int(70 * a),)); gd.ellipse([x - r, y - r, x + r, y + r], fill=tuple(min(255, v + 60) for v in c) + (int(255 * a),))
        out.alpha_composite(blur(gl, 3)); out.alpha_composite(gl)
        for (cx0, cy0) in ((180, 2000), (900, 2000)):                       # humo de chimeneas
            sm = lay(); sd = ImageDraw.Draw(sm)
            for j in range(7):
                ph = ((t * 0.28 + j / 7) % 1); x, y = S_(cx0 + 40 * ph + 14 * math.sin(ph * 6 + j), cy0 - 330 * ph); r = (16 + 70 * ph) * z; a = int(120 * (1 - ph) * min(1, ph * 6)); sd.ellipse([x - r, y - r, x + r, y + r], fill=(206, 210, 232, a))
            out.alpha_composite(blur(sm, 12 * z ** 0.5))
    out.alpha_composite(FX.snow(t, 90, 1.0, 7, 0.22, 16, 0.85))
    return out
# ---------------- frame ----------------
def frame(f):
    t = f / FPS; fi = min(f, NF - 1)
    if t < 19.4:
        im = sky_frame(t)
        if t > 8.4: im.alpha_composite(FX.title_card(t, 7.6))
        if t > 17.6:                                                         # entra a la luz de la ventana
            fl = ease((t - 17.7) / 1.3); wash = Image.new('RGBA', (W, H), (255, 214, 140, int(255 * fl))); im.alpha_composite(wash)
        warm = t > 14
    if t >= 18.6:
        r = room_frame(t, fi); r.alpha_composite(photo_layer(t))
        if 18.6 <= t < 19.4:
            a = ease((t - 18.6) / 0.8); base = Image.new('RGBA', (W, H), (255, 214, 140, 255)) if t < 19.4 else r
            r2 = r.copy(); r2.putalpha(Image.new('L', (W, H), int(255 * a))); im.alpha_composite(r2)
        else: im = r
        im = post_room(im, t)
    else:
        im = post(im, t, warm=False, bloom=1.2)
    im = im.convert('RGBA')
    # efectos de escena
    if t >= 19.4:
        im = overlays(im, t)
    # subtítulos
    if t > 10.4: FX.subbox(im, DATA, t, WHO, skip=('c1', 'c2', 'c3', 'c4', 'c5', 'c6'))
    # fundido
    if t < 1.0: im = Image.blend(Image.new('RGBA', (W, H), (0, 0, 0, 255)), im, ease(t / 1.0))
    if t > TOT - 1.2: im = Image.blend(im, Image.new('RGBA', (W, H), (0, 0, 0, 255)), ease((t - (TOT - 1.2)) / 1.0))
    return im.convert('RGB')
def post_room(im, t): return post(im, t, warm=True, bloom=1.0)
def overlays(im, t):
    # nieve / destellos ambientales
    if t >= 132.3 or (t > 119 and t < 125): pass
    # transiciones de escena: destello dorado
    for te in (58.7, 86.3, 115.5, 132.0):
        d = abs(t - te)
        if d < 0.45:
            a = (1 - d / 0.45) ** 2 * 0.5; im.alpha_composite(Image.new('RGBA', (W, H), (255, 226, 150, int(255 * a))))
    if 58.4 <= t < 59.6: im.alpha_composite(sparks(t, 58.6, 36, 540, 960, 700, 1.0, 3))
    if 86.0 <= t < 87.4: im.alpha_composite(sparks(t, 86.2, 36, 540, 960, 700, 1.0, 5))
    if 86.9 <= t < 88.6: gx, gy = (GIFT_AT[0], GIFT_AT[1]); z, cx, cy = cam(t); sx, sy = to_screen(gx, gy - 120, z, cx, cy); im.alpha_composite(sparks(t, 87.55, 30, sx, sy, 220 * z, 1.0, 9))
    if 96.6 <= t < 98.8:
        z, cx, cy = cam(t); sx, sy = to_screen(GIFT_AT[0], GIFT_AT[1] - 160, z, cx, cy); im.alpha_composite(sparks(t, 96.8, 60, sx, sy, 600, 1.8, 12))
        rg = lay(); rd = ImageDraw.Draw(rg); u = t - 96.8
        if u > 0:
            for i in range(10): a = math.radians(i * 36 - 90 + u * 14); rd.polygon([(sx, sy), (sx + math.cos(a - .08) * 1700, sy + math.sin(a - .08) * 1700), (sx + math.cos(a + .08) * 1700, sy + math.sin(a + .08) * 1700)], fill=(255, 230, 160, int(120 * max(0, 1 - u / 1.6))))
            im.alpha_composite(blur(rg, 5))
    if 118.9 <= t < 120.3:
        a = max(0, 1 - (t - 119.0) / 0.5) if t >= 119.0 else (t - 118.9) / 0.1; im.alpha_composite(Image.new('RGBA', (W, H), (255, 244, 200, int(210 * a))))
        z, cx, cy = cam(t); sx, sy = to_screen(STAR_TOP[0], STAR_TOP[1], z, cx, cy); im.alpha_composite(sparks(t, 119.0, 70, sx, sy, 800 * z, 2.0, 21))
    if 119.4 <= t < 125.0:                                                   # "el mundo se detuvo": viraje frío/luz suave
        k = ease((t - 119.4) / 0.6) * (1 - ease((t - 124.2) / 0.8)); a = np.asarray(im.convert('RGB'), np.float32); g = a.mean(2, keepdims=True); a = a * (1 - 0.35 * k) + g * 0.35 * k
        a[..., 2] += 14 * k; im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
        fl = lay(); fd = ImageDraw.Draw(fl); rs = random.Random(5)
        for i in range(34): x = rs.uniform(0, W); y = (rs.uniform(0, H) - (t - 119.4) * rs.uniform(10, 36)) % H; sparkle(fd, x, y, rs.uniform(6, 16), 150 * (0.5 + 0.5 * math.sin(t * 2 + i)) * k, (255, 236, 180))
        im.alpha_composite(fl)
    if 132.2 <= t < 134.6: im.alpha_composite(sparks(t, 132.3, 90, 540, 900, 900, 2.0, 31, (255, 220, 130)))
    # nieve interior en la parte final (abrazo)
    sn = 0.0
    if t > 134.0: sn = min(1, (t - 134.0) / 2.0)
    if sn > 0 or (t > 40 and False): im.alpha_composite(FX.snow(t, int(40 + 110 * sn), 0.7, 11, 0.3, 20, 0.5 + 0.5 * sn))
    elif t > 19.4: im.alpha_composite(FX.snow(t, 26, 0.5, 13, 0.4, 12, 0.35))
    # tarjeta final
    if 155.2 <= t < 166.0:
        for i, (txt, sub, col, t0) in enumerate((('COMENTA TU', 'MOMENTO FAVORITO', (255, 225, 77), S('s8') + 0.3), ('COMPARTE', 'ESTE VIDEO', (125, 255, 207), None), ('SÍGUEME PARA', 'EL DÍA 7', (255, 255, 255), S('s9') + 0.9))):
            if t0 is None:
                ws = BY['s8']['words']; t0 = [w[1] for w in ws if w[0].lower().startswith('comparte')][0]
            p = ease((t - t0) / 0.5)
            if p > 0: put(im, card(txt, sub, col, t), 540, 330 + i * 190, p * (1 + 0.025 * math.sin(t * 6 + i)), min(1, p) * (1 - ease((t - 165.0) / 0.9)))
    if t >= 164.2: im.alpha_composite(FX.merry(t, 164.4))
    return im
_cc = {}
def card(a, b, col, t):
    key = (a, b); 
    if key not in _cc:
        w, h = 900, 150; L = lay(w + 40, h + 40); d = ImageDraw.Draw(L); o = (10, 6, 26)
        d.rounded_rectangle((20, 28, w + 20, h + 28), 40, fill=(0, 0, 0, 110)); d.rounded_rectangle((20, 20, w + 20, h + 20), 40, fill=col + (255,), outline=o, width=7)
        d.rounded_rectangle((44, 30, w - 20, 62), 16, fill=(255, 255, 255, 80))
        d.text((20 + w // 2, 20 + h * 0.34), a, font=FX.F(58), fill=(10, 6, 26), anchor='mm'); d.text((20 + w // 2, 20 + h * 0.72), b, font=FX.F(58), fill=(10, 6, 26), anchor='mm')
        _cc[key] = L
    return _cc[key]
if __name__ == '__main__':
    a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    pr = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for f in range(a, b): pr.stdin.write(frame(f).tobytes())
    pr.stdin.close(); pr.wait(); print('chunk', a, b, 'ok')
