import json, subprocess, numpy as np, math, hashlib, sys
FPS=60; R='../audio_ny/'
d=json.load(open(R+'lines.json')); T=d['total']-0.3; N=int(T*FPS)
by={l['id']:l for l in d['lines']}; S=lambda i:by[i]['start']; En=lambda i:by[i]['end']
def pcm(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
KEY={'K':'l','M':'m','SU':'s','HA':'a','NO':'n','X':'d','Y':'w','MA':'k'}; KS='lmsandwk'
mouth={k:np.zeros(N+60) for k in KS}; wide={k:np.full(N+60,.5) for k in KS}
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
        if s+i<N: mouth[k][s+i]=max(mouth[k][s+i],m[i]); wide[k][s+i]=c[i]
import human
# posiciones en el mundo (fila delantera y fila trasera detrás de la mesa)
FR,BK=2650,2560; SF,SB=0.40,0.34
POS=dict(l=(150,FR,SF),m=(390,FR,SF),a=(650,FR,SF),s=(910,FR,SF),n=(270,BK,SB),d=(540,BK,SB),w=(810,BK,SB))
UP=0.921
HU=human.Human(mouth,N,'lmsandwk',{k:POS[k][0] for k in 'lmsandw'}|{'k':540},dict(l=0.7,m=1.1,s=1.4,a=1.5,n=2.1,d=2.6,w=3.1,k=3.1))
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def ik(side,sx,sy,tx,ty,L1=230,L2=205):
    dx,dy=side*(tx-sx),ty-sy; dd=max(20,min(math.hypot(dx,dy),L1+L2-2)); th=math.atan2(dx,dy)
    cd=(L1*L1+dd*dd-L2*L2)/(2*L1*dd); de=math.acos(max(-1,min(1,cd))); best=None
    for a1 in (th-de,th+de):
        ex,ey=sx+side*math.sin(a1)*L1,sy+math.cos(a1)*L1; a2=math.atan2(side*(tx-ex),ty-ey)
        if best is None or ey>best[0]: best=(ey,a1,a2)
    return math.degrees(best[1]),math.degrees(best[2])
def reach(side,x,feet,scl,tx,ty):
    k=UP*scl; return ik(side,side*96,-1236,(tx-x)/k,(ty-feet)/k)
q=lambda v,s: round(v/s)*s
jobs={}; TR=[]; PL=[]; BODY=[]
def reg(k,s):
    key=hashlib.md5(json.dumps([k,s],sort_keys=True).encode()).hexdigest()[:12]; jobs[key]=dict(k=k,s=s); return key
# tiempos clave
T_C0=S('c0_k'); T_FEL=S('f_k'); T_HUG=T_FEL+0.7; T_SP=S('k1')
CH=(T_C0-0.3,T_FEL+1.2)     # saltos y brazos arriba
def hugpos(k,w):
    x,f,s=POS[k]; return 540+(x-540)*(1-0.42*w), f-8*w, s*(1+0.05*w)
ORD=sorted('lmsandw',key=lambda k:POS[k][0]*0.001+hugpos(k,1)[0])
def hug_order():
    return sorted('lmsandw',key=lambda k:hugpos(k,1)[0])
HO=hug_order()
for f in range(N):
    t=f/FPS; tq=q(t,0.25)
    W_=ease((t-T_HUG)/0.9)
    jump=ease(1-abs(((t-T_C0)/1.05)%1*2-1)) if CH[0]<=t<T_FEL+0.1 else 0     # salta con cada número
    cur={k:hugpos(k,W_) for k in 'lmsandw'}
    tr={}; pl={}; bd={}
    for k in 'lmsandw':
        x,feet,sc=cur[k]
        m,wd=q(mouth[k][f],.2),q(wide[k][f],.25)
        base=dict(aL1=10,aL2=4,aR1=10,aR2=4,tilt=1)
        p=HU.pose(k,f,base,mouth[k][f]); p={a_:(q(v,5) if a_!='tilt' else q(v,1)) for a_,v in p.items()}
        if CH[0]<=t<CH[1]:                                   # brazos arriba festejando
            g=ease((t-CH[0])/0.4)*(1-ease((t-(CH[1]-0.4))/0.4)); ph=POS[k][0]*0.013
            up=dict(aL1=158+14*math.sin(t*9+ph),aL2=8,aR1=158+14*math.sin(t*9+ph+2.1),aR2=8)
            for a_ in up: p[a_]=q(p[a_]*(1-g)+up[a_]*g,5)
        if W_>0:                                             # abrazo grupal: cada quien abraza a sus vecinos
            i=HO.index(k); 
            for side,nb in ((1,i+1),(-1,i-1)):
                ak='aR' if side==1 else 'aL'
                if 0<=nb<len(HO):
                    o=HO[nb]; ox,of,os_=cur[o]; a1,a2=reach(side,x,feet,sc,ox+(-side)*18*os_,of-1180*os_*UP)
                else: a1,a2=(160+10*math.sin(t*5+i),10)      # los de las orillas saludan
                p[ak+'1']=q(p[ak+'1']*(1-W_)+a1*W_,5); p[ak+'2']=q(p[ak+'2']*(1-W_)+a2*W_,5)
        s_=dict(t=tq,mouth=m,p=p)
        if k in 'lmsa': s_.update(wide=wd,emo='happy')
        tr[k]=reg(k,s_); pl[k]=[x,feet-14*jump*(0.6 if k in 'ndw' else 1),sc]; bd[k]=HU.body(k,f)
    # Revenge (escena de su azotea)
    pk=HU.pose('k',f,dict(aL1=8,aL2=3,aR1=8,aR2=3,tilt=0),mouth['k'][f]); pk={a_:(q(v,5) if a_!='tilt' else q(v,1)) for a_,v in pk.items()}
    tr['k']=reg('k',dict(t=q(t,0.25),p=pk)); bd['k']=HU.body('k',f)
    TR.append(tr); PL.append(pl); BODY.append(bd)
json.dump(TR,open('../build/ny/tracks.json','w')); json.dump(jobs,open('../build/ny/jobs.json','w')); json.dump(BODY,open('../build/ny/body.json','w')); json.dump(PL,open('../build/ny/place.json','w')); print(N,'frames',len(jobs),'unique sprites')
