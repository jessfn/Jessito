import json, subprocess, sys
d=json.load(open('audio_e8/lines.json')); D=d['total']-0.3; S='build/e8/sfx/'; M='build/e6/music/'
BY={l['id']:l for l in d['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
def WT(i,pre): return [w for w in BY[i]['words'] if w[0].strip(',.¿?…!¡').lower().startswith(pre)][0][1]
CD=ST('n3')-0.25; T_PUR=WT('h0','morado'); T_YEL=WT('m0','amarill'); T_GRN=WT('n1','verde'); T_BLU=WT('n1','azul'); T_RED=WT('n1','roja')
T_BLK=WT('n2','estall'); T_VAN=WT('n2','desapare'); T_GLS=WT('n2','reventa'); T_GRAB=ST('m3')+1.2; T_C0=ST('m1')-0.3; T_C1=EN('m2')+0.45; T_AZ=ST('l3')-0.12
MUS=[('m6_a',0.0,T_GRN-0.2,0.3,1.2,0.75,0),('m6_b',T_GRN-1.0,T_GRAB-(T_GRN-1.0)+0.3,1.2,1.0,0.85,0),('m5_present',T_GRAB-0.6,T_GLS+0.8-(T_GRAB-0.6),0.8,1.0,0.8,0),('m6_a',T_GLS+0.4,CD-(T_GLS+0.4)+0.2,0.8,0.8,0.75,40),('m_end',CD-0.2,D-CD+0.2,0.8,0.8,0.9,0)]
EV=[('wind',T_C0-0.25,1.0,6.0),('wind',T_C1-0.25,0.9,5.0),('wind',T_AZ-0.25,1.2,6.0),('wind',T_C0+0.2,max(0.5,T_C1-T_C0-0.4),1.2),('aud_stinger',2.2,1.1,3.0),('aud_scream',2.3,1.2,4.0),('ray_chime',T_PUR-0.05,0.6,2.0),('ray_chime',T_YEL-0.05,0.6,2.0),('ray_chime',T_GRN-0.05,0.6,2.0),('ray_chime',T_BLU-0.05,0.6,2.0),('ray_chime',T_RED-0.05,0.6,2.0),
 ('heartbeat',ST('m1'),0.9,4.0),('whisper',ST('m2'),0.5,1.4),('hit',T_GRAB,0.9,1.4),('riser',T_BLK-1.5,0.9,2.0),('dark_crystal',T_BLK-0.1,1.5,3.0),('boom',T_BLK,1.2,2.0),('vanish',T_VAN-0.05,1.2,2.5),('glass_shatter',T_GLS-0.1,1.6,3.5),('impact',T_GLS,1.4,3.0),('heartbeat',ST('l3')-0.4,1.0,3.0),('riser',CD-1.0,0.9,2.2),('hit',CD,1.8,2)]
inp=['-i','audio_e8/voces.wav','-i','build/slate2/a4.wav']; fc=[]; ml=[]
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
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[a]','-ac','2','-ar','48000','build/e8/audio_final.wav'],capture_output=True,text=True)
print(r.stderr[-1500:] or 'audio ok')
