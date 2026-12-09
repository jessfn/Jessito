# Mezcla de los Dias 25-27 ("El fuego"): voces + instrumentales de trailer modernos por escena (ElevenLabs Music) + efectos de pelicula, con ducking bajo la voz y silencios dramaticos.
import json, subprocess, os
tl = json.load(open('build/dia25/timeline.json')); T = tl['T']; D = tl['DUR']
d = json.load(open('build/dia25/lines.json')); L = {l['id']: l for l in d['lines']}
S = 'build/dia25/sfx/'; M = 'build/dia25/music/'
# (archivo, inicio en video, duracion usada, fade in, fade out, volumen)
MUS = [('intro25', 0.0, T['slateA'] + 0.3, 0.3, 0.3, 0.9),
       ('hook25', T['slateA'] + 1.0, T['l2A'] - T['slateA'] - 0.8, 0.5, 0.8, 0.85),
       ('look25', T['l2A'] - 0.2, T['l5A'] - T['l2A'] + 0.2, 0.8, 0.5, 0.8),
       ('love25', T['l5A'] - 0.2, T['nightA'] - T['l5A'] + 0.2, 0.6, 0.4, 0.8),
       ('night25', T['nightA'] - 0.1, T['flameA'] - T['nightA'] + 0.4, 0.8, 0.3, 0.85),
       ('tension25', T['flameA'] - 0.3, T['l10A'] - T['flameA'] + 0.4, 0.4, 0.15, 0.9),
       ('fire25', T['l10A'] - 0.1, T['ashA'] - T['l10A'] + 0.1, 0.15, 0.1, 1.0),
       ('after25', T['ashA'] + 0.05, T['explA'] - T['ashA'] - 0.4, 0.4, 0.5, 0.8),
       ('reveal25', T['mA'] - 0.4, T['vote'] - T['mA'] + 0.2, 0.4, 0.3, 0.95),
       ('end25', T['vote'] - 0.2, D - T['vote'] + 0.2, 0.5, 1.2, 0.8)]
ev = []
def add(f, t, v=0.6, dur=None): ev.append((f, t, v, dur))
# intro (garaje)
add('garage_amb', 0.0, 0.5, 12.0); add('heartbeat_deep', 0.4, 0.4, 6.0); add('lighter_flick', 1.05, 0.95, 2.0); add('fire_crackle', 1.5, 0.3, 5.0)
add('riser_long', L['i1']['end'] - 3.4, 0.6, 6.0); add('woosh_dark', T['slateA'] - 0.15, 0.7, 1.5)
add('braam', T['slateA'] + 0.5, 1.0, 4.0); add('sub_drop', T['slateA'] + 0.55, 0.9, 4.0); add('impact_hit', T['slateA'] + 0.55, 0.7, 2.5); add('whoosh20', T['slateEnd'] - 0.8, 0.6)
# tres meses y policia
for a in (T['mes1'], T['mes2'], T['mes3']): add('stamp_thud', a, 0.8, 1.2)
add('calendar_flip', T['calA'] + 0.05, 0.7, 3.0); add('police_radio', T['boardA'], 0.5, 4.0); add('stinger_low', T['boardA'] + 1.5, 0.4, 3.0)
# cambios de look
for a in (T['hairA'], T['makeA'], T['collarA']): add('whoosh20', a - 0.15, 0.55); add('sparkle_magic', a - 0.05, 0.8, 3.0)
add('gold_clink', T['collarA'] + 0.2, 0.7, 1.5)
# pareja, Will, papas
add('roof_amb', T['l5A'] - 0.2, 0.35, 10.0); add('pop20', T['l5A'] + 0.5, 0.6); add('door_chime', T['willA'], 0.5, 1.5); add('whoosh20', T['willA'] - 0.1, 0.4)
add('whoosh20', T['l7A'] - 0.1, 0.4); add('roof_amb', T['l7A'], 0.3, 8.0); add('whoosh20', T['airA'] - 0.15, 0.55); add('airport_amb', T['airA'], 0.55, T['l7A'] + 3.0 - T['airA'] + 0.8)
# noche
add('woosh_dark', T['nightA'] - 0.15, 0.7, 1.5); add('night_amb', T['nightA'], 0.55, 12.0); add('heartbeat_deep', T['bedA'], 0.35, 6.0)
add('door_creak', T['intrA'] - 0.5, 0.75, 3.0); add('creep_steps', T['intrA'], 0.5, 4.0); add('stinger_low', T['intrA'] + 0.3, 0.5, 3.0)
add('lighter_flick', T['flameA'] - 0.55, 0.95, 2.0); add('fire_ignite', T['flameA'] - 0.2, 1.0, 3.0); add('fire_crackle', T['flameA'], 0.55, 8.0)
add('breath_weak', T['l9A'] + 0.3, 0.6, 5.0); add('heartbeat_fast', T['l9A'], 0.55, 8.0)
add('fire_roar', T['l9A'] - 0.3, 0.45, 12.0); add('riser_long', T['bigA'] - 3.0, 0.55, 6.0); add('impact_hit', T['bigA'], 0.8, 2.5); add('fire_roar', T['bigA'] + 2.0, 0.6, 12.0)
add('glass_break', T['bigA'] + 1.0, 0.7, 2.0)
add('smoke_alarm', T['l10A'] - 0.15, 0.7, T['doorA'] - T['l10A'] + 0.3)
add('door_kick', T['doorA'], 1.0, 2.5); add('impact_hit', T['doorA'] + 0.02, 0.6, 2.5); add('fire_radio', T['l11A'] - 0.2, 0.4, 4.0)
add('whoosh20', T['l11A'] + 1.5, 0.5)
add('fire_roar', T['l12A'] - 0.2, 0.75, T['ashA'] - T['l12A'] + 0.4); add('collapse', T['ashA'] - 0.15, 0.95, 4.0); add('woosh_dark', T['ashA'] - 0.2, 0.6, 1.5)
add('fire_crackle', T['ashA'] + 0.3, 0.45, 8.0); add('night_amb', T['ashA'], 0.3, 6.0)
# ambulancia y explosion
add('siren_amb', T['ambA'], 0.45, T['explA'] - T['ambA'] + 0.15)
add('explosion', T['explA'] - 0.1, 1.15, 6.0); add('sub_drop', T['explA'], 0.95, 4.0); add('debris_fall', T['explA'] + 0.35, 0.7, 6.0); add('fire_crackle', T['explA'] + 1.5, 0.45, 8.0)
add('riser_long', T['mA'] - 1.0, 0.5, 6.0); add('braam', T['mBigA'] - 0.1, 1.0, 4.0); add('sub_drop', T['mBigA'], 0.9, 4.0); add('fire_roar', T['mA'], 0.55, T['vote'] - T['mA'])
hr = L['l14']['words'][-1][1]
add('impact_hit', hr - 0.05, 0.9, 2.5); add('heartbeat_deep', hr, 0.7, 6.0)
# votacion
add('whoosh20', T['vote'], 0.55); add('pop20', T['optA'], 0.7); add('pop20', T['optB'], 0.7); add('pop20', T['cta1'], 0.55); add('pop20', T['cta2'], 0.55); add('pop20', T['cta3'], 0.55)
ev = [e for e in ev if os.path.exists(S + e[0] + '.mp3')]
inp = ['-i', 'audio_dia25/voces.wav']; fc = []; mlabs = []
for k, (f, st, du, fi, fo, v) in enumerate(MUS):
    if not os.path.exists(M + f + '.mp3'): print('FALTA musica', f); continue
    inp += ['-i', M + f + '.mp3']; i = len(mlabs) + 1; ms = int(max(0, st) * 1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02, du - fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); mlabs.append(f"[m{k}]")
base = 1 + len(mlabs); labs = []
for k, (f, t, v, dur) in enumerate(ev):
    inp += ['-i', S + f + '.mp3']; i = base + k; ms = int(max(0, t) * 1000)
    fc.append((f"[{i}:a]atrim=0:{dur:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05, dur - 0.15):.2f}:d=0.15,volume={v},adelay={ms}|{ms}[e{k}]") if dur else f"[{i}:a]volume={v},adelay={ms}|{ms}[e{k}]"); labs.append(f"[e{k}]")
fc.append(''.join(mlabs) + f"amix=inputs={len(mlabs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.62[mus]")
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx]")
fc.append("[0:a]asplit=2[vo][vsc]"); fc.append("[mus][vsc]sidechaincompress=threshold=0.015:ratio=9:attack=15:release=450[mduck]")
fc.append(f"[vo]volume=1.25[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D - 1.0:.2f}:d=1.0[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/dia25/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok', len(ev), 'efectos')
