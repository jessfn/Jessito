# Pistas de animacion (boca por audio, emociones, gestos) a 60 fps -> build/t2intro/tracks.json
import json, subprocess, numpy as np, math
FPS=60; R='../audio_t2intro/'
d=json.load(open(R+'lines.json')); T=d['total']; N=int(T*FPS)
def pcm(path):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',path,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
mouth={'K':np.zeros(N),'M':np.zeros(N),'N':np.zeros(N)}; wide={'K':np.full(N,.5),'M':np.full(N,.5),'N':np.full(N,.5)}
for L in d['lines']:
    a=pcm(R+f"lines/{L['id']}.mp3"); hop=16000//FPS; win=hop*2; n=len(a)//hop
    rms=np.array([np.sqrt(np.mean(a[i*hop:i*hop+win]**2)+1e-9) for i in range(n)])
    cen=[]
    for i in range(n):
        seg=a[i*hop:i*hop+win]*np.hanning(len(a[i*hop:i*hop+win])) if len(a[i*hop:i*hop+win])==win else np.zeros(win)
        sp=np.abs(np.fft.rfft(seg,512)); fr=np.fft.rfftfreq(512,1/16000); cen.append((sp*fr).sum()/(sp.sum()+1e-9))
    cen=np.array(cen); p=np.percentile(rms,92)+1e-9; m=np.clip(rms/p,0,1.2); m=np.where(m<0.12,0,np.clip(m,0,1))**0.75
    k=np.array([.25,.5,.25]); m=np.convolve(m,k,'same'); c=np.clip((cen-700)/1800,0,1); c=np.convolve(c,np.ones(5)/5,'same')
    s=int(L['start']*FPS)
    for i in range(n):
        if s+i<N: mouth[L['who']][s+i]=m[i]; wide[L['who']][s+i]=c[i]
byid={l['id']:l for l in d['lines']}
qw=[w for w in byid['a6']['words'] if w[0].startswith('qué')][0]; LAU0=qw[2]+0.05; LAU1=LAU0+1.3
# emociones: (t0,t1,emo)
def tl(*x): return list(x)
L_emo=tl((0,5.2,'happy'),(5.2,8.6,'worried'),(8.6,14.7,'serious'),(14.7,18.8,'serious'),(18.8,24.3,'happy'),(24.3,LAU0,'happy'),(LAU0,LAU1,'laugh'),(LAU1,29.3,'happy'),(29.3,32,'serious'),(32,36.6,'happy'),(36.6,41,'happy'),(41,43.9,'worried'),(43.9,48,'worried'),(48,60,'serious'))
M_emo=tl((0,1.0,'neutral'),(1.0,5.2,'happy'),(5.2,8.6,'happy'),(8.6,14.7,'serious'),(14.7,18.8,'worried'),(18.8,24.3,'happy'),(24.3,LAU0,'happy'),(LAU0,LAU1,'laugh'),(LAU1,29.3,'happy'),(29.3,32,'serious'),(32,36.6,'happy'),(36.6,41,'happy'),(41,43.9,'worried'),(43.9,44.6,'surprise'),(44.6,48,'worried'),(48,60,'serious'))
def emo_at(E,t):
    for a,b,e in E:
        if a<=t<b: return e
    return 'neutral'
tr=[]
for f in range(N):
    t=f/FPS; sp_l=mouth['K'][f]; sp_m=mouth['M'][f]
    # narrador: ambas en silencio con boca cerrada
    lz=dict(t=t,mouth=float(sp_l),wide=float(wide['K'][f]),emo=emo_at(L_emo,t),
            p=dict(aL1=38,aL2=-58,aR1=8+10*sp_l*math.sin(t*5.1)+3*math.sin(t*1.3),aR2=4+6*sp_l*math.sin(t*4.2),tilt=4+2.5*math.sin(t*1.1)+3*sp_l*math.sin(t*3.3)))
    mr=dict(t=t,mouth=float(sp_m),wide=float(wide['M'][f]),emo=emo_at(M_emo,t),
            p=dict(aL1=9+12*sp_m*math.sin(t*4.4),aL2=3+8*sp_m*math.sin(t*3.9),aR1=9+14*sp_m*math.sin(t*5.0+1),aR2=3+7*sp_m*math.sin(t*4.1),tilt=-3+2.5*math.sin(t*1.3+1)+3*sp_m*math.sin(t*3.1)))
    if 41<=t<44: lz['look']=-0.6; lz['p']['tilt']+=-4
    tr.append(dict(l=lz,m=mr))
json.dump(tr,open('../build/t2intro/tracks.json','w'))
print(N,'frames; risa',LAU0,LAU1)
