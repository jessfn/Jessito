# Mezcla de los Dias 22-24: voces + instrumentales AMOROSOS y de SUSPENSO por escena (ElevenLabs Music) + efectos, con ducking bajo la voz y corte seco al final.
import json, subprocess
tl = json.load(open('build/dia22/timeline.json')); T = tl['T']; D = tl['DUR']
d = json.load(open('build/dia22/lines.json')); L = {l['id']: l for l in d['lines']}
S = 'build/dia22/sfx/'; M = 'build/dia22/music/'
# (archivo, inicio en video, duracion usada, fade in, fade out, volumen, offset)
MUS = [('intro22', 0.0, T['slateA'] + 0.25, 0.3, 0.5, 0.95, 0),
       ('love1', T['hookA'] - 0.2, T['willA'] - T['hookA'] + 0.2, 0.8, 0.5, 0.8, 0),
       ('lovetense', T['willA'] - 0.2, T['m2A'] - T['willA'] + 0.2, 0.6, 0.5, 0.8, 0),
       ('mes2', T['m2A'] - 0.1, T['dustinA'] - T['m2A'] + 0.1, 0.5, 0.5, 0.8, 0),
       ('dustin22', T['dustinA'] - 0.1, T['m3A'] - T['dustinA'] + 0.1, 0.5, 0.5, 0.85, 0),
       ('mes3', T['m3A'] - 0.1, T['will2A'] - T['m3A'] + 0.1, 0.6, 0.5, 0.8, 0),
       ('anon22', T['will2A'] - 0.1, T['vote'] - T['will2A'] + 0.1, 0.6, 0.3, 0.9, 0),
       ('end22', T['vote'] - 0.3, T['outroA'] - (T['vote'] - 0.3) + 0.3, 0.8, 0.5, 0.8, 0),
       ('outro22', T['outroA'] - 0.2, T['outroEnd'] - T['outroA'] + 0.2, 0.3, 0.02, 0.95, 0)]
ev = []
def add(f, t, v=0.6, dur=None): ev.append((f, t, v, dur))
t0 = 0.0
while t0 < T['slateA']: add('station_amb', t0, 0.5, 10.0); t0 += 10.0
add('heartbeat20', 0.6, 0.35, 5.0); add('villain_growl', L['i1']['start'] + 1.5, 0.45, 3.0); add('clock_tick', 0.3, 0.4, 6.0)
add('whoosh20', T['slateA'] - 0.1, 0.7); add('boom20', T['slateA'] + 0.55, 0.9, 2.5); add('riser20', T['slateA'] + 1.2, 0.5, 2.5); add('whoosh20', T['slateA'] + 3.3, 0.7)
add('calendar_flip', T['hookA'] + 0.35, 0.7, 3.0); add('police_radio', T['l2A'] + 1.4, 0.5, 4.0); add('stinger_low', T['l2A'] + 2.4, 0.4, 3.0)
add('whoosh20', T['m1A'] - 0.15, 0.7); add('door_chime', T['m1A'], 0.6, 1.5)
t0 = T['m1A']
while t0 < T['m2A']: add('boutique_amb', t0, 0.35, min(12.0, T['m2A'] - t0)); t0 += 12.0
add('cloth_swish', T['dressA'] - 0.2, 0.7, 1.6); add('sparkle_magic', T['dressA'] - 0.2, 0.9, 3.0); add('whoosh20', T['dressA'] - 0.1, 0.7); add('boom20', T['dressA'] + 0.02, 0.4, 2.0); add('gold_clink', T['dressA'] + 0.4, 0.7, 1.5)
add('whoosh20', T['sandA'] - 0.2, 0.5); add('gold_clink', T['sandA'] + 0.2, 0.6, 1.5)
add('door_chime', T['willA'], 0.6, 1.5); add('stinger_low', T['l5A'] + 1.0, 0.35, 3.0); add('heartbeat20', T['l5A'] + 1.0, 0.3, 4.0)
add('whoosh20', T['m2A'] - 0.15, 0.7); add('door_chime', T['m2A'], 0.6, 1.5)
t0 = T['m2A']
while t0 < T['m3A']: add('salon_amb', t0, 0.35, min(12.0, T['m3A'] - t0)); t0 += 12.0
for a in [T['fileA'], T['polishA'], T['lampA']]: add('whoosh20', a - 0.2, 0.45)
add('nail_file', T['fileA'] + 0.1, 0.8, 3.0); add('polish_brush', T['polishA'] + 0.1, 0.8, 3.0); add('uv_lamp', T['lampA'] + 0.1, 0.8, 3.0)
add('pop20', T['l7A'] + 2.2, 0.6); add('whoosh20', T['dustinA'] - 0.1, 0.5); add('stinger_low', T['l10A'] + 0.3, 0.55, 3.0); add('heartbeat20', T['l10A'] + 0.3, 0.45, 5.0)
add('whoosh20', T['m3A'] - 0.15, 0.7)
t0 = T['m3A']
while t0 < T['will2A']: add('spa_amb', t0, 0.35, min(12.0, T['will2A'] - t0)); t0 += 12.0
for a in [T['cleanA'], T['sunA'], T['waterA'], T['creamA']]: add('whoosh20', a - 0.2, 0.45)
add('cleanser_foam', T['cleanA'] + 0.1, 0.8, 3.0); add('spray_mist', T['sunA'] + 0.1, 0.7, 2.0); add('water_pour', T['waterA'] + 0.1, 0.8, 3.0); add('cream_jar', T['creamA'] + 0.1, 0.8, 3.0)
add('sparkle_magic', T['glowA'], 0.8, 3.0); add('whoosh20', T['glowA'] - 0.1, 0.6)
add('door_chime', T['will2A'], 0.6, 1.5)
add('notif_buzz', T['msgA'], 0.9, 1.5); add('alert_dark', T['msgA'] - 0.05, 0.9, 2.5); add('stinger20', T['finalA'], 0.6, 2.0); add('heartbeat20', T['finalA'], 0.55, 5.0); add('whisper_dark', T['finalA'] + 0.5, 0.35, 4.0)
add('whoosh20', T['vote'], 0.5); add('pop20', T['optA'], 0.7); add('pop20', T['optB'], 0.7); add('pop20', T['cta1'], 0.55); add('pop20', T['cta2'], 0.55); add('pop20', T['cta3'], 0.55)
add('heartbeat_deep', T['outroA'] + 0.1, 0.8, T['outroEnd'] - T['outroA']); add('riser20', T['outroTitle'] - 1.2, 0.5, 2.0); add('hard_cut', T['outroEnd'] - 0.02, 0.9, 1.0)
inp = ['-i', 'audio_dia22/voces.wav']; fc = []; mlabs = []
for k, (f, st, du, fi, fo, v, off) in enumerate(MUS):
    inp += ['-i', M + f + '.mp3']; i = 1 + k; ms = int(max(0, st) * 1000)
    fc.append(f"[{i}:a]atrim={max(0, off):.2f}:{max(0, off) + du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02, du - fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); mlabs.append(f"[m{k}]")
base = 1 + len(MUS); labs = []
for k, (f, t, v, dur) in enumerate(ev):
    inp += ['-i', S + f + '.mp3']; i = base + k; ms = int(max(0, t) * 1000)
    fc.append((f"[{i}:a]atrim=0:{dur},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05, dur - 0.15)}:d=0.15,volume={v},adelay={ms}|{ms}[e{k}]") if dur else f"[{i}:a]volume={v},adelay={ms}|{ms}[e{k}]"); labs.append(f"[e{k}]")
fc.append(''.join(mlabs) + f"amix=inputs={len(mlabs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.62[mus]")
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx]")
fc.append("[0:a]asplit=2[vo][vsc]"); fc.append("[mus][vsc]sidechaincompress=threshold=0.015:ratio=9:attack=15:release=450[mduck]")
# corte seco: silencio total desde el final del outro
fc.append(f"[vo]volume=1.25[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D},volume='if(lt(t,{T['outroEnd']:.2f}),1,0)':eval=frame[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/dia22/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok', len(ev), 'efectos')
