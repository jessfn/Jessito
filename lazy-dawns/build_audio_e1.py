import json, subprocess
d=json.load(open('audio_e1/lines.json')); D=d['total']; S='build/e1/sfx/'; M='build/e1/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
RE=ST('a1')-0.2; DO=EN('a5')+0.05; SU_=ST('d1'); BZ=ST('s4')-0.3; CD=ST('n3')-0.25
MUS=[('m_runway',2.3,RE-1.8,0.8,1.5,0.8,0),('m_home',RE-0.6,BZ-RE+0.9,1.2,1.2,0.55,0),('m_susp',BZ-0.4,D-BZ+0.4,1.0,1.2,0.85,0)]
EV=[('clap',2.3,2.0,1.5),('glitch',0.0,0.7,1.0),('crowd',3.8,0.9,10),('heels',4.0,0.9,8),('glitch',RE-0.05,0.9,0.8),('door',RE,1.0,3),('room',RE+0.5,0.35,min(36,D-RE-1)),('doorbell',DO,1.4,2),('door',SU_,1.0,3),('buzz',BZ,1.6,3),('ring',BZ+1.7,0.7,4),('glitch',BZ,1.0,0.8),('hit',ST('c2'),1.8,2),('riser',ST('n2'),1.6,3),('hit',CD,2.2,2),('glitch',CD,1.0,0.8)]
inp=['-i','audio_e1/voces.wav']; fc=[]; ml=[]
for k,(f,st,du,fi,fo,v,ss) in enumerate(MUS):
    inp+=['-i',M+f+'.mp3']; i=k+1; ms=int(st*1000)
    fc.append(f"[{i}:a]atrim={ss}:{ss+du:.2f},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0.02,du-fo):.2f}:d={fo},volume={v},adelay={ms}|{ms}[m{k}]"); ml.append(f"[m{k}]")
b=1+len(MUS); el=[]
for k,(f,t,v,du) in enumerate(EV):
    inp+=['-i',S+f+'.mp3']; i=b+k; ms=int(t*1000)
    fc.append(f"[{i}:a]atrim=0:{du:.2f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05,du-0.2):.2f}:d=0.2,volume={v},adelay={ms}|{ms}[e{k}]"); el.append(f"[e{k}]")
fc.append(''.join(ml)+f"amix=inputs={len(ml)}:normalize=0:duration=longest,apad=whole_dur={D},volume=0.7[mus]")
fc.append(''.join(el)+f"amix=inputs={len(el)}:normalize=0:duration=longest,apad=whole_dur={D}[sfx0]")
fc.append(f"[0:a]apad=whole_dur={D}[v0]"); fc.append("[v0]asplit=3[vo][vsc][vsc2]")
fc.append("[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450[mduck]")
fc.append("[sfx0][vsc2]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[sfx]")
fc.append(f"[vo]acompressor=threshold=0.05:ratio=3:attack=5:release=120:makeup=3,volume=1.75[vo2];[vo2][mduck][sfx]amix=inputs=3:normalize=0:duration=longest,volume=0.8,alimiter=limit=0.95,atrim=0:{D},afade=t=out:st={D-0.4:.2f}:d=0.4[a]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/e1/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1200:] or 'audio ok')
