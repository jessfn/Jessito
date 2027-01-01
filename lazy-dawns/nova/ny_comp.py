import sys, json, math, subprocess, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ARGV=sys.argv[:]; sys.argv=['x']
import slate3d, fx7, fx3d as F, fx_char, ny_set
from fx7 import fl, lay
sys.argv=ARGV
W,H,FPS=1080,1920,60; FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'; HOR=F.HOR; FLOOR=F.FLOOR; YO=ny_set.YOFF
DATA=json.load(open('../audio_ny/lines.json')); BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
TOT=DATA['total']-0.3; TR=json.load(open('../build/ny/tracks.json')); PL=json.load(open('../build/ny/place.json')); BODY=json.load(open('../build/ny/body.json'))
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def sm(a,b,x): return ease((x-a)/(b-a))
def WT(i,pre): return [w for w in BY[i]['words'] if w[0].strip(',.¿?…!¡').lower().startswith(pre)][0][1]
RC=ny_set.RC; T_SL=2.1
T_C0=ST('c0_k'); T_FEL=ST('f_k'); T_N3=ST('n3'); T_SP=ST('k1'); T_HUG=T_FEL+0.7
T_RISE=T_N3-0.5; T_TXT=T_N3+1.6; T_CM=WT('n3','comenta'); T_CP=WT('n3','comparte'); T_SG=WT('n3','sígueme')
RV=[(ST('n1')-0.25,ST('n2')-0.1),(ST('c7_k')-0.15,EN('c7_k')+0.2),(ST('c9_k')-0.15,ST('f_k')-0.05),(ST('ma1')-0.2,EN('ma1')+0.65)]
def rev_at(t):
    for a,b in RV:
        if a<=t<b: return True
    return False
# ---------------- mundo ----------------
_P={}
def party():
    if 'p' not in _P:
        S=ny_set.build_party(); bg=S['bg']; E=S['E']; rough=S['rough']; tb=S['table']
        # PBR del decorado: normales + rugosidad + luces puntuales (foquitos, velas, reloj, luna) sobre piso y mantel
        H0=ny_set.HORW; h=ny_set.WH-H0; Yf,Xf=np.mgrid[H0:ny_set.WH,0:W].astype(np.float32)
        hm=F.fbm(h,W,7,128)*0.8+((Xf%180)<3)*-0.6+(((Yf-H0)%120)<3)*-0.6; n=F.normals(hm,1.4)
        lights=[(150,2190,60,(1.0,0.8,0.5),1.0),(700,2230,60,(1.0,0.78,0.45),1.2),(540,1300,140,(1.0,0.85,0.6),1.3),(860,1700,220,(0.7,0.8,1.0),0.8),(150,1390,120,(1.0,0.85,0.5),0.9)]
        fl_=F.pbr(np.clip(bg[H0:],0,1),n,rough[H0:],np.zeros_like(rough[H0:]),Xf,Yf,lights,0.5)
        bg[H0:]=np.clip(bg[H0:]*0.6+fl_*0.9,0,2.5)
        sl=np.clip(tb[...,:3],0,1); a=tb[...,3]; y0,y1=2320,2620; reg=sl[y0:y1]; hmm=cv2.GaussianBlur(reg.mean(2),(0,0),2.0)*4.0; nm=F.normals(hmm,3.0)
        Yt,Xt=np.mgrid[y0:y1,0:W].astype(np.float32); ml=F.pbr(reg,nm,np.full(reg.shape[:2],0.55,np.float32),np.zeros(reg.shape[:2],np.float32),Xt,Yt,lights,0.55)
        tb[y0:y1,:,:3]=np.clip(reg*0.55+ml*0.95,0,1.6)
        S['bg']=bg; _P['p']=S
    return _P['p']
def rev_set():
    if 'r' not in _P:
        S=fx7.build('azotea'); base=S['base'].copy(); E=S['emi'].copy()
        L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); x,y=200,FLOOR+40          # mesita con vino y vela (detalle)
        d.ellipse((x-95,y-18,x+95,y+16),fill=(48,36,64,255),outline=(255,226,140,255),width=3); d.rectangle((x-6,y,x+6,y+170),fill=(90,70,40,255)); d.rectangle((x-18,y+170,x+18,y+186),fill=(120,90,44,255))
        ny_set.wine_glass(d,x-40,y-14,1.3,wine=(150,20,50)); ny_set.bottle(d,x+45,y-14,(60,10,24),s=1.0); d.rectangle((x-4,y-64,x+4,y-16),fill=(245,236,215,255)); d.ellipse((x-10,y-88,x+10,y-58),fill=(255,190,80,255))
        f=fl(L); a=f[...,3:4]; base=base*(1-a)+f[...,:3]*a*0.9; S['base']=base; S['cand']=(x,y-74); _P['r']=S
    return _P['r']
# ---------------- cámara ----------------
def cam(t):
    z,cx,cy=1.0,540,2040
    G=lambda x: {'l':150,'m':390,'a':650,'s':910,'n':270,'d':540,'w':810}[x]
    ks=[(0,0.96,540,2040),(T_SL,0.96,540,2040),(ST('n0')+2.2,1.12,540,2110),
        (ST('m0')-.25,1.85,390,2240),(ST('su0')-.25,1.85,910,2240),(ST('y0')-.25,1.95,810,2180),(ST('no0')-.25,1.95,270,2180),(ST('x0')-.25,1.95,540,2180),
        (ST('ha0')-.25,1.85,650,2240),(ST('k0')-.25,1.9,150,2240),(En('k0') if False else EN('k0')+.2,1.15,540,2150),
        (ST('n2')-.1,1.1,540,2140),(T_C0-.2,1.05,540,2100),(ST('c5_k'),1.2,540,2120,1.2),(ST('c8_k')-.1,1.35,540,2090,1.0),(T_FEL-.1,1.0,540,2050),(T_FEL+.5,1.25,540,2120),
        (T_HUG+.6,1.55,460,2200),(T_SP-.2,2.0,340,2230),(ST('k2'),1.95,450,2235),(ST('k3')-.2,2.1,300,2220),(EN('k3')+.1,1.4,540,2150),(T_N3-.7,1.2,540,2150,1.0),
        (T_N3+2.6,0.95,540,960,3.2),(999,0.95,540,960)]
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            dur=b[4] if len(b)>4 else 0.7; dur=min(dur,b[0]-a[0]); u=ease((t-(b[0]-dur))/dur) if t>b[0]-dur else 0.0; return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:3]+(ks[-1][3],)
def rev_cam(t):
    u=ease((t-RV[0][0])/6.0) if t<RV[1][0]-1 else 0.5
    return 1.0+0.22*u, 540, 960+30*u
def warp(a,z,cx,cy,interp=cv2.INTER_LINEAR):
    M=np.array([[z,0,540-z*cx],[0,z,960-z*cy]],np.float32); return cv2.warpAffine(a,M,(W,H),flags=interp,borderMode=cv2.BORDER_REPLICATE)
# ---------------- fuegos artificiales ----------------
random.seed(5)
FWS=[]   # (t0, x, y, color, size)
def addfw(t0,x,y,c,sz=1.0): FWS.append((t0,x,y,c,sz))
tt=4.0
while tt<T_C0-1: addfw(tt,random.uniform(120,960),random.uniform(1150,1800),random.choice(RC),random.uniform(0.7,1.0)); tt+=random.uniform(2.2,3.4)
for j in range(10): addfw(ST(f'c{j}_k')+0.05,random.uniform(150,930),random.uniform(1100,1750),RC[j%5],0.9)
for k,(x,y) in enumerate(((190,1250),(540,1050),(880,1250),(340,1550),(740,1550),(540,1400),(120,1500),(960,1480),(540,1700))): addfw(T_FEL+0.05+0.05*k,x,y,RC[k%5],1.5)
tt=T_FEL+1.2
while tt<TOT: addfw(tt,random.uniform(100,980),random.uniform(1000,1800),random.choice(RC+[(255,255,255)]),random.uniform(0.9,1.4)); tt+=random.uniform(0.35,0.7)
def fireworks(t,z,cx,cy,dim=1.0):
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); act=[]
    for (t0,x,y,c,sz) in FWS:
        u=t-t0
        if -0.7<u<0:                                    # cohete subiendo
            k=(u+0.7)/0.7; yy=2270-(2270-y)*ease(k); sx,sy=540+(x-cx)*z,960+(yy-cy)*z
            d.line((sx,sy,sx,sy+60*z),fill=(255,230,160,200),width=max(2,int(3*z))); d.ellipse((sx-4,sy-4,sx+4,sy+4),fill=(255,255,255,255)); continue
        if not 0<=u<2.4: continue
        sx,sy=540+(x-cx)*z,960+(y-cy)*z; R=300*sz*z; N=70; fade=max(0,1-u/2.2)**1.3; rr=random.Random(int(t0*1000)); act.append((sx,sy,c,fade))
        for i in range(N):
            a=2*math.pi*i/N+rr.uniform(-0.04,0.04); v=R*(0.55+0.45*rr.random()); e=1-math.exp(-u*3.2); px=sx+math.cos(a)*v*e; py=sy+math.sin(a)*v*e+0.5*140*z*u*u
            for tr in range(5):
                ue=max(0,u-tr*0.035); ee=1-math.exp(-ue*3.2); qx=sx+math.cos(a)*v*ee; qy=sy+math.sin(a)*v*ee+0.5*140*z*ue*ue; al=int(255*fade*(1-tr/5)*dim); r_=max(1.5,(4.2-tr*0.6)*z*sz**0.3)
                cc=c if tr else (255,255,255)
                d.ellipse((qx-r_,qy-r_,qx+r_,qy+r_),fill=cc+(al,))
    return L,act
def fw_composite(img,E,t,z,cx,cy):
    L,act=fireworks(t,z,cx,cy); g=fl(L.filter(ImageFilter.GaussianBlur(7))); la=fl(L)
    img+=g[...,:3]*g[...,3:4]*1.3+la[...,:3]*la[...,3:4]; E+=la[...,:3]*la[...,3:4]*1.0+g[...,:3]*g[...,3:4]*0.9; return act
# texto formado por fuegos artificiales
_TX={}
def text_pts():
    if 'p' in _TX: return _TX['p']
    m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
    f1=ImageFont.truetype(FONT,205); f2=ImageFont.truetype(FONT,360)
    d.text((540,430),'FELIZ AÑO',font=f1,fill=255,anchor='mm'); d.text((540,760),'2027',font=f2,fill=255,anchor='mm')
    a=np.asarray(m)>100; ys,xs=np.nonzero(a[::8,::8]); pts=np.stack([xs*8+4,ys*8+4],1).astype(np.float32)+np.random.RandomState(3).uniform(-2.5,2.5,(len(xs),2)).astype(np.float32)
    _TX['p']=pts; return pts
def sky_text(img,E,t):
    if t<T_TXT-0.2: return
    pts=text_pts(); n=len(pts); rs=np.random.RandomState(9); src=np.stack([rs.choice([130,300,540,780,950],n)+rs.uniform(-40,40,n),np.full(n,1480.0)+rs.uniform(-60,60,n)],1).astype(np.float32)
    delay=(pts[:,0]/W)*0.9+rs.uniform(0,0.4,n); u=np.clip((t-T_TXT-delay)/1.5,0,1); e=(u*u*(3-2*u))[:,None]
    pos=src*(1-e)+pts*e+np.stack([np.sin(t*4+pts[:,1]*0.05)*3,np.cos(t*3+pts[:,0]*0.04)*3],1)*(1-e*0.7)
    col=np.array([RC[i] for i in np.clip((pts[:,0]/W*5).astype(int),0,4)],np.float32)/255*(0.55+0.45*(0.5+0.5*np.sin(t*7+pts[:,0]*0.07+pts[:,1]*0.03)))[:,None]
    col=col*(1-0.55*e)+np.array([1,0.95,0.8],np.float32)*0.55*e*0.0+col*0.0
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); r0=3.6
    for (x,y),(cr,cg,cb),uu in zip(pos,col,u): d.ellipse((x-r0,y-r0,x+r0,y+r0),fill=(int(min(255,cr*300)),int(min(255,cg*300)),int(min(255,cb*300)),int(255*min(1,uu*3+0.25))))
    g=fl(L.filter(ImageFilter.GaussianBlur(6))); la=fl(L); img+=g[...,:3]*g[...,3:4]*1.2+la[...,:3]*la[...,3:4]*1.1; E+=la[...,:3]*la[...,3:4]*1.5+g[...,:3]*g[...,3:4]*1.2
# confeti, globos, serpentinas
CF=[(random.random(),random.random(),random.random(),random.random()) for _ in range(260)]
def confetti(img,E,t,dens):
    n=int(len(CF)*dens)
    if n<=0: return
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    for i in range(n):
        a,b,c,e=CF[i]; x=(a*W+math.sin(t*1.6+c*9)*40)%W; y=(b*H+t*(160+e*220))%(H+40)-20; s=5+e*7; ang=t*(4+c*6)+a*9; col=RC[i%5]+(255,) if i%3 else (255,255,255,255)
        dx,dy=math.cos(ang)*s,math.sin(ang)*s*0.5; d.polygon([(x-dx,y-dy),(x+dx,y+dy),(x+dx+3,y+dy+3),(x-dx+3,y-dy+3)],fill=col)
    la=fl(L); img+=la[...,:3]*la[...,3:4]*1.0; E+=la[...,:3]*la[...,3:4]*0.3
def balloons_up(img,E,t):
    if t<T_FEL: return
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); r=random.Random(11)
    for i in range(20):
        x0=r.uniform(40,1040); sp=r.uniform(180,320); ph=r.uniform(0,2); y=H+140-(t-T_FEL-ph*0.6)*sp
        if not -200<y<H+200: continue
        ny_set.balloon(d,x0+math.sin(t*1.3+i)*26,y,r.uniform(38,58),RC[i%5]+((0,)*0))
    la=fl(L); img+=la[...,:3]*la[...,3:4]*0.95; E+=la[...,:3]*la[...,3:4]*0.2
def streamers(img,E,t):
    if t<T_FEL or t>T_FEL+7.5: return
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); u=t-T_FEL
    for i in range(22):
        x0=(i*97)%W; y0=-50+u*(260+i%5*40)%(H+200)*1.0; pts=[(x0+math.sin(y*0.02+i+t*1.5)*34,y) for y in range(int(y0-420),int(y0),18)]
        if len(pts)>1: d.line(pts,fill=RC[i%5]+(235,),width=9)
    la=fl(L); img+=la[...,:3]*la[...,3:4]*0.9; E+=la[...,:3]*la[...,3:4]*0.2
# ---------------- personajes ----------------
_spr={}
def spr(key):
    if key not in _spr:
        if len(_spr)>500: _spr.clear()
        _spr[key]=Image.open(f'../build/ny/spr/{key}.png').convert('RGBA')
    return _spr[key]
FEETFR={}
def feetfr(k,key):
    if k not in FEETFR:
        a=np.asarray(spr(key))[...,3]; rows=np.nonzero(a.max(1)>40)[0]; FEETFR[k]=(rows.max()+1)/a.shape[0]
    return FEETFR[k]
def put_patch(img,rgb,a,x0,y0):
    h,w=a.shape; xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+w),min(H,y0+h)
    if xb<=xa or yb<=ya: return
    sa=a[ya-y0:yb-y0,xa-x0:xb-x0,None]; img[ya:yb,xa:xb]=img[ya:yb,xa:xb]*(1-sa)+rgb[ya-y0:yb-y0,xa-x0:xb-x0]*sa
def shade_char(k,key,x,feet,sc,lights,amb):
    im=spr(key); im=im.resize((max(8,int(im.width*sc)),max(8,int(im.height*sc))),Image.BILINEAR); ff=feetfr(k,key); x0=int(x-im.width/2); y0=int(feet-im.height*ff); fh=int(im.height*ff)
    if x0>W or x0+im.width<0 or y0>H or y0+im.height<0: return None
    bb=im.split()[3].getbbox()
    if bb is None: return None
    px=6; bx0,by0,bx1,by1=max(0,bb[0]-px),max(0,bb[1]-px),min(im.width,bb[2]+px),min(im.height,bb[3]+px); im=im.crop((bx0,by0,bx1,by1)); x0+=bx0; y0+=by0; fh-=by0
    a_=np.asarray(im,dtype=np.float32)/255.0; lit=a_[...,:3]; al=a_[...,3]; return lit,al,x0,y0,fh   # personajes limpios: colores originales, sin sombreado 'pro'
def char_lights(act,z,warm=True):
    L=[(200,420,(1.0,0.82,0.55),1.5),(880,420,(0.6,0.7,1.0),1.3),(540,1500,(1.0,0.78,0.5),0.9)]
    for (sx,sy,c,fd) in act[:2]: L.append((sx,sy,tuple(v/255 for v in c),2.4*fd))
    return L
_POST=[]
def post_layers(g,sh,hi):
    for it in _POST:
        if it[0]=='c': put_patch(g,it[1],it[2],it[3],it[4])
        else:
            tb=it[1]; tg=grade(tb[...,:3],sh,hi); a=tb[...,3:4]; g[...]=g*(1-a)+tg*a
    _POST.clear(); return g
def draw_party_chars(img,E,t,f,z,cx,cy,act,mode):
    tr=TR[min(f,len(TR)-1)]; pl=PL[min(f,len(PL)-1)]; bd=BODY[min(f,len(BODY)-1)]; S=party()
    lights=char_lights(act,z); amb=(0.6,0.6,0.8)
    def pos(k): x,feet,sc=pl[k]; dxb,brb=bd[k]; return 540+(x-cx)*z,960+(feet-cy)*z,sc*brb*z
    def layer(k):
        x,feet,sc=pos(k); return shade_char(k,tr[k],x,feet,sc,lights,amb),x,feet,sc
    front=[k for k in 'lmas']; back=[k for k in 'ndw']
    lay_=[(k,)+layer(k) for k in front+back]
    # reflejos planares en el piso pulido (solo fila delantera)
    refl=np.zeros((H,W,4),np.float32)
    for (k,r,x,feet,sc) in lay_:
        if r is None or k not in front: continue
        lit,al,x0,y0,ff=r; rows=min(ff,int(640*sc/0.4)+60); seg=lit[ff-rows:ff][::-1]; sa=al[ff-rows:ff][::-1]; fade=np.clip(1-np.arange(rows)/(rows*0.95),0,1)[:,None]**1.6
        rr=np.zeros((rows,lit.shape[1],4),np.float32); rr[...,:3]=seg*sa[...,None]; rr[...,3]=sa*fade*0.5; rr=cv2.GaussianBlur(rr,(0,0),3)
        xa,ya=x0,int(feet); ca,cb=max(0,xa),min(W,xa+rr.shape[1]); rb=min(rows,H-ya)
        if cb>ca and rb>0 and ya>=0: refl[ya:ya+rb,ca:cb]=np.maximum(refl[ya:ya+rb,ca:cb],rr[:rb,ca-xa:cb-xa])
    img+=refl[...,:3]*np.clip(refl[...,3:4]*1.1,0,1.2)
    def drawl(ks):
        for (k,r,x,feet,sc) in lay_:
            if k not in ks or r is None: continue
            lit,al,x0,y0,ff=r
            # sombra de contacto y sombra suave
            fx_char.cast_soft_shadow(img,al,x0,y0,int(feet),int(540-(cx-540)*0.0),int(300),int(ny_set.HORW-cy)*int(z)+960 if False else 1300,floor_op=0.4,wall_op=0.0)
            _POST.append(('c',lit,al,x0,y0))
    drawl(back)
    # mesa (plano intermedio)
    tb=warp(S['table'],z,cx,cy); a=tb[...,3:4]; _POST.append(('t',tb)); E+=warp(S['table_E'],z,cx,cy)*a*0.0+warp(S['table_E'],z,cx,cy)
    drawl(front)
def draw_rev(img,E,t,f):
    tr=TR[min(f,len(TR)-1)]; bd=BODY[min(f,len(BODY)-1)]; S=rev_set(); x,sc,feet=540,0.85*bd['k'][1],1520
    lights=[(760,330,(0.55,0.65,1.0),2.2),(200,1560,(1.0,0.7,0.4),1.4),(540,100,(0.8,0.85,1.0),0.4)]
    r=shade_char('k',tr['k'],x,feet,sc,lights,(0.55,0.58,0.8))
    if r is None: return
    lit,al,x0,y0,ff=r; fx_char.cast_soft_shadow(img,al,x0,y0,feet,760,330,HOR)
    rows=min(ff,560); seg=lit[ff-rows:ff][::-1]; sa=al[ff-rows:ff][::-1]; fade=np.clip(1-np.arange(rows)/(rows*0.95),0,1)[:,None]**1.6
    rr=np.zeros((rows,lit.shape[1],4),np.float32); rr[...,:3]=seg*sa[...,None]; rr[...,3]=sa*fade*0.55; rr=cv2.GaussianBlur(rr,(0,0),3); ya=feet; rb=min(rows,H-ya)
    ca,cb=max(0,x0),min(W,x0+rr.shape[1])
    if cb>ca and rb>0: sl=img[ya:ya+rb,ca:cb]; img[ya:ya+rb,ca:cb]=sl+rr[:rb,ca-x0:cb-x0,:3]*rr[:rb,ca-x0:cb-x0,3:4]*1.2
    _POST.append(('c',lit,al,x0,y0))
# ---------------- post ----------------
def downs(a,k): h,w=a.shape[:2]; return a[:h//k*k,:w//k*k].reshape(h//k,k,w//k,k,-1).mean((1,3))
def bloom_rays(img,E,center,rayg):
    bright=np.clip(img-0.9,0,1)*1.1+np.clip(E,0,1.6)*0.8; bl=np.zeros((H,W,3),np.float32)
    for rad,gain in ((2.5,0.30),(9,0.34),(28,0.36)): bl+=cv2.GaussianBlur(bright,(0,0),rad)*gain
    sm_=cv2.resize(np.clip(bright*0.7,0,1),(W//8,H//8),interpolation=cv2.INTER_AREA); cxq,cyq=center[0]/8,center[1]/8; acc=np.zeros_like(sm_)
    for k in range(14):
        s=1+k*0.022; M=np.array([[1/s,0,cxq-cxq/s],[0,1/s,cyq-cyq/s]],np.float32); acc+=cv2.warpAffine(sm_,M,(W//8,H//8))*(1-k/14)
    return bl,cv2.resize(np.clip(acc/5,0,1),(W,H))*rayg
def beams(t,src,k):
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); ang=np.arctan2(Y-src[1],X-src[0]); dist=np.hypot(X-src[0],Y-src[1])
    st=F.sm(0.0,0.5,np.sin(ang*k[0]+0.7)); mask=F.sm(k[2],k[3],ang)*F.sm(k[4],k[5],ang)*(0.5+0.5*st)
    if 'n' not in _P: n=F.fbm(H//2,W//2,11,200); _P['n']=cv2.resize(n,(W,H))
    n=np.roll(_P['n'],int(t*18),axis=1); fall=np.exp(-dist/1800.0)*F.sm(0,260,dist); return (mask*(0.55+0.7*n)*fall).astype(np.float32)
def grade(x,sh,hi,sat=1.2):
    x=np.clip(x,0,None)*0.78; x=np.clip((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0,1); lum=x.mean(2,keepdims=True); x=x+np.array(sh)*(1-lum)**2*1.6+np.array(hi)*lum**2*1.4
    x=np.clip(x,0,1)**0.92; x=x+(x-0.5)*0.16*(1-np.abs(x-0.5)*2); g=x.mean(2,keepdims=True); x=g+(x-g)*sat
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); v=1-0.45*(((X-540)/760)**2+((Y-980)/1300)**2); x*=np.clip(v,0.3,1)[...,None]; return np.clip(x,0,1)
def count_digit(img,E,t):
    if not T_C0-0.05<=t<T_FEL: return
    j=max(i for i in range(10) if t>=ST(f'c{i}_k')-0.05); u=t-ST(f'c{j}_k'); num=str(10-j); k=1+0.35*max(0,1-u/0.25)**2
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); Fo=ImageFont.truetype(FONT,int(430*k)); a=int(255*min(1,1.3-u*0.8)) if u>0.6 else 255
    d.text((540,420),num,font=Fo,fill=(255,236,170,a),anchor='mm',stroke_width=8,stroke_fill=(255,150,60,a))
    g=fl(L.filter(ImageFilter.GaussianBlur(14))); la=fl(L); img+=g[...,:3]*g[...,3:4]*1.4*np.array([1,.7,.3],np.float32)+la[...,:3]*la[...,3:4]*0.8; E+=la[...,:3]*la[...,3:4]*1.2+g[...,:3]*g[...,3:4]*np.array([1,.7,.3],np.float32)
def world_party(t,f):
    S=party(); z,cx,cy=cam(t)
    img=warp(S['bg'],z,cx,cy); E=warp(S['E'],z,cx,cy)
    if z>1.2: img=cv2.GaussianBlur(img,(0,0),1.2+1.6*(z-1.2))        # profundidad de campo: fondo desenfocado en primer plano
    act=fw_composite(img,E,t,z,cx,cy)
    if t>=T_TXT-0.2: sky_text(img,E,t)
    # velas/flamas animadas en la mesa
    balloons_up(img,E,t)
    draw_party_chars(img,E,t,f,z,cx,cy,act,'p')
    confetti(img,E,t,0.18 if t<T_C0 else (0.5 if t<T_FEL else (0.6 if t<T_FEL+14 else 0.35))); streamers(img,E,t); count_digit(img,E,t)
    # luz de fuegos sobre el ambiente
    for (sx,sy,c,fd) in act[:4]:
        Y,X=np.mgrid[0:H:4,0:W:4].astype(np.float32); g=np.exp(-(((X-sx)/520.0)**2+((Y-sy)/520.0)**2))*fd*0.08; g=cv2.resize(g,(W,H)); img+=g[...,None]*np.array(c,np.float32)/255*0.5
    haze=F.sm(HOR+500,HOR-150,np.arange(H,dtype=np.float32)[:,None,None])*np.array([0.20,0.12,0.36])*0.10
    bm=beams(t,(60,-80),(34,13,0.15,1.05,1.35,0.65)); beam=np.array([0.75,0.82,1.0],np.float32)*bm[...,None]*0.18; bm2=beams(t+3,(W-60,-80),(30,12,2.0,2.95,1.35,0.65))*0.0
    bl,rays=bloom_rays(img,E,(540,500),0.55+0.4*(t>=T_FEL))
    out=img+bl*(1.0)+rays*np.array([0.9,0.8,1.0],np.float32)+beam+haze
    return out,(0.0,0.035,0.09),(0.08,0.035,-0.03)
def world_rev(t,f):
    S=rev_set(); z,cx,cy=rev_cam(t); img=S['base'].copy(); E=S['emi'].copy()
    # fuegos artificiales lejanos y pequeños sobre la ciudad + llama de la vela
    L,act=fireworks(t,0.9,540,1860); g=fl(L.filter(ImageFilter.GaussianBlur(3))); la=fl(L); img+=(g[...,:3]*g[...,3:4]*0.6+la[...,:3]*la[...,3:4]*0.7); E+=la[...,:3]*la[...,3:4]*0.7
    x,y=S['cand']; fk=1+0.18*math.sin(t*13)+0.1*math.sin(t*29); Lf=Image.new('RGBA',(W,H),(0,0,0,0)); dd=ImageDraw.Draw(Lf); dd.ellipse((x-7*fk,y-22*fk,x+7*fk,y+6),fill=(255,190,90,255)); dd.ellipse((x-3,y-13*fk,x+3,y+3),fill=(255,245,200,255))
    gf=fl(Lf.filter(ImageFilter.GaussianBlur(12))); lf=fl(Lf); img+=gf[...,:3]*gf[...,3:4]*1.4*np.array([1.0,0.6,0.25],np.float32)+lf[...,:3]*lf[...,3:4]; E+=lf[...,:3]*lf[...,3:4]*1.2+gf[...,:3]*gf[...,3:4]*np.array([1,.6,.25],np.float32)
    draw_rev(img,E,t,f)
    confetti(img,E,t,0.0)
    bl,rays=bloom_rays(img,E,(760,330),0.4)
    haze=F.sm(HOR+500,HOR-150,np.arange(H,dtype=np.float32)[:,None,None])*np.array([0.10,0.14,0.26])*0.12
    out=img+bl+rays*np.array([0.8,0.7,1.0],np.float32)+haze
    g=grade(out,(0.0,0.045,0.10),(0.06,0.03,-0.03)); g=post_layers(g,(0,0,0),(0,0,0))
    return g,(z,cx,cy)
def world(t,f):
    _POST.clear()
    if rev_at(t):
        g,c=world_rev(t,f); return g,c
    _POST.clear(); out,sh,hi=world_party(t,f); return post_layers(grade(out,sh,hi),sh,hi),(1,540,960)
# ---------------- subtítulos y tarjetas ----------------
def lay2(w=W,h=H): return Image.new('RGBA',(w,h),(0,0,0,0))
def blur(im,r): return im.filter(ImageFilter.GaussianBlur(r))
WHO={'K':('LAZY',(255,200,90)),'M':('MARI',(120,190,255)),'SU':('SUE',(235,235,255)),'HA':('HANNA',(255,90,110)),'NO':('NONI',(255,120,120)),'X':('DUSTIN',(140,180,255)),'Y':('WILL',(255,210,120)),'MA':('REVENGE',(255,215,60)),'N':('NARRADORA',(255,200,80))}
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
        if L['id'].startswith('c') and L['id'][1:2].isdigit(): continue
        if L['id'].startswith('f_') and L['id']!='f_k': continue
        if L['start']-0.02<=t<=L['end']+0.25: return L
def subbox(base,t,L):
    nm,col=WHO[L['who']]; ws=L['words']; ch=None
    for c in [ws[i:i+4] for i in range(0,len(ws),4)]:
        if t>=c[0][1]-0.05: ch=c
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
        on=w[1]-0.03<=t<=w[2]+0.1; d.text((x,(box[1]+box[3])/2+4),w[0],font=Fo,fill=(110,240,255) if on else (255,255,255),anchor='lm'); x+=d0.textlength(w[0]+' ',font=Fo)
    return base
def cta(base,t):
    items=[('COMENTA TU DESEO',(255,225,77),T_CM),('COMPARTE ESTE VIDEO',(125,255,207),T_CP),('SÍGUEME PARA EL DÍA 9',(255,255,255),T_SG)]
    Fo=ImageFont.truetype(FONT,46); d=ImageDraw.Draw(base)
    for i,(tx,col,t0) in enumerate(items):
        u=ease((t-t0)/0.3)
        if u<=0: continue
        y=1320+i*128+int((1-u)*50); bw=int(d.textlength(tx,font=Fo))+170; box=(540-bw//2,y,540+bw//2,y+96)
        g=lay2(); ImageDraw.Draw(g).rounded_rectangle(box,48,outline=col+(int(255*u),),width=7); base.alpha_composite(blur(g,9))
        ov=lay2(); dd=ImageDraw.Draw(ov); dd.rounded_rectangle(box,48,fill=(14,8,34,int(200*u)),outline=col+(int(255*u),),width=5); dd.text((540+34,y+50),tx,font=Fo,fill=(255,255,255,int(255*u)),anchor='mm')
        cx_,cy_=box[0]+52,y+48; dd.ellipse((cx_-26,cy_-26,cx_+26,cy_+26),fill=col+(int(255*u),))
        if i==0: dd.rounded_rectangle((cx_-14,cy_-11,cx_+14,cy_+7),5,fill=(14,8,34,255)); dd.polygon([(cx_-8,cy_+7),(cx_-2,cy_+7),(cx_-10,cy_+16)],fill=(14,8,34,255))
        elif i==1: dd.polygon([(cx_-14,cy_+2),(cx_+10,cy_-10),(cx_+10,cy_+14)],fill=(14,8,34,255)); dd.ellipse((cx_+4,cy_-14,cx_+16,cy_-2),fill=(14,8,34,255))
        else: dd.rectangle((cx_-4,cy_-14,cx_+4,cy_+14),fill=(14,8,34,255)); dd.rectangle((cx_-14,cy_-4,cx_+14,cy_+4),fill=(14,8,34,255))
        base.alpha_composite(ov)
    return base
def frame(f):
    t=f/FPS
    if t<T_SL:
        s=slate3d.frame(t*2.2,'ESPECIAL','Año Nuevo').resize((W,H),Image.LANCZOS).convert('RGB'); base=Image.new('RGB',(W,H),(0,0,0)); base.paste(s,(0,-70)); base=base.convert('RGBA')
    else:
        b=None
        for a,bb in RV:
            for edge in (a,bb):
                if abs(t-edge)<0.18:
                    u=ease((t-(edge-0.18))/0.36); g0,_=world(edge-0.25,f); g1,_=world(edge+0.25,f); g=g0*(1-u)+g1*u; g=np.clip(g+0.45*math.sin(u*math.pi)*np.array([0.9,0.85,1.0]),0,1); b=g; break
            if b is not None: break
        if b is None: b,_=world(t,f)
        base=Image.fromarray((np.clip(b,0,1)*255).astype(np.uint8)).convert('RGBA')
        if t<T_SL+0.25:
            fl_=max(0,1-(t-T_SL)/0.25); base=Image.blend(base.convert('RGB'),Image.new('RGB',(W,H),(255,255,255)),0.5*fl_).convert('RGBA')
        L=speaker(t)
        if L and not (L['id']=='n3' and t>=T_CM-0.1): base=subbox(base,t,L)
        if t>=T_CM-0.1: base=cta(base,t)
    base=base.convert('RGB')
    if t<0.15: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.15))
    if t>TOT-0.5: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.5))/0.5))
    n=np.random.RandomState(f).normal(0,4,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
if __name__=='__main__':
    if ARGV[1]=='test':
        for tt in ARGV[2:]:
            Image.fromarray(frame(int(float(tt)*FPS))).save(f'../build/ny/test_{tt}.png'); print('saved',tt)
        sys.exit()
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
