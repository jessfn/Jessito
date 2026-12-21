import sys, json, math, subprocess, random, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ARGV=sys.argv[:]; sys.argv=['x']
import slate3d, vote_layout6 as VL
sys.argv=ARGV
W,H,FPS=1080,1920,60; FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'
DATA=json.load(open('../audio_e6/lines.json')); BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
TOT=DATA['total']-0.3; TR=json.load(open('../build/e6/tracks.json')); BODY=json.load(open('../build/e6/body.json'))
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def lay(w=W,h=H): return Image.new('RGBA',(w,h),(0,0,0,0))
def blur(im,r): return im.filter(ImageFilter.GaussianBlur(r))
random.seed(7)
T_SL=2.1; CARD0=ST('n6')-0.25
T_DOOR=999; T_APP=-5.0; T_ARR=-4.99; FL0=EN('l2')+0.1; STK=FL0+2.9; PR=ST('y1')-0.5; TCH=EN('l1')
random.seed(11)
S=2
src=open('cafe_test.py').read(); src=src[src.index('COL=['):src.index('def crowd(t)')]
exec(src)
def grad(c1,c2,h=H):
    a=np.linspace(0,1,h)[:,None,None]; return (np.array(c1)*(1-a)+np.array(c2)*a)*np.ones((1,W,1))
# ---------- VIP: fondo estatico en capas ----------
def vip_back():
    im=Image.fromarray(grad((14,12,30),(40,16,56)).astype('uint8')).convert('RGBA'); d=ImageDraw.Draw(im)
    # ventanal con ciudad (derecha)
    d.rectangle([560,200,1060,1180],fill=(10,10,24,255))
    ci=lay(500,980); cd=ImageDraw.Draw(ci); r=random.Random(5)
    for x in range(0,500,46):
        h=r.randint(200,640); cd.rectangle([x,980-h,x+r.randint(36,56),980],fill=(26+r.randint(0,24),22,60+r.randint(0,30),255))
        for wy in range(980-h+20,960,30):
            for wx in range(x+6,x+40,14):
                if r.random()<0.35: cd.rectangle([wx,wy,wx+6,wy+12],fill=(255,220,140,255))
    ci=blur(ci,2.5); im.alpha_composite(ci,(560,200))
    for x in (560,726,892,1058): d.rectangle([x-5,200,x+5,1180],fill=(180,150,90,255))
    d.rectangle([560,200,1060,212],fill=(180,150,90,255)); d.rectangle([560,1170,1060,1182],fill=(180,150,90,255))
    # panel izquierdo con tiras LED
    for x in range(30,520,92):
        d.rectangle([x,260,x+70,1180],fill=(24,18,44,255),outline=(70,50,90,255),width=3)
        d.rectangle([x+30,260,x+38,1180],fill=(255,205,120,255))
    # puertas doradas al centro-izquierda (entrada de Hanna)
    d.rectangle([250,360,450,1180],fill=(60,44,20,255)); d.rectangle([262,372,438,1180],fill=(20,14,30,255)); d.line([350,372,350,1180],fill=(224,180,80,255),width=6)
    d.rectangle([250,360,450,372],fill=(224,180,80,255))
    # techo con lineas doradas
    for i in range(6): d.line([0,40+i*34,W,40+i*34],fill=(224,180,80,90-i*10),width=3)
    return blur(im,1.6)
VBACK=vip_back()
def vip_mid():
    L=lay(); d=ImageDraw.Draw(L)
    # barra con estante iluminado (derecha-media)
    d.rectangle([620,880,1080,1010],fill=(22,14,30,255)); d.rectangle([620,870,1080,884],fill=(224,180,80,255))
    for sh in (560,700):
        d.rectangle([660,sh,1060,sh+10],fill=(224,180,80,255))
        for k in range(9): d.rounded_rectangle([670+k*44,sh-70,670+k*44+26,sh],6,fill=random.choice([(255,150,90,230),(120,210,255,230),(255,90,160,230),(255,220,120,230)]))
    # sofas burdeos con mesa y vela
    for x in (60,420):
        d.rounded_rectangle([x,930,x+260,1020],26,fill=(110,18,48,255)); d.rounded_rectangle([x-10,880,x+270,950],30,fill=(140,26,62,255))
        d.rounded_rectangle([x+60,1000,x+200,1030],8,fill=(30,22,40,255)); d.ellipse([x+120,986,x+140,1002],fill=(255,210,120,255))
    return blur(L,1.3)
VMID=vip_mid()
def floor_layer():
    L=lay(); d=ImageDraw.Draw(L); FY=1060
    d.rectangle([0,FY,W,H],fill=(10,8,20,255))
    for i in range(14):
        x=-1200+i*220; d.line([(x+540,FY),(x*1.9+540,H)],fill=(224,180,80,50),width=3)
    for k in range(9):
        y=FY+(H-FY)*(k/9)**1.5; d.line([(0,y),(W,y)],fill=(224,180,80,40),width=2)
    return L
VFLOOR=floor_layer()
pl=Image.new('RGBA',(W,H),(0,0,0,0)); pd=ImageDraw.Draw(pl)
for k in range(8): pd.ellipse([W-140-k*10,1500-k*70,W+80-k*10,1570-k*70],fill=(30,100+k*7,70,255))
pd.ellipse([W-180,1700,W+120,2000],fill=(30,26,40,255)); PLANT=blur(pl,11)
bok=Image.new('RGBA',(W,H),(0,0,0,0)); bd=ImageDraw.Draw(bok)
for _ in range(26):
    x=random.randint(0,W);y=random.randint(0,900);r=random.randint(14,46);bd.ellipse([x-r,y-r,x+r,y+r],fill=random.choice([(255,200,110,50),(255,90,170,40),(110,200,255,40)]))
BOK=blur(bok,5)
vpeople=[]
for i,x in enumerate((110,200,480,570)): vpeople.append(dict(kind='sit',x=x,y=960,c=COL[(i*3)%8],ph=i*1.7,s=0.75))
for i in range(5): vpeople.append(dict(kind='walk',x=random.randint(0,W),y=1020,c=COL[(i+2)%8],ph=random.random()*6,v=random.choice([-1,1])*random.uniform(30,60),s=0.7))
def vcrowd(t,pulse):
    R0,R1=640,1160; L_=Image.new('RGBA',(W*S,(R1-R0)*S),(0,0,0,0)); d=ImageDraw.Draw(L_)
    for p in sorted(vpeople,key=lambda q:q['y']):
        q=dict(p); q['y']=p['y']-R0; draw_person(d,q,t*(1+0.8*pulse))
    L_=blur(L_.resize((W,R1-R0),Image.LANCZOS),1.3); out=lay(); out.alpha_composite(L_,(0,R0)); return out
def aff(im,dx): return im.transform((W,H),Image.AFFINE,(1,0,dx,0,1,0))
def spr(key): return Image.open(f'../build/e6/spr/{key}.png').convert('RGBA')
def put_char(base,k,f,x,sc,feet,refl=True):
    im=spr(TR[min(f,len(TR)-1)][k]); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    a=np.array(im).astype(np.float32); a[...,0]*=1.02; a[...,2]*=1.05; im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    fr=1566*sc; ox,oy=int(x-350*sc),int(feet-fr)
    if refl:
        rf=im.transpose(Image.FLIP_TOP_BOTTOM); ar=np.array(rf); g=np.clip(np.linspace(0.30,0,ar.shape[0])*(np.arange(ar.shape[0])<int(380*sc)),0,1)[:,None]; ar[...,3]=(ar[...,3]*g).astype(np.uint8)
        base.alpha_composite(blur(Image.fromarray(ar),2),(ox,int(feet-8)))
    base.alpha_composite(im,(ox,oy)); return base
def vip_extra():
    L=lay(); d=ImageDraw.Draw(L)
    for x in (200,540,880):
        d.line([x,40,x,200],fill=(224,180,80,255),width=4); d.polygon([(x-60,260),(x+60,260),(x+30,200),(x-30,200)],fill=(224,180,80,255)); d.ellipse([x-26,246,x+26,290],fill=(255,236,190,255))
    g=lay(); gd=ImageDraw.Draw(g)
    for x in (200,540,880): gd.ellipse([x-150,200,x+150,420],fill=(255,210,130,70))
    L.alpha_composite(blur(g,30))
    d=ImageDraw.Draw(L); d.ellipse([60,1120,1020,1330],fill=(70,16,40,255),outline=(224,180,80,255),width=5); d.ellipse([160,1150,920,1300],outline=(224,180,80,160),width=3)
    return L
VEXTRA=vip_extra()
def vip(t,f):
    sway=math.sin(t*0.8)*8; beat=0.5; ph=(t%beat)/beat; pulse=math.exp(-ph*3)
    im=Image.new('RGBA',(W,H),(0,0,0,255)); im.alpha_composite(aff(VBACK,sway*0.4))
    # luz de puerta
    op=ease((t-T_DOOR)/0.5) if t>=T_DOOR else 0
    if op>0:
        gl=lay(); ImageDraw.Draw(gl).rectangle([262,372,438,1180],fill=(255,236,190,int(230*op))); im.alpha_composite(aff(gl,sway*0.4)); g2=lay(); ImageDraw.Draw(g2).polygon([(262,1180),(438,1180),(700,1500),(0,1500)],fill=(255,226,160,int(60*op))); im.alpha_composite(blur(g2,24))
    im.alpha_composite(aff(VEXTRA,sway*0.5)); im.alpha_composite(aff(VMID,sway*0.7)); im.alpha_composite(aff(VFLOOR,sway*0.9))
    # haces de luz de colores
    sp=lay(); sd=ImageDraw.Draw(sp)
    for i,c in enumerate([(255,60,180),(70,220,255),(255,220,120)]):
        x0=180+i*360; ang=math.sin(t*1.1+i*1.7)*0.3; sd.polygon([(x0,60),(x0-90+ang*900,1300),(x0+90+ang*900,1300)],fill=c+(22+int(14*pulse),))
    im.alpha_composite(blur(sp,24)); im.alpha_composite(BOK)
    # personajes
    xs={'l':420,'m':590,'w':760,'x':930}
    for k in 'lmwx':
        bob=math.sin(t*2.2+xs[k])*2; dxb,brb=BODY[min(f,len(BODY)-1)][k]; im=put_char(im,k,f,xs[k]+sway*1.4+dxb,0.66*brb,1600+bob)
    if t>=T_APP:
        u=ease((t-T_APP)/(T_ARR-T_APP)); x=350+(170-350)*u; feet=1180+(1620-1180)*u; sc=0.34+(0.74-0.34)*u
        dxa,bra=BODY[min(f,len(BODY)-1)]['a']; im=put_char(im,'a',f,x+sway*1.4+dxa,sc*bra,feet+abs(math.sin(t*6))*(8*(1-u) if u<1 else 0))
    im.alpha_composite(aff(PLANT,sway*2.6))
    a=np.array(im.convert('RGB')).astype(np.float32); yy,xx=np.mgrid[0:H,0:W]
    v=1-0.5*(((xx-W/2)/(W/2))**2*.55+((yy-H*.45)/(H/2))**2*.5); a*=np.clip(v,0,1)[...,None]
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
# ============ subtitulos ============
WHO={'K':('LAZY',(255,200,90)),'M':('MARI',(80,220,255)),'Y':('WILL',(120,255,170)),'HA':('HANNA',(255,90,110)),'X':('DUSTIN',(255,160,110)),'D':('HOMBRE DE NEGRO',(190,190,205)),'N':('NARRADORA',(255,200,80))}
FN=ImageFont.truetype(FONT,28); FS=ImageFont.truetype(FONT,44)
def words_at(t):
    for L in DATA['lines']:
        if L['start']-0.05<=t<=L['end']+0.25 and L['words']:
            ws=L['words']; cur=None
            for c in [ws[i:i+4] for i in range(0,len(ws),4)]:
                if t>=c[0][1]-0.05: cur=c
            return cur
    return None
def speaker(t):
    for L in DATA['lines']:
        if L['start']-0.02<=t<=L['end']+0.25: return L
def subbox(base,t,L):
    nm,col=WHO[L['who']]; ch=words_at(t)
    if not ch: return base
    k=min(ease((t-L['start'])/0.2),1) if t<L['start']+0.3 else 1
    if t>L['end']: k=max(0,1-(t-L['end'])/0.25)
    if k<=0: return base
    d0=ImageDraw.Draw(base); txt=' '.join(w[0] for w in ch); F=FS
    while d0.textlength(txt,font=F)>700: F=ImageFont.truetype(FONT,F.size-3)
    bw=int(d0.textlength(txt,font=F))+80; yo=int((1-k)*26); box=(540-bw//2,1500+yo,540+bw//2,1608+yo)
    m=Image.new('L',base.size,0); ImageDraw.Draw(m).rounded_rectangle(box,26,fill=int(255*k))
    base.paste(base.filter(ImageFilter.GaussianBlur(14)),(0,0),m)
    g=lay(); ImageDraw.Draw(g).rounded_rectangle(box,26,outline=col+(int(255*k),),width=6); base.alpha_composite(blur(g,8))
    base.alpha_composite(Image.composite(Image.new('RGBA',base.size,(14,8,34,int(175*k))),Image.new('RGBA',base.size,(0,0,0,0)),m))
    d=ImageDraw.Draw(base); d.rounded_rectangle(box,26,outline=col+(int(255*k),),width=4)
    tw=int(d.textlength(nm,font=FN))+48; tab=(box[0]+28,box[1]-44,box[0]+28+tw,box[1]+3); d.rounded_rectangle(tab,16,fill=col+(int(255*k),)); d.text(((tab[0]+tab[2])/2,tab[1]+24),nm,font=FN,fill=(14,8,34),anchor='mm')
    x=540-d0.textlength(txt,font=F)/2
    for w in ch:
        on=w[1]-0.03<=t<=w[2]+0.1; d.text((x,(box[1]+box[3])/2+4),w[0],font=F,fill=(110,240,255) if on else (255,255,255),anchor='lm'); x+=d.textlength(w[0]+' ',font=F)
    return base

# ============ FLASHBACKS ============
def fx_flash_look(img,t,f):
    a=np.asarray(img.convert('RGB')).astype(np.float32); g=a.mean(2,keepdims=True)
    sep=np.array([1.08,0.96,0.78])[None,None,:]*g
    a=a*0.25+sep*0.75; a=(a-128)*1.12+128+ (4*math.sin(t*23)+3*math.sin(t*7.3))
    yy,xx=np.mgrid[0:H,0:W]; v=1-0.62*(((xx-W/2)/(W/2))**2*.6+((yy-H*.5)/(H/2))**2*.55); a*=np.clip(v,0.15,1)[...,None]
    rs=np.random.RandomState(f); a+=rs.normal(0,13,(H,W,1))
    if rs.rand()<0.2:
        y0=rs.randint(0,H-60); hh=rs.randint(4,40); a[y0:y0+hh]=np.roll(a[y0:y0+hh],rs.randint(-30,30),axis=1)
    a[::4]*=0.94
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
def stars(seed,n,ymax):
    L=lay(); d=ImageDraw.Draw(L); r=random.Random(seed)
    for _ in range(n):
        x=r.randint(0,W); y=r.randint(0,ymax); b=r.randint(120,255); d.ellipse([x-1,y-1,x+1,y+1],fill=(b,b,255,b))
    return L
def skyline(seed,y0,col,hmin,hmax,lit=0.25):
    L=lay(); d=ImageDraw.Draw(L); r=random.Random(seed); x=-20
    while x<W:
        w=r.randint(70,150); h=r.randint(hmin,hmax); d.rectangle([x,y0-h,x+w,y0+400],fill=col)
        for wy in range(y0-h+16,y0-6,26):
            for wx in range(x+8,x+w-10,18):
                if r.random()<lit: d.rectangle([wx,wy,wx+8,wy+12],fill=(255,214,130,230))
        x+=w+r.randint(0,10)
    return L
def night_sky():
    im=Image.fromarray(grad((4,6,20),(40,28,64)).astype('uint8')).convert('RGBA'); im.alpha_composite(stars(3,260,900)); return im
SKY=night_sky(); SK1=blur(skyline(1,1250,(22,20,44,255),200,520),2.0); SK2=skyline(2,1360,(12,10,26,255),160,420,0.2)
def sil(d,x,y,s,col,ph,t,dance=1.0):
    b=math.sin(t*5+ph)*4*dance; sw=math.sin(t*3.3+ph)*0.25*dance
    d.ellipse([x-9*s,y-84*s+b,x+9*s,y-66*s+b],fill=col)
    d.polygon([(x-14*s,y-64*s+b),(x+14*s,y-64*s+b),(x+11*s,y-26*s),(x-11*s,y-26*s)],fill=col)
    d.line([x-12*s,y-60*s+b,x-26*s,y-36*s+b+sw*30*s],fill=col,width=int(6*s)); d.line([x+12*s,y-60*s+b,x+26*s,y-48*s+b-sw*40*s],fill=col,width=int(6*s))
    d.line([x-6*s,y-28*s,x-8*s,y],fill=col,width=int(7*s)); d.line([x+6*s,y-28*s,x+8*s,y],fill=col,width=int(7*s))
def radial(r,col,al):
    yy,xx=np.mgrid[-r:r,-r:r]; d=np.sqrt(xx**2+yy**2)/r; k=np.clip(1-d,0,1)**2
    a=np.zeros((2*r,2*r,4),np.uint8); a[...,0],a[...,1],a[...,2]=col; a[...,3]=(k*al).astype(np.uint8); return Image.fromarray(a)
def roof_scene(t,zoom_to=None):
    im=SKY.copy(); im.alpha_composite(SK1); im.alpha_composite(SK2)
    d=ImageDraw.Draw(im); RY=1420
    im.alpha_composite(radial(520,(255,150,80),150),(540-520,RY-640))
    d=ImageDraw.Draw(im)
    d.rectangle([0,RY,W,RY+120],fill=(34,26,44,255)); d.rectangle([0,RY,W,RY+10],fill=(150,120,96,255))
    d.rectangle([0,RY-30,W,RY-22],fill=(70,56,70,255))
    for x in range(0,W,60): d.rectangle([x,RY-30,x+6,RY],fill=(70,56,70,255))
    gl=lay(); gd=ImageDraw.Draw(gl)
    for k in range(22):
        x=k*50; y=RY-560+math.sin(k/21*math.pi)*70; gd.ellipse([x-10,y-10,x+10,y+10],fill=(255,222,140,255))
    gd.line([(k*50,RY-560+math.sin(k/21*math.pi)*70) for k in range(22)],fill=(60,50,50,255),width=3)
    im.alpha_composite(blur(gl,12)); im.alpha_composite(gl)
    pl=lay(); pd=ImageDraw.Draw(pl); r=random.Random(9)
    for i in range(14):
        x=40+i*76+r.randint(-14,14); sil(pd,x,RY+6,1.9+0.25*r.random(),(18,12,24,255),i*1.3,t)
    im.alpha_composite(pl)
    gp=lay(); gd=ImageDraw.Draw(gp)
    for i,x in enumerate((420,500,590,670)): sil(gd,x,RY+60,2.7,(70,52,66,255),i*0.9,t,0.4)
    hl=lay(); im.alpha_composite(radial(300,(255,210,150),120),(540-300,RY-260)); im.alpha_composite(gp)
    bk=lay(); bd=ImageDraw.Draw(bk); r=random.Random(4)
    for _ in range(14):
        x=r.randint(0,W); y=r.randint(1000,1700); rr=r.randint(14,40); bd.ellipse([x-rr,y-rr,x+rr,y+rr],fill=(255,200,120,35))
    im.alpha_composite(blur(bk,6)); return im

LZT=Image.open('../build/e5/lazy_tied.png').convert('RGBA')
def rain(t,f,n=170):
    L=lay(); d=ImageDraw.Draw(L); r=random.Random(f%7)
    for _ in range(n):
        x=r.randint(-100,W); y=r.randint(-100,H); l=r.randint(50,110); d.line([x,y,x-14,y+l],fill=(190,210,255,120),width=2)
    return L
def tied_scene(t,f):
    im=Image.fromarray(grad((6,8,18),(24,26,44)).astype('uint8')).convert('RGBA'); im.alpha_composite(stars(8,40,500))
    im.alpha_composite(blur(skyline(5,1200,(14,14,30,255),240,560,0.15),2))
    d=ImageDraw.Draw(im); FY=1560
    d.rectangle([0,FY,W,H],fill=(18,20,32,255)); d.rectangle([0,FY-10,W,FY+16],fill=(110,120,140,255))
    for k in range(7): d.rectangle([k*180,FY+30+k%3*8,k*180+120,FY+36+k%3*8],fill=(60,70,100,160))
    # silueta oscura detras (el captor), cara oculta
    sh=lay(); sd=ImageDraw.Draw(sh); sil(sd,830,FY,3.6,(8,6,12,255),0,t,0.2); im.alpha_composite(blur(sh,2))
    # Lazy atada en el borde
    sc=0.86; l=LZT.resize((int(LZT.width*sc),int(LZT.height*sc)),Image.LANCZOS); ox,oy=330,int(FY+14-1566*sc)
    sway=math.sin(t*1.7)*3; im.alpha_composite(l,(ox+int(sway),oy))
    d=ImageDraw.Draw(im); cxm=ox+int(350*sc)+int(sway)
    for yy in (0.46,0.50,0.54):  # cuerdas cruzando el torso
        y=oy+int(1566*sc*yy); d.line([cxm-120,y,cxm+120,y+10],fill=(150,110,60,255),width=12); d.line([cxm-120,y,cxm+120,y+10],fill=(90,64,34,255),width=4)
    d.line([cxm+100,oy+int(1566*sc*0.5),870,FY-20],fill=(150,110,60,255),width=8)
    im.alpha_composite(rain(t,f)); im.alpha_composite(rain(t*1.3,f+3,90))
    if (t*1.1)%3.2<0.12: im=white(im,0.5)
    return im
def lab_bg():
    im=Image.fromarray(grad((30,22,26),(14,10,16)).astype('uint8')).convert('RGBA'); d=ImageDraw.Draw(im); r=random.Random(21)
    for y in range(0,1500,60):
        for x in range((y//60%2)*40,W,80): d.rectangle([x,y,x+78,y+58],outline=(52,38,40,255),width=2)
    # ventana derecha con la azotea a lo lejos
    d.rectangle([690,300,1040,1000],fill=(8,8,22,255)); wi=roof_scene(0).resize((350,700)); im.paste(wi.convert('RGB'),(690,300)); 
    for x in (690,865,1040): d.rectangle([x-6,300,x+6,1000],fill=(70,56,50,255))
    d.rectangle([690,300,1040,312],fill=(70,56,50,255)); d.rectangle([690,990,1040,1004],fill=(70,56,50,255))
    # estantes con frascos
    for sy in (420,640):
        d.rectangle([40,sy,640,sy+14],fill=(86,64,50,255))
        for k in range(10): d.rounded_rectangle([60+k*58,sy-70,60+k*58+34,sy],6,fill=r.choice([(120,200,170,200),(200,120,160,200),(220,190,110,200),(110,140,220,200)]))
    # mesa
    d.rectangle([60,1500,1020,1560],fill=(70,48,38,255)); d.rectangle([90,1560,130,1920],fill=(52,36,30,255)); d.rectangle([950,1560,990,1920],fill=(52,36,30,255))
    # maniqui con el vestido negro y dorado
    d.rectangle([640,1250,656,1500],fill=(80,70,70,255)); d.polygon([(560,780),(740,780),(716,1000),(780,1360),(520,1360),(584,1000)],fill=(18,14,20,255),outline=(224,180,80,255))
    d.line([(600,800),(700,800)],fill=(224,180,80,255),width=6); d.line([(584,1000),(716,1000)],fill=(224,180,80,255),width=5)
    d.ellipse([618,720,682,790],fill=(60,50,50,255))
    # soporte del cristal
    d.rectangle([870,1400,990,1500],fill=(50,40,50,255)); d.rectangle([910,1330,950,1400],fill=(70,56,70,255))
    return im
LAB=lab_bg()
def crystal(im,I,t):
    cx,cy=930,1290; g=lay(); d=ImageDraw.Draw(g); c=(120+int(100*I),60,255) if I<0.7 else (200,230,255)
    pu=0.7+0.3*math.sin(t*(6+14*I))
    rr=int(40+100*I*pu); d.ellipse([cx-rr*2,cy-rr*2,cx+rr*2,cy+rr*2],fill=c+(int(70+120*I),)); im.alpha_composite(blur(g,40))
    d=ImageDraw.Draw(im); d.polygon([(cx,cy-70),(cx+30,cy-10),(cx+12,cy+36),(cx-12,cy+36),(cx-30,cy-10)],fill=(190,160,255,255),outline=(255,255,255,255))
    d.polygon([(cx,cy-70),(cx+8,cy-10),(cx,cy+36),(cx-8,cy-10)],fill=(255,255,255,200))
    if I>0.3:
        rays=lay(); rd=ImageDraw.Draw(rays); r=random.Random(int(t*30))
        for _ in range(int(6+14*I)):
            a=r.random()*6.28; l=60+r.random()*260*I; rd.line([cx,cy,cx+math.cos(a)*l,cy+math.sin(a)*l],fill=(220,210,255,200),width=3)
        im.alpha_composite(blur(rays,2))
    return im
def lab_scene(t,f,I):
    im=LAB.copy(); im=crystal(im,I,t)
    # luz del cristal sobre la sala
    lg=lay(); ImageDraw.Draw(lg).rectangle([0,0,W,H],fill=(150,110,255,int(70*I))); im.alpha_composite(lg)
    im=put_char(im,'a',f,330,0.8,1580,refl=False)
    return im
RAYC=[(255,80,80),(80,200,255),(110,255,140),(255,225,90),(200,110,255)]
RAYA=[-155,-110,-62,-20,200]  # el ultimo cae hacia la azotea
def sky_scene(t):
    im=SKY.copy(); im.alpha_composite(SK1); im.alpha_composite(SK2)
    t0=ST('n2')-0.05; u=ease((t-t0)/1.4); cx,cy=540,640
    if u>0:
        g=lay(); d=ImageDraw.Draw(g)
        pass
        # silueta de luz con brazos abiertos
        S_=u
        d.ellipse([cx-34*S_,cy-250*S_,cx+34*S_,cy-180*S_],fill=(255,255,255,255))
        d.polygon([(cx-60*S_,cy-170*S_),(cx+60*S_,cy-170*S_),(cx+40*S_,cy+60*S_),(cx-40*S_,cy+60*S_)],fill=(255,255,255,255))
        d.line([cx-60*S_,cy-150*S_,cx-230*S_,cy-110*S_],fill=(255,255,255,255),width=int(26*S_)); d.line([cx+60*S_,cy-150*S_,cx+230*S_,cy-110*S_],fill=(255,255,255,255),width=int(26*S_))
        d.line([cx-20*S_,cy+50*S_,cx-60*S_,cy+250*S_],fill=(255,255,255,255),width=int(30*S_)); d.line([cx+20*S_,cy+50*S_,cx+60*S_,cy+250*S_],fill=(255,255,255,255),width=int(30*S_))
        rr=max(10,int(560*u)); im.alpha_composite(radial(rr,(170,205,255),int(200*u)),(cx-rr,cy-rr)); im.alpha_composite(blur(g,22)); im.alpha_composite(blur(g,5))
    tr=ST('n2')+3.4
    if t>tr:
        rl=lay(); d=ImageDraw.Draw(rl)
        for i,(c,a) in enumerate(zip(RAYC,RAYA)):
            uu=min(1,(t-tr)/3.6)**0.9; ang=math.radians(a); L_=1500*uu; L0=1500*max(0,uu-0.18)
            x0,y0=cx+math.cos(ang)*L0*(1.0 if i<4 else 0.55),cy+math.sin(ang)*L0*(1.0 if i<4 else 0.55)
            x1,y1=cx+math.cos(ang)*L_*(1.0 if i<4 else 0.55),cy+math.sin(ang)*L_*(1.0 if i<4 else 0.55)
            if i==4: y1=cy+(H-cy)*0.6*uu; x1=cx-120*uu; y0=cy+(H-cy)*0.6*max(0,uu-0.2); x0=cx-120*max(0,uu-0.2)
            d.line([x0,y0,x1,y1],fill=c+(255,),width=14); d.ellipse([x1-16,y1-16,x1+16,y1+16],fill=(255,255,255,255))
        im.alpha_composite(blur(rl,14)); im.alpha_composite(blur(rl,3))
    return im
def fall_scene(t,f):
    im=roof_scene(t); T0=ST('h3')+0.3; T1=ST('h3')+1.8
    if T0<t<T1+0.2:
        u=min(1,(t-T0)/(T1-T0)); tx,ty=545,1330; x=tx-300*(1-u); y=ty-1180*(1-u)
        rl=lay(); d=ImageDraw.Draw(rl); d.line([x+300*0.2*(1-u)+60,y-300*0.9,x,y],fill=(255,240,200,255),width=16); d.ellipse([x-20,y-20,x+20,y+20],fill=(255,255,255,255))
        im.alpha_composite(blur(rl,14)); im.alpha_composite(blur(rl,3))
    return im
def white(im,k):
    k=max(0,min(1,k)); return Image.blend(im.convert('RGB'),Image.new('RGB',(W,H),(255,255,255)),k).convert('RGBA')
def strike(im,t):
    T1=STK-0.45
    if t<T1 or t>STK+1.2: return im
    u=min(1,(t-T1)/0.45); x1,y1=330,950; x0=x1+260*(1-u); y0=y1-1100*(1-u)
    rl=lay(); d=ImageDraw.Draw(rl); d.line([x0+110*u,y0-420*u,x0,y0],fill=(190,100,255,255),width=22); d.ellipse([x0-22,y0-22,x0+22,y0+22],fill=(255,255,255,255))
    im=im.copy(); im.alpha_composite(blur(rl,16)); im.alpha_composite(blur(rl,3)); return im
def flash_scene(t,f):
    k=min(max(int((t-FL0)*60)+1,1),372); im=Image.open(f'../build/e5/orig/{k:04d}.png').convert('RGBA'); z,cx,cy=1.0,540,960
    im=strike(im,t)
    if t>=STK:
        v=ease((t-STK)/0.2) if t<STK+0.2 else 1-min(1,(t-STK-0.2)/0.9)*0.0
        im=white(im,1.0 if t<STK+0.9 else max(0,1-(t-STK-0.9)/0.5)); 
        if t>=STK+0.15 and t<STK+0.9: im=Image.blend(im.convert('RGB'),Image.new('RGB',(W,H),(200,150,255)),0.35).convert('RGBA')
    return im,z,cx,cy
# ============ camara ============
def CK():
    return [(0,1,540,960),(T_SL,1.0,540,960),(ST('n0')+2.5,1.3,330,960),(ST('h00'),1.3,330,960),(ST('m00'),1.3,600,1000),(ST('h01'),1.35,330,960),(ST('h0'),1.35,330,960),(ST('x0'),1.35,930,1000),(ST('n1'),1.15,640,1000),(ST('x00'),1.35,930,1000),(ST('y0'),1.35,760,1000),(ST('y00'),1.35,760,1000),(ST('h02'),1.35,330,960),(ST('m0'),1.35,600,1000),(ST('h1'),1.4,330,960),(ST('m1'),1.35,600,1000),(ST('h03'),1.4,330,960),(ST('h2'),1.4,330,960),(ST('l0'),1.35,430,1000),(ST('l1'),1.5,430,960),(ST('n5'),1.2,540,1000),(ST('m2'),1.3,600,1000),(ST('x1'),1.35,930,1000),(ST('l2'),1.6,430,940),(FL0,1.0,540,960),(PR,1.0,540,960),(ST('y1'),1.35,760,1000),(ST('h4'),1.4,330,960),(ST('l3'),1.5,430,960),(ST('x2'),1.35,930,1000),(ST('h5'),1.4,330,960),(ST('l4'),1.5,430,960),(ST('h6'),1.4,330,960),(ST('n55'),1.1,540,960),(CARD0,1.0,540,960)]
CAMK=CK()
def cam(t):
    ks=CAMK
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            u=ease((t-a[0])/max(1e-6,(b[0]-a[0])*0.8)); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:]
def sphere(im,t):
    T0=ST('h0')-0.2
    if t<T0 or t>PR: return im
    cx,cy=330,1290; fl=0.4
    if t>=ST('l1')-0.3:
        sway=math.sin(t*0.8)*8; bob=math.sin(t*2.2+420)*2; hx=420+sway*1.4+BODY[min(int(t*60),len(BODY)-1)]['l'][0]-191*0.66; hy=1600+bob-1566*0.66+618*0.66+30
        u=ease((t-(ST('l1')-0.3))/0.45); cx=330+(hx-330)*u; cy=1290+(hy-1290)*u
        if t>PR-0.01: pass
    for a_,b_ in ((ST('n1'),EN('n1')),(ST('n2'),EN('n2')),(ST('n3'),EN('n3')),(ST('n36'),EN('n36'))): pass
    col=(150,200,255); k=0.35+0.1*math.sin(t*3)
    if ST('n3')+1.0<t<ST('n3')+2.4: k=0.5+0.5*abs(math.sin(t*22))
    if ST('n36')<t<EN('n36'): k=0.25+0.12*abs(math.sin(t*14))*(1 if t>ST('n36')+3 else 0)
    if t>=TCH:
        u=ease((t-TCH)/1.2); k=0.5+1.5*u; col=(185,100,255)
    g=lay(); d=ImageDraw.Draw(g); R=int(110+240*max(0,k-0.5))
    d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=col+(int(min(230,150*k)),)); im.alpha_composite(blur(g,34))
    d=ImageDraw.Draw(im); r=40+int(14*max(0,k-0.5)); d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=tuple(int(c*0.5+127) for c in col)+(255,),outline=(255,255,255,255),width=4); d.ellipse([cx-r//2,cy-r*2//3,cx-r//8,cy-r//5],fill=(255,255,255,230))
    if t>=TCH:
        u=ease((t-TCH)/1.2); pu=0.75+0.25*math.sin(t*9)
        ov=Image.new('RGBA',(W,H),(150,60,255,int(95*u*pu))); im.alpha_composite(ov)
    return im
def frame(f):
    t=f/FPS; inflash=FL0<=t<PR
    if t<T_SL:
        s=slate3d.frame(t*2.2,6,'La esfera').resize((W,H),Image.LANCZOS).convert('RGBA'); base=Image.new('RGBA',(W,H),(0,0,0,255)); base.paste(s,(0,-70)); z,cx,cy=1,540,960
    elif t>=CARD0+0.3: base=Image.new('RGBA',(W,H),(0,0,0,255)); z,cx,cy=1,540,960
    elif inflash:
        base,z,cx,cy=flash_scene(t,f); base=fx_flash_look(base,t,f)
        if int(t*2)%2==0: ImageDraw.Draw(base).ellipse([70,86,100,116],fill=(230,40,40,255))
        ImageDraw.Draw(base).text((120,100),'REC',font=FN,fill=(235,235,235,255),anchor='lm')
        if t<FL0+0.25: base=white(base,1-(t-FL0)/0.25)
        if t>PR-0.25: base=white(base,(t-(PR-0.25))/0.25)
    else:
        base=sphere(vip(t,f),t); z,cx,cy=cam(t)
        if t>=CARD0-0.01: z,cx,cy=1,540,960
        if FL0-0.3<=t<FL0: base=white(base,(t-(FL0-0.3))/0.3)
        if PR<=t<PR+0.3: base=white(base,1-(t-PR)/0.3)
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    if z!=1.0 or cx!=540 or cy!=960: base=base.convert('RGB').transform((W,H),Image.AFFINE,(1/z,0,cx-540/z,0,1/z,cy-960/z),Image.BICUBIC).convert('RGBA')
    if T_SL<=t<CARD0:
        fl=max(0,1-(t-T_SL)/0.25) if T_SL<=t<T_SL+0.25 else 0
        if fl>0: base=Image.blend(base.convert('RGB'),Image.new('RGB',(W,H),(255,255,255)),0.5*fl).convert('RGBA')
        L=speaker(t)
        if L: base=subbox(base.convert('RGBA'),t,L)
    if t>=CARD0:
        u=ease((t-CARD0)/0.25); base=Image.blend(base.convert('RGB'),VL.vote2(t-CARD0,2,VL.Q,VL.A_,VL.B_,VL.CT,0.0)[0],u).convert('RGBA')
    base=base.convert('RGB')
    if t<0.15: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.15))
    if t>TOT-0.4: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.4))/0.4))
    n=np.random.RandomState(f).normal(0,6,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
_ws=BY['n6']['words']
def _wt(*ks):
    for w in _ws:
        if w[0].strip(',.¿?').lower() in ks and w[1]>ST('n6')+0.3: return w[1]-CARD0
    return 0.5
VL.TON=dict(q=[0.15,0.6,1.2],A=_wt('queda'),B=_wt('va'),c=[_wt('comenta'),_wt('comparte'),_wt('sígueme')])
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
