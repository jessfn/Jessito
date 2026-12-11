LK = 3.8
import json, subprocess, os
d = json.load(open('audio_dia30/lines.json')); L = {l['id']: l for l in d['lines']}; D = d['total'] + 13.0
S0 = lambda i: L[i]['start']; E0 = lambda i: L[i]['end']
S = 'build/dia30/sfx/'; M = 'build/dia30/music/'
VEND = d['total'] - 1.0; MONT0 = E0('i7'); GALA0 = MONT0 + 10 * LK; CARD = VEND + 4.0; T_UN = E0('e2') + 1.0
MUS = [('m_title', 0.0, 4.6, 0.2, 0.6, 0.95, 0), ('m_roofA', 3.6, E0('a7') - 3.0, 0.8, 1.5, 0.9, 0), ('m_child', E0('a7') - 1.0, 71.0, 1.5, 1.5, 0.95, 0), ('m_class', E0('b10') - 0.6, 30.0, 1.0, 1.0, 1.0, 0),
       ('m_dread', E0('c13') - 6.0, 18.0, 1.0, 0.5, 0.95, 0), ('m_cello', S0('d1') - 2.0, 42.0, 1.5, 1.5, 1.0, 0), ('m_tragic', T_UN + 5.5, S0('f1') - T_UN - 4.0, 1.5, 3.0, 0.9, 0),
       ('m_invest', S0('f1') - 1.0, 72.0, 1.0, 2.0, 0.95, 0), ('m_jail', E0('f12') - 0.5, 40.0, 1.0, 1.5, 1.0, 0), ('m_hope', E0('g6') + 0.8, MONT0 - E0('g6') + 3.0, 1.5, 3.0, 0.95, 0),
       ('m_epic1', MONT0 - 0.3, 9.1, 0.6, 0.9, 1.0, 0), ('m_epic2', MONT0 + 2 * LK, 9.1, 0.6, 0.9, 1.0, 0), ('m_epic3', MONT0 + 4 * LK, 9.1, 0.6, 0.9, 1.0, 0), ('m_epic4', MONT0 + 6 * LK, 9.1, 0.6, 0.9, 1.0, 0), ('m_epic5', MONT0 + 8 * LK, 9.1, 0.6, 0.9, 1.0, 0),
       ('m_gala', GALA0 - 0.3, VEND - GALA0 + 0.5, 0.05, 2.0, 1.0, 0), ('m_end', VEND - 0.3, 14.0, 0.8, 1.2, 0.7, 0)]
ev = []
def add(f, t, v=0.7, dur=None): ev.append((f, t, v, dur))
add('cam_beep', 0.2, 0.6, 2.0); add('braam', 0.9, 0.9, 4.0); add('sub_drop', 1.0, 0.8, 4.0)
add('rain_heavy', 3.6, 0.4, 25.0); add('wind_roof', 3.6, 0.4, 14.0); add('door_crash', S0('a2') - 0.5, 0.8, 2.5); add('thunder_crack', S0('a1') + 1.5, 0.9, 4.0); add('rope_creak', S0('a2'), 0.6, 4.0); add('heartbeat_deep', S0('a6') - 1.0, 0.6, 6.0); add('thunder_crack', S0('a6') - 0.4, 0.9, 4.0); add('thunder_big', S0('a7') + 2.2, 0.9, 5.0)
add('rev_cymbal', E0('a7') - 2.5, 0.6, 3.0); add('kids_play', E0('a7'), 0.45, 12.0); add('pencils_drop', S0('b2') + 2.0, 0.8, 2.5); add('wind_chimes_soft', E0('b4') + 0.5, 0.5, 3.0); add('paper_rustle', S0('b5') + 4.0, 0.5, 2.5); add('school_bell', S0('b6') - 1.5, 0.4, 3.0)
add('kitchen_amb', E0('b7'), 0.5, 14.5); add('paper_tear2', E0('b8') + 1.5, 0.6, 2.0); add('kid_sob', E0('b10') + 2.5, 0.3, 4.0)
add('stinger_low', S0('c6') - 0.05, 1.0, 3.0); add('heart_stop', S0('c6'), 0.9, 2.5); add('kids_laugh', S0('c7') - 0.2, 0.7, 4.0); add('phone_ring', S0('c13') - 1.6, 0.5, 2.0)
add('rain_heavy', E0('c13'), 0.55, 20.0); add('phone_ring', S0('c14') - 0.3, 0.6, 2.0); add('heartbeat_deep', S0('c14') + 2.5, 0.6, 3.0); add('car_crash_far', S0('c15') - 0.85, 1.0, 4.0); add('ambulance', S0('c15') + 0.8, 0.6, 9.0); add('umbrella_rain', S0('d1'), 0.55, 14.0); add('marker_x', S0('d2') + 5.0, 0.8, 2.5); add('rain_roof', E0('d2'), 0.45, 6.0)
add('swell_up', S0('e1') - 0.3, 0.5, 4.0); add('thunder_big', E0('e2') + 0.4, 1.0, 5.0); add('heartbeat_slow', E0('e2') - 0.8, 1.0, 6.0); add('whoosh_slow', T_UN - 0.1, 0.8, 2.5); add('thunder_crack', T_UN - 0.05, 0.9, 4.0); add('mask_fall', T_UN + 4.2, 1.0, 4.0); add('silence_tone', T_UN + 0.4, 0.5, 4.0); add('thunder_crack', T_UN + 4.5, 0.8, 4.0); add('sob_single', T_UN + 5.5, 0.4, 5.0); add('heartbeat_slow', T_UN + 4.6, 0.7, 5.0)
add('whoosh_slow', S0('e3') + 0.6, 0.7, 2.5); add('sub_drop', S0('e3') + 2.2, 0.7, 3.0)
add('rain_heavy', S0('e3'), 0.35, 97.0); add('sob_woman', S0('e6'), 0.6, 8.0); add('thunder_crack', S0('e7') - 0.2, 0.8, 4.0); add('stairs_heavy', S0('e9a') - 3.8, 0.7, 3.8); add('door_crash', S0('e9a') - 0.6, 0.8, 2.5); add('thunder_big', S0('e9a') - 0.8, 0.8, 5.0)
add('police_shout_amb', S0('e10') - 1.5, 0.8, 5.0); add('siren_amb', S0('e10') - 1.0, 0.45, 10.0); add('thunder_crack', S0('e11'), 0.8, 4.0); add('sob_single', S0('e12'), 0.7, 5.0)
add('siren_amb', E0('e12'), 0.4, 7.0); add('station_amb', S0('f1'), 0.4, 64.0); add('vhs_rewind', S0('f5') - 0.3, 0.9, 2.5); add('cam_beep', S0('f5'), 0.6, 2.0); add('door_crash', E0('f11') - 0.3, 0.9, 2.5); add('sig_loss', E0('f11') + 0.3, 0.9, 3.0)
add('jail_phone', E0('f12'), 0.5, 20.0); add('kids_play', E0('g3'), 0.5, 4.5); add('gavel', S0('h2') - 0.3, 0.8, 2.0); add('hospital_beep', S0('h4'), 0.35, 27.0); add('sparkle_magic', E0('h6') + 0.5, 0.6, 3.0)
add('notif_buzz', S0('i4') - 0.6, 0.7, 2.0); add('many_notifs', S0('i2'), 0.4, 4.0); add('sparkle_magic', E0('i5'), 0.6, 3.0)
for k in range(10): add('whoosh_fast', MONT0 + k * LK - 0.15, 0.6, 1.4); add('cam_flashes', MONT0 + k * LK, 0.5, 4.0)
add('applause', MONT0, 0.55, 12.0); add('applause', MONT0 + 11.5, 0.55, 12.0); add('crowd_chant', MONT0 + 7.6, 0.6, 12.0); add('applause', MONT0 + 20.0, 0.55, 12.0); add('crowd_chant', MONT0 + 15.2, 0.6, 12.0); add('applause', MONT0 + 30.0, 0.55, 12.0); add('crowd_chant', MONT0 + 26.6, 0.6, 12.0)
add('swell_up', GALA0 - 3.8, 0.8, 4.0); add('drop_hit', GALA0, 1.0, 3.0); add('confetti_pop', GALA0 + 0.2, 0.9, 2.0); add('applause', GALA0, 0.6, 12.0); add('crowd_chant', GALA0 + 6.0, 0.55, 12.0)
add('rewind_vhs', VEND, 1.0, 4.0); add('hit_boom', CARD, 0.9, 3.0)
for dt in (0.2, 1.0, 2.2, 3.2): add('pop20', CARD + dt, 0.7)
add('sig_loss', D - 0.7, 0.9, 1.0)
ev = [e for e in ev if os.path.exists(S + e[0] + '.mp3') and os.path.getsize(S + e[0] + '.mp3') > 3000]
inp = ['-i', 'audio_dia30/voces.wav']; fc = []; mlabs = []
for k, (f, st, du, fi, fo, v, ss) in enumerate(MUS):
    if not os.path.exists(M + f + '.mp3'): print('FALTA musica', f); continue
    inp += ['-i', M + f + '.mp3']; i = len(mlabs) + 1; ms = int(max(0, st) * 1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss + du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02, du - fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); mlabs.append(f"[m{k}]")
base = 1 + len(mlabs); labs = []
for k, (f, t, v, dur) in enumerate(ev):
    inp += ['-i', S + f + '.mp3']; i = base + k; ms = int(max(0, t) * 1000)
    fc.append((f"[{i}:a]atrim=0:{dur:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05, dur - 0.15):.2f}:d=0.15,volume={v},adelay={ms}|{ms}[e{k}]") if dur else f"[{i}:a]volume={v},adelay={ms}|{ms}[e{k}]"); labs.append(f"[e{k}]")
fc.append(''.join(mlabs) + f"amix=inputs={len(mlabs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=longest,apad=whole_dur={D},volume=1.0[sfx0]")
fc.append("[sfx0]asplit=1[sfxa]"); fc.append(f"[0:a]apad=whole_dur={D}[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]"); fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]"); fc.append("[sfxa][vsc2]sidechaincompress=threshold=0.02:ratio=2.5:attack=15:release=350[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D - 0.3:.2f}:d=0.3[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/dia30/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok', len(ev), 'efectos')
