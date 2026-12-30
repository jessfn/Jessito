# Motor de render "pro" 2.5D (Día 7): instanciado procedural, PBR, reflejos planares, bloom, luz volumétrica, grading
import numpy as np, math, json, random
from PIL import Image, ImageDraw, ImageFilter
import fx3d as F
from fx3d import sm, fbm, noise, normals, pbr, W, H, HOR, FLOOR
DOF=True
def lay(): return Image.new('RGBA',(W,H),(0,0,0,0))
def fl(a): return np.asarray(a,dtype=np.float32)/255.0
# ---------------- sala (muro con ventana, libreros, mesa con velas, piso de madera) ----------------
def wall_sala(lights):
    h=HOR+40; Y,X=np.mgrid[0:h,0:W].astype(np.float32); fb=fbm(h,W,5,96); fb2=fbm(h,W,9,24)
    alb=np.dstack([0.15+0.05*fb,0.20+0.05*fb,0.24+0.06*fb]).astype(np.float32); hm=fb*0.8+fb2*0.2; rough=0.75+0.2*fb; metal=np.zeros((h,W),np.float32)
    # friso de madera (boiserie) con paneles
    wz=Y>700; pw=150; px=(X%pw); pe=np.minimum(np.minimum(px,pw-px),np.minimum((Y-700)%260,260-(Y-700)%260)); stripe=np.sin(X*0.09+fb*6)*0.5+0.5
    wood=np.dstack([0.20+0.08*stripe,0.11+0.05*stripe,0.06+0.03*stripe])
    alb=np.where(wz[...,None],wood*(0.5+0.8*sm(0,10,pe))[...,None],alb); hm=np.where(wz,hm+sm(0,12,pe)*2.2,hm); rough=np.where(wz,0.32+0.2*fb,rough)
    rail=(Y>=686)&(Y<=712); alb[rail]=np.array([0.62,0.46,0.2]); metal[rail]=0.9; rough[rail]=0.3
    # cortinas de terciopelo
    for x0,x1 in ((540,640),(920,1040)):
        c=(X>x0)&(X<x1)&(Y<700); fo=np.sin(X*0.16)*0.5+0.5; alb[c]=np.dstack([0.34+0.18*fo,0.03+0.03*fo,0.10+0.05*fo])[c]; hm[c]+=fo[c]*3.0; rough[c]=0.9
    n=normals(hm,2.0); out=pbr(alb.astype(np.float32),n,rough,metal,X,Y,lights,0.30)
    # ventana arqueada (emisiva: cielo nocturno con luna)
    wx0,wx1,wy0,wy1=650,910,170,690; ys=Y; xs=X; cx=(wx0+wx1)/2; rr=(wx1-wx0)/2
    inside=((xs>wx0)&(xs<wx1)&(ys>wy0+rr)&(ys<wy1))|(((xs-cx)**2+(ys-(wy0+rr))**2)<rr**2)
    sky=np.dstack([0.04+0.05*sm(wy0,wy1,ys),0.07+0.08*sm(wy0,wy1,ys),0.20+0.18*sm(wy0,wy1,ys)])
    rs=np.random.RandomState(3); st=(rs.rand(h,W)>0.9985).astype(np.float32)
    moon=np.exp(-(((xs-cx-20)**2+(ys-330)**2)/(62.0**2))**3)*1.15; halo=np.exp(-(((xs-cx-20)**2+(ys-330)**2)/(190.0**2)))*0.18
    sky=sky+st[...,None]*0.9+(moon+halo)[...,None]*np.array([0.85,0.92,1.0])
    mull=((np.abs(xs-cx)<5)|(np.abs(ys-440)<5)|(np.abs(ys-wy0-rr)<4)&(xs>wx0))
    out=np.where(inside[...,None],sky,out); emi=np.where(inside[...,None],sky,0).astype(np.float32); out=np.where((inside&mull)[...,None],np.array([0.12,0.07,0.04]),out); emi=np.where((inside&mull)[...,None],0,emi)
    fr=((np.abs(xs-wx0)<10)|(np.abs(xs-wx1)<10))&(ys>wy0+rr)&(ys<wy1+12)|(np.abs(ys-wy1)<12)&(xs>wx0-10)&(xs<wx1+10); out=np.where(fr[...,None]&~inside[...,None],np.array([0.4,0.28,0.12]),out)
    return out.astype(np.float32),emi,(cx+20,330)
def floor_wood(lights):
    h=H-HOR; Y,X=np.mgrid[HOR:H,0:W].astype(np.float32); d=900.0/np.maximum(Y-HOR+30,1); wx=(X-540)*d/260; wz=d
    bi=np.floor(wx/0.55); fb=fbm(h,W,7,128); grain=np.sin((wx*7+np.sin(wz*0.9+bi)*0.6))*0.5+0.5
    seam=np.abs(wx/0.55-bi-0.5)>0.47; ln=(np.floor(wz/2.4+(bi%3)*0.33)); joint=np.abs((wz/2.4+(bi%3)*0.33)-ln-0.5)>0.485
    tint=((bi*53)%7)/7.0
    alb=np.dstack([0.20+0.08*tint+0.05*grain,0.10+0.05*tint+0.03*grain,0.05+0.03*tint]).astype(np.float32)*0.9
    metal=np.zeros((h,W),np.float32); rough=0.16+0.14*fb+0.1*grain; gap=seam|joint; alb[gap]*=0.25; rough[gap]=0.8
    hm=fb*0.5+gap*(-0.6); n=normals(hm,1.2); return pbr(alb,n,rough,metal,X,Y,lights,0.22),rough,metal
def books(seed=5):
    L=lay(); d=ImageDraw.Draw(L); r=random.Random(seed); pal=[(120,24,34),(24,60,96),(34,92,64),(150,110,40),(80,40,110),(60,44,36),(140,70,40),(30,30,46)]
    d.rectangle((40,230,500,1030),fill=(40,24,14,255)); d.rectangle((52,242,488,1018),fill=(14,10,12,255))
    for sy in (452,672,892,1012):
        x=62
        while x<470:
            w=r.randint(20,40); hh=r.randint(130,200); c=pal[r.randrange(len(pal))]; tilt=r.random()<0.12
            if x>400 and r.random()<0.3: x+=r.randint(30,80); continue
            if tilt:
                d.polygon([(x,sy),(x+w,sy),(x+w+hh*0.25,sy-hh*0.97),(x+hh*0.25,sy-hh*0.97)],fill=c+(255,),outline=(10,6,8,255))
            else:
                d.rectangle((x,sy-hh,x+w,sy),fill=c+(255,),outline=(10,6,8,255)); d.rectangle((x,sy-hh,x+max(4,w//5),sy),fill=tuple(min(255,int(v*1.5)) for v in c)+(255,))
                d.line((x+3,sy-hh+14,x+w-3,sy-hh+14),fill=(220,180,80,255),width=2); d.line((x+3,sy-30,x+w-3,sy-30),fill=(220,180,80,255),width=2)
            x+=w+r.randint(0,3)
        d.rectangle((52,sy,488,sy+16),fill=(86,52,28,255))
    return L
def candles(seed=2):
    L=lay(); d=ImageDraw.Draw(L); r=random.Random(seed); pts=[]
    d.rectangle((570,1090,1030,1112),fill=(70,40,20,255)); d.rectangle((580,1112,1020,1190),fill=(40,24,14,255)); d.rectangle((570,1086,1030,1094),fill=(180,130,60,255))
    for x in (610,665,760,860,930,985):
        hh=r.randint(70,150); d.rectangle((x-12,1090-hh,x+12,1090),fill=(236,226,200,255),outline=(120,100,80,255)); d.rectangle((x-18,1084,x+18,1096),fill=(190,140,60,255)); pts.append((x,1090-hh-10))
    return L,pts
# ---------------- construccion de un set ----------------
def reflect_static(base,rough):
    # espeja la pared sobre la linea del piso y la funde con el piso (reflejo planar estatico)
    seg=base[HOR-500:HOR][::-1]; out=np.zeros_like(base); out[HOR:HOR+500]=seg
    fade=np.clip(1-np.arange(500)/430,0,1)[:,None,None]**1.5; refl=out; refl[HOR:HOR+500]*=fade
    im=Image.fromarray((np.clip(refl/2.0,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)); return fl(im)*2.0

# ---------------- ciudad: azotea y calle (Día 8) ----------------
def wall_city(kind):
    h=HOR+40; Y,X=np.mgrid[0:h,0:W].astype(np.float32); r=np.random.RandomState(11 if kind=='azotea' else 21)
    if kind=='azotea':
        t=sm(0,h,Y); sky=np.dstack([0.05+0.10*t,0.05+0.16*t,0.18+0.30*t]).astype(np.float32); st=(r.rand(h,W)>0.9988).astype(np.float32)*sm(900,100,Y); sky+=st[...,None]*0.9
        mx,my=760,330; moon=np.exp(-(((X-mx)**2+(Y-my)**2)/(70.0**2))**3)*1.2; halo=np.exp(-(((X-mx)**2+(Y-my)**2)/(260.0**2)))*0.22; sky+=(moon+halo)[...,None]*np.array([0.85,0.92,1.0])
        out=sky; emi=(moon[...,None]*np.array([0.85,0.92,1.0])).astype(np.float32)
        for layer,(base,hmax,col,wdens,gl) in enumerate(((900,260,(0.08,0.10,0.2),0.06,0.5),(980,330,(0.06,0.07,0.15),0.09,0.8),(1060,420,(0.03,0.04,0.09),0.12,1.0))):
            x=-40
            while x<W+40:
                bw=int(r.uniform(90,200)); bh=int(r.uniform(hmax*0.4,hmax)); y0=base-bh; m=(X>=x)&(X<x+bw)&(Y>=y0)&(Y<h); out=np.where(m[...,None],np.array(col,np.float32)*(0.8+0.3*r.rand()),out); emi=np.where(m[...,None],0,emi)
                for wy in range(y0+14,base-8,26):
                    for wx in range(x+10,x+bw-14,22):
                        if r.rand()<wdens*3: c=r.choice([0,1,2]); cc=[(1.0,0.75,0.35),(0.5,0.85,1.0),(1.0,0.5,0.7)][c]; mm=(X>=wx)&(X<wx+9)&(Y>=wy)&(Y<wy+13); out=np.where(mm[...,None],np.array(cc,np.float32)*0.8*gl,out); emi=np.where(mm[...,None],np.array(cc,np.float32)*0.6*gl,emi)
                x+=bw+int(r.uniform(0,16))
        par=(Y>HOR-35); out=np.where(par[...,None],np.array([0.10,0.10,0.15],np.float32),out); emi=np.where(par[...,None],0,emi)
        cap=(Y>HOR-35)&(Y<HOR-18); out=np.where(cap[...,None],np.array([0.28,0.28,0.38],np.float32),out)
        return out.astype(np.float32),emi.astype(np.float32),(mx,my)
    # calle (callejon con neon)
    br=fbm(h,W,6,80); rows=(Y%34); cols=((X+((Y//34)%2)*40)%80); mortar=(rows<3)|(cols<3)
    out=np.dstack([0.16+0.08*br,0.07+0.04*br,0.10+0.05*br]).astype(np.float32)*np.where(mortar,0.5,1.0)[...,None]; out*=0.55+0.45*sm(0,h,Y)[...,None]*0.0+0.5
    emi=np.zeros((h,W,3),np.float32)
    signs=[(60,300,260,420,(1.0,0.2,0.6)),(740,250,1000,360,(0.2,0.9,1.0)),(120,640,300,720,(0.6,0.3,1.0)),(700,640,960,740,(1.0,0.7,0.2))]
    for x0,y0,x1,y1,c in signs:
        m=(X>x0)&(X<x1)&(Y>y0)&(Y<y1); inner=(X>x0+8)&(X<x1-8)&(Y>y0+8)&(Y<y1-8); out=np.where(m[...,None],np.array(c,np.float32)*0.5,out); out=np.where((m&inner)[...,None],np.array(c,np.float32)*0.25,out); emi+=((m&inner)[...,None]*np.array(c,np.float32)*0.30).astype(np.float32)
        em=np.exp(-((np.minimum(X-x0,x1-X)**2+0)/(7.0**2)))*m*(1-inner)+np.exp(-(np.minimum(Y-y0,y1-Y)**2/(7.0**2)))*m*(1-inner); emi+=np.clip(em,0,1)[...,None]*np.array(c,np.float32)*1.5
        gx=np.exp(-(((X-(x0+x1)/2)/380.0)**2+((Y-(y0+y1)/2)/300.0)**2)); out+=gx[...,None]*np.array(c,np.float32)*0.25
    # escaleras de incendio
    for fx0 in (420,),:
        pass
    for xx in (0,W-110):
        m=(X>=xx)&(X<xx+110); out=np.where(m[...,None]&(((Y//18)%2)==0)[...,None],np.array([0.06,0.06,0.09],np.float32),out)
    par=Y>HOR+5; out=np.where(par[...,None],np.array([0.05,0.05,0.09],np.float32),out)
    return out.astype(np.float32),emi,(540,500)
def floor_city(kind):
    h=H-HOR; Y,X=np.mgrid[HOR:H,0:W].astype(np.float32); d=900.0/np.maximum(Y-HOR+30,1); wx=(X-540)*d/260; wz=d; fb=fbm(h,W,7,128)
    if kind=='azotea':
        tile=np.abs((wx/1.2)%1-0.5)>0.47; tile|=np.abs((wz/1.6)%1-0.5)>0.47; alb=np.dstack([0.14+0.05*fb,0.14+0.05*fb,0.18+0.05*fb]).astype(np.float32); alb[tile]*=0.4; rough=0.35+0.25*fb; rough[tile]=0.8
    else:
        pud=sm(0.52,0.62,fb)*sm(HOR+520,HOR+60,Y); alb=np.dstack([0.13+0.05*fb,0.11+0.05*fb,0.18+0.06*fb]).astype(np.float32); rough=0.5-0.4*pud
    metal=np.zeros((h,W),np.float32); lit=alb*(0.6+0.5*sm(H,HOR,Y)[...,None]*0.0+0.4); return lit.astype(np.float32),rough.astype(np.float32),metal
def build(kind):
    S={}
    if kind=='sala':
        lights=[(770,430,380,(0.45,0.6,1.0),2.6),(860,1010,200,(1.0,0.62,0.3),1.3),(200,700,420,(1.0,0.7,0.4),0.5),(540,100,500,(0.8,0.85,1.0),0.5)]
        wl,emi,lp=wall_sala(lights); fl_,rough,metal=floor_wood(lights)
    elif kind in ('azotea','calle'):
        lights=[(760,330,420,(0.55,0.65,1.0),1.6)] if kind=='azotea' else [(150,500,420,(1.0,0.25,0.6),1.6),(900,350,420,(0.2,0.9,1.0),1.4)]
        wl,emi,lp=wall_city(kind); fl_,rough,metal=floor_city(kind)
    else:
        lights=[(540,935,260,(0.62,0.38,1.0),1.8),(540,1435,330,(0.62,0.38,1.0),3.2),(120,40,420,(0.35,0.8,1.0),0.9),(980,60,420,(1.0,0.55,0.8),0.8)]
        wl=F.wall(lights); fl_,rough,metal=F.floor_(lights); emi=np.zeros((HOR+40,W,3),np.float32); lp=(540,935)
    img=np.zeros((H,W,3),np.float32); img[:HOR+40]=wl; img[HOR:]=fl_; Y=np.arange(H,dtype=np.float32)[:,None,None]
    img*=(0.45+0.55*sm(-100,700,Y)); img+=sm(HOR+300,HOR-200,Y)*(np.array([0.05,0.07,0.12]) if kind=='sala' else (np.array([0.06,0.1,0.2]) if kind=='azotea' else (np.array([0.16,0.06,0.18]) if kind=='calle' else np.array([0.10,0.07,0.2]))))*0.7
    E=np.zeros((H,W,3),np.float32); E[:HOR+40]=emi; S['pts']=[]
    if kind=='sala':
        b=books(); bl=fl(b); a=bl[...,3:4]; img=img*(1-a)+bl[...,:3]*0.5*a
        # libros: se reflejan; iluminacion lateral tenue
        cl,pts=candles(); cf=fl(cl); a=cf[...,3:4]; img=img*(1-a)+cf[...,:3]*0.7*a; S['pts']=pts
    elif kind in ('azotea','calle'): pass
    else:
        far,near=F.make_instances(); Lf,Ef=F.crystal_layer(far,lp); Lf=Lf.filter(ImageFilter.GaussianBlur(1.6)); Ef=Ef.filter(ImageFilter.GaussianBlur(1.6))
        a=fl(Lf)[...,3:4]; img=img*(1-a)+fl(Lf)[...,:3]*a*1.0; S['crys_E']=(fl(Ef)[...,:3]*fl(Ef)[...,3:4]).astype(np.float32)
        Ln,En=F.crystal_layer(near,lp); S['near']=Ln.filter(ImageFilter.GaussianBlur(7)); S['near_E']=(fl(En.filter(ImageFilter.GaussianBlur(7)))[...,:3]*fl(En.filter(ImageFilter.GaussianBlur(7)))[...,3:4]).astype(np.float32)
    refl=reflect_static(img,rough); R=np.zeros((H,W),np.float32); R[HOR:]=0.9+0.5*(1-rough)
    img=img+refl*R[...,None]*(1.0)
    if DOF:  # profundidad de campo: foco en los personajes (linea del piso), pared y fondo desenfocados
        pil=Image.fromarray((np.clip(img/2.5,0,1)*255).astype(np.uint8)); b1=fl(pil.filter(ImageFilter.GaussianBlur(3.2)))*2.5; b2=fl(pil.filter(ImageFilter.GaussianBlur(6)))*2.5; sh=fl(pil)*2.5
        Yv=np.arange(H,dtype=np.float32)[:,None,None]; wallk=F.sm(HOR+40,HOR-500,Yv); farfl=F.sm(FLOOR-60,HOR,Yv); fk=np.maximum(wallk*0.0,farfl)
        img=sh*(1-wallk*0.0)
        img=np.where(Yv<HOR+40,b1*0.85+b2*0.15,img); img=np.where((Yv>=HOR+40)&(Yv<FLOOR),sh*(1-farfl)+b1*farfl,img); img=img.astype(np.float32)
    S.update(base=img.astype(np.float32),emi=E,lp=lp,rough=rough,kind=kind,lights=lights); return S
