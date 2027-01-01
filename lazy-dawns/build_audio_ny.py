import json, subprocess, random, math
d=json.load(open('audio_ny/lines.json')); D=d['total']-0.3; S='build/ny/sfx/'; M='build/ny/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
T_C0=ST('c0_k'); T_FEL=ST('f_k'); T_N3=ST('n3'); T_TXT=T_N3+1.6
RV=[(ST('n1')-0.25,ST('n2')-0.1),(ST('c7_k')-0.15,EN('c7_k')+0.2),(ST('c9_k')-0.15,ST('f_k')-0.05),(ST('ma1')-0.2,EN('ma1')+0.65)]
# (archivo, inicio, duración, fade_in, fade_out, volumen, offset_en_pista)
MUS=[('ny_a',0.0,ST('n1')-0.2,0.4,1.4,0.80,0),
     ('ny_rev',ST('n1')-0.6,ST('n2')+0.2-(ST('n1')-0.6),1.0,0.8,0.75,0),
     ('ny_b',ST('n2')-0.3,T_FEL-(ST('n2')-0.3)+0.3,0.6,0.15,0.85,6),
     ('ny_a',T_FEL-0.05,2.6,0.05,1.0,0.95,14),
     ('ny_c',T_FEL+1.4,D-(T_FEL+1.4),1.6,1.6,0.90,0)]
# escuchar los fuegos artificiales programados (misma semilla que el compositor)
random.seed(5); RC=[0,1,2,3,4]; fws=[]
tt=4.0
while tt<T_C0-1: random.uniform(120,960); random.uniform(1150,1800); random.choice(RC); random.uniform(0.7,1.0); fws.append((tt,0.45)); tt+=random.uniform(2.2,3.4)
EV=[('aud_stinger',2.2,1.1,3.0),('aud_scream',2.3,1.2,4.0),('wind',RV[0][0]-0.25,1.0,5.0),('wind',RV[1][0]-0.2,0.7,4.0),('wind',RV[1][1]-0.2,0.7,4.0),('wind',RV[2][0]-0.2,0.7,4.0),('wind',RV[2][1]-0.2,0.7,4.0),('wind',RV[3][0]-0.2,0.8,4.0),('wind',RV[3][1]-0.2,0.8,4.0),
    ('glass_clink',ST('su0')+1.5,1.2,1.2),('party_horn',ST('y0')+1.0,1.5,1.2),('party_horn',ST('no0')+3.0,1.5,1.0),('crowd_cheer',ST('k0')+2.6,2.4,1.5),
    ('heartbeat',ST('ma0')-0.1,1.0,3.0),('riser',ST('n2'),2.0,1.8),('clock_tick',T_C0-0.4,T_FEL-T_C0+0.3,2.0),('clock_chime',T_FEL-0.2,4.0,2.2),
    ('champagne_pop',T_FEL-0.05,1.8,2.0),('party_horn',T_FEL,1.5,2.0),('crowd_cheer',T_FEL+0.1,3.5,2.6),('fw_crackle',T_FEL+0.2,3.0,2.0),('boom',T_FEL,1.2,1.6),
    ('fw_launch',T_TXT-1.2,1.6,1.6),('fw_boom',T_TXT-0.1,2.5,1.6),('fw_crackle',T_TXT+0.2,3.0,1.6),('balloon_pop',T_FEL+1.2,0.8,1.0),('balloon_pop',T_FEL+2.0,0.8,1.0)]
for (a,v) in fws: EV.append(('fw_boom',a+0.05,1.8,v*2.4)); EV.append(('fw_launch',a-0.65,0.7,v*1.5))
for j in range(10): EV.append(('fw_boom',ST(f'c{j}_k')+0.08,1.4,1.2))
for k in range(9): EV.append(('fw_boom',T_FEL+0.1+0.05*k,2.2,1.6))
tt=T_FEL+1.2
random.seed(99)
while tt<D-4: EV.append(('fw_boom',tt,1.6,0.9)); tt+=random.uniform(0.9,1.6)
inp=['-i','audio_ny/voces.wav','-i','build/slate2/a4.wav']; fc=[]; ml=[]
for k,(f,st,du,fi,fo,v,ss) in enumerate(MUS):
    inp+=['-i',M+f+'.mp3']; i=k+2; ms=int(st*1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss+du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02,du-fo):.2f}:d={fo},volume={v},aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[m{k}]"); ml.append(f"[m{k}]")
b=2+len(MUS); el=['[sl]']
fc.append("[1:a]atempo=2.0,atempo=1.1,atrim=0:2.2,volume=1.0,aresample=44100,pan=stereo|c0=c0|c1=c0[sl]")
for k,(f,t,du,v) in enumerate(EV):
    inp+=['-i',S+f+'.mp3']; i=b+k; ms=max(0,int(t*1000))
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05,du-0.2):.2f}:d=0.2,volume={v},aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml)+f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(el)+f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D},aresample=44100,pan=stereo|c0=c0|c1=c0[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D-0.5:.2f}:d=0.5[a]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/ny/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1500:] or 'audio ok')
