import json, subprocess, numpy as np, math
FPS=60; R='../audio_e2/'
d=json.load(open(R+'lines.json')); T=d['total']-0.3; N=int(T*FPS)
by={l['id']:l for l in d['lines']}
def pcm(path): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',path,'-f','s16le','-ac','1','-ar','16000','-']),dtype=np.int16).astype(np.float32)/32768
KEY={'K':'l','M':'m','SU':'s','NO':'n'}
mouth={k:np.zeros(N+60) for k in 'lmsn'}; wide={k:np.full(N+60,.5) for k in 'lmsn'}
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
T_APT=S('n1')+3.6; T_CALL=S('c0')-0.5; T_PARTY=S('n2')
L_emo=E((0,S('c0')+2.5,'surprise'),(S('c0')+2.5,S('w1'),'worried'),(S('w1'),S('c1'),'worried'),(S('c1'),S('w2'),'neutral'),(S('w2'),S('c2'),'serious'),(S('c2'),S('w3'),'worried'),(S('w3'),S('s1'),'surprise'),(S('s1'),S('n2')+2,'worried'),(S('n2')+2,S('p1')-0.2,'neutral'),(S('p1')-0.2,S('p2'),'surprise'),(S('p2'),S('p4'),'happy'),(S('p4'),S('p5'),'happy'),(S('p5'),S('p7'),'neutral'),(S('p7'),999,'surprise'))
M_emo=E((0,S('c1'),'worried'),(S('c1'),S('w2'),'worried'),(S('w2'),S('s1'),'serious'),(S('s1'),S('n2'),'worried'),(S('n2'),S('p1')-0.2,'neutral'),(S('p1')-0.2,S('p2'),'surprise'),(S('p2'),S('p5'),'happy'),(S('p5'),999,'worried'))
S_emo=E((0,S('w3'),'neutral'),(S('w3'),S('s1')+1.2,'serious'),(S('s1')+1.2,S('p1')-0.2,'happy'),(S('p1')-0.2,S('p2'),'surprise'),(S('p2'),S('p5'),'happy'),(S('p5'),S('p7'),'neutral'),(S('p7'),999,'serious'))
T_SPILL=S('p1')-0.15
tr=[]
for f in range(N):
    t=f/FPS; ml,mm,ms,mn=mouth['l'][f],mouth['m'][f],mouth['s'][f],mouth['n'][f]; w=t*2*math.pi
    call= S('c0')-0.4<=t<S('s1')
    speaker=S('c1')<=t<S('s1')
    laR1,laR2=(34,-118) if (call and not speaker) else ((22,-80) if speaker else (14,-38))
    if S('c1')<=t<S('w2')+0.0 or S('w2')<=t<S('s1'): pass
    lz=dict(t=t,mouth=float(ml),wide=float(wide['l'][f]),emo=emo(L_emo,t),phone=dict(side=1,screen='#4a6cf0',call=call),bag=True,
        p=dict(aL1=26+6*math.sin(w*.4),aL2=-40,aR1=laR1+(3*ml*math.sin(t*4.2) if not call else 0),aR2=laR2,tilt=4+2.5*math.sin(t*1.1)+3*ml*math.sin(t*3.3)))
    mr=dict(t=t,mouth=float(mm),wide=float(wide['m'][f]),emo=emo(M_emo,t),phone=dict(side=1,screen='#e85a9a'),
        p=dict(aL1=9+12*mm*math.sin(t*4.4),aL2=3+8*mm*math.sin(t*3.9),aR1=14+4*math.sin(t*1.1),aR2=-38,tilt=-3+2.5*math.sin(t*1.3+1)+3*mm*math.sin(t*3.1)))
    sp=dict(t=t,outfit='party1',hair='bobB',mouth=float(ms),wide=float(wide['s'][f]),emo=emo(S_emo,t),phone=dict(side=1,screen='#f2b8d8'),
        p=dict(aL1=10+16*ms*math.sin(t*4.6),aL2=4+10*ms*math.sin(t*3.8),aR1=14+3*math.sin(t*1.2),aR2=-38,tilt=-3+2*math.sin(t*1.2)+3*ms*math.sin(t*3.0)))
    nn=dict(t=t,shirt='e',mouth=float(mn),mood='warm',look=(-0.6 if t>=S('p2') else 0),
        p=dict(aL1=10+14*mn*math.sin(t*4.6)+(30 if S('p1')-0.3<=t<S('p2') else 0),aL2=4+10*mn*math.sin(t*3.8),aR1=12+3*math.sin(t*1.2)+(40 if S('p1')-0.3<=t<S('p2') else 0),aR2=-30,tilt=3+2*math.sin(t*1.2)+3*mn*math.sin(t*3.0)))
    tr.append(dict(l=lz,m=mr,s=sp,n=nn))
json.dump(tr,open('../build/e2/tracks.json','w')); print(N,'frames')
