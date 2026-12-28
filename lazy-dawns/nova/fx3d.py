# Demo de render "pro" 2.5D: instanciado procedural, PBR, reflejos planares, bloom, luz volumetrica, color grading
import numpy as np, math, json, random
from PIL import Image, ImageDraw, ImageFilter
W,H=1080,1920; HOR=1190; FLOOR=1520
def sm(a,b,x): u=np.clip((x-a)/(b-a+1e-9),0,1); return u*u*(3-2*u)
def blur(a,r):
    a8=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); return np.asarray(a8.filter(ImageFilter.GaussianBlur(r)),dtype=np.float32)/255
def blurbig(a,r):  # rapido: reducir, difuminar, ampliar
    k=max(1,int(r//6)); im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); s=im.resize((W//k,H//k),Image.BILINEAR).filter(ImageFilter.GaussianBlur(r/k)); return np.asarray(s.resize((W,H),Image.BILINEAR),dtype=np.float32)/255
def noise(h,w,sc,seed):
    r=np.random.RandomState(seed); g=r.rand(max(2,h//sc+2),max(2,w//sc+2)).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC),dtype=np.float32)
def fbm(h,w,seed,base=256): return sum(noise(h,w,max(2,base>>i),seed+i)*(0.5**i) for i in range(5))/1.94
# ---------- PBR ----------
def normals(hm,s=6.0):
    gy,gx=np.gradient(hm); n=np.dstack([-gx*s,-gy*s,np.ones_like(hm)]); return n/np.linalg.norm(n,axis=2,keepdims=True)
def pbr(alb,n,rough,metal,X,Y,lights,amb):
    out=np.zeros_like(alb); V=np.array([0,0,1.0],np.float32)
    out+=alb*amb*(1-metal)[...,None]
    for (lx,ly,lz,col,inten) in lights:
        L=np.dstack([lx-X,ly-Y,np.full_like(X,lz)]); d2=(L**2).sum(2); L/=np.sqrt(d2)[...,None]
        att=inten/(1+d2/(520.0**2)); ndl=np.clip((n*L).sum(2),0,1)
        Hh=L+V; Hh/=np.linalg.norm(Hh,axis=2,keepdims=True); ndh=np.clip((n*Hh).sum(2),0,1)
        e=2/(np.clip(rough,0.05,1)**2+1e-4)-2; spec=(ndh**e)*(e+8)/25
        F=0.04+0.96*(1-np.clip(Hh[...,2],0,1))**5
        sc=np.array(col,np.float32)
        out+=att[...,None]*ndl[...,None]*alb*(1-metal)[...,None]*sc
        out+=att[...,None]*(spec*(F+metal*0.9))[...,None]*(alb*metal[...,None]+sc*(1-metal[...,None]))*1.2
    return out
def wall(lights):
    h,w=HOR+40,W; Y,X=np.mgrid[0:h,0:w].astype(np.float32); bh=110; row=(Y//bh).astype(int); off=(row%2)*95; bw=190
    col=((X+off)//bw).astype(int); lx=(X+off)%bw; ly=Y%bh; edge=np.minimum(np.minimum(lx,bw-lx),np.minimum(ly,bh-ly))
    hid=((row*131+col*71)%97)/97.0; fb=fbm(h,w,3,64); hm=sm(0,9,edge)*1.6+fb*1.3+hid[...,None][...,0]*0.5
    alb=np.dstack([0.11+0.05*hid+0.04*fb,0.10+0.04*hid+0.04*fb,0.16+0.06*hid+0.05*fb]); alb*= (0.55+0.9*sm(0,5,edge))[...,None]
    n=normals(hm,2.2); rough=0.55+0.35*fb; metal=np.zeros((h,w),np.float32)
    # paneles metalicos dorados verticales (arcos)
    for cx in (120,540,960):
        m=(np.abs(X-cx)<46)&(Y>260); g=sm(46,40,np.abs(X-cx)); alb[m]=np.array([0.55,0.42,0.18]); metal[m]=0.9; rough[m]=0.28
    return pbr(alb.astype(np.float32),n,rough,metal,X,Y,lights,0.35)
def floor_(lights):
    h=H-HOR; Y,X=np.mgrid[HOR:H,0:W].astype(np.float32); d=900.0/np.maximum(Y-HOR+30,1); wx=(X-540)*d/260; wz=d
    tx=np.floor(wx/1.2); tz=np.floor(wz/1.2); fx=np.abs(wx/1.2-tx-0.5); fz=np.abs(wz/1.2-tz-0.5); edge=np.minimum(0.5-fx,0.5-fz)
    inlay=edge<0.018; chk=((tx+tz)%2)
    fb=fbm(h,W,7,128); alb=np.dstack([0.07+0.05*chk,0.06+0.04*chk,0.12+0.07*chk]).astype(np.float32)
    metal=np.zeros((h,W),np.float32); rough=0.12+0.2*fb; alb[inlay]=np.array([0.7,0.52,0.2]); metal[inlay]=0.95; rough[inlay]=0.3
    hm=fb*0.4+sm(0.02,0,edge)*0.3; n=normals(hm,1.2)
    return pbr(alb,n,rough,metal,X,Y,lights,0.25),rough,metal
# ---------- cristales instanciados ----------
def crystal_layer(ins,lightpos,seed=0):
    L=Image.new('RGBA',(W,H),(0,0,0,0)); E=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); de=ImageDraw.Draw(E)
    for (x,y,s,tilt,hue,ang,flip) in ins:  # (x,y)=base, s=escala
        n=6; rad=34*s; hh=(120+60*((x*7)%3))*s; tip=hh*0.55
        pts=[]
        for i in range(n): a=ang+i*2*math.pi/n; pts.append((math.cos(a),math.sin(a)))
        def P(px,pz,py): # rotar por tilt
            X=px*rad; Y=-py; c,sn=math.cos(tilt),math.sin(tilt); xx=X*c-Y*sn; yy=X*sn+Y*c; return (x+xx,y+(yy if not flip else -yy)*(1 if not flip else 1))
        base=[P(px,pz,0) for px,pz in pts]; top=[P(px,pz,hh) for px,pz in pts]; apex=P(0,0,hh+tip)
        col=np.array(hue,np.float32)
        order=sorted(range(n),key=lambda i:pts[i][1])
        for i in order:
            j=(i+1)%n; nx=(pts[i][0]+pts[j][0])/2; nz=(pts[i][1]+pts[j][1])/2
            if nz<-0.15: continue
            lx=lightpos[0]-x; ln=math.hypot(lx,300); l=(lx/ln*nx*0.6+nz*300/ln*0.8); sh=0.25+0.75*max(0,l)
            c=tuple(int(min(255,v*sh*255*1.0)) for v in col)
            d.polygon([base[i],base[j],top[j],top[i]],fill=c+(235,)); d.line([base[i],top[i]],fill=(255,255,255,70),width=2)
            tcol=tuple(int(min(255,v*(sh+0.25)*255)) for v in col); d.polygon([top[i],top[j],apex],fill=tcol+(240,))
            de.polygon([base[i],base[j],top[j],top[i]],fill=tuple(int(v*255*0.5) for v in col)+(120,))
        de.polygon([top[0],top[2],top[4]],fill=tuple(int(v*255) for v in col)+(150,))
    return L,E
def make_instances(seed=3):
    r=random.Random(seed); far=[];near=[]
    cols=[(0.55,0.35,1.0),(0.3,0.85,1.0),(1.0,0.35,0.8),(0.6,0.5,1.0)]
    for i in range(46):  # lejanos, sobre el piso del fondo
        x=r.uniform(-20,1100); far.append((x,HOR+r.uniform(-4,40),r.uniform(.5,.95),r.uniform(-.25,.25),r.choice(cols),r.uniform(0,6),False))
    for i in range(9):  # colgando del techo
        x=r.uniform(40,1040); far.append((x,r.uniform(-10,60),r.uniform(.8,1.5),math.pi+r.uniform(-.12,.12),r.choice(cols),r.uniform(0,6),False))
    for i in range(10):
        side=-1 if i%2==0 else 1; x=(60 if side<0 else 1020)+r.uniform(-60,60); near.append((x,1580+r.uniform(0,300),r.uniform(1.6,3.0),side*r.uniform(.05,.3),r.choice(cols),r.uniform(0,6),False))
    return far,near
# ---------- personajes ----------
def chara(key,sc,flip=False):
    im=Image.open(f'../build/e6/spr/{key}.png').convert('RGBA'); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
def place(base,im,x,feet,sprfeet=1565.8/1760):
    base.alpha_composite(im,(int(x-im.width/2),int(feet-im.height*sprfeet)))
def lit(im,lightx,x,col,amt,fall):
    a=np.asarray(im,dtype=np.float32)/255; al=a[...,3]; sh=1 if lightx>x else -1
    sa=np.roll(al,-sh*7,axis=1); rim=np.clip(al-sa,0,1); rim=np.asarray(Image.fromarray((rim*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)),dtype=np.float32)/255
    rgb=a[...,:3]*np.array([0.62,0.58,0.82])*fall+rim[...,None]*np.array(col)*amt
    # luz de relleno cian del lado contrario
    sa2=np.roll(al,sh*7,axis=1); rim2=np.clip(al-sa2,0,1); rim2=np.asarray(Image.fromarray((rim2*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)),dtype=np.float32)/255
    rgb+=rim2[...,None]*np.array([0.1,0.55,0.8])*0.55
    out=np.dstack([np.clip(rgb,0,1.5),al]); return out
def to_img(rgba): return Image.fromarray((np.clip(rgba,0,1)*255).astype(np.uint8),'RGBA')
def reflect(layer,base_y,strength,blurr,fade):
    # espeja sobre y=base_y y desvanece
    a=np.asarray(layer,dtype=np.float32)/255; top=max(0,int(base_y-(H-base_y))); seg=a[top:int(base_y)][::-1]; hgt=seg.shape[0]
    out=np.zeros((H,W,4),np.float32); out[int(base_y):int(base_y)+hgt]=seg
    ramp=np.clip(1-np.arange(hgt)/fade,0,1)**1.4; out[int(base_y):int(base_y)+hgt]*=ramp[:,None,None]*strength
    im=Image.fromarray((out*255).astype(np.uint8),'RGBA'); return im.filter(ImageFilter.GaussianBlur(blurr))
# ---------- escena ----------
def orb_layers(t):
    cx,cy,R=540,935,92
    # pedestal
    ped=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ped)
    d.polygon([(cx-50,cy+110),(cx+50,cy+110),(cx+70,FLOOR),(cx-70,FLOOR)],fill=(34,28,52,255)); d.rectangle((cx-90,FLOOR-30,cx+90,FLOOR),fill=(160,120,50,255)); d.ellipse((cx-70,cy+96,cx+70,cy+130),fill=(190,145,60,255),outline=(255,214,120,255),width=3)
    for i in range(3): d.line((cx-40+i*40,cy+130,cx-50+i*50,FLOOR-30),fill=(255,214,120,160),width=2)
    Y,X=np.mgrid[-R:R,-R:R].astype(np.float32); r=np.sqrt(X**2+Y**2)/R; m=r<1; z=np.sqrt(np.clip(1-r**2,0,1))
    sw=np.sin(X*0.05+t*2+np.sin(Y*0.04+t*1.3)*2)*0.5+0.5; core=np.exp(-r**2*3)
    pulse=0.85+0.15*math.sin(t*3)
    col=np.dstack([0.55+0.4*sw,0.15+0.2*sw,1.0-0.1*sw])*(0.5+1.6*core[...,None])*pulse
    fres=(1-z)**2.5; col+=fres[...,None]*np.array([0.5,0.9,1.0])*0.9; hl=np.exp(-(((X+R*.35)**2+(Y+R*.4)**2)/(R*.18)**2)); col+=hl[...,None]*0.9
    # rayos internos
    rs=np.random.RandomState(int(t*6)); 
    o=np.zeros((2*R,2*R,4),np.float32); o[...,:3]=col; o[...,3]=m
    orb=Image.new('RGBA',(W,H),(0,0,0,0)); orb.paste(Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8),'RGBA'),(cx-R,cy-R))
    em=np.zeros((H,W,3),np.float32); em[cy-R:cy+R,cx-R:cx+R]=(col*m[...,None])*1.0
    return ped,orb,em,(cx,cy)
def beams(t,src=(60,-80),lightx=540):
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); ang=np.arctan2(Y-src[1],X-src[0]); dist=np.hypot(X-src[0],Y-src[1])
    st=sm(0.0,0.5,np.sin(ang*34+0.7)); st2=sm(0.2,0.8,np.sin(ang*13+2.0))
    mask=sm(0.15,1.05,ang)*sm(1.35,0.65,ang)*(0.5+0.5*st)*(0.6+0.4*st2)
    n=fbm(H//2,W//2,11,200); n=np.asarray(Image.fromarray(n).resize((W,H),Image.BILINEAR)); n=np.roll(n,int(t*18),axis=1)
    fall=np.exp(-dist/1800.0)*sm(0,260,dist)
    return (mask*(0.55+0.7*n)*fall).astype(np.float32)
def frame(t,seed=0):
    orbc=(540,935); lights=[(orbc[0],orbc[1]+500,330,(0.62,0.38,1.0),3.2),(orbc[0],orbc[1],260,(0.62,0.38,1.0),1.8),(120,40,420,(0.35,0.8,1.0),0.9),(980,60,420,(1.0,0.55,0.8),0.8)]
    Wl=wall(lights); Fl,rough,metal=floor_(lights)
    img=np.zeros((H,W,3),np.float32); img[:HOR+40]=Wl; img[HOR:]=Fl
    # techo oscuro / niebla de profundidad
    Y=np.arange(H,dtype=np.float32)[:,None,None]; img*= (0.35+0.65*sm(-100,700,Y)) 
    fog=sm(HOR+300,HOR-200,Y)*np.array([0.10,0.07,0.2])*0.7; img+=fog
    far,near=make_instances(); lp=orbc
    Lf,Ef=crystal_layer(far,lp); Lf=Lf.filter(ImageFilter.GaussianBlur(1.6)); Ef=Ef.filter(ImageFilter.GaussianBlur(1.6))
    base=Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).convert('RGBA')
    # reflejos planares (cada objeto sobre su linea de apoyo)
    refl=Image.new('RGBA',(W,H),(0,0,0,0))
    refl.alpha_composite(reflect(Lf,HOR+10,0.55,4,260))
    ped,orb,em,oc=orb_layers(t)
    # personajes
    tr=json.load(open('../build/e6/tracks.json')); fi=1500; lz=chara(tr[fi]['l'],0.62); hn=chara(tr[fi]['a'],0.60,True)
    lzA=to_img(lit(lz,540,370,(0.7,0.45,1.0),1.5,1.0)); hnA=to_img(lit(hn,540,720,(0.7,0.45,1.0),1.5,1.0))
    cl=Image.new('RGBA',(W,H),(0,0,0,0)); place(cl,lzA,350,FLOOR); place(cl,hnA,740,FLOOR+10)
    refl.alpha_composite(reflect(cl,FLOOR,0.85,4,560)); refl.alpha_composite(reflect(ped,FLOOR,0.8,3,500)); refl.alpha_composite(reflect(orb,FLOOR-30,1.0,3,640))
    # aplicar reflejo con fresnel / rugosidad del piso
    ra=np.asarray(refl,dtype=np.float32)/255; fl=np.zeros((H,W),np.float32); fl[HOR:]=1.1+0.5*(1-rough)
    img=img+ra[...,:3]*ra[...,3:4]*fl[...,None]*1.15
    base=Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).convert('RGBA')
    base.alpha_composite(Lf); base.alpha_composite(ped); base.alpha_composite(orb); base.alpha_composite(cl)
    Ln,En=crystal_layer(near,lp); Ln=Ln.filter(ImageFilter.GaussianBlur(7)); En=En.filter(ImageFilter.GaussianBlur(7)); base.alpha_composite(Ln)
    img=np.asarray(base.convert('RGB'),dtype=np.float32)/255
    # emisivo + bloom
    emi=em+np.asarray(Ef,dtype=np.float32)[...,:3]/255*np.asarray(Ef,dtype=np.float32)[...,3:4]/255*1.4
    bright=np.clip(img-0.62,0,1)*1.6+np.clip(emi,0,1.6)
    bl=blurbig(bright,10)*0.7+blurbig(bright,36)*0.9+blurbig(bright,110)*1.0
    # rayos radiales (luz volumetrica del orbe)
    sm_=Image.fromarray((np.clip(bright,0,1)*255).astype(np.uint8)).resize((W//4,H//4)); acc=np.zeros((H//4,W//4,3),np.float32); cxq,cyq=oc[0]/4,oc[1]/4
    for k in range(14):
        s=1+k*0.022; im=sm_.transform(sm_.size,Image.AFFINE,(1/s,0,cxq-cxq/s,0,1/s,cyq-cyq/s),Image.BILINEAR); acc+=np.asarray(im,dtype=np.float32)/255*(1-k/14)
    rays=np.asarray(Image.fromarray((np.clip(acc/5,0,1)*255).astype(np.uint8)).resize((W,H),Image.BILINEAR),dtype=np.float32)/255
    bm=beams(t); beam_col=np.array([0.75,0.85,1.0],np.float32)*bm[...,None]*0.42
    Yg=np.arange(H,dtype=np.float32)[:,None,None]; haze=sm(HOR+500,HOR-150,Yg)*np.array([0.20,0.12,0.38])*0.22  # niebla volumetrica baja
    out=img+bl*1.0+rays*0.55*np.array([0.8,0.6,1.0])+beam_col+haze
    # polvo
    r=np.random.RandomState(4); dust=Image.new('RGBA',(W,H),(0,0,0,0)); dd=ImageDraw.Draw(dust)
    for i in range(70):
        x=(r.rand()*W+t*8*(1+i%3))%W; y=(r.rand()*H+t*(-6-i%5))%H; R=r.uniform(1.2,3.2); a=int(60+120*(0.5+0.5*math.sin(t*2+i)))
        dd.ellipse((x-R,y-R,x+R,y+R),fill=(220,235,255,a))
    out+=np.asarray(dust.filter(ImageFilter.GaussianBlur(0.8)),dtype=np.float32)[...,:3]/255*np.asarray(dust,dtype=np.float32)[...,3:4].clip(0,255)/255*0.0+np.asarray(dust.filter(ImageFilter.GaussianBlur(0.8)),dtype=np.float32)[...,:3]/255*0.4
    return out
def grade(x):
    x=np.clip(x,0,None); x=1-np.exp(-x*1.25)        # tonemap suave
    lum=x.mean(2,keepdims=True); sh=np.array([0.0,0.04,0.09]); hi=np.array([0.06,0.02,-0.04])  # teal sombras, calido luces
    x=x+sh*(1-lum)**2*1.6+hi*lum**2*1.4
    x=np.clip(x,0,1); x=x**0.92; x=x+ (x-0.5)*0.16*(1-np.abs(x-0.5)*2)  # curva S
    g=x.mean(2,keepdims=True); x=g+(x-g)*1.18                              # saturacion
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); v=1-0.5*(((X-540)/760)**2+((Y-980)/1300)**2); x*=np.clip(v,0.3,1)[...,None]
    x+= (np.random.RandomState(1).rand(H,W,1).astype(np.float32)-0.5)*0.025
    return np.clip(x,0,1)
if __name__=='__main__':
    import sys; t=float(sys.argv[1]) if len(sys.argv)>1 else 2.0
    raw=frame(t); Image.fromarray((np.clip(1-np.exp(-raw*1.25),0,1)*255).astype(np.uint8)).save('/tmp/claude-0/s/915962965382/scratchpad/fx_raw.png')
    out=grade(raw); Image.fromarray((out*255).astype(np.uint8)).save('/tmp/claude-0/s/915962965382/scratchpad/fx_final.png')
