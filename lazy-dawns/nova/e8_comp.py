import sys, json, math, subprocess, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ARGV=sys.argv[:]; sys.argv=['x']
import slate3d, vote_layout6 as VL, fx7, fx3d as F, fx_char, fx_sim
from fx7 import fl, lay
sys.argv=ARGV
W,H,FPS=1080,1920,60; FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'; HOR=F.HOR; FLOOR=F.FLOOR
DATA=json.load(open('../audio_e8/lines.json')); BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
TOT=DATA['total']-0.3; TR=json.load(open('../build/e8/tracks.json')); PL=json.load(open('../build/e8/place.json')); BODY=json.load(open('../build/e8/body.json'))
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def sm(a,b,x): return ease((x-a)/(b-a))
def WT(i,pre): return [w for w in BY[i]['words'] if w[0].strip(',.¿?…!¡').lower().startswith(pre)][0][1]
T_SL=2.1; CARD0=ST('n3')-0.25
T_PUR=WT('h0','morado'); T_YEL=WT('m0','amarill'); T_GRN=WT('n1','verde'); T_BLU=WT('n1','azul'); T_RED=WT('n1','roja')
T_BLK=WT('n2','estall'); T_VAN=WT('n2','desapare'); T_GLS=WT('n2','reventa'); T_GRAB=ST('m3')+1.2; CRY=(740,880)
SETS={}
def getset(k):
    if k not in SETS: SETS[k]=fx7.build(k)
    return SETS[k]
_spr={}
def spr(key):
    if key not in _spr:
        if len(_spr)>400: _spr.clear()
        _spr[key]=Image.open(f'../build/e8/spr/{key}.png').convert('RGBA')
    return _spr[key]
FEETFR=1565.8/1760.0
def put_patch(img,rgb,a,x0,y0):
    h,w=a.shape; xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+w),min(H,y0+h)
    if xb<=xa or yb<=ya: return
    sa=a[ya-y0:yb-y0,xa-x0:xb-x0,None]; img[ya:yb,xa:xb]=img[ya:yb,xa:xb]*(1-sa)+rgb[ya-y0:yb-y0,xa-x0:xb-x0]*sa
SIM=True   # OJO: desde el Día 8 la tela NO se simula (SIM_CLOTH=False)
SIM_CLOTH=False
def cloth_char(lit,al,k,t,seed):
    if not SIM or not SIM_CLOTH or k not in "ak": return lit,al
    h=al.shape[0]; w=al.shape[1]; rgba=np.dstack([np.clip(lit,0,1),al]); im=Image.fromarray((rgba*255).astype(np.uint8),'RGBA')
    im=fx_sim.warp_cloth(im,(int(w*0.16),int(h*0.50),int(w*0.84),int(h*0.93)),t,seed,amp=1.0,sway=0.4); a=np.asarray(im,dtype=np.float32)/255; return a[...,:3],a[...,3]
PRO=True
def char_layer(S,key,x,sc,feet,orbI,lightx,amb,rimc,fall):
    if PRO: return char_layer_pro(S,key,x,sc,feet,orbI,amb)
    return char_layer_old(S,key,x,sc,feet,orbI,lightx,amb,rimc,fall)
def char_layer_pro(S,key,x,sc,feet,orbI,amb):
    im=spr(key); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.BILINEAR); x0=int(x-im.width/2); y0=int(feet-im.height*FEETFR)
    if S['kind']=='sala': lights=[(770,430,(0.45,0.6,1.0),2.4),(880,1040,(1.0,0.62,0.3),1.2),(540,100,(0.8,0.85,1.0),0.5)]
    elif S['kind']=='azotea': lights=[(760,330,(0.55,0.65,1.0),2.2),(200,1000,(1.0,0.6,0.35),0.8),(540,100,(0.8,0.85,1.0),0.4)]
    elif S['kind']=='calle': lights=[(150,500,(1.0,0.3,0.7),1.8),(900,350,(0.3,0.9,1.0),1.6),(540,900,(1.0,0.85,0.3),1.0)]
    else: lights=[(540,935,(0.62,0.4,1.0),1.2+1.8*orbI),(120,40,(0.35,0.8,1.0),0.9),(980,60,(1.0,0.55,0.8),0.6)]
    lit,al=fx_char.shade(key+'_%d'%int(sc*1000),im,x0,y0,lights,tuple(v*1.08 for v in amb)); return lit,al,x0,y0,int(im.height*FEETFR)
def char_layer_old(S,key,x,sc,feet,orbI,lightx,amb,rimc,fall):
    im=spr(key); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.BILINEAR); a=np.asarray(im,dtype=np.float32)/255; al=a[...,3]; rgb=a[...,:3]
    sh=1 if lightx>x else -1; k=3+int(2*sc)
    r1=np.clip(al-np.roll(al,-sh*k,axis=1),0,1); r1=fl(Image.fromarray((r1*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)))
    r2=np.clip(al-np.roll(al,sh*k,axis=1),0,1); r2=fl(Image.fromarray((r2*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)))
    h=al.shape[0]; yy=np.linspace(0,1,h)[:,None,None]
    lit=rgb*np.array(amb,np.float32)*(0.75+0.35*fall)*(0.85+0.25*yy)+r1[...,None]*np.array(rimc,np.float32)*(0.9+0.8*orbI)+r2[...,None]*np.array([0.1,0.5,0.75])*0.5
    return lit,al,int(x-im.width/2),int(feet-im.height*FEETFR),int(im.height*FEETFR)
def draw_chars(img,S,t,f,orbI,lightx,amb,rimc,mode):
    tr=TR[min(f,len(TR)-1)]; pl=PL[min(f,len(PL)-1)]; bd=BODY[min(f,len(BODY)-1)]
    order=sorted([k for k in 'lak' if tr.get(k)],key=lambda k:pl[k][0]); refl=np.zeros((H,W,4),np.float32)
    for k in order:
        x,sc,feet=pl[k]; dxb,brb=bd[k]; x=x+dxb*0.0; sc=sc*brb
        lit,al,x0,y0,ff=char_layer(S,tr[k],x,sc,feet,orbI,lightx,amb,rimc,1.0); lit,al=cloth_char(lit,al,k,t,ord(k))
        if PRO:
            lp=(S['lights'][0][0],S['lights'][0][1])
            fx_char.cast_soft_shadow(img,al,x0,y0,feet,lp[0],lp[1],HOR)
        # sombra de contacto
        sw=int(210*sc); sy0=int(feet-18); gh=np.exp(-(((np.arange(60)-30)/16.0)**2))[:,None]*np.exp(-(((np.arange(sw*2)-sw)/(sw*0.8))**2))[None,:]
        xs=int(x-sw); reg=img[sy0:sy0+60,max(0,xs):xs+sw*2]; g2=gh[:,max(0,-xs):max(0,-xs)+reg.shape[1]]
        if reg.shape[1]>0: img[sy0:sy0+60,max(0,xs):xs+sw*2]=reg*(1-0.55*g2[:reg.shape[0],:reg.shape[1],None])
        # reflejo planar (sobre la linea de apoyo)
        rows=min(ff,int(560*sc)+60); seg=lit[ff-rows:ff][::-1]; sa=al[ff-rows:ff][::-1]; fade=np.clip(1-np.arange(rows)/(rows*0.95),0,1)[:,None]**1.6
        rr=np.zeros((rows,lit.shape[1],4),np.float32); rr[...,:3]=seg*sa[...,None]; rr[...,3]=sa*fade*0.62
        if SIM:
            yv=np.arange(rows,dtype=np.float32)[:,None]+feet; xv=np.arange(rr.shape[1],dtype=np.float32)[None,:]+x0; hh,gx,gy=fx_sim.gerstner(xv,yv*2.2,t,1.0); sh_=(gx*55*np.linspace(0.2,1,rows)[:,None]).astype(np.int32)
            idx=np.clip(np.arange(rr.shape[1])[None,:]+sh_,0,rr.shape[1]-1); rr=np.take_along_axis(rr,idx[...,None].repeat(4,2),axis=1); rr[...,:3]*=(1+0.25*hh/1.2)[...,None]
        rim=Image.fromarray((np.clip(rr,0,1)*255).astype(np.uint8),'RGBA').filter(ImageFilter.GaussianBlur(3)); rr=fl(rim)
        xa,ya=x0,feet; xb=xa+rr.shape[1]
        ca,cb=max(0,xa),min(W,xb)
        if cb>ca and ya+rows<=H: refl[ya:ya+rows,ca:cb]=np.maximum(refl[ya:ya+rows,ca:cb],rr[:, ca-xa:cb-xa])
    # aplicar reflejos (debajo de los personajes)
    rough=S['rough']; R=np.zeros((H,W),np.float32); R[HOR:]=0.9+0.7*(1-rough)
    img+=refl[...,:3]*np.clip(refl[...,3:4]*R[...,None],0,1.2)*1.0
    for k in order:
        x,sc,feet=pl[k]; sc=sc*bd[k][1]
        lit,al,x0,y0,ff=char_layer(S,tr[k],x,sc,feet,orbI,lightx,amb,rimc,1.0); lit,al=cloth_char(lit,al,k,t,ord(k)); put_patch(img,lit,al,x0,y0)
def orb(S,t,I,col_w):
    cx,cy,R=540,935,92; Yg,Xg=np.mgrid[-R:R,-R:R].astype(np.float32); r=np.sqrt(Xg**2+Yg**2)/R; m=r<1; z=np.sqrt(np.clip(1-r**2,0,1))
    sw=np.sin(Xg*0.05+t*2+np.sin(Yg*0.04+t*1.3)*2)*0.5+0.5; core=np.exp(-r**2*3); pulse=0.85+0.15*math.sin(t*3)
    base=np.dstack([0.55+0.4*sw,0.15+0.2*sw,1.0-0.1*sw]); base=base*(1-col_w)+col_w*np.array([1.0,0.95,1.0])
    col=base*(0.3+I*(0.4+1.6*core[...,None]))*pulse; fres=(1-z)**2.5; col+=fres[...,None]*np.array([0.5,0.9,1.0])*(0.4+0.6*I); hl=np.exp(-(((Xg+R*.35)**2+(Yg+R*.4)**2)/(R*.18)**2)); col+=hl[...,None]*0.9
    return col,m,cx,cy,R
def holo(img,E,t,tv):
    # mapa holografico sobre el orbe: anillos, rejilla, 4 puntos (uno se acerca)
    L=lay(); d=ImageDraw.Draw(L); cx,cy=540,560; a=int(255*sm(0,0.8,tv)*(1-sm(0,0.7,T_VIS1-t)*0)) if tv>0 else 0
    if a<=0: return
    for rr,al in ((250,120),(190,150),(130,190),(70,220)): d.ellipse((cx-rr,cy-rr*0.34,cx+rr,cy+rr*0.34),outline=(120,230,255,int(al*a/255)),width=3)
    for k in range(12): ang=k*math.pi/6+t*0.25; d.line((cx,cy,cx+math.cos(ang)*250,cy+math.sin(ang)*85),fill=(120,230,255,int(70*a/255)),width=2)
    nodes=[(-190,-20,(255,90,120)),(165,-45,(110,255,170)),(-60,60,(255,220,90)),(0,0,(190,110,255))]
    prog=sm(ST('l2')+2.0,ST('h4')+0.5,t)
    for i,(nx,ny,c) in enumerate(nodes[:3]):
        p=1.0+0.3*math.sin(t*4+i); x=cx+nx; y=cy+ny*0.34*1.8
        d.line((x,y,x,y-120),fill=c+(int(110*a/255),),width=3); d.ellipse((x-12*p,y-6*p,x+12*p,y+6*p),fill=c+(a,)); d.ellipse((x-6,y-120-6,x+6,y-120+6),fill=(255,255,255,a))
    # el cuarto punto viene hacia el centro
    sx=cx+330*(1-prog)+0; sy=cy-10; c=(240,240,255); x=sx; y=sy
    d.line((x,y,x,y-160),fill=c+(int(170*a/255),),width=4); d.ellipse((x-16,y-8,x+16,y+8),fill=c+(a,)); d.ellipse((x-9,y-160-9,x+9,y-160+9),fill=(255,255,255,a))
    g=L.filter(ImageFilter.GaussianBlur(7)); gl=fl(g); la=fl(L)
    img+=(gl[...,:3]*gl[...,3:4]*1.0+la[...,:3]*la[...,3:4]*1.1); E+=la[...,:3]*la[...,3:4]*0.9+gl[...,:3]*gl[...,3:4]*0.8
def flames(img,E,S,t):
    L=lay(); d=ImageDraw.Draw(L)
    for i,(x,y) in enumerate(S['pts']):
        fk=1+0.18*math.sin(t*13+i*2.1)+0.1*math.sin(t*29+i); fx=math.sin(t*9+i)*2.5
        d.ellipse((x-8*fk+fx,y-26*fk,x+8*fk+fx,y+8),fill=(255,190,90,255)); d.ellipse((x-4+fx,y-16*fk,x+4+fx,y+4),fill=(255,245,200,255))
    g=fl(L.filter(ImageFilter.GaussianBlur(14))); la=fl(L)
    img+=g[...,:3]*g[...,3:4]*1.4*np.array([1.0,0.6,0.25])+la[...,:3]*la[...,3:4]; E+=la[...,:3]*la[...,3:4]*1.2+g[...,:3]*g[...,3:4]*np.array([1.0,0.6,0.25])
def shards(img,E,t):
    if not (T_BRK-0.05<t<T_BRK+1.6): return
    u=t-T_BRK; L=lay(); d=ImageDraw.Draw(L); r=random.Random(77); ox,oy=860,1240
    for i in range(44):
        a=r.uniform(-math.pi,0); v=r.uniform(160,620); vx,vy=math.cos(a)*v,math.sin(a)*v*0.9; x=ox+vx*u; y=oy+vy*u+900*u*u; s=r.uniform(8,26); rot=r.uniform(0,6.28)+u*r.uniform(-9,9)
        al=int(255*max(0,1-u/1.5)); pts=[(x+math.cos(rot+k*2.1)*s*(1 if k else 1.8),y+math.sin(rot+k*2.1)*s*(1 if k else 1.8)) for k in range(3)]
        d.polygon(pts,fill=(r.choice([190,120,230]),r.choice([140,220,120]),255,al),outline=(255,255,255,al))
    g=fl(L.filter(ImageFilter.GaussianBlur(8))); la=fl(L); img+=g[...,:3]*g[...,3:4]*1.1+la[...,:3]*la[...,3:4]; E+=la[...,:3]*la[...,3:4]*1.1+g[...,:3]*g[...,3:4]*0.8
def downs(a,k): h,w=a.shape[:2]; return a[:h//k*k,:w//k*k].reshape(h//k,k,w//k,k,-1).mean((1,3))
def up(a,hw): im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); return fl(im.resize(hw,Image.BILINEAR))
def bloom_rays(img,E,center,rayg):
    bright=np.clip(img-0.6,0,1)*1.5+np.clip(E,0,1.6); q=downs(bright,4)*0.5
    bl=np.zeros((H,W,3),np.float32)
    for rad,gain in ((2.5,0.7),(9,0.9),(28,1.1)): bl+=up(fl(Image.fromarray((np.clip(q,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad))),(W,H))*2*gain
    sm_=Image.fromarray((np.clip(downs(bright,8)*0.7,0,1)*255).astype(np.uint8)); cxq,cyq=center[0]/8,center[1]/8; acc=np.zeros((H//8,W//8,3),np.float32)
    for k in range(14):
        s=1+k*0.022; im=sm_.transform(sm_.size,Image.AFFINE,(1/s,0,cxq-cxq/s,0,1/s,cyq-cyq/s),Image.BILINEAR); acc+=np.asarray(im,dtype=np.float32)/255*(1-k/14)
    rays=up(np.clip(acc/5,0,1),(W,H))
    return bl,rays*rayg
_bm={}
def beams(t,src,k):
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); ang=np.arctan2(Y-src[1],X-src[0]); dist=np.hypot(X-src[0],Y-src[1])
    st=F.sm(0.0,0.5,np.sin(ang*k[0]+0.7)); st2=F.sm(0.2,0.8,np.sin(ang*k[1]+2.0)); mask=F.sm(k[2],k[3],ang)*F.sm(k[4],k[5],ang)*(0.5+0.5*st)*(0.6+0.4*st2)
    if 'n' not in _bm: n=F.fbm(H//2,W//2,11,200); _bm['n']=np.asarray(Image.fromarray(n).resize((W,H),Image.BILINEAR))
    n=np.roll(_bm['n'],int(t*18),axis=1); fall=np.exp(-dist/1800.0)*F.sm(0,260,dist); return (mask*(0.55+0.7*n)*fall).astype(np.float32)
def dust(t,seed,n=70):
    r=np.random.RandomState(seed); L=lay(); dd=ImageDraw.Draw(L)
    for i in range(n):
        x=(r.rand()*W+t*8*(1+i%3))%W; y=(r.rand()*H+t*(-6-i%5))%H; R=r.uniform(1.2,3.2); a=int(60+120*(0.5+0.5*math.sin(t*2+i))); dd.ellipse((x-R,y-R,x+R,y+R),fill=(220,235,255,a))
    L=L.filter(ImageFilter.GaussianBlur(0.8)); a=fl(L); return a[...,:3]*a[...,3:4]*1.3
def grade(x,sh,hi,sat=1.18):
    x=np.clip(x,0,None)*0.8; x=np.clip((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0,1) if PRO else 1-np.exp(-x*1.4); lum=x.mean(2,keepdims=True); x=x+np.array(sh)*(1-lum)**2*1.6+np.array(hi)*lum**2*1.4
    x=np.clip(x,0,1)**0.92; x=x+(x-0.5)*0.16*(1-np.abs(x-0.5)*2); g=x.mean(2,keepdims=True); x=g+(x-g)*sat
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); v=1-0.5*(((X-540)/760)**2+((Y-980)/1300)**2); x*=np.clip(v,0.3,1)[...,None]; return np.clip(x,0,1)
RC=[(170,90,255),(255,215,60),(60,255,130),(70,150,255),(255,70,80)]
def rays5(img,E,t):
    L=lay(); d=ImageDraw.Draw(L); T0=[T_PUR,T_YEL,T_GRN,T_BLU,T_RED]; ox,oy=540,840
    for i,(c,t0) in enumerate(zip(RC,T0)):
        g=sm(t0-0.05,t0+0.7,t)
        if g<=0: continue
        ang=math.radians((i-2)*17+math.sin(t*1.3+i)*1.5); ln=760*g; ex,ey=ox+math.sin(ang)*ln,oy-math.cos(ang)*ln; nx,ny=math.cos(ang),math.sin(ang)
        for wd,al in ((24,70),(12,130),(4,255)): d.polygon([(ox-nx*wd*.5,oy-ny*wd*.5),(ox+nx*wd*.5,oy+ny*wd*.5),(ex+nx*wd*.12,ey+ny*wd*.12),(ex-nx*wd*.12,ey-ny*wd*.12)],fill=tuple(int(v*(0.4+0.6*(al/255))) if wd>4 else v for v in c)+(al,))
        d.ellipse((ex-16,ey-16,ex+16,ey+16),fill=c+(255,)); d.ellipse((ex-7,ey-7,ex+7,ey+7),fill=(255,255,255,255))
    g=fl(L.filter(ImageFilter.GaussianBlur(10))); la=fl(L); img+=g[...,:3]*g[...,3:4]*1.0+la[...,:3]*la[...,3:4]*0.8; E+=la[...,:3]*la[...,3:4]*1.1+g[...,:3]*g[...,3:4]*0.9
def crystal(img,E,t):
    t0=ST('h2')-0.2; t1=T_VAN+2.2
    if not t0<=t<t1: return
    a=sm(t0,t0+0.3,t)*(1-sm(t1-0.5,t1,t)); L=lay(); d=ImageDraw.Draw(L); cx,cy=CRY; pul=1+0.06*math.sin(t*9)
    P=[(cx,cy-62*pul),(cx+36*pul,cy-8),(cx+15,cy+52),(cx-15,cy+52),(cx-36*pul,cy-8)]; A=int(255*a)
    d.polygon(P,fill=(10,8,18,A),outline=(235,240,255,A)); d.polygon([P[0],P[1],(cx,cy+6)],fill=(60,56,86,A)); d.polygon([P[0],(cx-36,cy-8),(cx,cy+6)],fill=(26,22,44,A)); d.line((P[0],(cx,cy+52)),fill=(255,255,255,int(160*a)),width=2)
    g=fl(L.filter(ImageFilter.GaussianBlur(9))); la=fl(L); img[...]=img*(1-la[...,3:4])+la[...,:3]*la[...,3:4]; E+=g[...,:3]*g[...,3:4]*np.array([0.7,0.8,1.2])*0.9+la[...,:3]*la[...,3:4]*0.5
    if T_BLK-0.05<=t<T_BLK+0.9:
        k=(1-(t-T_BLK)/0.9)**1.5; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); r=np.hypot(xx-cx,yy-cy); fb=np.exp(-r/170.0)*k; E+=fb[...,None]*np.array([1.0,1.0,1.5],np.float32)*1.3; img+=fb[...,None]*np.array([0.2,0.2,0.3],np.float32)
def burst(img,E,t):
    if not T_VAN-0.02<t<T_VAN+1.6: return
    u=t-T_VAN; L=lay(); d=ImageDraw.Draw(L); r=random.Random(5); ox,oy=620,1010
    for i in range(110):
        ang=r.uniform(0,6.283); v=r.uniform(40,520); x=ox+math.cos(ang)*v*u*0.9; y=oy+math.sin(ang)*v*u*0.9-120*u*u; s=r.uniform(3,9)*(1-u/1.8); al=int(255*max(0,1-u/1.5))
        d.ellipse((x-s,y-s,x+s,y+s),fill=(255,r.choice([200,225,160]),r.choice([60,110]),al))
    g=fl(L.filter(ImageFilter.GaussianBlur(6))); la=fl(L); img+=g[...,:3]*g[...,3:4]*1.2+la[...,:3]*la[...,3:4]; E+=la[...,:3]*la[...,3:4]*1.3+g[...,:3]*g[...,3:4]
def glass(img,E,t):
    if not T_GLS-0.05<t<T_GLS+1.9: return
    u=t-T_GLS; L=lay(); d=ImageDraw.Draw(L); r=random.Random(77); orig=[(150,260),(930,220),(540,420),(160,1000),(940,980),(540,1250),(300,640),(800,600)]
    for i in range(150):
        ox,oy=orig[i%len(orig)]; a=r.uniform(0,6.283); v=r.uniform(120,640); x=ox+math.cos(a)*v*u; y=oy+math.sin(a)*v*u*0.9+900*u*u; s=r.uniform(8,28); rot=r.uniform(0,6.28)+u*r.uniform(-9,9)
        al=int(255*max(0,1-u/1.8)); pts=[(x+math.cos(rot+k*2.1)*s*(1 if k else 1.8),y+math.sin(rot+k*2.1)*s*(1 if k else 1.8)) for k in range(3)]
        d.polygon(pts,fill=(r.choice([190,120,230,255]),r.choice([140,220,120,230]),255,al),outline=(255,255,255,al))
    g=fl(L.filter(ImageFilter.GaussianBlur(8))); la=fl(L); img+=g[...,:3]*g[...,3:4]*1.1+la[...,:3]*la[...,3:4]; E+=la[...,:3]*la[...,3:4]*1.1+g[...,:3]*g[...,3:4]*0.8
    if u<0.5: E+=np.float32(2.4*(1-u/0.5))*np.array([0.8,0.8,1.0],np.float32)
T_C0=ST('m1')-0.3; T_C1=EN('m2')+0.45; T_AZ=ST('l3')-0.12
def scene_at(t): return 'calle' if T_C0<=t<T_C1 else ('azotea' if t>=T_AZ else 'cam')
def rain(img,t):
    r=np.random.RandomState(8); L=lay(); d=ImageDraw.Draw(L)
    for i in range(190):
        x=r.uniform(0,W+60); y0=r.uniform(0,H); sp=r.uniform(1300,1900); y=(y0+t*sp)%(H+80)-40; d.line((x,y,x-16,y+70),fill=(170,210,255,int(r.uniform(60,140))),width=2)
    img+=fl(L)[...,:3]*fl(L)[...,3:4]*0.55
def world_city(kind,t,f):
    S=getset(kind); img=S['base'].copy(); E=S['emi'].copy()
    amb,rimc,center=((0.6,0.7,1.0),(0.5,0.7,1.0),(760,330)) if kind=='azotea' else ((0.85,0.6,0.85),(1.0,0.45,0.8),(540,560))
    draw_chars(img,S,t,f,0.4,540,amb,rimc,kind)
    if kind=='calle':
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32); pul=0.85+0.15*math.sin(t*5); au=np.exp(-(((xx-540)/300.0)**2+((yy-620)/420.0)**2))*pul; img+=au[...,None]*np.array([1.0,0.8,0.2],np.float32)*0.06; E+=au[...,None]*np.array([1.0,0.75,0.15],np.float32)*0.10
        rain(img,t)
    else:
        pass
    haze=F.sm(HOR+500,HOR-150,np.arange(H,dtype=np.float32)[:,None,None])*(np.array([0.10,0.14,0.26]) if kind=='azotea' else np.array([0.22,0.10,0.24]))*0.12
    dst=dust(t,13); bl,rays=bloom_rays(img,E,center,0.5); out=img+bl*1.0+rays*np.array([0.8,0.7,1.0],np.float32)+haze+dst
    return out,(0.0,0.045,0.10),(0.07,0.03,-0.03)
def world(kind,t,f):
    if kind!='cam': return world_city(kind,t,f)
    S=getset('cam'); img=S['base'].copy(); E=S['emi'].copy(); pl=PL[min(f,len(PL)-1)]
    I=0.55+0.05*math.sin(t*2.0)+0.08*sum(t>=x for x in (T_PUR,T_YEL,T_GRN,T_BLU,T_RED))
    if T_BLK-0.1<=t<T_BLK+0.6: I+=1.0*max(0,1-abs(t-T_BLK-0.1)/0.5)
    cw=0.0; col,m,cx,cy,R=orb(S,t,I,cw)
    ped=lay(); d=ImageDraw.Draw(ped); d.polygon([(cx-50,cy+110),(cx+50,cy+110),(cx+70,FLOOR),(cx-70,FLOOR)],fill=(34,28,52,255)); d.rectangle((cx-90,FLOOR-30,cx+90,FLOOR),fill=(160,120,50,255)); d.ellipse((cx-70,cy+96,cx+70,cy+130),fill=(190,145,60,255),outline=(255,226,140,255),width=3)
    for i in range(3): d.line((cx-40+i*40,cy+130,cx-50+i*50,FLOOR-30),fill=(255,214,120,160),width=2)
    pf=fl(ped); a=pf[...,3:4]; img=img*(1-a)+pf[...,:3]*a*(0.5+0.7*I)
    seg=(img[FLOOR-400:FLOOR][::-1]); fade=np.clip(1-np.arange(400)/380,0,1)[:,None,None]**1.6
    cl=np.zeros((400,W,3),np.float32); cl[:,cx-130:cx+130]=seg[:,cx-130:cx+130]*fade*0.55
    cim=Image.fromarray((np.clip(cl,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)); img[FLOOR:FLOOR+400]+=fl(cim)*(0.5+0.5*I)
    oi=col*m[...,None]; Yo=slice(cy-R,cy+R); Xo=slice(cx-R,cx+R); mm=m[...,None]; img[Yo,Xo]=img[Yo,Xo]*(1-mm)+oi; E[Yo,Xo]+=oi*1.0
    E+=S['crys_E']*(0.5+1.4*I)
    amb=(0.62,0.58,0.82); rimc=(0.7,0.45,1.0); lightx=540; center=(540,935); rayg=0.55+0.5*I
    draw_chars(img,S,t,f,I,lightx,amb,rimc,'cam')
    nl=fl(S['near']); a=nl[...,3:4]; img=img*(1-a)+nl[...,:3]*a; E+=S['near_E']*(0.4+0.8*I)
    ys=np.arange(FLOOR,H,4,dtype=np.float32)[:,None]; xs=np.arange(0,W,4,dtype=np.float32)[None,:]; hh,gx,gy=fx_sim.gerstner(xs,ys*2.6,t,1.0)
    Lx,Ly=(cx-xs)/400.0,(cy-ys)/800.0; ndl=np.clip((-gx*Lx-gy*Ly)*2.2,0,None)**2; spec=fl(Image.fromarray((np.clip(ndl*0.6,0,1)*255).astype(np.uint8)).resize((W,H-FLOOR),Image.BILINEAR))
    fe=np.clip((np.arange(H-FLOOR)/160.0),0,1)[:,None]*np.clip(1-np.arange(H-FLOOR)/(H-FLOOR),0,1)[:,None]**0.3; sp3=(spec*fe*(0.5+I))[...,None]*np.array([0.7,0.5,1.0],np.float32); img[FLOOR:]+=sp3*0.8; E[FLOOR:]+=sp3*0.6
    PL_=fl(fx_sim.particles(t,(cx,cy),I,seed=3)); pa=PL_[...,3:4]; img+=PL_[...,:3]*pa*1.2; E+=PL_[...,:3]*pa*1.6
    rays5(img,E,t); crystal(img,E,t); burst(img,E,t); glass(img,E,t)
    bm=beams(t,(60,-80),(34,13,0.15,1.05,1.35,0.65)); beam=np.array([0.75,0.85,1.0],np.float32)*bm[...,None]*0.42
    haze=F.sm(HOR+500,HOR-150,np.arange(H,dtype=np.float32)[:,None,None])*np.array([0.20,0.12,0.38])*0.10
    dst=dust(t,9); sh,hi=(0.0,0.04,0.09),(0.06,0.02,-0.04)
    bl,rays=bloom_rays(img,E,center,rayg)
    out=img+bl*1.0+rays*np.array([0.8,0.6,1.0],np.float32)+beam+haze+dst
    return out,sh,hi
def final(t,f):
    sc=scene_at(t); g=None
    for b in (T_C0,T_C1,T_AZ):
        if abs(t-b)<0.22:
            u=ease((t-(b-0.22))/0.44); a=world(scene_at(b-0.3),t,f); n=world(scene_at(b+0.3),t,f)
            g=grade(a[0],a[1],a[2])*(1-u)+grade(n[0],n[1],n[2])*u; g=np.clip(g+0.5*math.sin(u*math.pi)*np.array([0.9,0.8,1.0]),0,1); break
    if g is None:
        out,sh,hi=world(sc,t,f); g=grade(out,sh,hi)
    return g
CK=[(0,1.0,540,960),(2.1,1.0,540,960),(ST('l0')-.2,1.25,300,900),(ST('h0')-.2,1.3,650,880),(ST('m0')-.2,1.7,700,740),(ST('n1')-.2,2.0,540,880),(ST('l1')-.2,1.6,300,760),(ST('h1')-.2,1.6,800,760),(ST('m1')-.35,1.45,540,700),(ST('m2')-.2,2.2,540,470),(T_C1-.1,2.0,300,740),(ST('l2')+.5,1.4,300,800),(ST('m3')-.2,1.2,560,950),(ST('h2')-.2,1.9,840,740),(ST('n2')-.2,1.1,600,940),(T_GLS-.1,1.0,540,960),(T_AZ-.1,1.55,340,740),(ST('h3')-.2,1.55,770,740),(ST('n3')-.2,1.0,540,960),(CARD0,1.0,540,960)]
CAMK=CK
def cam(t):
    ks=CAMK
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            u=ease((t-a[0])/max(1e-6,(b[0]-a[0])*0.85)); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:]
def lay2(w=W,h=H): return Image.new('RGBA',(w,h),(0,0,0,0))
def blur(im,r): return im.filter(ImageFilter.GaussianBlur(r))
WHO={'K':('LAZY',(255,200,90)),'HA':('HANNA',(255,90,110)),'MA':('REVENGE',(255,215,60)),'N':('NARRADORA',(255,200,80))}
FN=ImageFont.truetype(FONT,28); FS=ImageFont.truetype(FONT,44)
def words_at(t):
    for L in DATA['lines']:
        if L['start']-0.05<=t<=L['end']+0.25 and L['words']:
            ws=L['words']; cur=None
            for c in [ws[i:i+4] for i in range(0,len(ws),4)]:
                if t>=c[0][1]-0.05: cur=c
            return cur
def speaker(t):
    for L in DATA['lines']:
        if L['start']-0.02<=t<=L['end']+0.25: return L
def subbox(base,t,L):
    nm,col=WHO[L['who']]; ch=words_at(t)
    if not ch: return base
    k=min(ease((t-L['start'])/0.2),1) if t<L['start']+0.3 else 1
    if t>L['end']: k=max(0,1-(t-L['end'])/0.25)
    if k<=0: return base
    d0=ImageDraw.Draw(base); txt=' '.join(w[0] for w in ch); Fo=FS
    while d0.textlength(txt,font=Fo)>700: Fo=ImageFont.truetype(FONT,Fo.size-3)
    bw=int(d0.textlength(txt,font=Fo))+80; yo=int((1-k)*26); box=(540-bw//2,1500+yo,540+bw//2,1608+yo)
    m=Image.new('L',base.size,0); ImageDraw.Draw(m).rounded_rectangle(box,26,fill=int(255*k)); base.paste(base.filter(ImageFilter.GaussianBlur(14)),(0,0),m)
    g=lay2(); ImageDraw.Draw(g).rounded_rectangle(box,26,outline=col+(int(255*k),),width=6); base.alpha_composite(blur(g,8))
    base.alpha_composite(Image.composite(Image.new('RGBA',base.size,(14,8,34,int(175*k))),Image.new('RGBA',base.size,(0,0,0,0)),m))
    d=ImageDraw.Draw(base); d.rounded_rectangle(box,26,outline=col+(int(255*k),),width=4)
    tw=int(d.textlength(nm,font=FN))+48; tab=(box[0]+28,box[1]-44,box[0]+28+tw,box[1]+3); d.rounded_rectangle(tab,16,fill=col+(int(255*k),)); d.text(((tab[0]+tab[2])/2,tab[1]+24),nm,font=FN,fill=(14,8,34),anchor='mm')
    x=540-d0.textlength(txt,font=Fo)/2
    for w in ch:
        on=w[1]-0.03<=t<=w[2]+0.1; d.text((x,(box[1]+box[3])/2+4),w[0],font=Fo,fill=(110,240,255) if on else (255,255,255),anchor='lm'); x+=d.textlength(w[0]+' ',font=Fo)
    return base
VL.DAYN=8; VL.Q=[('¿QUÉ HACEN',(255,255,255)),('LAZY Y',(255,176,64)),('HANNA?',(255,255,255))]; VL.A_='SE ESCONDEN'; VL.B_='SE PREPARAN'
VL.CT=[('COMENTA TU ELECCIÓN',(255,225,77),((255,150,40),'chat')),('COMPARTE ESTE VIDEO',(125,255,207),((31,208,160),'share')),('SÍGUEME PARA EL DÍA 9',(255,255,255),((255,77,141),'plus'))]
_ws=BY['n3']['words']
def _wt(*ks):
    for w in _ws:
        if w[0].strip(',.¿?…').lower() in ks and w[1]>ST('n3')+0.3: return w[1]-CARD0
    return 0.5
VL.TON=dict(q=[0.15,0.6,1.2],A=_wt('esconden'),B=_wt('preparan'),c=[_wt('comenta','vota'),_wt('comparte'),_wt('sígueme')])
SHK=[(T_GRAB,0.3,5),(T_BLK,0.6,10),(T_VAN,1.0,16),(T_GLS,1.2,14)]
ROLLK=[(0,0),(ST('m1')-.4,0),(ST('m1'),-4),(EN('m2'),-5),(EN('m2')+.4,0),(ST('m3')-.1,0),(ST('m3')+.3,5),(T_VAN,5),(T_VAN+.4,0),(999,0)]
def shake(t):
    dx=dy=0
    for a,d,amp in SHK:
        if a<=t<a+d: k=(1-(t-a)/d)**2; dx+=math.sin(t*61)*amp*k; dy+=math.cos(t*53)*amp*k
    return dx,dy
def frame(f):
    t=f/FPS
    if t<T_SL:
        s=slate3d.frame(t*2.2,8,'Revenge').resize((W,H),Image.LANCZOS).convert('RGBA'); base=Image.new('RGBA',(W,H),(0,0,0,255)); base.paste(s,(0,-70)); z,cx,cy=1,540,960
    elif t>=CARD0+0.3: base=Image.new('RGBA',(W,H),(0,0,0,255)); z,cx,cy=1,540,960
    else:
        g=final(t,f); base=Image.fromarray((g*255).astype(np.uint8)).convert('RGBA'); z,cx,cy=cam(t)
        if t>=CARD0-0.01: z,cx,cy=1,540,960
        sx,sy=shake(t); cx+=sx; cy+=sy
        rl=float(np.interp(t,[x for x,_ in ROLLK],[y for _,y in ROLLK]))
        if abs(rl)>0.05: cx=min(max(cx,540/z+70),W-540/z-70); cy=min(max(cy,960/z+70),H-960/z-70)
        if abs(rl)>0.05: base=base.rotate(rl,resample=Image.BICUBIC,center=(540,960))
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    if z!=1.0 or cx!=540 or cy!=960: base=base.convert('RGB').transform((W,H),Image.AFFINE,(1/z,0,cx-540/z,0,1/z,cy-960/z),Image.BICUBIC).convert('RGBA')
    if T_SL<=t<CARD0:
        fl_=max(0,1-(t-T_SL)/0.25) if T_SL<=t<T_SL+0.25 else 0
        if fl_>0: base=Image.blend(base.convert('RGB'),Image.new('RGB',(W,H),(255,255,255)),0.5*fl_).convert('RGBA')
        L=speaker(t)
        if L: base=subbox(base.convert('RGBA'),t,L)
    if t>=CARD0:
        u=ease((t-CARD0)/0.25); base=Image.blend(base.convert('RGB'),VL.vote2(t-CARD0,2,VL.Q,VL.A_,VL.B_,VL.CT,0.0)[0],u).convert('RGBA')
    base=base.convert('RGB')
    if t<0.15: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.15))
    if t>TOT-0.4: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.4))/0.4))
    n=np.random.RandomState(f).normal(0,5,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
