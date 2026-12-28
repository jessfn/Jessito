import json, subprocess, numpy as np, math, hashlib
FPS=60; R='../audio_e7/'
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
T_SL=2.1; T_CH=21.0; T_ENT=S('m0')-0.9; T_REL=S('n2')+0.2
sc=dict(l=0.62,a=0.60,k=0.64); FEET=1520
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
gl_t=[w for w in by['n0']['words'] if w[0].startswith('quit')][0][1]+0.25   # se quita los lentes
ORB=(540,935)
UP=0.921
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
L_emo=E((0,S('l0'),'neutral'),(S('l0'),En('l0')+.1,'worried'),(S('l1')-.1,En('l1'),'serious'),(S('l2')-.1,En('l2'),'surprise'),(S('l3')-.1,999,'worried'))
q=lambda v,s: round(v/s)*s
jobs={}; tr=[]; place=[]; BODY=[]
def reg(k,s):
    key=hashlib.md5(json.dumps([k,s],sort_keys=True).encode()).hexdigest()[:12]; jobs[key]=dict(k=k,s=s); return key
TOUCH0,TOUCH1=S('n1')-0.7,S('n2')+0.1
for f in range(N):
    t=f/FPS; tq=q(t,0.25); tm=q(t,0.1)
    ml,ma,mk=(mouth[k][f] for k in 'lak'); wl,wa=wide['l'][f],wide['a'][f]
    P=lambda k,b: {a_:q(v,4) if a_!='tilt' else q(v,1) for a_,v in HU.pose(k,f,b,mouth[k][f]).items()}
    # posiciones (mundo)
    xl,xa,xk=330,730,1350
    if t>=T_CH: xl,xa=340,720
    if t>=T_ENT: xk=1350+(900-1350)*ease((t-T_ENT)/1.2)
    if t>=S('m0')-0.1: xa=660; xl=300
    xk=int(xk)
    # Lazy
    pl=P('l',dict(aL1=12,aL2=4,aR1=12,aR2=4,tilt=2))
    RC=ease((t-TOUCH0)/0.8)*(1-ease((t-TOUCH1)/0.6))
    if RC>0:
        a1,a2=reach(1,xl,sc['l'],ORB[0]-88,ORB[1]+30)
        pl['aR1']=q(pl['aR1']*(1-RC)+a1*RC,4); pl['aR2']=q(pl['aR2']*(1-RC)+a2*RC,4)
    lz=dict(t=tq,mouth=q(ml,.2),wide=q(wl,.25),emo=emo(L_emo,t),bag=True,p=pl)
    # Hanna
    pa=P('a',dict(aL1=10,aL2=-30,aR1=10,aR2=4,tilt=1))
    G=ease((t-(gl_t-1.2))/0.7)*(1-ease((t-(gl_t+0.9))/0.6))
    if G>0:
        a1,a2=reach(1,xa,sc['a'],xa+34,671+30); pa['aR1']=q(pa['aR1']*(1-G)+a1*G,4); pa['aR2']=q(pa['aR2']*(1-G)+a2*G,4)
    PT=ease((t-(S('h3')+1.1))/0.7)*(1-ease((t-(S('n1')+0.4))/0.7))
    if PT>0:
        a1,a2=reach(-1,xa,sc['a'],ORB[0]+60,ORB[1]+60); pa['aL1']=q(pa['aL1']*(1-PT)+a1*PT,4); pa['aL2']=q(pa['aL2']*(1-PT)+a2*PT,4)
    hn=dict(t=tq,mouth=q(ma,.2),wide=q(wa,.25),gl=('none' if t>=gl_t else 'round'),p=pa)
    # Mascara (solo cuando aparece)
    vis_k=t>=T_ENT-0.1
    mk_=dict(t=tm,p=P('k',dict(aL1=8,aL2=3,aR1=8,aR2=3,tilt=0))) if vis_k else None
    tr.append(dict(l=reg('l',lz),a=reg('a',hn),k=reg('k',mk_) if vis_k else None))
    place.append(dict(l=[xl,sc['l'],FEET],a=[xa,sc['a'],FEET],k=[xk,sc['k'],FEET]))
    BODY.append({k:HU.body(k,f) for k in 'lak'})
json.dump(tr,open('../build/e7/tracks.json','w')); json.dump(jobs,open('../build/e7/jobs.json','w')); json.dump(BODY,open('../build/e7/body.json','w')); json.dump(place,open('../build/e7/place.json','w')); print(N,'frames',len(jobs),'unique sprites; gl_t',gl_t)
