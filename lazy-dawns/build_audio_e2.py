import json, subprocess
d=json.load(open('audio_e2/lines.json')); D=d['total']-0.3; S='build/e2/sfx/'; M='build/e2/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
CQ=ST('c0')-0.1; PA=ST('n2'); CD=ST('n4')-0.25
MUS=[('m_call',1.0,PA-1.0+1.0,0.8,2.5,0.75,0),('m_party',PA-0.3,ST('n3')-PA+1.0,0.6,1.8,0.7,0),('m_end',ST('p7')-0.2,D-ST('p7')+0.2,1.0,0.8,0.9,0)]
EV=[('ring',CQ-1.3,1.3,3),('hit',ST('w3')+0.0,1.5,2),('hangup',EN('w3')+0.05,0.9,3),('whisper',ST('s1')-0.6,1.4,2),
    ('clubroom',PA-0.2,2.6,min(6,EN('p1')-PA)+4),('crowd',PA+0.4,0.45,min(12,CD-PA-1)),('splash',ST('p1')-0.25,1.4,2),('riser',ST('p5')+1.5,1.6,2),('hit',ST('n3'),1.8,2),('riser',ST('n3')+1.5,1.8,2.5),('hit',CD,2.0,2),('glitch',CD,0.9,0.8),('glitch',PA-0.05,0.9,0.8),('glitch',CQ,0.7,0.7)]
inp=['-i','audio_e2/voces.wav','-i','build/slate2/a4.wav']; fc=[]; ml=[]
for k,(f,st,du,fi,fo,v,ss) in enumerate(MUS):
    inp+=['-i',M+f+'.mp3']; i=k+2; ms=int(st*1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss+du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02,du-fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); ml.append(f"[m{k}]")
b=2+len(MUS); el=['[sl]']
fc.append("[1:a]volume=1.0,aresample=44100,pan=mono|c0=c0[sl0];[sl0]aformat=channel_layouts=mono[sl]")
for k,(f,t,v,du) in enumerate(EV):
    inp+=['-i',S+f+'.mp3']; i=b+k; ms=int(t*1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05,du-0.2):.2f}:d=0.2,volume={v},adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml)+f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(el)+f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D}[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D-0.4:.2f}:d=0.4[a]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/e2/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1500:] or 'audio ok')
