import json, subprocess, numpy as np, math, hashlib
FPS=60; R='../audio_e3/'
d=json.load(open(R+'lines.json')); T=d['total']-0.3; N=int(T*FPS)
by={l['id']:l for l in d['lines']}; S=lambda i:by[i]['start']; En=lambda i:by[i]['end']
def pcm(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
KEY={'K':'l','M':'m','Y':'w','X':'x','D':'h'}
mouth={k:np.zeros(N+60) for k in 'lmwxh'}; wide={k:np.full(N+60,.5) for k in 'lmwxh'}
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
L_emo=E((0,S('l0'),'neutral'),(S('l0'),S('w1'),'worried'),(S('w1'),S('w2'),'serious'),(S('w2'),S('l3'),'neutral'),(S('l3'),S('x1'),'happy'),(S('x1'),S('n1'),'neutral'),(S('h1'),S('l4'),'surprise'),(S('l4'),999,'worried'))
M_emo=E((0,S('m1')+2,'worried'),(S('m1')+2,S('x1'),'neutral'),(S('x1'),S('n1'),'worried'),(S('h1'),999,'surprise'))
q=lambda v,s: round(v/s)*s
jobs={}; tr=[]
def reg(k,s):
    key=hashlib.md5(json.dumps([k,s],sort_keys=True).encode()).hexdigest()[:12]; jobs[key]=dict(k=k,s=s); return key
for f in range(N):
    t=f/FPS; tq=q(t,0.25); w=t*2*math.pi; r={}
    ml,mm,mw,mx,mh=(mouth[k][f] for k in 'lmwxh'); wl,wm=wide['l'][f],wide['m'][f]
    lz=dict(t=tq,mouth=q(ml,.2),wide=q(wl,.25),emo=emo(L_emo,t),bag=True,
        p=dict(aL1=26,aL2=-40,aR1=q(14+3*ml*math.sin(t*4.2),3),aR2=-38,tilt=q(3+2*math.sin(t*1.1)+3*ml*math.sin(t*3.3),1)))
    mr=dict(t=tq,mouth=q(mm,.2),wide=q(wm,.25),emo=emo(M_emo,t),phone=dict(side=1,screen='#e85a9a'),
        p=dict(aL1=q(9+12*mm*math.sin(t*4.4),3),aL2=q(3+8*mm*math.sin(t*3.9),3),aR1=14,aR2=-38,tilt=q(-3+2.5*math.sin(t*1.3+1)+3*mm*math.sin(t*3.1),1)))
    wl_=dict(t=tq,mouth=q(mw,.2),mood='warm',look=0,p=dict(aL1=q(8+8*mw*math.sin(t*4.4),3),aL2=q(3+6*mw*math.sin(t*3.9),3),aR1=q(8+10*mw*math.sin(t*4.1),3),aR2=3,tilt=q(-2+2*math.sin(t*1.2)+2*mw*math.sin(t*3.1),1)))
    dn=dict(t=tq,mouth=q(mx,.2),mood='warm',look=0,p=dict(aL1=q(8+8*mx*math.sin(t*4.2),3),aL2=3,aR1=q(10+6*mx*math.sin(t*3.7),3),aR2=3,tilt=q(2+2*math.sin(t*1.4)+2*mx*math.sin(t*3.0),1)))
    pl=1 if S('h1')-1.0<=t<S('h1')+3.3 else 0
    hm=dict(t=tq,mouth=q(mh,.2),mood='warm',look=0,p=dict(aL1=8,aL2=3,aR1=(70 if pl and 2.0<(t-S('h1')+1.0)<3.6 else 8),aR2=(-10 if pl and 2.0<(t-S('h1')+1.0)<3.6 else 3),tilt=q(1+1*mh*math.sin(t*3.0),1)))
    tr.append(dict(l=reg('l',lz),m=reg('m',mr),w=reg('w',wl_),x=reg('x',dn),h=reg('h',hm)))
json.dump(tr,open('../build/e3/tracks.json','w')); json.dump(jobs,open('../build/e3/jobs.json','w')); print(N,'frames',len(jobs),'unique sprites')
