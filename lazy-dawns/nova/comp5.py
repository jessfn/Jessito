import sys; sys.argv=['x']
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np, random
exec(open('comp2.py').read().split('def L_')[0])
exec('\n'.join(open('comp3.py').read().split('\n')[56:66]))
def L_(n,pad=40):
    im=Image.open(n).convert('RGBA'); im=im.crop(im.getbbox()); o=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0)); o.paste(im,(pad,pad)); return o
def apartment(style):
    random.seed(7)
    if style=='neon': top,bot=(22,14,48),(10,8,26)
    else: top,bot=(70,56,66),(36,28,34)
    bg=vgrad(top,bot).convert('RGBA'); d=ImageDraw.Draw(bg)
    # ventanal
    wx0,wy0,wx1,wy1=560,260,1040,1250
    sky=vgrad((255,150,90),(60,40,110),wy1-wy0,wx1-wx0) if style=='3d' else vgrad((40,20,90),(250,60,160),wy1-wy0,wx1-wx0)
    bg.paste(sky.convert('RGBA'),(wx0,wy0))
    skyline(bg,wy1-60,3,(18,12,40) if style=='neon' else (50,36,60),(255,220,130),150,420,60,120)
    skyline(bg,wy1,5,(10,8,28) if style=='neon' else (34,24,44),(255,230,150) if style=='3d' else (120,240,255),220,520,70,150)
    d=ImageDraw.Draw(bg)
    for x in (wx0,(wx0+wx1)//2,wx1): d.rectangle((x-9,wy0-9,x+9,wy1+9),fill=(14,12,22))
    d.rectangle((wx0-9,wy0-9,wx1+9,wy0+9),fill=(14,12,22)); d.rectangle((wx0-9,wy1-9,wx1+9,wy1+9),fill=(14,12,22))
    cols=[(255,80,180),(80,230,255),(255,230,120)] if style=='neon' else [(255,200,120),(255,230,170),(255,170,110)]
    bokeh(bg,26,cols,18,48,wy0+40,wy1-40,blur=9,op=110)
    # piso y pared
    d.rectangle((0,1330,W,H),fill=(26,18,34) if style=='neon' else (92,66,52))
    for y in range(1330,H,60): d.line((0,y,W,y),fill=(0,0,0,60),width=2)
    # sofa
    sc=(54,38,86) if style=='neon' else (150,112,92)
    d.rounded_rectangle((60,1020,700,1400),60,fill=sc); d.rounded_rectangle((20,1130,140,1460),44,fill=tuple(int(c*0.85) for c in sc)); d.rounded_rectangle((620,1130,740,1460),44,fill=tuple(int(c*0.85) for c in sc))
    d.rounded_rectangle((90,1280,670,1440),40,fill=tuple(int(c*1.12) for c in sc))
    # lampara + planta + repisa
    d.line((930,1330,930,900),fill=(20,16,28),width=10); d.ellipse((880,820,980,920),fill=(255,230,170) if style=='3d' else (255,120,210))
    d.rectangle((100,420,420,440),fill=(24,18,32)); 
    for i,c in enumerate([(220,90,120),(90,200,220),(240,200,90)]): d.rectangle((130+i*90,340,190+i*90,420),fill=c)
    d.polygon([(40,1300),(110,1100),(150,1300)],fill=(30,110,80)); d.polygon([(80,1300),(170,1060),(210,1300)],fill=(40,140,96))
    # glow de lampara
    gl=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(gl).ellipse((700,640,1160,1100),fill=((255,90,200,90) if style=='neon' else (255,200,130,110))); bg.alpha_composite(gl.filter(ImageFilter.GaussianBlur(90)))
    if style=='neon':
        d=ImageDraw.Draw(bg); 
        for (x,y,w,c) in [(120,200,300,(80,230,255)),(120,250,200,(255,80,180))]:
            d.rounded_rectangle((x,y,x+w,y+14),7,fill=c)
        g=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g); gd.rounded_rectangle((120,200,420,214),7,fill=(80,230,255,255)); gd.rounded_rectangle((120,250,320,264),7,fill=(255,80,180,255)); bg.alpha_composite(g.filter(ImageFilter.GaussianBlur(14)))
    else: bg=bg.filter(ImageFilter.GaussianBlur(3.2))
    return bg
def scene(style):
    bg=apartment(style)
    lz=L_('g6_lazy.png'); mr=L_('g6_mari.png')
    # recorte plano medio (cintura-arriba para ambas) -> cuerpo 3/4
    def prep(im,h,flip=False):
        im=fit(im,h); 
        if style=='neon':
            im=rim(im,(90,240,255),-3,0,4,1.4); im=rim(im,(255,70,190),3,0,4,1.1); im=tint_side(im,(255,60,180),0.25,False); im=shade_dark(im,0.35,False)
        else:
            im=soft3d(im); im=tint_side(im,(255,190,120),0.18,True); im=shade_dark(im,0.3,False)
        return im
    L=prep(lz,1560); M=prep(mr,1560)
    base=bg.copy()
    for im,x in ((L,60),(M,520)):
        cast_shadow(base,im,x-40,H-40,0.9,0.16,150,16); base.alpha_composite(im,(x,H-im.height+40))
    if style=='3d': base=base.filter(ImageFilter.GaussianBlur(0.3))
    # tripie + celular
    d=ImageDraw.Draw(base)
    base=vignette(base,190 if style=='neon' else 150) or base
    d=ImageDraw.Draw(base)
    # HUD REC con glitch
    d.ellipse((60,70,92,102),fill=(255,40,60)); text(d,(260,86),'REC 00:00:07',44,(255,255,255),'mm',2)
    if style=='neon':
        for k in range(7):
            y=random.randint(150,1700); h=random.randint(6,22); dx=random.randint(-26,26)
            band=base.crop((0,y,W,y+h)); base.paste(band,(dx,y))
        r,g,b,a=base.split(); base=Image.merge('RGBA',(ImageChops.offset(r,6,0),g,ImageChops.offset(b,-6,0),a))
        d=ImageDraw.Draw(base)
        for y in range(0,H,6): d.line((0,y,W,y),fill=(0,0,0,26))
    # grano
    n=np.random.RandomState(2).normal(0,9 if style=='neon' else 6,(H,W,1)); arr=np.clip(np.asarray(base.convert('RGB'),dtype=np.float32)+n,0,255).astype(np.uint8)
    return Image.fromarray(arr).convert('RGB')
a=scene('neon'); b=scene('3d')
a.save('intro_neon.png'); b.save('intro_3d.png')
S=Image.new('RGB',(2200,1920),(12,10,24)); S.paste(a,(0,0)); S.paste(b,(1120,0)); d=ImageDraw.Draw(S)
S.resize((1100,960)).save('intro_comparar.png')
print('ok')
