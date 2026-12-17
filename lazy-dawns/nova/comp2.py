from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont
import random, math
random.seed(4)
W,H=1080,1920
FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'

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

def L_(n):
    im=Image.open(n).convert('RGBA'); im=im.crop(im.getbbox()); o=Image.new('RGBA',(im.width+60,im.height+60),(0,0,0,0)); o.paste(im,(30,30)); return o
lz=L_('full_lazy.png'); mr=L_('full_mari.png'); hl=L_('head_lazy.png'); hm=L_('head_mari.png'); bl=L_('bones_lazy.png'); bm=L_('bones_mari.png')

def label(d,xy,s,size=40,fill=(255,216,107)): text(d,xy,s,size,fill,'mm')
# ---- HOJA DE DISENO ----
SW,SH=1800,2400
S=vgrad((34,28,60),(14,10,30),SH,SW).convert('RGBA'); d=ImageDraw.Draw(S)
H1=1450
Lh=fit(lz,H1); Mh=fit(mr,int(H1*0.93))
glow=Image.new('RGBA',(SW,SH),(0,0,0,0)); ImageDraw.Draw(glow).ellipse((150,100,900,900),fill=(255,190,120,60)); ImageDraw.Draw(glow).ellipse((950,100,1700,900),fill=(150,170,255,60)); S.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
lx=20; ly=1530-Lh.height+0; mx=980; my=1530-Mh.height
cast_shadow(S,Lh,lx,1530,0.6,0.1,120,16); cast_shadow(S,Mh,mx,1530,0.6,0.1,120,16)
for im,x,y,c in ((Lh,lx,ly,(255,196,120)),(Mh,mx,my,(160,190,255))):
    a=rim(shade_dark(im,0.35,False),c,-6,-4,3,1.1); S.alpha_composite(a,(x,y))
d=ImageDraw.Draw(S); label(d,(lx+Lh.width//2+60,1620),'LAZY',70); label(d,(mx+Mh.width//2,1620),'MARI',70)
text(d,(lx+Lh.width//2+60,1690),'Cabello abultado y rizado · piel cálida · ojos grandes',30,(235,235,245),'mm'); text(d,(mx+Mh.width//2,1690),'Cabello largo violeta · ojos azules · chaqueta turquesa',30,(235,235,245),'mm')
for im,cx,col in ((hl,450,(255,196,120)),(hm,1350,(160,190,255))):
    h=fit(im,560); x=cx-h.width//2; a=rim(shade_dark(h,0.3,False),col,-5,-3,3,1.0); S.alpha_composite(a,(x,1760))
S=S.convert('RGB'); S.save('hoja_diseno.png')
# ---- TOMAS CINEMATOGRAFICAS ----
def tomaA():
    base=vgrad((8,6,30),(70,28,92)).convert('RGBA'); skyline(base,1250,3,(14,12,44),[(255,210,120),(120,220,255),(255,120,200)],260,720); base=base.filter(ImageFilter.GaussianBlur(7))
    bokeh(base,24,[(255,60,160),(40,220,255),(255,200,90)],30,80,700,1400,10,110); d=ImageDraw.Draw(base); d.rectangle((0,1400,W,H),fill=(14,10,36))
    L=fit(lz,1380); M=fit(mr,1280); lx=60; mx=560; fy=1800
    for im,x in ((L,lx),(M,mx)):
        r=im.transpose(Image.FLIP_TOP_BOTTOM); r=r.resize((r.width,int(r.height*0.5))); r.putalpha(r.split()[3].point(lambda v:int(v*0.25))); base.alpha_composite(r.filter(ImageFilter.GaussianBlur(5)),(x,fy))
    cast_shadow(base,L,lx,fy,0.55,0.12,120); cast_shadow(base,M,mx,fy,0.55,0.12,110)
    base.alpha_composite(rim(tint_side(shade_dark(M,0.55,True),(255,60,160),0.5,False),(60,230,255),6,-4,4,1.2),(mx,fy-M.height)); base.alpha_composite(rim(tint_side(shade_dark(L,0.5,True),(255,60,160),0.5,False),(60,230,255),8,-5,5,1.3),(lx,fy-L.height))
    rays(base,880,-120,(255,90,190),7,60,26); bokeh(base,10,[(255,60,160),(40,220,255)],60,130,1500,1900,16,90); vignette(base); return base
def tomaB():
    base=vgrad((255,196,120),(120,60,110)).convert('RGBA'); d=ImageDraw.Draw(base); d.ellipse((560,380,960,780),fill=(255,244,205,255)); base=base.filter(ImageFilter.GaussianBlur(2))
    glow=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(glow).ellipse((330,160,1190,1020),fill=(255,220,150,120)); base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    l1=Image.new('RGBA',(W,H),(0,0,0,0)); skyline(l1,1180,8,(214,128,140,255),None,180,520); base.alpha_composite(l1.filter(ImageFilter.GaussianBlur(6)))
    l2=Image.new('RGBA',(W,H),(0,0,0,0)); skyline(l2,1400,21,(120,62,120,255),None,160,420,90,170); base.alpha_composite(l2.filter(ImageFilter.GaussianBlur(3)))
    rays(base,880,300,(255,232,170),9,70,40)
    hh=fit(hl,1500); x=-120; y=420; cast_shadow(base,hh,x,1900,-1.0,0.1,60,20)
    base.alpha_composite(rim(shade_dark(hh,0.5,False),(255,226,150),-9,-6,5,1.4),(x,y))
    hm2=fit(hm,640); base.alpha_composite(rim(shade_dark(hm2,0.5,False),(255,226,150),-6,-4,4,1.3).filter(ImageFilter.GaussianBlur(5)),(640,1260))
    bokeh(base,14,[(255,230,170)],20,60,200,1500,6,70); vignette(base,140); return base
def tomaC():
    base=vgrad((10,40,60),(10,20,34)).convert('RGBA'); d=ImageDraw.Draw(base)
    for y in range(0,H,26):
        for x in range((y//26%2)*13,W,26): d.ellipse((x,y,x+7,y+7),fill=(18,70,96,255))
    d.polygon([(0,0),(W,0),(W,H*0.55),(0,H*0.82)],fill=(224,120,50,70))
    hh=fit(hl,1700); base.alpha_composite(rim(rim(shade_dark(hh,0.85,False),(80,230,255),7,-4,3,1.6),(255,170,80),-7,-4,3,1.4),(-330,300))
    hm2=fit(hm,560); base.alpha_composite(rim(shade_dark(hm2,0.7,True),(255,170,80),-6,-4,3,1.4),(600,1330))
    base=base.rotate(-4,resample=Image.BICUBIC,fillcolor=(10,30,46,255)); vignette(base,150); return base
T=Image.new('RGB',(1680,1070),(14,12,26)); d=ImageDraw.Draw(T)
for i,(t,s,im) in enumerate((('A · NEÓN NOCTURNO','Contrapicado, reflejos y luces',tomaA()),('B · CONTRALUZ DORADO','Primer plano, rayos y profundidad',tomaB()),('C · CÓMIC DRAMÁTICO','Luz dividida, cámara torcida',tomaC()))):
    x=20+i*550; T.paste(im.convert('RGB').resize((520,925),Image.LANCZOS),(x,20)); text(d,(x+260,975),t,34,(255,216,107),'mm'); text(d,(x+260,1020),s,22,(230,230,240),'mm')
T.save('tomas_cine.png')
# ---- ESQUELETO ----
E=Image.new('RGB',(1400,1100),(20,18,40)); d=ImageDraw.Draw(E)
for x in range(0,1400,60): d.line((x,0,x,1100),fill=(40,36,70),width=1)
for y in range(0,1100,60): d.line((0,y,1400,y),fill=(40,36,70),width=1)
for im,cx in ((bl,360),(bm,1040)):
    h=fit(im,1000); E.paste(h,(cx-h.width//2,40),h)
text(d,(360,1060),'ESQUELETO DE LAZY',34,(53,224,255),'mm'); text(d,(1040,1060),'ESQUELETO DE MARI',34,(53,224,255),'mm'); E.save('esqueleto.png'); print('done')
