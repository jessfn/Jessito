import json, subprocess
d=json.load(open('audio_e4/lines.json')); D=d['total']-0.3; S='build/e4/sfx/'; M='build/e4/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
CD=ST('n3')-0.25; TA=ST('n1')+1.2
MUS=[('m4_vip',0.0,TA+0.6,0.3,1.2,0.7,0),('m4_tension',TA-0.4,CD-TA+0.4,1.0,0.8,0.85,0),('m_end',CD-0.2,D-CD+0.2,0.8,0.8,0.9,0)]
EV=[('clubroom',0.3,0.5,TA),('door',ST('n1')+0.2,0.9,2.0),('door',ST('n1')+0.25,0.7,2.0),('aud_stinger',TA,1.1,3.0),('aud_scream',TA+0.1,1.2,4.0),('heels',TA+0.2,0.9,2.4),('riser',TA-0.8,0.8,1.8),('hit',ST('h4')+3.6,0.9,1.5),('aud_gasp',ST('h4')+4.0,0.9,3.0),('whisper',ST('h2')-0.2,0.5,1.4),('hit',ST('h6')+2.5,1.0,1.6),('riser',ST('h6')-0.5,0.9,2.8),('hit',CD,1.8,2),('glitch',CD,0.8,0.8)]
inp=['-i','audio_e4/voces.wav','-i','build/slate2/a4.wav']; fc=[]; ml=[]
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
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/e4/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1500:] or 'audio ok')
