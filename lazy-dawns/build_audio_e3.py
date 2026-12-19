import json, subprocess
d=json.load(open('audio_e3/lines.json')); D=d['total']-0.3; S='build/e3/sfx/'; M='build/e2/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
CD=ST('n2')-0.25
MUS=[('m_home',0.0,ST('n1')+0.5,0.3,1.5,0.7,0),('m_susp',ST('n1')-0.4,ST('n2')-ST('n1')+0.4,1.2,0.8,0.8,0),('m_end',CD-0.2,D-CD+0.2,0.8,0.8,0.9,0)]
EV=[('crowd',T:=ST('w1')-0.6,0.4,ST('h1')-ST('w1')),('door',ST('x1')-1.2,0.6,1.5),('doorbell',ST('x1')-1.2,0.5,1.5),('door',ST('h1')-1.1,0.7,1.5),('doorbell',ST('h1')-1.1,0.6,1.5),('hit',ST('h1')+2.6,1.0,1.5),('riser',ST('l4')-0.8,1.2,2),('buzz',ST('n1')+3.2,0.6,0.7),('hit',CD,1.8,2),('glitch',CD,0.8,0.8),('door',EN('h1')+0.1,0.6,1.5),('whisper',ST('n1'),0.8,1.4)]
inp=['-i','audio_e3/voces.wav','-i','build/slate2/a4.wav']; fc=[]; ml=[]
for k,(f,st,du,fi,fo,v,ss) in enumerate(MUS):
    inp+=['-i',M+f+'.mp3']; i=k+2; ms=int(st*1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss+du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02,du-fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); ml.append(f"[m{k}]")
b=2+len(MUS); el=['[sl]']
fc.append("[1:a]atempo=2.0,atempo=1.1,atrim=0:2.2,volume=1.0,aresample=44100,pan=mono|c0=c0[sl0];[sl0]aformat=channel_layouts=mono[sl]")
for k,(f,t,v,du) in enumerate(EV):
    inp+=['-i',S+f+'.mp3']; i=b+k; ms=int(t*1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05,du-0.2):.2f}:d=0.2,volume={v},adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml)+f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(el)+f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D}[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D-0.4:.2f}:d=0.4[a]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/e3/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1500:] or 'audio ok')
