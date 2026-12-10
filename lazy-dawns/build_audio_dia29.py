# Mezcla del Dia 29 ("La azotea"): voces emotivas + musica de suspenso por escena (ElevenLabs Music) + efectos de pelicula; equilibrio: voz arriba, musica ~0.7, sfx ~1.0, ducking ligero.
import json, subprocess, os
tl = json.load(open('build/dia29/timeline.json')); T = tl['T']; D = tl['DUR']
d = json.load(open('build/dia29/lines.json')); L = {l['id']: l for l in d['lines']}
S = 'build/dia29/sfx/'; M = 'build/dia29/music/'
# (archivo, inicio en video, duracion usada, fade in, fade out, volumen)
MUS = [('intro29', 0.0, T['slateA'] + 0.3, 0.2, 0.3, 0.95),
       ('hall29', T['slateEnd'] - 0.5, 35.5, 0.8, 3.0, 0.8),
       ('gas29', T['a9A'] - 1.0, T['c1A'] - T['a9A'] + 0.8, 1.5, 0.15, 0.95),
       ('roofA29', T['c1A'] - 0.3, 51.5, 0.3, 2.5, 1.0),
       ('memory29', T['b1A'] - 0.4, T['c10A'] - T['b1A'] + 0.3, 0.4, 0.3, 0.95),
       ('roofB29', T['c10A'] - 0.2, 27.5, 0.2, 1.5, 1.0),
       ('sad29', T['d4A'] + 1.2, 26.2, 1.5, 1.0, 1.0),
       ('climax29', T['e3A'] - 0.3, T['e4A'] - T['e3A'] + 0.3, 0.3, 0.7, 1.0),
       ('end29', T['e5A'] - 0.1, D - T['e5A'] - 1.0, 0.1, 1.0, 0.9)]
ev = []
def add(f, t, v=0.7, dur=None): ev.append((f, t, v, dur))
# ---- intro de M: cuarto de calderas ----
add('fire_crackle', 0.0, 0.45, 5.0); add('heartbeat_deep', 0.3, 0.5, 4.4); add('rope_creak', 1.9, 0.6, 1.8); add('knife_sheath', 3.3, 0.9, 1.5); add('stinger_hit', 3.7, 0.7, 2.0)
add('lens_whoosh', T['slateA'] - 0.15, 0.7); add('braam', T['slateA'] + 0.5, 1.0, 4.0); add('sub_drop', T['slateA'] + 0.55, 0.9, 4.0); add('impact_hit', T['slateA'] + 0.55, 0.7, 2.5)
add('rain_heavy', T['slateA'], 0.45, 4.0); add('thunder_crack', T['slateA'] + 0.6, 0.8, 4.0); add('lens_whoosh', T['slateEnd'] - 0.8, 0.6)
# ---- edificio / departamento ----
add('rain_roof', T['slateEnd'] - 0.4, 0.5, 8.5); add('patrol_rain', T['slateEnd'], 0.35, 7.0); add('radio_chat', T['slateEnd'] + 3.0, 0.5, 3.0); add('building_amb', T['a2A'], 0.5, 14.0)
add('creep_steps', T['a2A'] + 0.3, 0.6, 3.5); add('door_open21', T['a2A'] + 3.8, 0.6, 1.5); add('building_amb', T['a3A'], 0.4, 14.0); add('clock_tick', T['a3A'], 0.3, 14.0)
add('heartbeat_deep', T['a4A'], 0.4, 4.0); add('radio_static', T['a6A'] - 0.2, 0.55, 2.5); add('door_creak', T['a7A'] + 3.5, 0.6, 2.5)
add('swat_steps', T['a8A'] - 0.2, 0.6, 3.5); add('door_open21', T['a8A'] + 2.4, 0.5, 1.5); add('building_amb', T['a8A'] + 3.0, 0.5, 12.0); add('light_buzz', T['a8A'] + 3.5, 0.4, 3.0)
# ---- el gas ----
add('gas_hiss', T['a9A'] - 0.1, 1.0, 8.0); add('whisper_hiss', T['a9A'] + 0.3, 0.4, 4.0); add('heartbeat_deep', T['a9A'] + 2.6, 0.7, 8.0); add('breath_scared', T['a10A'] + 1.8, 0.7, 3.0)
add('body_thud', T['a10A'] + 3.6, 0.9, 1.5); add('stinger_low', T['a11A'] - 0.1, 0.6, 3.0); add('body_thud', T['a11A'] + 1.2, 0.8, 1.5); add('heartbeat_slow', T['a12A'], 0.7, 7.0)
add('body_thud', T['a12A'] + 1.6, 0.9, 1.5); add('door_creak', T['a12A'] + 3.0, 0.9, 3.0); add('stinger_hit', T['a12A'] + 3.3, 0.9, 2.0); add('impact_hit', T['a12A'] + 3.3, 0.7, 2.5); add('sub_drop', T['a12A'] + 3.4, 0.8, 4.0)
# ---- azotea ----
add('lens_whoosh', T['c1A'] - 0.2, 0.7); add('rain_heavy', T['c1A'] - 0.2, 0.7, 58.0); add('wind_roof', T['c1A'] - 0.2, 0.6, 14.0); add('wind_roof', T['c1A'] + 13.5, 0.55, 14.0)
add('thunder_big', T['c1A'] + 0.7, 1.0, 5.0); add('rope_strain', T['c1A'] + 1.5, 0.8, 6.0); add('heartbeat_deep', T['c1A'] + 4.6, 0.6, 6.0); add('gasp_soft', T['c1A'] + 1.0, 0.5, 2.0)
add('thunder_crack', T['c3A'] + 0.2, 0.9, 4.0); add('rope_creak', T['c4A'], 0.55, 4.0); add('thunder_big', T['c5A'] + 3.0, 0.9, 5.0); add('wind_roof', T['c5A'], 0.5, 14.0)
add('sob_single', T['c6A'] + 0.4, 0.5, 4.0); add('heartbeat_deep', T['c7A'], 0.55, 8.0); add('thunder_crack', T['c7A'] + 2.6, 0.9, 4.0); add('rope_strain', T['c8A'], 0.7, 5.0); add('sob_single', T['c8A'] + 0.8, 0.6, 5.0)
add('wind_roof', T['c9A'], 0.5, 14.0); add('thunder_big', T['c9A'] + 1.4, 1.0, 5.0); add('rope_creak', T['c9A'] + 3.0, 0.6, 4.0); add('whisper_hiss', T['c9A'] + 7.0, 0.35, 4.0)
# ---- recuerdo de Mari (camara de seguridad) ----
add('vhs_rewind', T['b1A'] - 0.35, 0.9, 2.5); add('cam_beep', T['b1A'] + 0.1, 0.7, 2.0); add('rain_roof', T['b1A'], 0.5, 5.0); add('door_chime', T['b1A'] + 3.3, 0.5, 1.5)
add('building_amb', T['b2A'], 0.45, 7.0); add('creep_steps', T['b2A'] + 0.5, 0.6, 3.5); add('heartbeat_fast', T['b2A'] + 3.6, 0.8, 4.0); add('breath_scared', T['b2A'] + 3.8, 0.7, 3.0)
add('phone_tap', T['b3A'] + 0.4, 0.7, 1.5); add('phone_buzz2', T['b3A'] + 1.4, 0.6, 2.0); add('stairs_steps', T['b3A'] + 2.9, 0.8, 4.0); add('heartbeat_fast', T['b3A'] + 1.0, 0.6, 5.0)
add('lens_whoosh', T['c10A'] - 0.15, 0.7); add('stinger_hit', T['c10A'], 0.8, 2.0); add('thunder_crack', T['c10A'] + 0.3, 0.9, 4.0); add('rain_heavy', T['c10A'], 0.7, 20.0)
add('rope_creak', T['c10A'] + 1.0, 0.55, 4.0); add('wind_roof', T['c10A'] + 3.0, 0.5, 8.0); add('thunder_big', T['c11A'] + 3.0, 0.9, 5.0)
# ---- Mari sale / abrazo ----
add('door_crash', T['d1A'] - 0.1, 0.6, 2.5); add('stinger_hit', T['d1A'], 0.8, 2.0); add('thunder_crack', T['d1A'] - 0.3, 0.8, 4.0); add('stairs_heavy', T['d2A'] + 0.3, 0.45, 3.0)
add('rope_strain', T['d3A'] + 2.0, 0.7, 4.0); add('thunder_big', T['d3A'] + 2.5, 0.9, 5.0); add('sob_woman', T['d4A'] + 1.0, 0.8, 8.0); add('rain_heavy', T['d4A'], 0.55, 40.0)
add('thunder_crack', T['d5A'] + 1.0, 0.9, 4.0); add('sob_woman', T['d6A'], 0.9, 8.0); add('sob_woman', T['d7A'], 0.85, 8.0); add('wind_roof', T['d6A'], 0.45, 14.0)
add('heartbeat_deep', T['e1A'], 0.6, 6.0); add('thunder_big', T['e1A'] + 0.5, 0.9, 5.0)
# ---- cuchillo: silencio y latido ----
add('knife_sheath', T['e3A'] + 0.4, 1.0, 2.0); add('rope_strain', T['e3A'] + 1.2, 0.9, 5.0); add('heartbeat_slow', T['e3A'] + 2.0, 1.0, T['crashA'] - T['e3A'] - 1.8); add('silence_tone', T['e3A'] + 4.4, 0.55, 3.0); add('reverse_swell', T['crashA'] - 2.2, 0.8, 3.0)
add('door_crash', T['crashA'], 1.0, 2.5); add('impact_hit', T['crashA'], 1.0, 2.5); add('sub_drop', T['crashA'], 1.0, 4.0); add('thunder_big', T['crashA'] + 0.05, 0.8, 5.0); add('police_shout_amb', T['crashA'] + 0.3, 0.9, 5.0)
add('stinger_hit', T['e5A'] - 0.05, 0.8, 2.0); add('radio_chat', T['e5A'] + 0.3, 0.5, 3.0); add('whoosh_slow', T['f1A'] - 0.2, 0.7, 2.5)
# ---- tarjeta final + glitch ----
add('lens_whoosh', T['vote'], 0.55); add('pop20', T['cta1'], 0.7); add('pop20', T['cta2'], 0.7); add('pop20', T['cta3'], 0.7)
add('glitch_noise', T['glitchA'] - 0.9, 1.0, 3.0); add('glitch_noise', D - 1.2, 1.0, 1.4); add('cam_beep', D - 0.9, 0.7, 1.0)
ev = [e for e in ev if os.path.exists(S + e[0] + '.mp3')]
inp = ['-i', 'audio_dia29/voces.wav']; fc = []; mlabs = []
for k, (f, st, du, fi, fo, v) in enumerate(MUS):
    if not os.path.exists(M + f + '.mp3'): print('FALTA musica', f); continue
    inp += ['-i', M + f + '.mp3']; i = len(mlabs) + 1; ms = int(max(0, st) * 1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02, du - fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); mlabs.append(f"[m{k}]")
base = 1 + len(mlabs); labs = []
for k, (f, t, v, dur) in enumerate(ev):
    inp += ['-i', S + f + '.mp3']; i = base + k; ms = int(max(0, t) * 1000)
    fc.append((f"[{i}:a]atrim=0:{dur:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05, dur - 0.15):.2f}:d=0.15,volume={v},adelay={ms}|{ms}[e{k}]") if dur else f"[{i}:a]volume={v},adelay={ms}|{ms}[e{k}]"); labs.append(f"[e{k}]")
fc.append(''.join(mlabs) + f"amix=inputs={len(mlabs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=1.0[sfx0]")
fc.append("[sfx0]asplit=1[sfxa]"); fc.append("[0:a]asplit=3[vo][vsc][vsc2]"); fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]"); fc.append("[sfxa][vsc2]sidechaincompress=threshold=0.02:ratio=2.5:attack=15:release=350[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D - 0.3:.2f}:d=0.3[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/dia29/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok', len(ev), 'efectos')
