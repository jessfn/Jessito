import json, subprocess, numpy as np, math, hashlib
FPS=60; R='../audio_e8/'
d=json.load(open(R+'lines.json')); T=d['total']-0.3; N=int(T*FPS)
by={l['id']:l for l in d['lines']}; S=lambda i:by[i]['start']; En=lambda i:by[i]['end']
def pcm(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
KEY={'K':'l','HA':'a','MA':'k'}
mouth={k:np.zeros(N+60) for k in 'lak'}; wide={k:np.full(N+60,.5) for k in 'lak'}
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
import human
HU=human.Human(mouth,N,'lak',dict(l=330,a=730,k=960),dict(l=0.7,a=1.5,k=3.1))
# ---- escena / posiciones ----
W8=lambda i,pre:[w for w in by[i]['words'] if w[0].strip(',.¿?…!¡').lower().startswith(pre)][0][1]
T_VAN=W8('n2','desapare'); T_GRAB=S('m3')+1.2
sc=dict(l=0.62,a=0.60,k=0.64); FEET=1520
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
ORB=(540,935); UP=0.921
def ik(side,sx,sy,tx,ty,L1=230,L2=205):
    dx,dy=side*(tx-sx),ty-sy; dd=min(math.hypot(dx,dy),L1+L2-2); th=math.atan2(dx,dy)
    cd=(L1*L1+dd*dd-L2*L2)/(2*L1*dd); de=math.acos(max(-1,min(1,cd)))
    best=None
    for a1 in (th-de,th+de):
        ex,ey=sx+side*math.sin(a1)*L1,sy+math.cos(a1)*L1
        a2=math.atan2(side*(tx-ex),ty-ey); sc_=ey
        if best is None or sc_>best[0]: best=(sc_,a1,a2)
    return math.degrees(best[1]),math.degrees(best[2])
def reach(side,x,scl,tx,ty,br=0):
    k=UP*scl; sx=side*96; sy=-1236+br; return ik(side,sx,sy,(tx-x)/k,(ty-FEET)/k)
def E(*x): return list(x)
def emo(Lst,t,df='neutral'):
    for a,b,e in Lst:
        if a<=t<b: return e
    return df
L_emo=E((0,S('l0'),'neutral'),(S('l0')-.1,En('l0')+.1,'serious'),(S('l1')-.1,En('l1')+.1,'worried'),(S('l2')-.1,En('l2')+.1,'surprise'),(S('m3'),T_VAN+0.3,'worried'),(S('l3')-.1,999,'worried'))
q=lambda v,s: round(v/s)*s
jobs={}; tr=[]; place=[]; BODY=[]
def reg(k,s):
    key=hashlib.md5(json.dumps([k,s],sort_keys=True).encode()).hexdigest()[:12]; jobs[key]=dict(k=k,s=s); return key
CRY=(740,880)   # cristal negro de Hanna
T_C0=S('m1')-0.3; T_C1=En('m2')+0.45; T_AZ=S('l3')-0.12
for f in range(N):
    t=f/FPS; tq=q(t,0.25); tm=q(t,0.1)
    ml,ma,mk=(mouth[k][f] for k in 'lak'); wl,wa=wide['l'][f],wide['a'][f]
    P=lambda k,b: {a_:q(v,4) if a_!='tilt' else q(v,1) for a_,v in HU.pose(k,f,b,mouth[k][f]).items()}
    xl,xa=300,880; xk=700
    GR=ease((t-T_GRAB)/0.35)*(1-ease((t-(T_VAN+0.05))/0.2))
    xk=700+(620-700)*ease((t-S('m3'))/1.1)
    if t>=T_VAN-0.02: xk=620
    xk=int(xk)
    SC='calle' if T_C0<=t<T_C1 else ('azotea' if t>=T_AZ else 'cam')
    if SC=='azotea': xl,xa=340,770
    # Lazy
    pl=P('l',dict(aL1=12,aL2=4,aR1=12,aR2=4,tilt=2))
    PX=(485,1010)
    if GR>0:
        a1,a2=reach(1,xl,sc['l'],PX[0],PX[1]); pl['aR1']=q(pl['aR1']*(1-GR)+a1*GR,4); pl['aR2']=q(pl['aR2']*(1-GR)+a2*GR,4)
    lz=dict(t=tq,mouth=q(ml,.2),wide=q(wl,.25),emo=emo(L_emo,t),bag=True,p=pl)
    # Hanna (siempre con sus lentes negros)
    pa=P('a',dict(aL1=10,aL2=-30,aR1=10,aR2=4,tilt=1))
    CH=ease((t-(S('h2')-0.3))/0.35)*(1-ease((t-(T_VAN+1.6))/0.6))
    if CH>0:
        a1,a2=reach(-1,xa,sc['a'],CRY[0],CRY[1]); pa['aL1']=q(pa['aL1']*(1-CH)+a1*CH,4); pa['aL2']=q(pa['aL2']*(1-CH)+a2*CH,4)
    hn=dict(t=tq,mouth=q(ma,.2),wide=q(wa,.25),gl='round',p=pa)
    # Revenge
    pk=P('k',dict(aL1=8,aL2=3,aR1=8,aR2=3,tilt=0))
    if GR>0:
        a1,a2=reach(-1,xk,sc['k'],PX[0],PX[1]); pk['aL1']=q(pk['aL1']*(1-GR)+a1*GR,4); pk['aL2']=q(pk['aL2']*(1-GR)+a2*GR,4)
    vis_k=t<T_VAN
    mk_=dict(t=tm,p=pk) if vis_k else None
    if SC=='calle': tr.append(dict(l=None,a=None,k=reg('k',mk_) if vis_k else None)); place.append(dict(l=[xl,sc['l'],FEET],a=[xa,sc['a'],FEET],k=[540,0.80,FEET]))
    elif SC=='azotea': tr.append(dict(l=reg('l',lz),a=reg('a',hn),k=None)); place.append(dict(l=[xl,sc['l']*1.05,FEET],a=[xa,sc['a']*1.05,FEET],k=[xk,sc['k'],FEET]))
    else:
        tr.append(dict(l=reg('l',lz),a=reg('a',hn),k=reg('k',mk_) if vis_k else None)); place.append(dict(l=[xl,sc['l'],FEET],a=[xa,sc['a'],FEET],k=[xk,sc['k'],FEET]))
    BODY.append({k:HU.body(k,f) for k in 'lak'})
json.dump(tr,open('../build/e8/tracks.json','w')); json.dump(jobs,open('../build/e8/jobs.json','w')); json.dump(BODY,open('../build/e8/body.json','w')); json.dump(place,open('../build/e8/place.json','w')); print(N,'frames',len(jobs),'unique sprites')
