from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont
import random, math
random.seed(4)
W,H=1080,1920
FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'
lz=Image.open('lazy_full.png').convert('RGBA'); lz=lz.crop(lz.getbbox())
mr=Image.open('mari_full.png').convert('RGBA'); mr=mr.crop(mr.getbbox())
bn=Image.open('lazy_bones.png').convert('RGBA')
def fit(im,h): return im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
def vgrad(c0,c1,h=H,w=W):
    g=Image.new('RGB',(1,h));
    for y in range(h):
        t=y/(h-1); g.putpixel((0,y),tuple(int(c0[i]+(c1[i]-c0[i])*t) for i in range(3)))
    return g.resize((w,h))
def rim(im,col,dx,dy,blur=3,strength=1.0):
    a=im.split()[3]; sh=ImageChops.offset(a,dx,dy); edge=ImageChops.subtract(a,sh).filter(ImageFilter.GaussianBlur(blur))
    edge=edge.point(lambda v:min(255,int(v*3*strength)))
    layer=Image.new('RGBA',im.size,col+(0,)); layer.putalpha(edge); out=im.copy(); out.alpha_composite(layer); return out
def tint_side(im,col,amount=0.35,left=True):
    w,h=im.size; g=Image.new('L',(w,h)); px=[]
    gl=Image.linear_gradient('L').rotate(90 if left else -90).resize((w,h))
    gl=gl.point(lambda v:int(v*amount)); layer=Image.new('RGBA',im.size,col+(0,)); layer.putalpha(ImageChops.multiply(gl,im.split()[3])); o=im.copy(); o.alpha_composite(layer); return o
def shade_dark(im,amount=0.5,left=True):
    w,h=im.size; gl=Image.linear_gradient('L').rotate(-90 if left else 90).resize((w,h)).point(lambda v:int(v*amount))
    layer=Image.new('RGBA',im.size,(8,6,20,0)); layer.putalpha(ImageChops.multiply(gl,im.split()[3])); o=im.copy(); o.alpha_composite(layer); return o
def cast_shadow(base,im,x,yfloor,skew=0.9,sq=0.18,op=150,blur=14):
    a=im.split()[3]; w,h=a.size; sh=a.resize((w,int(h*sq)),Image.BILINEAR); sh=sh.transform(sh.size,Image.AFFINE,(1,skew,-skew*sh.height*0.0,0,1,0),Image.BILINEAR)
    sh=sh.filter(ImageFilter.GaussianBlur(blur)); L=Image.new('RGBA',sh.size,(0,0,0,0)); L.putalpha(sh.point(lambda v:int(v*op/255))); base.alpha_composite(L,(int(x),int(yfloor-sh.height*0.25)))
def bokeh(base,n,cols,rmin,rmax,y0,y1,blur=5,op=120):
    L=Image.new('RGBA',base.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    for i in range(n):
        r=random.randint(rmin,rmax); x=random.randint(-50,W+50); y=random.randint(y0,y1); c=random.choice(cols); d.ellipse((x-r,y-r,x+r,y+r),fill=c+(op,),outline=c+(min(255,op+60),),width=2)
    base.alpha_composite(L.filter(ImageFilter.GaussianBlur(blur)))
def text(d,xy,s,size,fill,anchor='mm',stroke=0,sf=(0,0,0)):
    f=ImageFont.truetype(FONT,size); d.text(xy,s,font=f,fill=fill,anchor=anchor,stroke_width=stroke,stroke_fill=sf)
def vignette(base,op=170):
    v=Image.new('L',(W,H),0); d=ImageDraw.Draw(v); d.ellipse((-W*0.25,-H*0.12,W*1.25,H*1.12),fill=255); v=v.filter(ImageFilter.GaussianBlur(220)); inv=ImageChops.invert(v).point(lambda x:int(x*op/255))
    L=Image.new('RGBA',base.size,(0,0,0,0)); L.putalpha(inv); base.alpha_composite(L)
def skyline(base,y,seed,col,win,h0,h1,wmin=70,wmax=150):
    random.seed(seed); d=ImageDraw.Draw(base); x=-40
    while x<W+40:
        w=random.randint(wmin,wmax); h=random.randint(h0,h1); d.rectangle((x,y-h,x+w,y+900),fill=col)
        if win:
            for yy in range(y-h+22,y-14,30):
                for xx in range(x+10,x+w-14,24):
                    if random.random()>0.55: d.rectangle((xx,yy,xx+10,yy+14),fill=random.choice(win))
        x+=w+random.randint(2,12)
def rays(base,x0,y0,col,n,spread,op):
    L=Image.new('RGBA',base.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    for i in range(n):
        a=math.radians(100+ (i/(n-1)-0.5)*spread); x1=x0+math.cos(a)*2600; y1=y0+math.sin(a)*2600; wv=40+i%3*30
        d.polygon([(x0-wv*0.1,y0),(x0+wv*0.1,y0),(x1+wv*9,y1),(x1-wv*9,y1)],fill=col+(op,))
    base.alpha_composite(L.filter(ImageFilter.GaussianBlur(14)))
# ---------- OPCION A: Neon nocturno, contrapicado, reflejos ----------
def optA():
    base=vgrad((8,6,30),(70,28,92)).convert('RGBA'); skyline(base,1250,3,(14,12,44),[(255,210,120),(120,220,255),(255,120,200)],260,720)
    bg=base.filter(ImageFilter.GaussianBlur(7)); base=bg
    bokeh(base,24,[(255,60,160),(40,220,255),(255,200,90)],30,80,700,1400,10,110)
    d=ImageDraw.Draw(base); d.rectangle((0,1380,W,H),fill=(14,10,36)); 
    floor=Image.new('RGBA',(W,H-1380),(0,0,0,0)); base.alpha_composite(floor,(0,1380))
    # charco con reflejo
    L=fit(lz,1500); Mi=fit(mr,1080)
    lx=70; ly=1790-L.height; mx=590; my=1790-Mi.height
    # reflejos
    for im,x,y in ((L,lx,ly),(Mi,mx,my)):
        r=im.transpose(Image.FLIP_TOP_BOTTOM); r=r.resize((r.width,int(r.height*0.55))); a=r.split()[3].point(lambda v:int(v*0.28)); r.putalpha(a); r=r.filter(ImageFilter.GaussianBlur(5)); base.alpha_composite(r,(x,1790))
    Mi2=rim(tint_side(shade_dark(Mi,0.55,True),(255,60,160),0.55,False),(60,230,255),6,-4,4,1.2); L2=rim(tint_side(shade_dark(L,0.5,True),(255,60,160),0.5,False),(60,230,255),8,-5,5,1.3)
    cast_shadow(base,Mi,mx,1790,0.5,0.14,110); cast_shadow(base,L,lx,1790,0.55,0.14,120)
    base.alpha_composite(Mi2,(mx,my)); base.alpha_composite(L2,(lx,ly))
    rays(base,880,-120,(255,90,190),7,60,26); bokeh(base,10,[(255,60,160),(40,220,255)],60,130,1500,1900,16,90); vignette(base)
    return base
# ---------- OPCION B: dorado, capas 2.5D con profundidad y rayos ----------
def optB():
    base=vgrad((255,196,120),(120,60,110)).convert('RGBA'); d=ImageDraw.Draw(base)
    d.ellipse((620,420,980,780),fill=(255,244,205,255)); base=base.filter(ImageFilter.GaussianBlur(2)); 
    glow=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(glow).ellipse((380,180,1220,1020),fill=(255,220,150,120)); base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    l1=Image.new('RGBA',(W,H),(0,0,0,0)); skyline(l1,1180,8,(214,128,140,255),None,180,520); base.alpha_composite(l1.filter(ImageFilter.GaussianBlur(5)))
    l2=Image.new('RGBA',(W,H),(0,0,0,0)); skyline(l2,1330,21,(120,62,120,255),None,160,420,90,170); base.alpha_composite(l2.filter(ImageFilter.GaussianBlur(2)))
    l3=Image.new('RGBA',(W,H),(0,0,0,0)); skyline(l3,1480,33,(52,28,66,255),[(255,214,140)],120,300,100,190); base.alpha_composite(l3)
    d=ImageDraw.Draw(base); d.rectangle((0,1500,W,H),fill=(48,26,56))
    rays(base,880,300,(255,232,170),9,70,40)
    Mi=fit(mr,1100); L=fit(lz,1560); lx=30; ly=1830-L.height; mx=575; my=1790-Mi.height
    cast_shadow(base,Mi,mx-40,1790,-1.1,0.22,120,18); cast_shadow(base,L,lx-40,1830,-1.1,0.22,130,18)
    Mi2=rim(shade_dark(Mi,0.4,False),(255,226,150),-7,-5,4,1.3); L2=rim(shade_dark(L,0.4,False),(255,226,150),-9,-6,5,1.4)
    base.alpha_composite(Mi2,(mx,my)); base.alpha_composite(L2,(lx,ly))
    # primer plano desenfocado
    fg=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(fg)
    for i in range(7): x=random.randint(-80,W); d.ellipse((x,1680+random.randint(0,200),x+random.randint(90,200),1900+random.randint(0,120)),fill=(30,18,40,230))
    base.alpha_composite(fg.filter(ImageFilter.GaussianBlur(24))); bokeh(base,14,[(255,230,170)],20,60,200,1500,6,70); vignette(base,140)
    return base
# ---------- OPCION C: comic dramatico, luz dividida teal/naranja, plano cerrado, huesos ----------
def optC():
    base=vgrad((10,40,60),(10,20,34)).convert('RGBA'); d=ImageDraw.Draw(base)
    for y in range(0,H,26):
        for x in range((y//26%2)*13,W,26): d.ellipse((x,y,x+7,y+7),fill=(18,70,96,255))
    d.polygon([(0,0),(W,0),(W,H*0.55),(0,H*0.82)],fill=(224,120,50,70)); 
    L=fit(lz,2250); lx=-330; ly=1200-int(L.height*0.40); 
    Mi=fit(mr,900); mx=640; my=1750-Mi.height
    Mi2=rim(shade_dark(Mi,0.7,True),(255,170,80),-6,-4,3,1.4); 
    base.alpha_composite(Mi2.filter(ImageFilter.GaussianBlur(1.2)),(mx,my))
    # Lazy cerca: mitad en luz mitad en sombra
    L2=rim(shade_dark(L,0.85,False),(80,230,255),7,-4,3,1.6); L2=rim(L2,(255,170,80),-7,-4,3,1.4); base.alpha_composite(L2,(lx,ly))
    d=ImageDraw.Draw(base); text(d,(W//2,1790),'PLANO CERRADO · LUZ DIVIDIDA · SOMBRA DURA',44,(255,255,255),'mm',6)
    base=base.rotate(-4,resample=Image.BICUBIC,expand=False,fillcolor=(10,30,46,255)); vignette(base,150)
    return base
def optBones():
    base=vgrad((20,18,40),(40,26,70)).convert('RGBA'); d=ImageDraw.Draw(base)
    for x in range(0,W,60): d.line((x,0,x,H),fill=(255,255,255,14),width=1)
    for y in range(0,H,60): d.line((0,y,W,y),fill=(255,255,255,14),width=1)
    L=fit(lz,1500); B=fit(bn,1500); x=(W-L.width)//2; y=300; a=L.copy(); a.putalpha(L.split()[3].point(lambda v:int(v*0.55))); base.alpha_composite(a,(x,y)); base.alpha_composite(B,(x,y))
    return base
opts=[('A','NEÓN NOCTURNO','Contrapicado, luz magenta y cian, reflejos y bokeh',optA()),('B','DORADO 2.5D','Capas con profundidad, contraluz, rayos y sombras largas',optB()),('C','CÓMIC DRAMÁTICO','Plano cerrado, luz dividida, sombra dura, cámara torcida',optC())]
S=Image.new('RGB',(1680,1070),(14,12,26)); d=ImageDraw.Draw(S)
for i,(k,t,s,im) in enumerate(opts):
    x=20+i*550; S.paste(im.convert('RGB').resize((520,925),Image.LANCZOS),(x,20)); text(d,(x+260,975),f'OPCIÓN {k} · {t}',34,(255,216,107),'mm'); text(d,(x+260,1020),s,22,(230,230,240),'mm')
S.save('opciones_estilo.png')
optBones().convert('RGB').resize((540,960)).save('huesos.png'); 
for k,t,s,im in opts: im.convert('RGB').save(f'op_{k}.png')
print('done')
