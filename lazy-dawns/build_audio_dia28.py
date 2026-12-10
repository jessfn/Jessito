# Mezcla del Dia 28 ("La foto"): voces emotivas + instrumentales de suspenso por escena (ElevenLabs Music) + efectos de pelicula, con ducking bajo la voz y silencios dramaticos.
import json, subprocess, os
tl = json.load(open('build/dia28/timeline.json')); T = tl['T']; D = tl['DUR']
d = json.load(open('build/dia28/lines.json')); L = {l['id']: l for l in d['lines']}
S = 'build/dia28/sfx/'; M = 'build/dia28/music/'
SQ = (68.74 - 63.411) / 4
# (archivo, inicio en video, duracion usada, fade in, fade out, volumen)
MUS = [('intro28', 0.0, T['slateA'] + 0.3, 0.3, 0.25, 0.95),
       ('dawn28', T['slateEnd'] - 1.0, T['uncovA'] - T['slateEnd'] + 1.2, 0.8, 0.5, 0.85),
       ('photo28', T['uncovA'] - 0.3, T['l4A'] - T['uncovA'] + 0.6, 0.6, 0.3, 1.0),
       ('station28', T['l4A'] - 0.1, 29.0, 0.5, 0.5, 0.8), ('station28', T['l4A'] + 28.6, T['l10A'] - T['l4A'] - 28.4, 0.8, 0.3, 0.6),
       ('search28', T['l10A'] - 0.1, T['l11A'] - T['l10A'] + 0.1, 0.2, 0.25, 1.0),
       ('will28', T['l11A'] - 0.1, T['phoneA'] - T['l11A'] - 0.1, 0.6, 0.7, 0.85),
       ('phone28', T['l13A'] - 0.3, T['kickA'] - T['l13A'] + 0.2, 0.6, 0.15, 0.95),
       ('hotel28', T['kickA'] - 0.15, T['heartA'] - T['kickA'] + 0.05, 0.2, 0.05, 1.0),
       ('end28', T['heartA'] + 1.0, D - T['heartA'] - 1.0, 0.8, 1.4, 0.8)]
ev = []
def add(f, t, v=0.6, dur=None): ev.append((f, t, v, dur))
# ---- intro: azotea bajo la lluvia ----
add('rain_roof', 0.0, 0.6, 6.5); add('distant_fire', 0.0, 0.45, 6.4); add('heartbeat_deep', 0.2, 0.4, 6.0); add('whisper_hiss', 0.5, 0.3, 3.0)
add('thunder_crack', 1.25, 1.0, 4.0); add('pocket_pat', 1.8, 0.9, 3.0); add('thunder_crack', 3.15, 0.95, 4.0); add('reverse_swell', 3.5, 0.7, 3.0)
add('fist_rail', 5.55, 0.6, 1.5); add('thunder_crack', 5.9, 1.0, 3.0); add('stinger_hit', 5.95, 0.8, 2.0)
add('lens_whoosh', T['slateA'] - 0.15, 0.7); add('braam', T['slateA'] + 0.5, 1.0, 4.0); add('sub_drop', T['slateA'] + 0.55, 0.9, 4.0); add('impact_hit', T['slateA'] + 0.55, 0.7, 2.5); add('lens_whoosh', T['slateEnd'] - 0.8, 0.6)
# ---- escombros ----
add('ruins_dawn', T['slateEnd'] - 0.5, 0.6, 15.0); add('fire_crackle', T['l1A'], 0.22, 8.0); add('heartbeat_deep', T['l1A'] + 3, 0.3, 6.0)
add('debris_dig', T['l2A'] + 0.1, 0.6, 3.5); add('flashlight_click', T['l2A'] + 0.5, 0.8, 1.0); add('flashlight_click', T['l2A'] + 1.1, 0.7, 1.0)
add('paper_rustle', T['uncovA'] + 0.15, 0.95, 2.5); add('stinger_hit', T['uncovA'] + 0.3, 0.6, 2.0)
add('camera_flash', T['l3A'] - 0.05, 0.3, 1.5); add('paper_burn', T['l3A'], 0.4, 6.0); add('heartbeat_deep', T['l3A'] - 0.2, 0.6, 7.0)
add('reverse_swell', T['xA'] - 1.6, 0.8, 3.0); add('marker_scribble', T['xA'], 0.9, 1.6); add('impact_hit', T['xA'] + 0.04, 0.9, 2.5); add('stamp_thud', T['xA'] + 0.3, 0.9, 1.2); add('sub_drop', T['xA'] + 0.3, 0.8, 4.0)
# ---- comisaria ----
add('lens_whoosh', T['l4A'] - 0.15, 0.6); add('office_amb', T['l4A'], 0.5, 15.0); add('office_amb', T['l4A'] + 14.0, 0.5, 15.0); add('office_amb', T['l4A'] + 28.0, 0.5, 8.0)
add('desk_slide', T['l4A'] + 0.05, 0.75, 1.5); add('clock_tick', T['l4A'], 0.35, 12.0); add('clock_tick', T['l4A'] + 12, 0.35, 12.0); add('clock_tick', T['l4A'] + 24, 0.35, 10.0)
add('light_buzz', T['l4A'] + 3.0, 0.35, 3.0); add('gasp_soft', T['l5A'] + 0.1, 0.55, 2.0); add('chair_creak', T['l6A'] + 1.0, 0.5, 2.0)
add('desk_slide', T['falseA'] - 0.3, 0.6, 1.5); add('stinger_hit', T['falseA'], 0.7, 2.0); add('paper_rustle', T['falseA'] + 0.3, 0.5, 2.0)
add('marker_circle', T['circA'], 0.85, 1.6); add('stinger_hit', T['danteA'], 1.0, 2.0); add('impact_hit', T['danteA'] + 0.02, 0.8, 2.5); add('sub_drop', T['danteA'] + 0.02, 0.7, 4.0)
add('lens_whoosh', T['l8A'] - 0.1, 0.5); add('paper_rustle', T['stringA'], 0.45, 2.0); add('paper_rustle', T['womanA'], 0.4, 2.0); add('heartbeat_deep', T['feetA'] - 1.0, 0.5, 5.0); add('stamp_thud', T['feetA'], 0.8, 1.2)
add('reverse_swell', T['l9A'] - 0.6, 0.6, 3.0); add('impact_hit', T['l9A'] + 0.6, 0.5, 2.5)
# ---- busqueda (montaje) ----
add('calendar_flip', T['l10A'], 0.9, 3.0); add('stamp_thud', T['l10A'] + 0.15, 0.8, 1.2)
for i in range(1, 4): add('page_swipe', T['l10A'] + i * SQ - 0.05, 0.75, 1.0); add('stamp_thud', T['l10A'] + i * SQ + 0.12, 0.75, 1.2)
add('poster_tear', T['l10A'] + SQ, 0.7, 2.5); add('rain_roof', T['l10A'] + SQ, 0.4, 4.0); add('patrol_rain', T['l10A'] + 2 * SQ, 0.7, 4.0); add('radio_static', T['l10A'] + 3 * SQ, 0.5, 2.5)
# ---- Will bajo la lluvia ----
add('lens_whoosh', T['l11A'] - 0.1, 0.5); add('rain_roof', T['l11A'] - 0.2, 0.5, 8.5); add('patrol_rain', T['l11A'], 0.28, 7.0); add('thunder_crack', 71.4, 0.8, 4.0); add('thunder_crack', 74.9, 0.95, 4.0); add('heartbeat_deep', T['l12A'], 0.35, 3.0)
# ---- el telefono ----
add('heartbeat_deep', T['phoneA'], 0.35, 2.5); add('phone_ring', T['phoneA'] + 0.38, 0.85, 1.35); add('phone_pick', T['l13A'] - 0.15, 0.7, 1.0)
# ---- hotel ----
add('car_door', T['hotelA'], 0.55, 2.0); add('rain_roof', T['hotelA'], 0.55, 3.0); add('radio_static', T['hotelA'] + 0.2, 0.4, 2.5); add('lens_whoosh', T['corrA'] - 0.1, 0.6)
add('swat_steps', T['corrA'], 0.8, T['kickA'] - T['corrA'] + 0.2); add('heartbeat_fast', T['corrA'], 0.5, 3.0)
add('door_kick', T['kickA'], 1.0, 2.5); add('impact_hit', T['kickA'] + 0.02, 0.7, 2.5); add('sub_drop', T['kickA'], 0.8, 4.0)
add('hotel_amb', T['kickA'], 0.55, 13.0); add('bulb_swing', T['kickA'], 0.5, 12.0); add('light_buzz', T['kickA'], 0.35, 3.0)
add('stinger_hit', T['revealA'], 0.9, 2.0); add('rope_creak', T['revealA'], 0.55, 4.0); add('chair_scrape', T['revealA'] + 0.4, 0.5, 2.0); add('hoarse_breath', T['revealA'] - 0.1, 0.85, 7.0); add('heartbeat_deep', T['revealA'], 0.55, 8.0)
add('whisper_hiss', T['l14A'], 0.3, 4.0); add('rope_creak', T['l14A'] + 1.8, 0.45, 3.0); add('impact_hit', L['l14']['words'][2][1], 0.5, 2.5)
# ---- corazon detenido / votacion ----
add('heart_stop', T['heartA'] - 0.1, 1.0, 4.0); add('sub_drop', T['heartA'] + 0.05, 0.6, 4.0)
add('whisper_hiss', L['l15']['words'][4][1], 0.25, 4.0)
add('lens_whoosh', T['vote'], 0.55); add('stinger_hit', T['vote'], 0.5, 2.0); add('pop20', T['optA'], 0.7); add('pop20', T['optB'], 0.7); add('pop20', T['cta1'], 0.55); add('pop20', T['cta2'], 0.55); add('pop20', T['cta3'], 0.55)
ev = [e for e in ev if os.path.exists(S + e[0] + '.mp3')]
inp = ['-i', 'audio_dia28/voces.wav']; fc = []; mlabs = []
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
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D - 1.2:.2f}:d=1.2[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/dia28/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok', len(ev), 'efectos')
