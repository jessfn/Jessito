import json, subprocess, sys
import os; os.chdir('nova'); sys.path.insert(0,'.'); import e7_time as TM; os.chdir('..')
d=json.load(open('audio_e7/lines.json')); D=d['total']-0.3; S='build/e7/sfx/'; M='build/e6/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
T_CH=TM.remap(21.0); CD=ST('n3')-0.25; T_TOUCH=ST('n1')+0.9; T_BLAZE=[w for w in BY['n1']['words'] if w[0].startswith('encend')][0][1]; T_BRK=[w for w in BY['n2']['words'] if w[0].startswith('rompi')][0][1]; T_ENT=ST('m0')-0.9
MUS=[('m6_a',0.0,T_CH-0.2,0.3,1.4,0.75,0),('m6_b',T_CH-1.0,T_BLAZE-1.0-(T_CH-1.0),1.2,1.2,0.85,0),('m5_present',T_BLAZE-1.2,T_BRK+0.4-(T_BLAZE-1.2),1.0,1.0,0.8,0),('m6_a',T_BRK-0.2,CD-(T_BRK-0.2)+0.2,0.8,0.8,0.75,40),('m_end',CD-0.2,D-CD+0.2,0.8,0.8,0.9,0)]
EV=[('aud_stinger',2.2,1.1,3.0),('aud_scream',2.3,1.2,4.0),('riser',T_CH-1.4,0.8,2.0),('boom',T_CH-0.15,1.1,2.0),('wind',T_CH,0.3,6.0),('hum',T_CH+0.3,0.5,5.0),
 ('sphere',T_TOUCH-0.1,0.9,1.5),('riser',T_BLAZE-1.8,0.9,2.0),('boom',T_BLAZE,1.4,3.0),('hum',T_BLAZE+0.2,0.9,6.0),('rays',ST('l2')-0.2,0.8,4.0),('heartbeat',ST('h4'),1.0,4.0),
 ('glass_shatter',T_BRK-0.1,1.6,3.5),('impact',T_BRK,1.5,3.0),('mask_steps',T_ENT-0.3,1.1,3.5),('hit',ST('m0'),0.9,1.4),('whisper',ST('m1')-0.1,0.5,1.4),('heartbeat',ST('l3')-1.0,1.0,3.0),('riser',CD-1.0,0.9,2.2),('hit',CD,1.8,2)]
inp=['-i','audio_e7/voces.wav','-i','build/slate2/a4.wav']; fc=[]; ml=[]
for k,(f,st,du,fi,fo,v,ss) in enumerate(MUS):
    inp+=['-i',M+f+'.mp3']; i=k+2; ms=int(st*1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss+du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02,du-fo):.2f}:d={fo},volume={v},aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[m{k}]"); ml.append(f"[m{k}]")
b=2+len(MUS); el=['[sl]']
fc.append("[1:a]atempo=2.0,atempo=1.1,atrim=0:2.2,volume=1.0,aresample=44100,pan=stereo|c0=c0|c1=c0[sl]")
for k,(f,t,v,du) in enumerate(EV):
    inp+=['-i',S+f+'.mp3']; i=b+k; ms=int(t*1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05,du-0.2):.2f}:d=0.2,volume={v},aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml)+f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(el)+f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D},aresample=44100,pan=stereo|c0=c0|c1=c0[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D-0.4:.2f}:d=0.4[a]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/e7/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1500:] or 'audio ok')
