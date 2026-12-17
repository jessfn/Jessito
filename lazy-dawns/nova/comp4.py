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


def L_(n,pad=30):
    im=Image.open(n).convert('RGBA'); im=im.crop(im.getbbox()); o=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0)); o.paste(im,(pad,pad)); return o
G={k:L_(f'g4_{k}.png') for k in ('mermaid','ball','couture')}; FACE=L_('g4_face.png')
def spot(base,x,col,op=60):
    L=Image.new('RGBA',base.size,(0,0,0,0)); d=ImageDraw.Draw(L); d.polygon([(x-30,0),(x+30,0),(x+420,1900),(x-420,1900)],fill=col+(op,)); base.alpha_composite(L.filter(ImageFilter.GaussianBlur(20)))
def glitter(base,n,seed):
    random.seed(seed); d=ImageDraw.Draw(base)
    for i in range(n):
        x=random.randint(0,W); y=random.randint(0,H); r=random.randint(2,6); d.polygon([(x,y-r*2),(x+r*0.5,y-r*0.5),(x+r*2,y),(x+r*0.5,y+r*0.5),(x,y+r*2),(x-r*0.5,y+r*0.5),(x-r*2,y),(x-r*0.5,y-r*0.5)],fill=(255,255,255,random.randint(120,255)))
# A: pasarela esmeralda
def pA():
    base=vgrad((6,8,16),(24,40,52)).convert('RGBA'); spot(base,540,(180,255,225),70); spot(base,200,(255,255,255),30); spot(base,880,(255,255,255),30)
    d=ImageDraw.Draw(base); d.polygon([(260,1500),(820,1500),(1080,H),(0,H)],fill=(16,22,30)); d.line((260,1500,0,H),fill=(160,255,220,160),width=4); d.line((820,1500,1080,H),fill=(160,255,220,160),width=4)
    bokeh(base,18,[(120,255,210),(255,255,255)],20,60,200,1300,8,70)
    g=fit(G['mermaid'],1520); x=(W-g.width)//2-20; fy=1780; r=g.transpose(Image.FLIP_TOP_BOTTOM).resize((g.width,int(g.height*0.35))); r.putalpha(r.split()[3].point(lambda v:int(v*0.22))); base.alpha_composite(r.filter(ImageFilter.GaussianBlur(6)),(x,fy-20))
    cast_shadow(base,g,x,fy,0.2,0.08,120,24); base.alpha_composite(rim(shade_dark(g,0.25,True),(190,255,235),-6,-4,4,1.1),(x,fy-g.height+40)); glitter(base,60,1); vignette(base,150); return base
def pB():
    base=vgrad((38,26,60),(120,84,60)).convert('RGBA'); d=ImageDraw.Draw(base)
    bokeh(base,40,[(255,214,120),(255,240,190),(255,176,90)],30,90,100,1200,12,120)
    for x in (140,540,940):
        d.ellipse((x-90,160,x+90,330),fill=(255,236,170,255)); [d.line((x,160,x+dx,330+dy),fill=(255,220,120,200),width=3) for dx,dy in ((-60,80),(0,120),(60,80))]
    base=base.filter(ImageFilter.GaussianBlur(3)); d=ImageDraw.Draw(base); d.rectangle((0,1560,W,H),fill=(214,190,150)); 
    for i in range(10): d.line((i*120-60,1560,i*200-400,H),fill=(160,130,90,120),width=3)
    g=fit(G['ball'],1500); x=(W-g.width)//2; fy=1790
    cast_shadow(base,g,x,fy,0.0,0.08,100,26); base.alpha_composite(rim(shade_dark(g,0.2,True),(255,226,150),-5,-4,4,1.0),(x,fy-g.height+40)); glitter(base,90,2); vignette(base,130); return base
def pC():
    base=vgrad((20,6,16),(70,10,30)).convert('RGBA'); d=ImageDraw.Draw(base)
    d.rectangle((0,1500,W,H),fill=(120,10,30)); d.polygon([(380,1500),(700,1500),(1080,H),(0,H)],fill=(170,14,40))
    random.seed(5)
    for i in range(14):
        x=random.randint(0,W); y=random.randint(300,1300); d.ellipse((x-6,y-6,x+6,y+6),fill=(255,255,255,255)); 
    fl=Image.new('RGBA',base.size,(0,0,0,0)); fd=ImageDraw.Draw(fl)
    for i in range(16):
        x=random.randint(0,W); y=random.randint(400,1500); fd.ellipse((x-60,y-60,x+60,y+60),fill=(255,255,255,random.randint(60,140)))
    base.alpha_composite(fl.filter(ImageFilter.GaussianBlur(28)))
    g=fit(G['couture'],1520); x=(W-g.width)//2-60; fy=1780
    cast_shadow(base,g,x,fy,0.3,0.08,120,24); base.alpha_composite(rim(shade_dark(g,0.3,False),(255,200,160),6,-4,4,1.0),(x,fy-g.height+40)); glitter(base,50,3); vignette(base,150); return base
OPS=[('A · VERDE ESMERALDA','Vestido sirena de satén con brillos',pA()),('B · AZUL CRISTAL','Vestido de baile con tul y destellos',pB()),('C · ROJO ALFOMBRA ROJA','Vestido de gala de un hombro con cola',pC())]
T=Image.new('RGB',(1680,1010),(14,12,26)); d=ImageDraw.Draw(T)
for i,(t,s_,im) in enumerate(OPS):
    x=20+i*550; T.paste(im.convert('RGB').resize((520,925),Image.LANCZOS),(x,20)); text(d,(x+260,950),t,30,(255,216,107),'mm'); text(d,(x+260,985),s_,20,(230,230,240),'mm')
T.save('lazy_vestidos.png')
F=Image.new('RGB',(1100,900),(44,34,70)); f=fit(FACE,860); F.paste(f,((1100-f.width)//2,20),f); F.save('lazy_cara.png'); print('done')
