# Sombreado "pro" para personajes 2D: ruido procedural, mapa de normales, rugosidad, AO, SSS, luz de contorno (+ sombras suaves)
import numpy as np, math
from PIL import Image, ImageFilter
def fl(a): return np.asarray(a,dtype=np.float32)/255.0
def bl(a,r): return fl(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)))
def noise(h,w,sc,seed):
    r=np.random.RandomState(seed); g=r.rand(max(2,h//sc+2),max(2,w//sc+2)).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC),dtype=np.float32)
_G={}
def geometry(key,im):
    """im: PIL RGBA ya escalado. Devuelve materiales/normales (cache por sprite)."""
    if key in _G: return _G[key]
    if len(_G)>150: _G.clear()
    a=np.asarray(im,dtype=np.float32)/255; al=a[...,3]; rgb=a[...,:3]; h,w=al.shape
    # relieve inflado desde la silueta (mapa de alturas) -> mapa de normales
    ht=(bl(al,3)*0.4+bl(al,9)*0.35+bl(al,26)*0.25)*al
    # ruido procedural: tejido de tela + poros de piel
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); weave=(np.sin(xx*0.9)*np.sin(yy*0.9))*0.5+0.5; fb=noise(h,w,6,1)*0.6+noise(h,w,2,2)*0.4
    lum=rgb.mean(2); mx=rgb.max(2); mn=rgb.min(2); sat=(mx-mn)/(mx+1e-4)
    skin=((rgb[...,0]>rgb[...,1])&(rgb[...,1]>rgb[...,2])&(sat>0.10)&(sat<0.55)&(lum>0.45)).astype(np.float32); skin=bl(skin,1.0)
    gold=((rgb[...,0]>0.65)&(rgb[...,1]>0.5)&(rgb[...,2]<0.4)&(sat>0.4)).astype(np.float32)
    hair=((lum<0.30)|((lum>0.85)&(sat<0.12)))*(1-skin)
    fabric=np.clip(1-skin-gold,0,1)
    hm=ht*6.0+fabric*(weave*0.18+fb*0.25)+skin*fb*0.12
    gy,gx=np.gradient(hm); n=np.dstack([-gx*3.0,-gy*3.0,np.ones_like(hm)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    rough=skin*0.55+fabric*0.85+gold*0.22+hair*0.35*(fabric>0.5)*0.0
    rough=np.clip(rough+(fb-0.5)*0.15,0.08,1.0); rough=np.where(hair>0.5,0.38,rough)
    metal=gold
    dark=(lum<0.22).astype(np.float32)*al; ao=1-0.55*bl(dark,5)    # oclusion ambiental: pliegues y contornos oscuros
    ao*=0.82+0.18*np.clip(1-(yy/h)*0.0,0,1)
    alb=rgb*(1+((fb-0.5)*0.16*fabric+(weave-0.5)*0.035*fabric+(fb-0.5)*0.06*skin)[...,None])
    G=dict(al=al,alb=alb,n=n,rough=rough,metal=metal,skin=skin,ao=ao,hair=hair,h=h,w=w); _G[key]=G; return G
def shade(key,im,x0,y0,lights,amb,floor_y=None):
    G=geometry(key,im); h,w=G['h'],G['w']; Y,X=np.mgrid[0:h,0:w].astype(np.float32); X+=x0; Y+=y0
    n=G['n']; alb=G['alb']; rough=G['rough']; skin=G['skin'][...,None]; metal=G['metal'][...,None]; V=np.array([0,0,1.0],np.float32)
    out=alb*np.array(amb,np.float32)*G['ao'][...,None]; rim=np.zeros_like(out)
    for (lx,ly,lcol,inten) in lights:
        L=np.dstack([lx-X,ly-Y,np.full_like(X,300.0)]); d2=(L**2).sum(2); L/=np.sqrt(d2)[...,None]; att=(0.22*inten/(1+d2/(700.0**2)))[...,None]
        ndl=(n*L).sum(2); wrap=np.where(G['skin']>0.5,0.45,0.12); diff=np.clip((ndl+wrap)/(1+wrap),0,1)[...,None]; lc=np.array(lcol,np.float32)
        out+=alb*diff*att*lc*G['ao'][...,None]*(1-0.8*metal)
        # dispersion subsuperficial: la luz atraviesa la piel y tiñe de rojizo cerca del terminador
        term=np.exp(-(np.clip(ndl,-0.5,0.5)**2)/0.045)[...,None]; out+=skin*term*att*lc*np.array([1.0,0.38,0.28])*0.22*(0.4+0.6*G['ao'][...,None])
        Hh=L+V; Hh/=np.linalg.norm(Hh,axis=2,keepdims=True); ndh=np.clip((n*Hh).sum(2),0,1); e=2/(np.clip(rough,0.08,1)**2+1e-4)-2
        spec=((ndh**e)*(e+8)/30*(1.0-rough*0.7))[...,None]; out+=att*lc*spec*(0.25+0.9*metal+0.3*skin)*alb.max(2,keepdims=True)*0+att*lc*spec*(0.12+0.8*metal+0.15*skin)
        # luz de contorno (Fresnel) orientada hacia la luz
        fres=(1-np.clip(n[...,2],0,1))**2.2; facing=np.clip(n[...,0]*(L[...,0])+n[...,1]*(L[...,1])+0.35,0,1)
        rim+=(fres*facing)[...,None]*lc*att*2.2
    out=out+rim
    return out,G['al']
def cast_soft_shadow(img,alpha,x0,y0,feet,lx,ly,hor,floor_op=0.55,wall_op=0.5):
    """Sombras suaves: en el piso (proyectada alargada, penumbra creciente) y en la pared (desplazada)."""
    H_,W_=img.shape[:2]; h,w=alpha.shape; rows=feet-y0
    if rows<=4: return
    a=alpha[:rows]; cx=x0+w/2
    # piso: voltear, aplastar y cizallar alejándose de la luz
    sh=Image.fromarray((a[::-1]*255).astype(np.uint8)); k=(cx-lx)/max(60.0,abs(ly-feet)+200)*0.9
    sh=sh.transform((w+int(abs(k)*rows)+40,int(rows*0.42)+2),Image.AFFINE,(1,-k*0.0,0,0,1/0.42,0),Image.BILINEAR)
    sh=sh.transform(sh.size,Image.AFFINE,(1,-k*2.0,0 if k>=0 else -k*2.0*sh.size[1],0,1,0),Image.BILINEAR)
    s_near=fl(sh.filter(ImageFilter.GaussianBlur(3))); s_far=fl(sh.filter(ImageFilter.GaussianBlur(14)))
    hh,ww=s_near.shape; yy=np.linspace(0,1,hh)[:,None]; s=s_near*(1-yy)+s_far*yy
    xa,ya=int(x0-(0 if k>=0 else 0)),int(feet)
    xa2,xb2=max(0,xa),min(W_,xa+ww); yb=min(H_,ya+hh)
    if xb2>xa2 and yb>ya: img[ya:yb,xa2:xb2]*=(1-floor_op*s[:yb-ya,xa2-xa:xb2-xa,None])
    # pared: sombra desplazada y muy difusa
    dx=int((cx-lx)*0.12); dy=-30; sa=Image.fromarray((alpha*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(20)); sw=fl(sa)
    xs,ys=x0+dx,y0+dy; xb3,yb3=min(W_,xs+w),min(hor,ys+h); xa3,ya3=max(0,xs),max(0,ys)
    if xb3>xa3 and yb3>ya3: img[ya3:yb3,xa3:xb3]*=(1-wall_op*sw[ya3-ys:yb3-ys,xa3-xs:xb3-xs,None]*0.8)
