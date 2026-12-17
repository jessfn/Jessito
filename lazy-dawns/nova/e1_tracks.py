import json, subprocess, numpy as np, math
FPS=60; R='../audio_e1/'
d=json.load(open(R+'lines.json')); T=d['total']; N=int(T*FPS)
by={l['id']:l for l in d['lines']}
def pcm(path): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',path,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
KEY={'K':'l','M':'m','SU':'s'}
mouth={k:np.zeros(N) for k in 'lms'}; wide={k:np.full(N,.5) for k in 'lms'}
for L in d['lines']:
    if L['who'] not in KEY: continue
    k=KEY[L['who']]; a=pcm(R+f"lines/{L['id']}.mp3"); hop=16000//FPS; win=hop*2; n=len(a)//hop
    rms=np.array([np.sqrt(np.mean(a[i*hop:i*hop+win]**2)+1e-9) for i in range(n)]); cen=[]
    for i in range(n):
        seg=a[i*hop:i*hop+win]
        if len(seg)==win: sp=np.abs(np.fft.rfft(seg*np.hanning(win),512)); fr=np.fft.rfftfreq(512,1/16000); cen.append((sp*fr).sum()/(sp.sum()+1e-9))
        else: cen.append(1000)
    cen=np.array(cen); p=np.percentile(rms,92)+1e-9; m=np.clip(rms/p,0,1.2); m=np.where(m<0.12,0,np.clip(m,0,1))**0.75
    m=np.convolve(m,[.25,.5,.25],'same'); c=np.clip((cen-700)/1800,0,1); c=np.convolve(c,np.ones(5)/5,'same'); s=int(L['start']*FPS)
    for i in range(n):
        if s+i<N: mouth[k][s+i]=m[i]; wide[k][s+i]=c[i]
def E(*x): return list(x)
def emo(Lst,t,df='neutral'):
    for a,b,e in Lst:
        if a<=t<b: return e
    return df
S=lambda i:by[i]['start']; En=lambda i:by[i]['end']
T_APT=S('a1')-0.2; T_SUE=S('d1'); T_BUZZ=S('s4')-0.3
L_emo=E((T_APT,S('a2'),'neutral'),(S('a2'),S('a3'),'happy'),(S('a3'),S('s1'),'happy'),(S('s1'),S('s3'),'happy'),(S('s3'),T_BUZZ+0.6,'happy'),(T_BUZZ+0.6,S('c1'),'surprise'),(S('c1'),S('c2'),'worried'),(S('c2'),999,'serious'))
M_emo=E((T_APT,S('a1')+2.3,'happy'),(S('a1')+2.3,S('a5'),'happy'),(S('a5'),S('s1'),'happy'),(S('s1'),S('s2'),'surprise'),(S('s2'),S('c1')-1.5,'happy'),(S('c1')-1.5,S('c1'),'worried'),(S('c1'),S('c2'),'worried'),(S('c2'),999,'worried'))
S_emo=E((T_SUE-0.3,S('s1'),'happy'),(S('s1'),S('s1')+2.0,'happy'),(S('s1')+2.0,S('s3'),'neutral'),(S('s3'),S('s4'),'neutral'),(S('s4'),T_BUZZ+1.0,'neutral'),(T_BUZZ+1.0,999,'surprise'))
tr=[]
for f in range(N):
    t=f/FPS; ml,mm,ms=mouth['l'][f],mouth['m'][f],mouth['s'][f]; w=t*2*math.pi
    # --- Lazy pasarela
    g=dict(t=t,mouth=0.0,wide=.5,emo='serious',outfit='gown',p=dict(aL1=12+9*math.sin(w*0.9),aL2=6,aR1=12-9*math.sin(w*0.9),aR2=6,tilt=1.5*math.sin(w*0.45)))
    # --- Lazy normal
    buzz=t>=T_BUZZ+0.3; bag=t>=S('s3')-0.2
    laR1,laR2=(14,-38)
    if buzz: laR1,laR2=(34,-118)
    lz=dict(t=t,mouth=float(ml),wide=float(wide['l'][f]),emo=emo(L_emo,t),phone=dict(side=1,screen='#4a6cf0',call=buzz),bag=bag,
        p=dict(aL1=(26+6*math.sin(w*.4) if bag else 10+10*ml*math.sin(t*4.7)),aL2=(-40 if bag else 4+6*ml*math.sin(t*3.9)),aR1=laR1+(3*ml*math.sin(t*4.2) if not buzz else 0),aR2=laR2,tilt=4+2.5*math.sin(t*1.1)+3*ml*math.sin(t*3.3)))
    if t>=S('c1')-0.3: lz['look']=0.5
    mr=dict(t=t,mouth=float(mm),wide=float(wide['m'][f]),emo=emo(M_emo,t),phone=dict(side=1,screen='#e85a9a'),
        p=dict(aL1=9+12*mm*math.sin(t*4.4),aL2=3+8*mm*math.sin(t*3.9),aR1=14+4*math.sin(t*1.1),aR2=-38,tilt=-3+2.5*math.sin(t*1.3+1)+3*mm*math.sin(t*3.1)))
    sp=dict(t=t,outfit='party1',hair='bobB',mouth=float(ms),wide=float(wide['s'][f]),emo=emo(S_emo,t),phone=dict(side=1,screen='#f2b8d8'),
        p=dict(aL1=10+16*ms*math.sin(t*4.6),aL2=4+10*ms*math.sin(t*3.8),aR1=14+3*math.sin(t*1.2),aR2=-38,tilt=-3+2*math.sin(t*1.2)+3*ms*math.sin(t*3.0)))
    tr.append(dict(g=g,l=lz,m=mr,s=sp))
json.dump(tr,open('../build/e1/tracks.json','w')); print(N,'frames')
