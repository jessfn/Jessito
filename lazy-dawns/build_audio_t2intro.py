import json, subprocess
d=json.load(open('audio_t2intro/lines.json')); D=d['total']; S='build/t2intro/sfx/'; M='build/t2intro/music/'
MUS=[('m_warm',0.0,41.0,0.8,1.2,0.75,4),('m_susp',40.2,D-40.2,0.4,1.2,0.9,0)]
EV=[('rec_beep',0.15,0.7,2.0),('glitch',0.0,0.8,1.5),('glitch',1.0,0.6,1.0),('room_tone',0.0,0.35,40.6),('lights_off',40.3,0.9,2.0),('phone_buzz',40.9,0.9,2.0),('glitch',47.0,0.7,1.2),('riser',47.5,0.7,4.5),('hit',54.6,1.0,2.5),('glitch',54.6,0.7,1.5),('phone_buzz',43.3,0.5,1.2)]
inp=['-i','audio_t2intro/voces.wav']; fc=[]; ml=[]
for k,(f,st,du,fi,fo,v,ss) in enumerate(MUS):
    inp+=['-i',M+f+'.mp3']; i=k+1; ms=int(st*1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss+du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02,du-fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); ml.append(f"[m{k}]")
b=1+len(MUS); el=[]
for k,(f,t,v,du) in enumerate(EV):
    inp+=['-i',S+f+'.mp3']; i=b+k; ms=int(t*1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05,du-0.15):.2f}:d=0.15,volume={v},adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml)+f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(el)+f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D}[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D-0.3:.2f}:d=0.3[a]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/t2intro/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1200:] or 'audio ok')
