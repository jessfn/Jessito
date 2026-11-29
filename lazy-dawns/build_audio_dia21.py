# Mezcla del Dia 21: voces + instrumentales de suspenso (ElevenLabs Music) por escena + efectos, con ducking bajo la voz.
import json, subprocess
tl = json.load(open('build/dia21/timeline.json')); T = tl['T']; D = tl['DUR']
d = json.load(open('build/dia21/lines.json')); L = {l['id']: l for l in d['lines']}
S = 'build/dia21/sfx/'; M = 'build/dia21/music/'
# (archivo, inicio en video, duracion usada, fade in, fade out, volumen, offset)
MUS = [('roof21', 0.0, T['slateA'] + 0.25, 0.3, 0.5, 0.95, 0), ('notif21', T['hookA'] - 0.2, T['delA'] - (T['hookA'] - 0.2), 0.8, 0.4, 0.8, 0),
       ('delete21', T['delA'] - 0.1, T['travelA'] - T['delA'] + 0.1, 0.4, 0.5, 0.85, 0), ('taller21', T['travelA'] - 0.1, T['dressA'] - T['travelA'] + 0.1, 0.6, 0.4, 0.75, 0),
       ('reveal21', T['dressA'] - 0.2, T['photoA'] - T['dressA'] + 0.2, 0.3, 0.5, 0.9, 0), ('anon21', T['photoA'] - 0.1, T['vote'] - T['photoA'] + 0.1, 0.6, 0.3, 0.9, 0),
       ('end21', T['vote'] - 0.3, D - (T['vote'] - 0.3), 0.8, 0.9, 0.8, 0)]
ev = []
def add(f, t, v=0.6, dur=None): ev.append((f, t, v, dur))
t0 = 0.0
while t0 < T['slateA']: add('roof_amb', t0, 0.5, 10.0); t0 += 10.0
add('counter_tick', 0.3, 0.45, 4.0); add('heartbeat20', 0.6, 0.35, 5.0); add('villain_growl', L['i2']['start'] - 0.1, 0.5, 3.0)
add('whoosh20', T['slateA'] - 0.1, 0.7); add('boom20', T['slateA'] + 0.55, 0.9, 2.5); add('riser20', T['slateA'] + 1.2, 0.5, 2.5); add('whoosh20', T['slateA'] + 3.3, 0.7)
add('notif_buzz', T['hookA'] + 0.6, 0.8, 1.5); add('many_notifs', T['notifA'], 0.85, 5.0); add('whoosh20', T['notifA'] - 0.1, 0.5)
add('swipe_ui', T['l3A'] + 0.3, 0.5, 1.0); add('like_pops', T['l3A'] + 1.2, 0.35, 3.0)
add('swipe_ui', T['delA'] - 0.45, 0.6, 1.0); add('phone_tap', T['delA'], 0.8, 0.6); add('delete_beep', T['delA'] + 0.3, 0.9, 1.5); add('stinger_low', T['delA'] + 0.45, 0.6, 3.0)
add('counter_tick', T['repostA'], 0.7, 4.0); add('heartbeat20', T['repostA'], 0.5, 5.0)
add('shop_bell', T['l5A'] - 0.9, 0.6, 2.0)
add('whoosh20', T['travelA'] - 0.15, 0.7); add('shop_bell', T['tallerA'], 0.7, 2.0)
t0 = T['tallerA']
while t0 < T['dressA']: add('taller_amb', t0, 0.4, min(12.0, T['dressA'] - t0)); t0 += 12.0
add('tape_measure', T['measureA'], 0.8, 2.0)
for a in [T['measureA'], T['velvetA'], T['cutA'], T['sewA'], T['beltA'], T['trimA']]: add('whoosh20', a - 0.2, 0.45)
add('cloth_swish', T['velvetA'] + 0.1, 0.7, 1.6); add('scissors_cut', T['cutA'] + 0.1, 0.85, 2.5); add('sewing_machine', T['sewA'] + 0.1, 0.8, 3.5); add('gold_clink', T['beltA'] + 0.2, 0.8, 1.5); add('gold_clink', T['trimA'] + 0.2, 0.7, 1.5)
add('sparkle_magic', T['dressA'] - 0.2, 0.9, 3.0); add('whoosh20', T['dressA'] - 0.1, 0.7); add('boom20', T['dressA'] + 0.02, 0.45, 2.0)
add('camera_shutter', T['photoA'] + 0.45, 0.8, 1.0); add('like_pops', T['photoA'] + 0.9, 0.55, 3.0)
add('alert_dark', T['anonA'] - 0.05, 0.9, 2.5); add('stinger20', T['anonA'], 0.6, 2.0); add('heartbeat20', T['anonA'], 0.55, 5.0); add('whisper_dark', T['anonA'] + 0.6, 0.35, 4.0)
add('door_open21', T['willA'] - 0.1, 0.8, 2.5); add('stinger_low', T['willA'] + 0.8, 0.5, 3.0)
add('whoosh20', T['vote'], 0.5); add('pop20', T['optA'], 0.7); add('pop20', T['optB'], 0.7); add('pop20', T['cta1'], 0.55); add('pop20', T['cta2'], 0.55); add('pop20', T['cta3'], 0.55)
inp = ['-i', 'audio_dia21/voces.wav']; fc = []; mlabs = []
for k, (f, st, du, fi, fo, v, off) in enumerate(MUS):
    inp += ['-i', M + f + '.mp3']; i = 1 + k; ms = int(max(0, st) * 1000)
    fc.append(f"[{i}:a]atrim={max(0, off):.2f}:{max(0, off) + du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.1, du - fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); mlabs.append(f"[m{k}]")
base = 1 + len(MUS); labs = []
for k, (f, t, v, dur) in enumerate(ev):
    inp += ['-i', S + f + '.mp3']; i = base + k; ms = int(max(0, t) * 1000)
    fc.append((f"[{i}:a]atrim=0:{dur},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05, dur - 0.15)}:d=0.15,volume={v},adelay={ms}|{ms}[e{k}]") if dur else f"[{i}:a]volume={v},adelay={ms}|{ms}[e{k}]"); labs.append(f"[e{k}]")
fc.append(''.join(mlabs) + f"amix=inputs={len(mlabs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.62[mus]")
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx]")
fc.append("[0:a]asplit=2[vo][vsc]"); fc.append("[mus][vsc]sidechaincompress=threshold=0.015:ratio=9:attack=15:release=450[mduck]")
fc.append(f"[vo]volume=1.25[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D}[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/dia21/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok', len(ev), 'efectos')
