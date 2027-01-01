# Vista previa "pro" del reparto de Año Nuevo: PBR, reflejos, brillo, luz volumetrica, correccion de color
import numpy as np, math, random, sys
from PIL import Image, ImageDraw, ImageFilter
import fx_char
W,H=2400,1700; FLOOR=1290; FEET=1400; SC=0.66
NAMES=['lazy','mari','sue','hanna','noni','dustin','will']
def fl(a): return np.asarray(a,dtype=np.float32)/255.0
def blur(a,r): return fl(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)))
FW=[(330,230,(0.69,0.42,1.0)),(820,150,(1.0,0.86,0.24)),(1250,260,(0.24,1.0,0.5)),(1700,160,(0.35,0.62,1.0)),(2100,260,(1.0,0.28,0.33)),(1020,420,(1,1,0.95))]
def background():
    random.seed(7); bg=Image.new('RGB',(W,FLOOR+10)); d=ImageDraw.Draw(bg)
    for y in range(FLOOR+10):
        t=y/FLOOR; d.line([(0,y),(W,y)],fill=(int(8+40*t),int(10+18*t),int(40+50*t)))
    for i in range(140):
        x,y=random.randint(0,W),random.randint(0,int(FLOOR*.5)); r=random.choice([1,1,2,3]); d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,230))
    E=Image.new('RGB',(W,FLOOR+10),(0,0,0)); de=ImageDraw.Draw(E)
    sk=Image.new('RGBA',(W,FLOOR+10),(0,0,0,0)); s=ImageDraw.Draw(sk); x=0
    while x<W:
        w=random.randint(90,190); h=random.randint(260,620); s.rectangle([x,1180-h,x+w,1300],fill=(14,14,38,255))
        for wy in range(1180-h+20,1280,34):
            for wx in range(x+12,x+w-16,28):
                if random.random()<.45: s.rectangle([wx,wy,wx+12,wy+16],fill=(255,222,120,255)); de.rectangle([wx,wy,wx+12,wy+16],fill=(255,210,110))
        x+=w+random.randint(0,14)
    bg.paste(sk,(0,0),sk)
    fw=Image.new('RGBA',(W,FLOOR+10),(0,0,0,0)); f=ImageDraw.Draw(fw)
    for (cx,cy,c) in FW:
        c8=tuple(int(v*255) for v in c)
        for k in range(34):
            a=2*math.pi*k/34
            for j in range(8):
                r=60+j*14; f.ellipse([cx+math.cos(a)*r-4,cy+math.sin(a)*r-4,cx+math.cos(a)*r+4,cy+math.sin(a)*r+4],fill=c8+(max(60,255-j*26),))
    fw=fw.filter(ImageFilter.GaussianBlur(1.2)); bg.paste(fw,(0,0),fw); E.paste(fw,(0,0),fw)
    return fl(bg),fl(E)
def sprite(n):
    im=Image.open(f'../build/nye/spr/{n}.png').convert('RGBA'); return im.resize((int(im.width*SC),int(im.height*SC)),Image.LANCZOS)
def run(pro=True):
    bg,Ebg=background(); img=np.zeros((H,W,3),np.float32); img[:FLOOR+10]=bg; E=np.zeros((H,W,3),np.float32); E[:FLOOR+10]=Ebg*1.2
    # piso: marmol oscuro pulido (PBR: rugosidad/ruido) 
    Y,X=np.mgrid[FLOOR:H,0:W].astype(np.float32); n1=fx_char.noise(H-FLOOR,W,14,3); n2=fx_char.noise(H-FLOOR,W,3,4)
    tile=((np.floor(X/120)+np.floor((Y-FLOOR)/90))%2)*0.05
    floor=np.stack([0.10+0.02*n1+tile,0.09+0.02*n1+tile,0.17+0.03*n1+tile],2)*(1-0.4*((Y-FLOOR)/(H-FLOOR))[...,None])
    img[FLOOR:]=floor; img[FLOOR:FLOOR+10]=np.array([0.94,0.75,0.25])
    E[FLOOR:FLOOR+10]=np.array([0.9,0.7,0.2])
    chars=np.zeros((H,W,3),np.float32); charsA=np.zeros((H,W),np.float32); Ech=np.zeros((H,W,3),np.float32)
    for i,n in enumerate(NAMES):
        x=240+i*320; im=sprite(n); x0=int(x-im.width/2); y0=int(FEET-1800*SC)
        if pro:
            lights=[(fx,fy,tuple(c),1.25 if k!=5 else 0.8) for k,(fx,fy,c) in enumerate(FW)]+[(1200,800,(1.0,0.82,0.55),0.7)]
            lit,al=fx_char.shade(n,im,x0,y0,lights,(0.55,0.56,0.74)); G=fx_char._G[n]; gm=G['metal']
            Ech[y0:y0+im.height,x0:x0+im.width]+=(lit*gm[...,None]*1.6)
        else:
            a=fl(im); lit=a[...,:3]; al=a[...,3]
        sl=(slice(y0,y0+im.height),slice(x0,x0+im.width)); chars[sl]=lit*al[...,None]+chars[sl]*(1-al[...,None]); charsA[sl]=np.maximum(charsA[sl],al)
    if not pro:
        img=img*(1-charsA[...,None])+chars; return np.clip(np.where(img<0.5,img,img),0,1)
    # sombras suaves de contacto
    for i,n in enumerate(NAMES):
        x=240+i*320; sh=Image.new('L',(W,H),0); ImageDraw.Draw(sh).ellipse([x-125,FEET-14,x+125,FEET+22],fill=150); s=blur(fl(sh)*255/255*1.0,16); img[FLOOR:]*=(1-0.6*s[FLOOR:,:,None])
    base=img.copy()
    # reflejos planares: fondo (eje en el piso) y personajes (eje en los pies), con desenfoque y Fresnel
    refl=np.zeros((H,W,3),np.float32); reE=np.zeros((H,W,3),np.float32)
    hh=H-FLOOR; src=base[FLOOR-hh:FLOOR][::-1]; refl[FLOOR:]=src; reE[FLOOR:]=E[FLOOR-hh:FLOOR][::-1]
    rc=chars[FEET-(H-FEET):FEET][::-1]; ra=charsA[FEET-(H-FEET):FEET][::-1]; rE=Ech[FEET-(H-FEET):FEET][::-1]
    refl[FEET:]=refl[FEET:]*(1-ra[...,None])+rc*ra[...,None]; reE[FEET:]+=rE
    rb=np.zeros_like(refl); 
    for r0,r1,rad in ((FLOOR,1450,2),(1450,H,7)):
        part=Image.fromarray((np.clip(refl[r0:r1],0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad)); rb[r0:r1]=fl(part)
    fade=np.clip(1-((np.mgrid[0:H,0:W][0]-FLOOR)/(H-FLOOR)),0,1)[...,None]**1.3; fres=0.30
    img[FLOOR:]+=(rb*fade*fres)[FLOOR:]; E[FLOOR:]+=(reE*fade*0.25)[FLOOR:]
    # personajes encima
    img=img*(1-charsA[...,None])+chars; E=E*(1-charsA[...,None])+Ech
    # luz volumetrica: haces de reflector + rayos radiales de los fuegos + bruma en el horizonte
    Yf,Xf=np.mgrid[0:H,0:W].astype(np.float32); nz=fx_char.noise(H,W,90,9)*0.6+fx_char.noise(H,W,30,10)*0.4
    vol=np.zeros((H,W,3),np.float32)
    for (sx,sy,tx,ty,col) in ((-60,-80,900,1300,(0.6,0.7,1.0)),(W+60,-80,1500,1300,(1.0,0.75,0.55))):
        ang=np.arctan2(Yf-sy,Xf-sx); ta=math.atan2(ty-sy,tx-sx); d=np.abs(np.arctan2(np.sin(ang-ta),np.cos(ang-ta))); dist=np.hypot(Xf-sx,Yf-sy)
        cone=np.clip(1-d/0.16,0,1)**2*np.exp(-dist/2600.0); vol+=cone[...,None]*np.array(col)*(0.5+0.8*nz[...,None])*0.16
    haze=np.exp(-((Yf-1180)/260.0)**2)[...,None]*np.array([0.35,0.25,0.6])*(0.6+0.8*nz[...,None])*0.16
    img+=vol+haze; E+=vol*0.3
    # brillo: resplandor multi-radio desde la luz emisiva y zonas muy claras
    bright=np.clip(img-0.8,0,1)*1.2+np.clip(E,0,1.6)
    bloom=sum(blur(np.clip(bright,0,1),r)*g for r,g in ((3,0.7),(12,0.9),(36,1.1)))*0.55
    # rayos radiales (god rays) desde el centro de los fuegos
    sm=Image.fromarray((np.clip(bright*0.7,0,1)*255).astype(np.uint8)).resize((W//8,H//8)); cx,cy=1200/8,250/8; acc=np.zeros((H//8,W//8,3),np.float32)
    for k in range(16):
        s=1+k*0.02; t=sm.transform(sm.size,Image.AFFINE,(1/s,0,cx-cx/s,0,1/s,cy-cy/s),Image.BILINEAR); acc+=fl(t)*(1-k/16)
    rays=fl(Image.fromarray((np.clip(acc/5,0,1)*255).astype(np.uint8)).resize((W,H),Image.BILINEAR))*0.35
    x=img+bloom+rays
    # correccion de color: ACES, sombras teal / luces calidas, curva S, saturacion, vineta, grano
    x=np.clip(x,0,None)*0.72; x=np.clip((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0,1)
    lum=x.mean(2,keepdims=True); x=x+np.array([0.0,0.03,0.08])*(1-lum)**2*1.6+np.array([0.07,0.03,-0.03])*lum**2*1.4
    x=np.clip(x,0,1)**0.92; x=x+(x-0.5)*0.16*(1-np.abs(x-0.5)*2); g=x.mean(2,keepdims=True); x=g+(x-g)*1.2
    v=1-0.42*(((Xf-W/2)/(W*0.75))**2+((Yf-H*0.55)/(H*0.85))**2); x*=np.clip(v,0.35,1)[...,None]
    x+=(np.random.RandomState(1).rand(H,W,1).astype(np.float32)-0.5)*0.02
    return np.clip(x,0,1)
if __name__=='__main__':
    out=run(True); Image.fromarray((out*255).astype(np.uint8)).save('Reparto_AnoNuevo_Pro.png')
    flat=run(False); Image.fromarray((flat*255).astype(np.uint8)).save('../build/nye/flat.png')
