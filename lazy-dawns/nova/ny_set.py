# Decorados del especial de Año Nuevo: terraza de gala (mundo 1080x3000: cielo + terraza) y detalles de la azotea de Revenge
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFilter
W=1080; WH=3000; HORW=2270; YOFF=1080          # pantalla y = mundo y - YOFF (cámara de suelo)
def fl(a): return np.asarray(a,dtype=np.float32)/255.0
RC=[(170,90,255),(255,215,60),(60,255,130),(70,150,255),(255,70,80)]
def noise(h,w,sc,seed):
    r=np.random.RandomState(seed); g=r.rand(max(2,h//sc+2),max(2,w//sc+2)).astype(np.float32); return np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC),dtype=np.float32)
def vgrad(d,box,c0,c1,rad=0):
    x0,y0,x1,y1=box; g=Image.new('RGBA',(x1-x0,y1-y0))
    a=np.linspace(0,1,y1-y0)[:,None,None]; arr=(np.array(c0)*(1-a)+np.array(c1)*a)*np.ones((1,x1-x0,1)); g=Image.fromarray(arr.astype(np.uint8),'RGB').convert('RGBA'); return g
def paste_g(L,box,c0,c1,mask=None):
    g=vgrad(None,box,c0,c1); 
    if mask is None: L.alpha_composite(g,(box[0],box[1]))
    else: L.paste(g,(box[0],box[1]),mask)
def glass_coupe(d,x,y,s=1.0,wine=None):
    # copa de champán (coupé) / copa de vino
    d.polygon([(x-22*s,y-30*s),(x+22*s,y-30*s),(x+14*s,y-8*s),(x-14*s,y-8*s)],fill=(200,225,245,150),outline=(255,255,255,230))
    if wine: d.polygon([(x-19*s,y-24*s),(x+19*s,y-24*s),(x+13*s,y-9*s),(x-13*s,y-9*s)],fill=wine+(230,))
    d.line((x,y-8*s,x,y+16*s),fill=(235,245,255,230),width=max(2,int(3*s))); d.ellipse((x-14*s,y+14*s,x+14*s,y+20*s),fill=(215,235,250,220),outline=(255,255,255,230))
def wine_glass(d,x,y,s=1.0,wine=(150,20,50)):
    d.pieslice((x-20*s,y-48*s,x+20*s,y-4*s),0,180,fill=(205,228,245,140),outline=(255,255,255,230)); d.pieslice((x-17*s,y-30*s,x+17*s,y-6*s),0,180,fill=wine+(235,))
    d.line((x,y-4*s,x,y+20*s),fill=(235,245,255,230),width=max(2,int(3*s))); d.ellipse((x-14*s,y+18*s,x+14*s,y+24*s),fill=(215,235,250,220),outline=(255,255,255,230))
def bottle(d,x,y,c,label=(250,230,160),s=1.0):
    d.rounded_rectangle((x-18*s,y-110*s,x+18*s,y),8*s,fill=c+(255,),outline=(10,10,14,255),width=2); d.rectangle((x-7*s,y-150*s,x+7*s,y-108*s),fill=c+(255,),outline=(10,10,14,255)); d.rectangle((x-9*s,y-156*s,x+9*s,y-140*s),fill=(240,190,70,255),outline=(10,10,14,255))
    d.rectangle((x-16*s,y-70*s,x+16*s,y-34*s),fill=label+(255,),outline=(60,40,20,255)); d.ellipse((x-6*s,y-60*s,x+6*s,y-44*s),fill=(190,40,60,255))
    d.line((x-12*s,y-100*s,x-12*s,y-12*s),fill=(255,255,255,90),width=3)
def balloon(d,x,y,r,c,string=True):
    d.ellipse((x-r,y-r*1.2,x+r,y+r*1.2),fill=c+(255,),outline=tuple(int(v*0.5) for v in c)+(255,),width=3); d.ellipse((x-r*0.55,y-r*0.9,x-r*0.15,y-r*0.45),fill=(255,255,255,130)); d.polygon([(x-6,y+r*1.2),(x+6,y+r*1.2),(x,y+r*1.2+12)],fill=tuple(int(v*0.7) for v in c)+(255,))
    if string: d.line((x,y+r*1.2+12,x+random.randint(-10,10),y+r*1.2+r*3.4),fill=(230,230,240,200),width=2)
def build_party():
    random.seed(21); r=np.random.RandomState(5)
    Yw,Xw=np.mgrid[0:WH,0:W].astype(np.float32)
    # cielo
    t=np.clip(Yw/HORW,0,1)[...,None]; sky=np.array([0.02,0.03,0.12])*(1-t)+np.array([0.16,0.10,0.34])*t
    sky=np.broadcast_to(sky,(WH,W,3)).copy(); st=(r.rand(WH,W)>0.9988).astype(np.float32)*np.clip(1-Yw/2100,0,1); sky+=st[...,None]*0.9
    mx,my=860,1700; moon=np.exp(-(((Xw-mx)**2+(Yw-my)**2)/(80.0**2))**3)*1.2; halo=np.exp(-(((Xw-mx)**2+(Yw-my)**2)/(300.0**2)))*0.2; sky+=(moon+halo)[...,None]*np.array([0.9,0.93,1.0])
    E=np.zeros((WH,W,3),np.float32); E+=(moon[...,None]*np.array([0.4,0.45,0.55])).astype(np.float32)
    img=sky.astype(np.float32)
    # ciudad (3 capas) con ventanas encendidas
    rr=random.Random(3)
    for base,hmax,col,wd,gl in ((2190,420,(0.10,0.11,0.24),0.05,0.5),(2250,560,(0.07,0.08,0.17),0.09,0.8),(2290,720,(0.04,0.05,0.10),0.12,1.0)):
        x=-40
        while x<W+40:
            bw=rr.randint(90,200); bh=rr.randint(int(hmax*0.35),hmax); y0=base-bh; m=(Xw>=x)&(Xw<x+bw)&(Yw>=y0)&(Yw<base+60); img=np.where(m[...,None],np.array(col,np.float32)*(0.8+0.3*rr.random()),img)
            for wy in range(y0+16,base-8,28):
                for wx in range(x+10,x+bw-14,24):
                    if rr.random()<wd*3: cc=rr.choice([(1,0.75,0.35),(0.5,0.85,1),(1,0.5,0.7),(1,0.9,0.5)]); mm=(Xw>=wx)&(Xw<wx+10)&(Yw>=wy)&(Yw<wy+15); img=np.where(mm[...,None],np.array(cc,np.float32)*0.8*gl,img); E=np.where(mm[...,None],np.array(cc,np.float32)*0.9*gl,E)
            x+=bw+rr.randint(0,14)
    # torre del reloj (la cuenta regresiva)
    tx,ty0=150,1280; tw=120
    img=np.where(((Xw>=tx-tw//2)&(Xw<tx+tw//2)&(Yw>=ty0)&(Yw<2300))[...,None],np.array([0.13,0.12,0.2],np.float32)*(0.8+0.4*np.clip((Xw-tx+tw/2)/tw,0,1))[...,None],img)
    roof=Image.new('L',(W,WH),0); dr=ImageDraw.Draw(roof); dr.polygon([(tx-tw//2-12,ty0),(tx+tw//2+12,ty0),(tx,ty0-150)],fill=255); m=fl(roof)>0.5; img=np.where(m[...,None],np.array([0.20,0.08,0.10],np.float32),img)
    cl=Image.new('RGBA',(W,WH),(0,0,0,0)); dc=ImageDraw.Draw(cl); cx,cy,R=tx,ty0+110,50
    dc.ellipse((cx-R-6,cy-R-6,cx+R+6,cy+R+6),fill=(90,64,24,255)); dc.ellipse((cx-R,cy-R,cx+R,cy+R),fill=(255,244,205,255))
    for k in range(12): a=k*math.pi/6; dc.line((cx+math.sin(a)*R*0.82,cy-math.cos(a)*R*0.82,cx+math.sin(a)*R*0.95,cy-math.cos(a)*R*0.95),fill=(60,40,20,255),width=3)
    dc.line((cx,cy,cx,cy-R*0.72),fill=(30,20,10,255),width=5); dc.line((cx,cy,cx-R*0.08,cy-R*0.86),fill=(30,20,10,255),width=4)  # casi las 12
    c=fl(cl); a=c[...,3:4]; img=img*(1-a)+c[...,:3]*a; E+=c[...,:3]*a*0.9
    g=np.exp(-(((Xw-cx)/150.0)**2+((Yw-cy)/150.0)**2))[...,None]*np.array([1,0.85,0.5],np.float32)*0.5; E+=g
    # parapeto de vidrio con barandal dorado
    par=(Yw>HORW-20); img=np.where(par[...,None],np.array([0.07,0.08,0.13],np.float32),img)
    gr=Image.new('RGBA',(W,WH),(0,0,0,0)); dg=ImageDraw.Draw(gr)
    dg.rectangle((0,HORW-54,W,HORW-40),fill=(240,190,70,255))
    for x in range(0,W+1,120): dg.rectangle((x-5,HORW-54,x+5,HORW+12),fill=(220,170,60,255))
    dg.rectangle((0,HORW-40,W,HORW+8),fill=(170,210,240,50))
    g_=fl(gr); a=g_[...,3:4]; img=img*(1-a)+g_[...,:3]*a; E+=g_[...,:3]*a*0.35
    # piso: mármol pulido con vetas y juntas doradas
    fb=noise(WH-HORW,W,60,4)*0.6+noise(WH-HORW,W,8,5)*0.4; Yf,Xf=np.mgrid[HORW:WH,0:W].astype(np.float32)
    tile=(((np.floor(Xf/180)+np.floor((Yf-HORW)/120))%2)*0.04)
    fl_=np.stack([0.09+0.04*fb+tile,0.08+0.035*fb+tile,0.16+0.05*fb+tile],2)*(0.7+0.5*np.clip((Yf-HORW)/600,0,1))[...,None]
    jn=((Xf%180)<3)|(((Yf-HORW)%120)<3); fl_[jn]=np.array([0.55,0.42,0.16]); img[HORW:]=fl_
    rough=np.zeros((WH,W),np.float32); rough[HORW:]=np.where(jn,0.6,0.18+0.15*fb)
    # cuerdas de foquitos, banderines, farol
    Lb=Image.new('RGBA',(W,WH),(0,0,0,0)); d=ImageDraw.Draw(Lb); Eb=Image.new('RGBA',(W,WH),(0,0,0,0)); de=ImageDraw.Draw(Eb)
    for (y0,sag) in ((1225,90),(1330,120)):
        pts=[(x,y0+sag*math.sin(math.pi*x/W)) for x in range(0,W+1,8)]; d.line(pts,fill=(30,24,34,255),width=4)
        for i,x in enumerate(range(20,W,58)):
            y=y0+sag*math.sin(math.pi*x/W)+14; c=RC[i%5]+(255,) if y0==1225 else (255,225,150,255); d.ellipse((x-9,y-9,x+9,y+11),fill=c); de.ellipse((x-18,y-18,x+18,y+20),fill=c[:3]+(170,))
    pts=[(x,1120+70*math.sin(math.pi*x/W)) for x in range(0,W+1,60)]
    for i in range(len(pts)-1):
        (xa,ya),(xb,yb)=pts[i],pts[i+1]; d.polygon([(xa,ya),(xb,yb),((xa+xb)/2,(ya+yb)/2+50)],fill=RC[i%5]+(255,),outline=(20,14,30,255))
    d.line(pts,fill=(30,24,34,255),width=3)
    for x in (8,W-8): d.rectangle((x-7,1080,x+7,HORW+10),fill=(40,34,50,255))
    # plantas en macetas y bolsas de regalo, confeti en el piso
    for x,flip in ((50,1),(W-50,-1)):
        d.polygon([(x-36,2360),(x+36,2360),(x+28,2430),(x-28,2430)],fill=(150,90,50,255),outline=(40,24,14,255)); d.ellipse((x-62,2190,x+62,2370),fill=(26,96,60,255),outline=(10,50,30,255),width=3)
        for k in range(6): d.ellipse((x-50+k*20,2200+(k%2)*30,x-34+k*20,2216+(k%2)*30),fill=RC[k%5]+(255,)); de.ellipse((x-54+k*20,2196+(k%2)*30,x-30+k*20,2220+(k%2)*30),fill=RC[k%5]+(120,))
    for (x,y,w,h,c) in ((70,2720,110,84,(200,40,70)),(150,2760,90,64,(60,120,255)),(20,2790,70,54,(255,200,60)),(960,2730,110,84,(120,80,230)),(900,2770,90,64,(60,220,150))):
        d.rectangle((x,y,x+w,y+h),fill=c+(255,),outline=(20,14,30,255),width=3); d.rectangle((x+w//2-6,y,x+w//2+6,y+h),fill=(255,235,170,255)); d.rectangle((x,y+h//2-6,x+w,y+h//2+6),fill=(255,235,170,255)); d.ellipse((x+w//2-16,y-16,x+w//2+16,y+6),outline=(255,235,170,255),width=4)
    for i in range(140):
        x,y=rr.randint(0,W),rr.randint(2330,2980); c=RC[i%5]+(255,); d.rectangle((x,y,x+rr.randint(5,11),y+rr.randint(2,5)),fill=c)
    # globos grandes a los lados y detrás
    for (x,y,rad,c) in ((70,1800,64,RC[0]),(150,1760,58,RC[1]),(40,1720,56,RC[4]),(1010,1790,64,RC[3]),(930,1750,58,RC[2]),(1040,1710,56,RC[1])):
        balloon(d,x,y,rad,c)
    L=fl(Lb); a=L[...,3:4]; img=img*(1-a)+L[...,:3]*a; e=fl(Eb); E+=e[...,:3]*e[...,3:4]*0.8+L[...,:3]*a*0.15*(L[...,:3].max(2,keepdims=True)>0.8)
    # reflejo estático del decorado sobre el piso (se funde en el piso pulido)
    seg=img[HORW-420:HORW][::-1]; refl=np.zeros_like(img); refl[HORW:HORW+420]=seg*np.clip(1-np.arange(420)/380,0,1)[:,None,None]**1.4
    rf=Image.fromarray((np.clip(refl/2,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)); img=img+fl(rf)*2*0.5*np.array([1,1,1],np.float32)
    # ---- MESA (capa en primer plano de los personajes del fondo) ----
    Tm=Image.new('RGBA',(W,WH),(0,0,0,0)); dt=ImageDraw.Draw(Tm); Te=Image.new('RGBA',(W,WH),(0,0,0,0)); dte=ImageDraw.Draw(Te)
    TY=2330; BY=2600
    dt.rectangle((40,TY,1040,TY+22),fill=(250,246,240,255),outline=(120,100,80,255),width=2)
    cloth=Image.fromarray(((np.dstack([np.full((BY-TY-22,1000),244)]*3)*(0.82+0.18*np.sin(np.arange(1000)*0.22)[None,:,None])).astype(np.uint8)),'RGB').convert('RGBA'); Tm.paste(cloth,(40,TY+22))
    for x in range(40,1040,50): dt.line((x,TY+24,x+random.randint(-4,4),BY),fill=(200,196,210,120),width=3)
    dt.rectangle((40,BY-16,1040,BY),fill=(240,190,70,255)); dt.rectangle((40,TY+22,1040,TY+34),fill=(240,190,70,255))
    for x in range(52,1040,44): dt.ellipse((x-12,BY-2,x+12,BY+16),fill=(240,190,70,255))
    # pastel de tres pisos con velas-estrellas
    cx=150
    for i,(w,h,c) in enumerate(((150,46,(255,230,235)),(110,42,(255,200,215)),(72,38,(255,230,235)))):
        y1=TY-sum(hh for _,hh,_ in [(0,46,0),(0,42,0),(0,38,0)][:i]); dt.rounded_rectangle((cx-w//2,y1-h,cx+w//2,y1),8,fill=c+(255,),outline=(140,90,100,255),width=2)
        for k in range(-w//2+12,w//2-8,22): dt.ellipse((k+cx-7,y1-h-2,k+cx+7,y1-h+16),fill=(255,250,250,255))
    for k,(px,py) in enumerate(((cx-22,TY-140),(cx,TY-150),(cx+22,TY-140))):
        dt.rectangle((px-3,py,px+3,py+26),fill=(255,240,220,255)); dte.ellipse((px-11,py-24,px+11,py+6),fill=(255,190,80,255)); dt.ellipse((px-5,py-18,px+5,py),fill=(255,220,120,255))
    # copas, botellas, cubeta de hielo, canapés, candelabro, flores, gorritos
    for x in (300,335,370): wine_glass(dt,x,TY,1.0,wine=(150,20,50))
    for x in (415,445): glass_coupe(dt,x,TY,1.0,wine=(250,220,130))
    dt.polygon([(470,TY-46),(560,TY-46),(548,TY),(482,TY)],fill=(150,190,225,255),outline=(230,245,255,255)); [dt.rectangle((480+i*14,TY-54-(i%2)*6,492+i*14,TY-42),fill=(215,240,255,255)) for i in range(6)]
    bottle(dt,500,TY-36,(20,80,50),s=0.9); bottle(dt,535,TY-34,(90,14,30),s=0.85)
    for i,(x,y) in enumerate(((600,TY),(640,TY))): dt.ellipse((x-34,y-12,x+34,y+4),fill=(250,250,255,255),outline=(150,150,170,255)); dt.ellipse((x-8,y-22,x+8,y-8),fill=(230,170,60,255)); dt.ellipse((x+8,y-20,x+22,y-6),fill=(190,40,60,255))
    for dx in (-36,0,36): dt.line((700+dx,TY,700+dx,TY-50),fill=(240,190,70,255),width=5)
    dt.line((664,TY-50,736,TY-50),fill=(240,190,70,255),width=5); dt.line((700,TY,700,TY-20),fill=(240,190,70,255),width=10); dt.rectangle((672,TY-8,728,TY+2),fill=(240,190,70,255))
    for dx in (-36,0,36): dt.rectangle((700+dx-4,TY-80,700+dx+4,TY-50),fill=(255,245,225,255)); dte.ellipse((700+dx-12,TY-108,700+dx+12,TY-74),fill=(255,190,80,255)); dt.ellipse((700+dx-5,TY-98,700+dx+5,TY-78),fill=(255,225,130,255))
    dt.polygon([(790,TY-54),(850,TY-54),(842,TY),(798,TY)],fill=(190,215,240,200),outline=(255,255,255,230)); 
    for k,c in enumerate(((255,90,130),(255,215,60),(255,255,255),(170,90,255),(255,70,80))): dt.line((820,TY-50,790+k*14,TY-110-(k%2)*12),fill=(40,120,60,255),width=4); dt.ellipse((780+k*14,TY-130-(k%2)*12,806+k*14,TY-104-(k%2)*12),fill=c+(255,),outline=(90,40,50,255))
    for x,c in ((900,(255,90,160)),(950,(90,180,255)),(1000,(255,215,60))): dt.polygon([(x-22,TY),(x+22,TY),(x,TY-64)],fill=c+(255,),outline=(20,14,30,255)); dt.ellipse((x-7,TY-72,x+7,TY-58),fill=(255,255,255,255))
    for x in (870,930): glass_coupe(dt,x,TY-2,0.8,wine=(250,220,130))
    tm=fl(Tm); te=fl(Te)
    # ---- plano cercano (globos, serpentinas, luces) encima de todo ----
    N=Image.new('RGBA',(W,WH),(0,0,0,0)); dn=ImageDraw.Draw(N)
    for x in (30,W-30): 
        for k,(dy,c) in enumerate(((0,RC[0]),(70,RC[1]),(140,RC[2]),(210,RC[3]),(280,RC[4]))): pass
    nm=fl(N)
    return dict(bg=img.astype(np.float32),E=E.astype(np.float32),table=tm.astype(np.float32),table_E=(te[...,:3]*te[...,3:4]).astype(np.float32),near=nm,rough=rough,clock=(cx if False else tx,ty0+110))
if __name__=='__main__':
    S=build_party(); im=np.clip(S['bg'],0,1); tb=S['table']; a=tb[...,3:4]; im2=im*(1-a)+tb[...,:3]*a
    Image.fromarray((im2[YOFF:YOFF+1920]*255).astype(np.uint8)).save('../build/nye/set_ground.png'); Image.fromarray((im2[0:1920]*255).astype(np.uint8)).resize((540,960)).save('../build/nye/set_sky.png')
