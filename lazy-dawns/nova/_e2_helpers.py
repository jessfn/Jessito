import functools
def sparkle_layer(t,n,seed,cols,speed=30):
    sp=lay(W,H); d=ImageDraw.Draw(sp); r_=random.Random(seed)
    for i in range(n):
        x=r_.random()*W; y=((t*(speed+(i%7)*9)+r_.random()*2400)%2200)-100; tw=0.5+0.5*math.sin(t*3+i); R=2+3*r_.random()
        d.ellipse((x-R,y-R,x+R,y+R),fill=cols[i%len(cols)]+(int(60+170*tw),))
    return sp.filter(ImageFilter.GaussianBlur(1))
@functools.lru_cache(None)
def apt_static():
    random.seed(11); bg=vgrad((98,78,86),(52,40,50)).convert('RGBA'); d=ImageDraw.Draw(bg)
    # papel/pared con luz suave
    g=lay(W,H); ImageDraw.Draw(g).ellipse((-200,200,900,1300),fill=(255,214,170,60)); bg.alpha_composite(g.filter(ImageFilter.GaussianBlur(120)))
    # ventanal piso-techo derecha con ciudad al atardecer
    wx0,wy0,wx1,wy1=520,120,1060,1340
    sky=vgrad((255,160,96),(70,42,120),wy1-wy0,wx1-wx0).convert('RGBA')
    mid=vgrad((255,120,150),(255,200,120),(wy1-wy0)//2,wx1-wx0).convert('RGBA'); sky.alpha_composite(Image.eval(mid,lambda v:v).point(lambda v:v) if False else Image.new('RGBA',sky.size,(0,0,0,0)))
    bg.paste(sky,(wx0,wy0)); 
    skyline(bg,wy1-80,3,(34,24,56),(255,214,140),160,430,60,120); skyline(bg,wy1,5,(18,12,36),(255,226,150),240,560,70,150)
    bokeh(bg,28,[(255,200,120),(255,150,190),(160,200,255)],14,46,wy0+300,wy1-60,blur=9,op=110)
    d=ImageDraw.Draw(bg)
    for x in (wx0,wx0+(wx1-wx0)//3,wx0+2*(wx1-wx0)//3,wx1): d.rectangle((x-7,wy0-7,x+7,wy1+7),fill=(22,18,28))
    d.rectangle((wx0-7,wy0-7,wx1+7,wy0+7),fill=(22,18,28)); d.rectangle((wx0-7,wy1-7,wx1+7,wy1+7),fill=(22,18,28))
    # cuadros + repisa
    for (x,y,w,h,c) in ((70,300,200,280,(196,96,120)),(300,360,150,200,(240,200,110)),(70,640,380,24,(40,28,34))):
        d.rectangle((x-6,y-6,x+w+6,y+h+6),fill=(30,22,28)); d.rectangle((x,y,x+w,y+h),fill=c)
    d.ellipse((120,350,230,460),fill=(255,230,200)); d.polygon([(90,580),(170,430),(250,580)],fill=(120,60,90))
    # piso madera en perspectiva
    FY=1330; d.rectangle((0,FY,W,H),fill=(86,58,46))
    for i in range(-12,26):
        x=540+(i*120-540)*1.0; d.line((540+(x-540)*0.45,FY,540+(x-540)*1.9,H),fill=(60,40,32),width=3)
    for k in range(1,9):
        y=FY+(H-FY)*(k/9)**1.4; d.line((0,y,W,y),fill=(70,48,38),width=2)
    d.rectangle((0,FY-34,W,FY),fill=(60,48,56)); d.line((0,FY,W,FY),fill=(30,22,30),width=4)
    # reflejo de ventana en piso + alfombra
    fl=lay(W,H); fd=ImageDraw.Draw(fl); fd.polygon([(560,FY),(1040,FY),(1080,1760),(380,1760)],fill=(255,190,130,52)); bg.alpha_composite(fl.filter(ImageFilter.GaussianBlur(30)))
    d=ImageDraw.Draw(bg); d.ellipse((60,1560,1020,1860),fill=(120,70,90)); d.ellipse((120,1590,960,1830),fill=(142,86,108))
    # sofá izquierda al fondo, consola/TV, lámpara y planta
    sc=(76,52,70); d.rounded_rectangle((30,1000,520,1340),50,fill=sc); d.rounded_rectangle((0,1090,110,1350),40,fill=(62,42,58)); d.rounded_rectangle((420,1090,540,1350),40,fill=(62,42,58)); d.rounded_rectangle((70,1180,480,1330),34,fill=(92,64,84))
    d.rounded_rectangle((120,1050,220,1170),26,fill=(220,150,120)); d.rounded_rectangle((300,1060,400,1170),26,fill=(120,170,190))
    d.line((980,1340,980,780),fill=(28,22,30),width=9); d.ellipse((920,700,1040,820),fill=(255,214,150)); 
    d.polygon([(960,1340),(930,1160),(1010,1340)],fill=(34,96,70)); d.polygon([(1010,1340),(1050,1130),(1080,1340)],fill=(44,122,88)); d.rectangle((940,1300,1050,1340),fill=(90,60,50))
    lamp=lay(W,H); ImageDraw.Draw(lamp).ellipse((760,520,1200,980),fill=(255,190,120,110)); bg.alpha_composite(lamp.filter(ImageFilter.GaussianBlur(90)))
    return bg
def apt(t,dim=0,glow=0):
    bg=apt_static().copy(); L=lay(W,H); ld=ImageDraw.Draw(L)
    for i,x0 in enumerate((640,820,980)): ld.polygon([(x0,200),(x0-330,1500),(x0+60,1500)],fill=(255,200,140,22+int(6*math.sin(t+i))))
    bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(30))); bg.alpha_composite(sparkle_layer(t,30,5,[(255,226,170)],8))
    return bg
def prep_c(im,warm):
    im=rim(im,(255,200,130) if warm else (160,190,255),-3,0,4,1.1); im=rim(im,(255,140,190),3,0,4,0.8); im=tint_side(im,(255,170,110),0.16,True); return shade_dark(im,0.25,False)
@functools.lru_cache(maxsize=64)
def spr(k,f): return Image.open(f'../build/e2/spr/{k}_{f:05d}.png').convert('RGBA')
def place(base,k,f,x,sc,warm=True,dy=0):
    im=prep_c(spr(k,f),warm)
    if sc!=1: im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    FLOOR=1880 if k!='g' else 1880; fr=(1566 if k!='g' else 1612)*sc
    base=base.convert('RGBA'); cast_shadow(base,im,int(x-350*sc-40*sc),int(FLOOR+dy),0.9,0.16,150,16); base.alpha_composite(im,(int(x-350*sc),int(FLOOR+dy-fr))); return base
