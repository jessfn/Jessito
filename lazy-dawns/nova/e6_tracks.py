import json, subprocess, numpy as np, math, hashlib
FPS=60; R='../audio_e6/'
d=json.load(open(R+'lines.json')); T=d['total']-0.3; N=int(T*FPS)
by={l['id']:l for l in d['lines']}; S=lambda i:by[i]['start']; En=lambda i:by[i]['end']
def pcm(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
KEY={'K':'l','M':'m','Y':'w','X':'x','HA':'a'}
mouth={k:np.zeros(N+60) for k in 'lmwxa'}; wide={k:np.full(N+60,.5) for k in 'lmwxa'}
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
L_emo=E((0,S('l0'),'neutral'),(S('l0'),S('l2'),'serious'),(S('l2'),999,'surprise'))
M_emo=E((0,S('m2'),'worried'),(S('m2'),999,'surprise'))
q=lambda v,s: round(v/s)*s
jobs={}; tr=[]
def reg(k,s):
    key=hashlib.md5(json.dumps([k,s],sort_keys=True).encode()).hexdigest()[:12]; jobs[key]=dict(k=k,s=s); return key
import human
HU=human.Human(mouth,N,'lmwxa',dict(l=430,m=600,w=770,x=940,a=170),dict(l=0.7,m=2.3,w=4.1,x=5.6,a=1.5))
BODY=[]
for f in range(N):
    t=f/FPS; tq=q(t,0.25); r={}
    ml,mm,mw,mx,ma=(mouth[k][f] for k in 'lmwxa'); wl,wm,wa=wide['l'][f],wide['m'][f],wide['a'][f]
    RC=max(0,min(1,(t-(S('l1')-0.6))/0.5))*(1-max(0,min(1,(t-(S('y1')-0.5))/0.6)))
    P=lambda k,b: {a_:q(v,3) if a_!='tilt' else q(v,1) for a_,v in HU.pose(k,f,b,mouth[k][f]).items()}
    pl=P('l',dict(aL1=26,aL2=-40,aR1=14,aR2=-38,tilt=3)); pl['aL1']=q(pl['aL1']*(1-RC)+(90+HU.drift('l',t,3))*RC,3); pl['aL2']=q(pl['aL2']*(1-RC)+(-30)*RC,3)
    lz=dict(t=tq,mouth=q(ml,.2),wide=q(wl,.25),emo=emo(L_emo,t),bag=True,p=pl)
    mr=dict(t=tq,mouth=q(mm,.2),wide=q(wm,.25),emo=emo(M_emo,t),phone=dict(side=1,screen='#e85a9a'),p=P('m',dict(aL1=9,aL2=3,aR1=14,aR2=-38,tilt=-3)))
    wl_=dict(t=tq,mouth=q(mw,.2),mood='warm',look=0,p=P('w',dict(aL1=8,aL2=3,aR1=8,aR2=3,tilt=-2)))
    dn=dict(t=tq,mouth=q(mx,.2),mood='warm',look=0,p=P('x',dict(aL1=8,aL2=3,aR1=10,aR2=3,tilt=2)))
    hn=dict(t=tq,mouth=q(ma,.2),wide=q(wa,.25),p=P('a',dict(aL1=10,aL2=-30,aR1=10,aR2=4,tilt=1)))
    tr.append(dict(l=reg('l',lz),m=reg('m',mr),w=reg('w',wl_),x=reg('x',dn),a=reg('a',hn)))
    BODY.append({k:HU.body(k,f) for k in 'lmwxa'})
json.dump(tr,open('../build/e6/tracks.json','w')); json.dump(jobs,open('../build/e6/jobs.json','w')); json.dump(BODY,open('../build/e6/body.json','w')); print(N,'frames',len(jobs),'unique sprites')
