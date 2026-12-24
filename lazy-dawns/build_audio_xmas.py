import json, subprocess
d = json.load(open('audio_xmas/lines.json')); D = d['total']; S = 'build/xmas/sfx/'; N = 'navidad_sel/'
# (archivo, inicio, duración, fade_in, fade_out, volumen, offset_en_pista)
MUS = [(N + 'Christmas_Stars_866.mp3', 0.0, 20.3, 1.0, 1.4, 0.80, 0),
       (N + 'Let_s_All_Dance_This_Christmas_911.mp3', 18.9, 41.2, 1.4, 1.6, 0.70, 0),
       (N + 'A_Rockin_Holiday__981.mp3', 58.4, 28.9, 1.2, 1.4, 0.62, 0),
       (N + 'Christmas_Lullaby_985.mp3', 85.9, 30.2, 1.4, 1.3, 0.80, 0),
       (N + 'My_Christmas_Prayer_912.mp3', 115.3, 17.6, 1.3, 1.0, 0.85, 0),
       (N + 'Everyday_Is_Like_Christmas_With_You_902.mp3', 131.9, D - 131.9, 1.2, 2.2, 0.85, 0),
       (N + 'villancicos/silent_night.mp3', 139.0, 18.0, 3.0, 3.0, 0.22, 0)]
EV = [('sleigh_bells', 0.9, 1.25, 9.0), ('magic_whoosh', 7.7, 0.9, 3.0), ('bell_ding', 9.1, 0.5, 2.0), ('snow_wind', 11.5, 0.55, 8.2), ('lights_on', 18.0, 0.0, 0.1),
      ('whoosh_tr', 58.55, 0.8, 1.5), ('whoosh_tr', 86.1, 0.8, 1.5), ('whoosh_tr', 115.35, 0.8, 1.5), ('whoosh_tr', 131.85, 0.8, 1.5),
      ('crash_ladder', 68.5, 1.2, 2.5), ('thud_comic', 68.85, 1.0, 1.3), ('thud_comic', 75.0, 0.9, 1.3), ('crash_ladder', 79.55, 1.25, 2.5), ('thud_comic', 79.95, 1.0, 1.3),
      ('laugh_group', 80.3, 0.95, 6.0), ('thud_comic', 87.55, 0.6, 1.0), ('bell_ding', 87.7, 0.7, 2.0), ('gift_magic', 96.7, 1.2, 3.5), ('gasp_soft', 97.4, 0.8, 2.5),
      ('star_magic', 118.2, 1.3, 4.5), ('lights_on', 118.9, 1.0, 3.0), ('hush_stop', 119.4, 1.0, 3.5), ('purple_hint', 150.4, 0.7, 3.0),
      ('cheer_group', 132.2, 1.1, 3.0), ('jingle_soft', 164.4, 0.8, 3.0), ('bell_ding', 164.6, 0.8, 2.0), ('snow_wind', 134.0, 0.35, 10.0)]
EV += [('fire_crackle', t, 0.28, 12.0) for t in (19.0, 30.0, 41.0, 52.0, 63.0, 74.0, 85.0, 96.0, 107.0, 118.0, 129.0, 140.0)]
EV = [e for e in EV if e[3] > 0.2 and e[2] > 0]
inp = ['-i', 'audio_xmas/voces.wav']; fc = []; ml = []
for k, (f, st, du, fi, fo, v, ss) in enumerate(MUS):
    inp += ['-i', f]; i = k + 1; ms = int(st * 1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss + du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02, du - fo):.2f}:d={fo},volume={v},aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[m{k}]" if True else ''); ml.append(f"[m{k}]")
b = 1 + len(MUS); el = []
for k, (f, t, v, du) in enumerate(EV):
    inp += ['-i', S + f + '.mp3']; i = b + k; ms = int(t * 1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={max(0.05, du - 0.25):.2f}:d=0.25,volume={v},aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml) + f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.8[mus]")
fc.append(''.join(el) + f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D}[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D - 1.2:.2f}:d=1.2[a]")
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ac', '2', '-ar', '48000', 'build/xmas/audio_final.wav'], capture_output=True, text=True)
print(r.stderr[-1500:] or 'audio ok')
