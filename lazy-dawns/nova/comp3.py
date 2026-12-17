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


import numpy as np
def L_(n,pad=40):
    im=Image.open(n).convert('RGBA'); im=im.crop(im.getbbox()); o=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0)); o.paste(im,(pad,pad)); return o
def soft3d(im):
    a=im.split()[3]; A=np.asarray(a,dtype=np.float32)/255.0
    hm=np.asarray(a.filter(ImageFilter.GaussianBlur(14)),dtype=np.float32)/255.0
    gy,gx=np.gradient(hm); lit=(-gx*0.6-gy*0.8)*60.0; lit=np.clip(lit,-1,1)
    rgb=np.asarray(im.convert('RGB'),dtype=np.float32)
    k=1+0.38*lit[...,None]; out=rgb*k
    spec=np.clip((lit-0.55)*2.2,0,1)[...,None]*255*0.55; out=out+spec
    h=im.size[1]; vg=np.linspace(1.08,0.82,h)[:,None,None]; out=out*vg
    out=np.clip(out,0,255).astype(np.uint8); res=Image.fromarray(out,'RGB').convert('RGBA'); res.putalpha(a.filter(ImageFilter.GaussianBlur(0.7)))
    res=res.filter(ImageFilter.GaussianBlur(0.9)); return res
def paper(im,seed=1):
    a=im.split()[3]; big=a.filter(ImageFilter.MaxFilter(15)); 
    edge=Image.new('RGBA',im.size,(255,248,236,0)); edge.putalpha(big)
    sh=Image.new('RGBA',im.size,(0,0,0,0)); sh.putalpha(ImageChops.offset(big,10,14).filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*0.55)))
    rng=np.random.default_rng(seed); n=rng.normal(0,9,(im.size[1],im.size[0])).astype(np.float32)
    rgb=np.asarray(im.convert('RGB'),dtype=np.float32)+n[...,None]; im2=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8),'RGB').convert('RGBA'); im2.putalpha(a)
    out=Image.new('RGBA',im.size,(0,0,0,0)); out.alpha_composite(sh); out.alpha_composite(edge); out.alpha_composite(im2); return out
def noise_bg(img,amt=10,seed=3):
    rng=np.random.default_rng(seed); n=rng.normal(0,amt,(img.size[1],img.size[0])).astype(np.float32)
    rgb=np.asarray(img.convert('RGB'),dtype=np.float32)+n[...,None]; return Image.fromarray(np.clip(rgb,0,255).astype(np.uint8),'RGB').convert('RGBA')
lz=L_('s3_full_lazy.png'); mr=L_('s3_full_mari.png')
FR={w:[L_(f's3_head_{w}_{i}.png',10) for i in range(4)] for w in ('lazy','mari')}
HB={w:L_(f's3_headbig_{w}.png',20) for w in ('lazy','mari')}

# ===== OPCION 1: 2D cel cinematografico (contornos, luz de borde, neon) =====
def op1():
    base=vgrad((8,6,30),(70,28,92)).convert('RGBA'); skyline(base,1250,3,(14,12,44),[(255,210,120),(120,220,255),(255,120,200)],260,720); base=base.filter(ImageFilter.GaussianBlur(7))
    bokeh(base,24,[(255,60,160),(40,220,255),(255,200,90)],30,80,700,1400,10,110); d=ImageDraw.Draw(base); d.rectangle((0,1400,W,H),fill=(14,10,36))
    L=fit(lz,1500); M=fit(mr,1330); lx=40; mx=560; fy=1800
    for im,x in ((L,lx),(M,mx)):
        r=im.transpose(Image.FLIP_TOP_BOTTOM); r=r.resize((r.width,int(r.height*0.5))); r.putalpha(r.split()[3].point(lambda v:int(v*0.25))); base.alpha_composite(r.filter(ImageFilter.GaussianBlur(5)),(x,fy))
    cast_shadow(base,L,lx,fy,0.55,0.12,120); cast_shadow(base,M,mx,fy,0.55,0.12,110)
    base.alpha_composite(rim(tint_side(shade_dark(M,0.5,True),(255,60,160),0.5,False),(60,230,255),6,-4,4,1.2),(mx,fy-M.height)); base.alpha_composite(rim(tint_side(shade_dark(L,0.45,True),(255,60,160),0.5,False),(60,230,255),8,-5,5,1.3),(lx,fy-L.height))
    rays(base,880,-120,(255,90,190),7,60,26); bokeh(base,10,[(255,60,160),(40,220,255)],60,130,1500,1900,16,90); vignette(base); return base,lambda im:rim(shade_dark(im,0.3,True),(60,230,255),4,-3,3,1.0)
# ===== OPCION 2: 3D suave (volumen, brillos, profundidad de campo) =====
def op2():
    base=vgrad((255,226,214),(160,128,205)).convert('RGBA')
    glow=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(glow).ellipse((500,100,1300,900),fill=(255,244,214,170)); base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(110)))
    bokeh(base,26,[(255,255,255),(255,214,170),(190,170,255)],40,110,200,1300,22,70)
    d=ImageDraw.Draw(base); d.rectangle((0,1500,W,H),fill=(190,160,210))
    fl=vgrad((200,170,220),(120,90,160),H-1500,W).convert('RGBA'); base.alpha_composite(fl,(0,1500))
    L=soft3d(fit(lz,1500)); M=soft3d(fit(mr,1330)); lx=40; mx=560; fy=1800
    for im,x in ((L,lx),(M,mx)):
        r=im.transpose(Image.FLIP_TOP_BOTTOM); r=r.resize((r.width,int(r.height*0.45))); r.putalpha(r.split()[3].point(lambda v:int(v*0.2))); base.alpha_composite(r.filter(ImageFilter.GaussianBlur(6)),(x,fy))
    cast_shadow(base,L,lx,fy,0.2,0.1,110,26); cast_shadow(base,M,mx,fy,0.2,0.1,100,26)
    base.alpha_composite(L,(lx,fy-L.height)); base.alpha_composite(M,(mx,fy-M.height))
    rays(base,300,-100,(255,250,230),6,50,30); bokeh(base,8,[(255,255,255)],70,150,1500,1900,24,60); vignette(base,90); return base,soft3d
# ===== OPCION 3: papel recortado 2.5D (capas, sombras entre capas, textura) =====
def op3():
    base=vgrad((255,206,140),(244,120,120)).convert('RGBA'); d=ImageDraw.Draw(base)
    d.ellipse((620,330,980,690),fill=(255,244,205,255))
    def hills(col,y,amp,seed,shadow=True):
        random.seed(seed); pts=[(0,H)]; x=0
        while x<=W+60: pts.append((x,y-amp*(0.5+0.5*math.sin(x/170+seed))-random.randint(0,40))); x+=60
        pts.append((W+60,H)); lay=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(lay).polygon(pts,fill=col)
        if shadow:
            sh=Image.new('RGBA',(W,H),(0,0,0,0)); sh.putalpha(ImageChops.offset(lay.split()[3],0,-14).filter(ImageFilter.GaussianBlur(10)).point(lambda v:int(v*0.5))); base.alpha_composite(sh)
        base.alpha_composite(lay)
    hills((236,150,120,255),1100,150,1); hills((190,98,120,255),1300,170,2); hills((120,60,120,255),1500,150,3); hills((64,34,86,255),1680,120,4)
    for i in range(7):
        x=random.randint(60,W-60); y=random.randint(120,520); ImageDraw.Draw(base).polygon([(x,y-22),(x+8,y),(x+30,y+3),(x+8,y+8),(x,y+30),(x-8,y+8),(x-30,y+3),(x-8,y)],fill=(255,248,226,230))
    L=paper(fit(lz,1500),1); M=paper(fit(mr,1330),2); lx=40; mx=560; fy=1840
    base.alpha_composite(M,(mx,fy-M.height)); base.alpha_composite(L,(lx,fy-L.height))
    base=noise_bg(base,9); vignette(base,70); return base,lambda im:paper(im,5)
def strip(post):
    S=Image.new('RGBA',(4*130,2*130),(0,0,0,0))
    for j,w in enumerate(('lazy','mari')):
        for i,h in enumerate(FR[w]):
            hh=post(fit(h,120)); S.alpha_composite(hh,(i*130+(130-hh.width)//2,j*130+4))
    return S
OPS=[('OPCIÓN 1 · 2D CINE NEÓN','Contornos limpios, luz de borde, reflejos y cámara lenta',op1()),('OPCIÓN 2 · 3D SUAVE','Volumen, brillos, profundidad de campo y luz de estudio',op2()),('OPCIÓN 3 · PAPEL RECORTADO','Capas 2.5D, sombras entre capas y textura de papel',op3())]
T=Image.new('RGB',(1680,1360),(14,12,26)); d=ImageDraw.Draw(T)
for i,(t,s_,(im,post)) in enumerate(OPS):
    x=20+i*550; T.paste(im.convert('RGB').resize((520,925),Image.LANCZOS),(x,20)); text(d,(x+260,968),t,30,(255,216,107),'mm'); text(d,(x+260,1002),s_,19,(230,230,240),'mm')
    st=strip(post); bg=Image.new('RGBA',st.size,(30,26,52,255)); bg.alpha_composite(st); T.paste(bg.convert('RGB'),(x,1030))
    text(d,(x+260,1306),'Cuadros: reposo · parpadeo · habla · tristeza',20,(190,190,215),'mm')
T.save('tres_opciones.png'); print('done')
