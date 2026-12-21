import sys, json, math, subprocess, random, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ARGV=sys.argv[:]; sys.argv=['x']
import slate3d, vote_layout4 as VL
sys.argv=ARGV
W,H,FPS=1080,1920,60; FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'
DATA=json.load(open('../audio_e4/lines.json')); BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
TOT=DATA['total']-0.3; TR=json.load(open('../build/e4/tracks.json'))
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def lay(w=W,h=H): return Image.new('RGBA',(w,h),(0,0,0,0))
def blur(im,r): return im.filter(ImageFilter.GaussianBlur(r))
random.seed(7)
T_SL=2.1; CARD0=ST('n3')-0.25
T_DOOR=ST('n1')+0.5; T_APP=ST('n1')+1.2; T_ARR=ST('h0')-0.2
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
def spr(key): return Image.open(f'../build/e4/spr/{key}.png').convert('RGBA')
def put_char(base,k,f,x,sc,feet,refl=True):
    im=spr(TR[min(f,len(TR)-1)][k]); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    a=np.array(im).astype(np.float32); a[...,0]*=1.02; a[...,2]*=1.05; im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    fr=1566*sc; ox,oy=int(x-350*sc),int(feet-fr)
    if refl:
        rf=im.transpose(Image.FLIP_TOP_BOTTOM); ar=np.array(rf); g=np.clip(np.linspace(0.30,0,ar.shape[0])*(np.arange(ar.shape[0])<int(380*sc)),0,1)[:,None]; ar[...,3]=(ar[...,3]*g).astype(np.uint8)
        base.alpha_composite(blur(Image.fromarray(ar),2),(ox,int(feet-8)))
    base.alpha_composite(im,(ox,oy)); return base
def vip(t,f):
    sway=math.sin(t*0.8)*8; beat=0.5; ph=(t%beat)/beat; pulse=math.exp(-ph*3)
    im=Image.new('RGBA',(W,H),(0,0,0,255)); im.alpha_composite(aff(VBACK,sway*0.4))
    # luz de puerta
    op=ease((t-T_DOOR)/0.5) if t>=T_DOOR else 0
    if op>0:
        gl=lay(); ImageDraw.Draw(gl).rectangle([262,372,438,1180],fill=(255,236,190,int(230*op))); im.alpha_composite(aff(gl,sway*0.4)); g2=lay(); ImageDraw.Draw(g2).polygon([(262,1180),(438,1180),(700,1500),(0,1500)],fill=(255,226,160,int(60*op))); im.alpha_composite(blur(g2,24))
    im.alpha_composite(aff(VMID,sway*0.7)); im.alpha_composite(aff(vcrowd(t,pulse),sway*0.9)); im.alpha_composite(aff(VFLOOR,sway*0.9))
    # haces de luz de colores
    sp=lay(); sd=ImageDraw.Draw(sp)
    for i,c in enumerate([(255,60,180),(70,220,255),(255,220,120)]):
        x0=180+i*360; ang=math.sin(t*1.1+i*1.7)*0.3; sd.polygon([(x0,60),(x0-90+ang*900,1300),(x0+90+ang*900,1300)],fill=c+(22+int(14*pulse),))
    im.alpha_composite(blur(sp,24)); im.alpha_composite(BOK)
    # personajes
    xs={'l':420,'m':590,'w':760,'x':930}
    for k in 'lmwx':
        bob=math.sin(t*2.2+xs[k])*2; im=put_char(im,k,f,xs[k]+sway*1.4,0.66,1600+bob)
    if t>=T_APP:
        u=ease((t-T_APP)/(T_ARR-T_APP)); x=350+(170-350)*u; feet=1180+(1620-1180)*u; sc=0.34+(0.74-0.34)*u
        im=put_char(im,'a',f,x+sway*1.4,sc,feet+abs(math.sin(t*6))*(8*(1-u) if u<1 else 0))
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
# ============ camara ============
def CK():
    return [(0,1,540,960),(T_SL,1.0,540,960),(ST('m0')-0.2,1.25,600,1000),(ST('x0'),1.3,840,1000),(ST('w0'),1.3,760,1000),(ST('n1'),1.0,540,960),(T_APP,1.15,400,860),(T_ARR,1.3,330,960),(ST('l0'),1.3,520,1000),(ST('h1'),1.35,330,960),(ST('n2'),1.1,540,960),(ST('h2'),1.35,330,960),(ST('w1'),1.35,780,1000),(ST('h3'),1.4,330,960),(ST('l1'),1.35,520,1000),(ST('h4'),1.4,330,960),(ST('m1'),1.35,640,1000),(ST('h5'),1.4,330,960),(ST('w2'),1.35,780,1000),(ST('h6'),1.4,330,960),(CARD0,1.0,540,960)]
CAMK=CK()
def cam(t):
    ks=CAMK
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            u=ease((t-a[0])/max(1e-6,(b[0]-a[0])*0.8)); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:]
def frame(f):
    t=f/FPS
    if t<T_SL:
        s=slate3d.frame(t*2.2,4,'La mujer de rojo').resize((W,H),Image.LANCZOS).convert('RGBA'); base=Image.new('RGBA',(W,H),(0,0,0,255)); base.paste(s,(0,-70)); z,cx,cy=1,540,960
    elif t>=CARD0+0.3: base=Image.new('RGBA',(W,H),(0,0,0,255)); z,cx,cy=1,540,960
    else:
        base=vip(t,f); z,cx,cy=cam(t)
        if t>=CARD0-0.01: z,cx,cy=1,540,960
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    if z!=1.0 or cx!=540 or cy!=960: base=base.convert('RGB').transform((W,H),Image.AFFINE,(1/z,0,cx-540/z,0,1/z,cy-960/z),Image.BICUBIC).convert('RGBA')
    if T_SL<=t<CARD0:
        # flash al aparecer Hanna
        fl=max(0,1-(t-T_APP)/0.25) if T_APP<=t<T_APP+0.25 else 0
        if fl>0: base=Image.blend(base.convert('RGB'),Image.new('RGB',(W,H),(255,255,255)),0.5*fl).convert('RGBA')
        L=speaker(t)
        if L: base=subbox(base.convert('RGBA'),t,L)
    if t>=CARD0:
        u=ease((t-CARD0)/0.25); base=Image.blend(base.convert('RGB'),VL.vote2(t-CARD0,2,VL.Q,VL.A_,VL.B_,VL.CT,0.0)[0],u).convert('RGBA')
    base=base.convert('RGB')
    if t<0.15: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.15))
    if t>TOT-0.4: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.4))/0.4))
    n=np.random.RandomState(f).normal(0,6,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
_ws=BY['n3']['words']
def _wt(*ks):
    for w in _ws:
        if w[0].strip(',.¿?').lower() in ks and w[1]>ST('n3')+0.3: return w[1]-CARD0
    return 0.5
VL.TON=dict(q=[0.15,0.6,1.2],A=_wt('aceptan'),B=_wt('desconfían'),c=[_wt('comenta'),_wt('comparte'),_wt('sígueme')])
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
