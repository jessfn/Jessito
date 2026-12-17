import numpy as np, random, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
lg=Image.open('../logo_lazydawns.png').convert('RGBA'); lg=lg.crop(lg.getbbox()); w=1000; lg=lg.resize((w,int(lg.height*w/lg.width)),Image.LANCZOS); a=np.asarray(lg).astype(np.float32); al=a[...,3]/255
lum=(a[...,0]*.3+a[...,1]*.59+a[...,2]*.11)/255; H,W=lum.shape
def ramp(l,stops):
    out=np.zeros(l.shape+(3,),np.float32); xs=[s[0] for s in stops]
    for c in range(3): out[...,c]=np.interp(l,xs,[s[1][c] for s in stops])
    return out
def glitter(seed,dens,size,hue=None):
    r=np.random.RandomState(seed); n=r.rand(H,W); g=(n>1-dens).astype(np.float32)
    g=np.asarray(Image.fromarray((g*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(size)))/255.0; return np.clip(g*(2.5/size),0,1)
def stars(im,seed,n,cols):
    r=random.Random(seed); L=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    for _ in range(n):
        x,y=r.randint(0,W-1),r.randint(0,H-1)
        if al[y,x]<0.5: continue
        s=r.randint(10,30); c=r.choice(cols)
        d.polygon([(x,y-s),(x+s*.14,y-s*.14),(x+s,y),(x+s*.14,y+s*.14),(x,y+s),(x-s*.14,y+s*.14),(x-s,y),(x-s*.14,y-s*.14)],fill=c+(255,))
        d.ellipse((x-4,y-4,x+4,y+4),fill=(255,255,255,255))
    im.alpha_composite(L.filter(ImageFilter.GaussianBlur(0.6))); return im
def finish(rgb,glow,name,gl):
    out=np.zeros((H,W,4),np.float32); out[...,:3]=np.clip(rgb,0,255); out[...,3]=al*255
    im=Image.fromarray(out.astype(np.uint8)); pad=80; cv=Image.new('RGBA',(W+2*pad,H+2*pad),(0,0,0,0)); 
    g=Image.new('RGBA',cv.size,(0,0,0,0)); m=Image.new('L',cv.size,0); m.paste(im.split()[3],(pad,pad)); gc=Image.new('RGBA',cv.size,glow+(0,)); gc.putalpha(m.filter(ImageFilter.GaussianBlur(26)).point(lambda v:min(255,int(v*1.3)))); cv.alpha_composite(gc)
    cv.alpha_composite(im,(pad,pad)); cv.save(name); return cv
# 1 morado + glitter fino
l=np.clip(lum*1.15,0,1); base=ramp(l,[(0,(40,12,90)),(.45,(130,50,220)),(.8,(190,120,255)),(1,(245,225,255))])
g=glitter(1,0.05,0.9)+glitter(2,0.012,1.6)*1.4; rgb=base+g[...,None]*np.array([255,230,255])*0.9*(al[...,None]>0.5)
o1=finish(rgb,(150,60,255),'logo_e1.png',0); o1=Image.open('logo_e1.png'); o1=stars(o1,3,26,[(255,240,255),(220,180,255)]); o1.save('logo_e1.png')
# 2 holográfico iridiscente (morado-rosa-azul)
yy,xx=np.mgrid[0:H,0:W]; ph=(xx/W*2.2+yy/H*1.1+lum*0.8)%1
irid=ramp(ph,[(0,(150,70,255)),(.25,(255,110,210)),(.5,(120,200,255)),(.75,(190,120,255)),(1,(150,70,255))]); base=irid*(0.55+0.55*lum[...,None])
g=glitter(4,0.07,0.8)+glitter(5,0.015,1.7)*1.5; rgb=base+g[...,None]*255*0.8*(al[...,None]>0.5)
finish(rgb,(255,100,220),'logo_e2.png',0); o2=Image.open('logo_e2.png'); o2=stars(o2,6,34,[(255,255,255),(180,230,255),(255,190,240)]); o2.save('logo_e2.png')
# 3 morado oscuro cromo + gemas/strass y contorno neón
l=np.clip(lum,0,1); base=ramp(l,[(0,(18,6,48)),(.35,(70,24,140)),(.7,(160,90,240)),(1,(255,235,255))])
g=glitter(7,0.09,0.7)*0.9+glitter(8,0.02,1.4)*1.6; rgb=base+g[...,None]*np.array([235,210,255])*0.85*(al[...,None]>0.5)
finish(rgb,(90,200,255),'logo_e3.png',0); o3=Image.open('logo_e3.png'); o3=stars(o3,9,40,[(255,255,255),(150,220,255)]); o3.save('logo_e3.png')
S=Image.new('RGB',(1160,3*(H+160)+40),(10,6,24)); d=ImageDraw.Draw(S)
for i,n in enumerate(('logo_e1.png','logo_e2.png','logo_e3.png')):
    im=Image.open(n); S.paste(im,(0,i*(H+170)),im)
S.save('logos_euph.png'); print(S.size)
