"""Coreografía del especial: boca (de las voces), poses humanas, posiciones/rotación por escena, sprites únicos."""
import json, subprocess, numpy as np, math, hashlib
import human
FPS = 60; R = '../audio_xmas/'; B = '../build/xmas/'
d = json.load(open(R + 'lines.json')); T = d['total']; N = int(T * FPS)
by = {l['id']: l for l in d['lines']}; S = lambda i: by[i]['start']; En = lambda i: by[i]['end']
def pcm(p): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', '16000', '-']), dtype=np.int16).astype(np.float32) / 32768
KEY = {'K': 'l', 'M': 'm', 'SU': 's', 'NO': 'n', 'Y': 'w', 'X': 'x', 'HA': 'a'}; KS = 'lmsnwxa'
mouth = {k: np.zeros(N + 90) for k in KS}; wide = {k: np.full(N + 90, .5) for k in KS}
for L in d['lines']:
    if L['who'] not in KEY: continue
    k = KEY[L['who']]; a = pcm(R + f"lines/{L['id']}.mp3"); hop = 16000 // FPS; win = hop * 2; n = len(a) // hop
    rms = np.array([np.sqrt(np.mean(a[i * hop:i * hop + win] ** 2) + 1e-9) for i in range(n)]); cen = []
    for i in range(n):
        seg = a[i * hop:i * hop + win]
        if len(seg) == win: sp = np.abs(np.fft.rfft(seg * np.hanning(win), 512)); fr = np.fft.rfftfreq(512, 1 / 16000); cen.append((sp * fr).sum() / (sp.sum() + 1e-9))
        else: cen.append(1000)
    cen = np.array(cen); p = np.percentile(rms, 92) + 1e-9; m = np.clip(rms / p, 0, 1.2); m = np.where(m < 0.12, 0, np.clip(m, 0, 1)) ** 0.75
    m = np.convolve(m, [.25, .5, .25], 'same'); c = np.clip((cen - 700) / 1800, 0, 1); c = np.convolve(c, np.ones(5) / 5, 'same'); s0 = int(L['start'] * FPS)
    for i in range(n):
        if s0 + i < N + 80: mouth[k][s0 + i] = max(mouth[k][s0 + i], m[i]); wide[k][s0 + i] = c[i]
# ---------------- coreografía ----------------
def ease(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def ramp(t, a, b): return ease((t - a) / max(1e-6, b - a))
def kf(t, pts):
    if t <= pts[0][0]: return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t0 <= t < t1: return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0))
    return pts[-1][1]
HOME = dict(a=150, l=300, m=440, s=590, n=740, x=880, w=1010); FEET = dict(a=1740, l=1765, m=1725, s=1755, n=1735, x=1760, w=1725)
TEAM = dict(a=190, l=300, m=420, s=550, n=660, x=940, w=1030)
GIFT = dict(a=130, l=270, m=410, s=550, n=690, x=830, w=970)
STAR = dict(a=440, l=540, m=640, s=740, n=840, x=930, w=1010)
LINE = dict(w=110, a=250, m=400, l=560, s=720, n=860, x=990)
HUG = dict(w=360, a=430, m=495, l=560, s=625, n=690, x=760)
SC0 = 0.48
def X(k, t):
    h = HOME[k]
    pts = [(0, h), (58.7, h), (61.4, TEAM[k]), (86.0, TEAM[k]), (89.0, GIFT[k]), (114.8, GIFT[k]), (117.0, STAR[k]), (131.0, STAR[k]), (132.0, LINE[k]), (138.8, LINE[k]), (142.5, HUG[k]), (T, HUG[k])]
    x = kf(t, pts)
    if k == 'w': x = kf(t, [(0, x), (64.0, x)]) if t < 64.0 else x
    return x
def feet0(k, t):
    f = FEET[k]
    return f
def scene_override(k, t, x, lift, rot):
    """acciones cómicas: devuelve (x, lift, rot, extra)"""
    ex = {}
    if k == 'w':
        if 64.0 <= t < 72.0:
            if t < 65.6: x = 1030 + (840 - 1030) * ramp(t, 64.0, 65.6)
            elif t < 68.5: x = 840; lift = 340 * ramp(t, 65.6, 68.4) - 6 * abs(math.sin(t * 6)) * (t < 68.4); ex['climb'] = 1
            elif t < 72.0:
                u = ramp(t, 68.5, 68.9); x = 840 + 70 * u; lift = 340 * (1 - ramp(t, 68.5, 68.85)); rot = -86 * u * (1 - ramp(t, 71.4, 72.0))
        elif t >= 72.0 and t < 74: x = 910 + (1030 - 910) * ramp(t, 72.0, 73.6)
    if k == 'x' and 66.5 < t < 69.5: ex['wag'] = 1
    if k == 'l' and 69.6 <= t < 75.4:
        mx = TEAM['m']; x = mx + 4 * math.sin(t * 7) * ramp(t, 72.9, 73.2); lift = 250 * ramp(t, 69.8, 70.6) * (1 - ramp(t, 75.0, 75.25)) + (8 * abs(math.sin(t * 8)) if t > 72.9 else 0)
        rot = 11 * math.sin(t * 8.5) * ramp(t, 72.9, 73.4) * (1 - ramp(t, 74.8, 75.2)); ex['flail'] = 1 if t < 75.1 else 0
    if k == 'm' and 69.2 <= t < 75.4:
        ex['lift'] = ramp(t, 69.6, 70.5) * (1 - ramp(t, 74.8, 75.3)); rot = 3 * math.sin(t * 6) * ex['lift']
    if k == 'n' and 75.86 <= t < 82:
        if t < 77.6: x = 660 + (840 - 660) * ramp(t, 75.86, 77.2)
        if 77.0 <= t < 79.5: lift = 300 * ramp(t, 77.2, 79.2); ex['climb'] = 1
        elif t >= 79.5:
            u = ramp(t, 79.5, 79.95); lift = 300 * (1 - ramp(t, 79.5, 79.95)); rot = 82 * u * (1 - ramp(t, 82.2, 83.0)); x = 840 + 90 * u
            if t > 83.0: x = 930 + (660 - 930) * ramp(t, 83.0, 84.5)
        if t >= 79.5 and t < 82.2: ex['fall'] = 1
    if k == 's' and 76.6 <= t < 80.6:
        x = 550 + (770 - 550) * ramp(t, 76.4, 77.6) - 70 * ramp(t, 79.5, 80.0) * (1 - ramp(t, 80.4, 81.0)) * 0 ; ex['hold'] = ramp(t, 77.3, 77.9) * (1 - ramp(t, 79.4, 79.7))
        if t >= 79.5: x = 770 + (550 - 770) * ramp(t, 79.5, 81.0)
    if 80.2 <= t < 86.2 and k in 'lmsnwxa': lift += 14 * abs(math.sin(t * 7.5 + 'lmsnwxa'.index(k) * 1.3)); ex['laugh'] = 1
    if k == 'n' and 90.3 <= t < 93.0: x = GIFT['n'] + (620 - GIFT['n']) * ramp(t, 90.4, 91.2) * (1 - ramp(t, 92.2, 93.0)); ex['eager'] = 1
    if 96.4 <= t < 97.4 and True: lift += 10 * math.sin((t - 96.4) * math.pi) * (k in 'ln')
    if 80.2 <= t < 86.2: pass
    return x, lift, rot, ex
def base_pose(k, t, ex):
    P = dict(aL1=8, aL2=3, aR1=8, aR2=3, tilt=0)
    if k == 'a': P = dict(aL1=10, aL2=-30, aR1=10, aR2=4, tilt=1)
    if k == 'l': P = dict(aL1=26, aL2=-40, aR1=14, aR2=-38, tilt=3)
    if k == 'a' and 19.6 <= t < 26.4: u = math.sin(math.pi * ramp(t, 19.6, 20.4)) * 0 + ramp(t, 19.6, 20.6) * (1 - ramp(t, 25.6, 26.4)); P.update(aL1=10 + 60 * u, aR1=10 + 60 * u, aL2=-30 + 25 * u)
    if 116.0 <= t < 119.6: u = ramp(t, 116.0, 116.9) * (1 - ramp(t, 119.0, 119.6)); P.update(aL1=8 + 105 * u, aR1=8 + 105 * u, aL2=3 - 10 * u, aR2=3 - 10 * u)
    if 132.0 <= t < 135.6: u = ramp(t, 132.0, 132.4) * (1 - ramp(t, 134.4, 135.6)); P.update(aL1=P['aL1'] + 95 * u, aR1=P['aR1'] + 95 * u, aL2=0, aR2=0)
    if 142.0 <= t: u = ramp(t, 140.8, 142.5); P.update(aL1=P['aL1'] + (62 - P['aL1']) * u, aR1=P['aR1'] + (62 - P['aR1']) * u, aL2=P['aL2'] + (-58 - P['aL2']) * u, aR2=P['aR2'] + (-58 - P['aR2']) * u)
    if ex.get('flail'): P.update(aL1=100 + 40 * math.sin(t * 9), aR1=100 + 40 * math.sin(t * 9 + 2), aL2=-10, aR2=-10)
    if ex.get('lift'): u = ex['lift']; P.update(aL1=8 + 125 * u, aR1=8 + 125 * u)
    if ex.get('hold'): u = ex['hold']; P.update(aL1=8 + 112 * u, aR1=8 + 112 * u)
    if ex.get('climb'): P.update(aL1=95 + 40 * math.sin(t * 6), aR1=95 - 40 * math.sin(t * 6), aL2=-20, aR2=-20)
    if ex.get('fall'): P.update(aL1=120, aR1=120)
    if ex.get('wag'): P.update(aR1=70 + 25 * math.sin(t * 7), aR2=-60)
    if ex.get('eager'): P.update(aL1=90, aR1=90)
    if ex.get('laugh'): P.update(aL1=P['aL1'] + 6 * math.sin(t * 7), aR1=P['aR1'] + 6 * math.sin(t * 7 + 1))
    return P
EMO_MAP = {'feliz': 'happy', 'grito': 'surprise', 'suspenso': 'serious', 'triste': 'worried', 'enojo': 'serious', 'miedo': 'worried', 'susurro': 'whisper', 'calmo': 'neutral'}
def face_emo(k, t, ex):
    wh = {'l': 'K', 'm': 'M', 's': 'SU', 'n': 'NO', 'w': 'Y', 'x': 'X', 'a': 'HA'}[k]
    if ex.get('laugh') or (k == 'l' and 72.95 <= t < 75.4): return 'laugh'
    for l in d['lines']:
        if l['who'] == wh and l['start'] - .1 <= t <= l['end'] + .3: return EMO_MAP.get(l.get('emo'), 'happy')
    if 116 <= t < 133: return 'neutral' if t > 124 else 'happy'
    return 'happy'
q = lambda v, s: round(v / s) * s
jobs = {}; tr = []; place = []; BODY = []
def reg(k, s):
    key = hashlib.md5(json.dumps([k, s], sort_keys=True).encode()).hexdigest()[:12]; jobs[key] = dict(k=k, s=s); return key
xs0 = dict(l=340, m=480, s=620, n=770, w=1010, x=900, a=190)
HU = human.Human(mouth, N, KS, xs0, dict(l=0.7, m=2.3, s=3.3, n=4.4, w=4.1, x=5.6, a=1.5))
for f in range(N):
    t = f / FPS; tq = q(t, 0.25); r = {}; pl = {}
    for k in KS:
        x, lift, rot, ex = scene_override(k, t, X(k, t), 0, 0, ) if False else scene_override(k, t, X(k, t), 0.0, 0.0)
        bp = base_pose(k, t, ex)
        ps = {a_: (q(v, 4) if a_ != 'tilt' else q(v, 2)) for a_, v in HU.pose(k, f, bp, mouth[k][f]).items()}
        if ex.get('flail') or ex.get('climb') or ex.get('lift') or ex.get('hold') or ex.get('wag'): ps = {a_: (q(bp[a_], 4) if a_ != 'tilt' else q(bp[a_] + HU.drift(k, t, 1.2), 2)) for a_ in bp}
        s = dict(t=tq, mouth=q(mouth[k][f], .25), p=ps)
        if k in 'lms' or k == 'a':
            s['emo'] = face_emo(k, t, ex)
            if k in 'ls': s['wide'] = q(wide[k][f], .25)
        r[k] = reg(k, s)
        feet = FEET[k] + 0
        if k == 'l' and 86.5 <= t: feet = FEET[k]
        # escena de regalo: Noni al frente
        if 90.3 <= t < 93.0 and k == 'n': feet = FEET['n'] + 60 * ramp(t, 90.4, 91.2) * (1 - ramp(t, 92.2, 93.0))
        if 132.0 <= t and k == 'l': feet = 1790
        if t >= 138.8 and k != 'l': feet = FEET[k] + {'w': -20, 'a': 10, 'm': -10, 's': 0, 'n': 5, 'x': -15}.get(k, 0)
        # inclinación hacia el centro en el abrazo
        if t >= 141: rot += (4.5 if x < 560 else -4.5 if x > 560 else 0) * ramp(t, 141, 142.5) * (1 if k != 'l' else 0)
        pl[k] = dict(x=round(x, 1), y=round(feet - lift, 1), rot=round(rot, 2), sc=round(SC0 + 0.0006 * (feet - 1700), 4))
    tr.append(r); place.append(pl); BODY.append({k: HU.body(k, f) for k in KS})
json.dump(tr, open(B + 'tracks.json', 'w')); json.dump(jobs, open(B + 'jobs.json', 'w')); json.dump(place, open(B + 'place.json', 'w')); json.dump(BODY, open(B + 'body.json', 'w'))
print(N, 'frames', len(jobs), 'sprites unicos')
