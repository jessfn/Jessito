from PIL import Image, ImageDraw, ImageFilter
import numpy as np, random
W,H=2400,1350
y=np.linspace(0,1,H)[:,None,None]; x=np.linspace(0,1,W)[None,:,None]
top=np.array([8,14,30]);bot=np.array([40,16,48]);bg=top*(1-y)+bot*y+np.zeros((1,W,1))
bg=bg+np.array([70,40,10])*np.exp(-(((x-.5)/.35)**2+((y-.55)/.4)**2))*1.0
bg=np.clip(bg,0,255)
im=Image.fromarray(bg.astype('uint8')).convert('RGBA')
random.seed(4);bk=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(bk)
for _ in range(45):
    r=random.randint(20,80);cx=random.randint(0,W);cy=random.randint(0,int(H*.6));c=random.choice([(255,190,90),(255,90,170),(90,200,255)])
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=c+(random.randint(25,70),))
im=Image.alpha_composite(im,bk.filter(ImageFilter.GaussianBlur(14)))
# spotlight cones
sp=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(sp)
for cx in (500,1200,1900): d.polygon([(cx-30,0),(cx+30,0),(cx+420,H),(cx-420,H)],fill=(255,235,200,26))
im=Image.alpha_composite(im,sp.filter(ImageFilter.GaussianBlur(30)))
# floor
fl=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(fl);d.rectangle([0,1120,W,H],fill=(12,8,20,200))
for i in range(12):d.line([(W//2+(i-6)*700,1120),(W//2+(i-6)*160,H)],fill=(255,170,90,30),width=2)
d.line([(0,1120),(W,1120)],fill=(255,190,110,120),width=3)
im=Image.alpha_composite(im,fl)
# fila trasera (Noni, Dustin, Will) y delantera (Sue, Lazy, Mari), muy juntos
layout=[('dustin',950,0.52,1125),('noni',1450,0.49,1140),('will',1930,0.52,1125),
        ('lazy',640,0.62,1215),('sue',1200,0.62,1225),('mari',1700,0.60,1215)]
for n,cx,k,yb in layout:
    f=Image.open(f'../build/cast/{n}.png').convert('RGBA')
    f=f.resize((int(f.width*k),int(f.height*k)),Image.LANCZOS)
    ox=cx-f.width//2; oy=yb-f.height
    sh=Image.new('RGBA',f.size,(0,0,0,0));al=np.array(f)[...,3]
    if yb>1100:
        ref=f.transpose(Image.FLIP_TOP_BOTTOM);a=np.array(ref);g=np.linspace(0.3,0,ref.height)[:,None];a[...,3]=(a[...,3]*g).astype('uint8')
        im.alpha_composite(Image.fromarray(a).filter(ImageFilter.GaussianBlur(3)),(ox,yb-6)) if yb+ref.height<=H+400 else None
    m=Image.fromarray(al).filter(ImageFilter.GaussianBlur(2))
    glow=Image.new('RGBA',f.size,(255,170,90,0));glow.putalpha(m.point(lambda v:int(v*.25)))
    im.alpha_composite(glow,(ox-6,oy));im.alpha_composite(f,(ox,oy))
# vignette + bars
v=np.ones((H,W));yy,xx=np.mgrid[0:H,0:W];v=1-0.55*(((xx-W/2)/(W/2))**2*.6+((yy-H/2)/(H/2))**2*.6)
a=np.array(im).astype(float);a[...,:3]*=np.clip(v,0,1)[...,None];im=Image.fromarray(a.astype('uint8')).convert('RGB')
d=ImageDraw.Draw(im);d.rectangle([0,0,W,90],fill=(0,0,0));d.rectangle([0,H-90,W,H],fill=(0,0,0))
im.save('../nova/Reparto_T2.png');im.resize((1200,675)).save('../build/cast/prev.png')
