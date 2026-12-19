import sys, json, math, subprocess, random; ARGV=sys.argv[:]
src=open('comp5.py').read().split('def scene')[0]; exec(src)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont
FPS=60; DATA=json.load(open('../audio_e3/lines.json')); TOT=DATA['total']; TR=None
NEON=None
def load_static():
    v=Image.new('L',(W,H),0); ImageDraw.Draw(v).ellipse((-W*0.25,-H*0.12,W*1.25,H*1.12),fill=255); v=v.filter(ImageFilter.GaussianBlur(220)); inv=ImageChops.invert(v).point(lambda x:int(x*190/255))
    vig=Image.new('RGBA',(W,H),(4,2,12,0)); vig.putalpha(inv)
    sc=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(sc)
    for y in range(0,H,6): d.line((0,y,W,y),fill=(0,0,0,26))
    vig.alpha_composite(sc); return vig
OVER=load_static(); F_CAP=ImageFont.truetype(FONT,46); F_HUD=ImageFont.truetype(FONT,44); F_BIG=ImageFont.truetype(FONT,150); F_MID=ImageFont.truetype(FONT,74)
# camara: (t, zoom, cx, cy, corte)
CAM=[(0,1.0,540,960,0),(1.0,1.0,540,960,0),(1.0,1.04,700,900,1),(5.0,1.14,740,860,0),(5.17,1.2,300,880,1),(8.6,1.26,300,860,0),(8.7,1.3,290,840,1),(14.5,1.42,290,820,0),(14.72,1.32,760,840,1),(18.6,1.4,760,820,0),(18.76,1.22,300,880,1),(24.1,1.1,420,900,0),(24.29,1.3,760,860,1),(28.9,1.36,760,840,0),(29.2,1.0,540,960,1),(31.8,1.12,540,900,0),(32.0,1.3,300,850,1),(36.6,1.42,300,830,0),(36.8,1.3,760,850,1),(40.1,1.4,760,830,0),(40.5,1.0,540,960,1),(41.0,1.05,520,940,0),(41.1,1.5,300,830,1),(43.4,1.62,300,800,0),(43.95,1.5,760,830,1),(46.8,1.62,760,800,0),(47.2,1.0,540,960,1),(58.4,1.16,540,900,0),(60,1.16,540,900,0)]
def cam(t):
    ks=CAM
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]+1e-9 and not b[4] or (a[0]<=t<b[0]):
            if b[4]: return a[1:4]
            u=(t-a[0])/max(1e-6,b[0]-a[0]); u=u*u*(3-2*u)
            return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:4]
def glitch(im,amt,rs):
    r=random.Random(rs); w,h=im.size
    for _ in range(int(3+amt*22)):
        y=r.randint(0,h-30); hh=r.randint(6,int(14+amt*110)); dx=r.randint(-int(20+amt*150),int(20+amt*150)); im.paste(im.crop((0,y,w,y+hh)),(dx,y))
    rr,gg,bb=im.split(); s=int(4+amt*26); im=Image.merge('RGB',(ImageChops.offset(rr,s,0),gg,ImageChops.offset(bb,-s,0)))
    if amt>0.5:
        a=np.asarray(im).astype(np.int16); a+=np.random.RandomState(rs).randint(-int(amt*60),int(amt*60),a.shape[:2])[...,None]; im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    return im
GL=[(0.0,1.3,0.9),(1.0,1.35,0.55),(24.3,24.4,0.25),(40.3,41.1,0.6),(44.0,44.1,0.3),(47.0,47.5,0.6),(50.9,51.15,0.5)]
def gl_amt(t):
    m=0
    for a,b,x in GL:
        if a<=t<b: m=max(m,x*(1-0.5*(t-a)/(b-a)))
    return m
def sprite(k,f):
    im=Image.open(f'../build/t2intro/spr/{k}_{f:05d}.png').convert('RGBA'); return im
def prep(im,left):
    im=rim(im,(90,240,255),-3,0,4,1.3); im=rim(im,(255,70,190),3,0,4,1.0); im=tint_side(im,(255,60,180),0.22,False); return shade_dark(im,0.3,False)
def words_at(t):
    for L in DATA['lines']:
        if L['start']-0.05<=t<=L['end']+0.25 and L['words']:
            ws=L['words']; chunks=[ws[i:i+4] for i in range(0,len(ws),4)]
            for c in chunks:
                if c[0][1]-0.05<=t<=c[-1][2]+0.2 or c is chunks[-1] and t>c[0][1]: pass
            cur=None
            for c in chunks:
                if t>=c[0][1]-0.05: cur=c
            return cur
    return None

CARD0=66.3
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def pop(t,t0,d=0.35):
    u=(t-t0)/d
    if u<=0: return 0
    if u>=1: return 1
    return 1+0.12*math.sin(u*math.pi)*(1-u)*3 if u>0.5 else ease(u*2)*1.0
def lay(w,h): return Image.new('RGBA',(w,h),(0,0,0,0))
def put(base,layer,cx,cy,sc=1.0,op=1.0):
    if sc<=0.01 or op<=0: return
    if abs(sc-1)>0.004: layer=layer.resize((max(1,int(layer.width*sc)),max(1,int(layer.height*sc))),Image.LANCZOS)
    if op<1: a=layer.split()[3].point(lambda v:int(v*op)); layer.putalpha(a)
    base.alpha_composite(layer,(int(cx-layer.width/2),int(cy-layer.height/2)))
def fitfont(d,txt,maxw,size):
    while size>20:
        F=ImageFont.truetype(FONT,size)
        if d.textlength(txt,font=F)<=maxw: return F
        size-=2
    return F
def pill(label,sub,col,icon,t):
    w,h=900,170; L=lay(w+60,h+60); d=ImageDraw.Draw(L); o=(10,6,26)
    d.rounded_rectangle((30,38,w+30,h+38),h//2,fill=(0,0,0,120))
    d.rounded_rectangle((30,30,w+30,h+30),h//2,fill=col,outline=o,width=9)
    d.rounded_rectangle((60,40,w,78),19,fill=(255,255,255,70))
    d.ellipse((58,44,58+h-28,44+h-28),fill=(255,255,255),outline=o,width=7)
    cx,cy=58+(h-28)//2,44+(h-28)//2
    if icon=='yes': d.line((cx-34,cy+2,cx-10,cy+28,cx+38,cy-28),fill=(26,170,110),width=22,joint='curve'); 
    else: d.line((cx-28,cy-28,cx+28,cy+28),fill=(220,50,60),width=22); d.line((cx+28,cy-28,cx-28,cy+28),fill=(220,50,60),width=22)
    F=ImageFont.truetype(FONT,84); d.text((w//2+130,30+h//2-22),label,font=F,fill=(255,255,255),anchor='mm',stroke_width=8,stroke_fill=o)
    Fs=fitfont(d,sub,520,36); d.text((w//2+130,30+h-28),sub,font=Fs,fill=(10,6,26),anchor='mm')
    # destello
    u=(t*0.9)%2.0
    if u<1:
        sh=lay(w+60,h+60); ImageDraw.Draw(sh).polygon([(60+u*(w-60),30),(110+u*(w-60),30),(70+u*(w-60),h+30),(20+u*(w-60),h+30)],fill=(255,255,255,90)); m=lay(w+60,h+60); ImageDraw.Draw(m).rounded_rectangle((30,30,w+30,h+30),h//2,fill=(255,255,255,255)); sh.putalpha(ImageChops.multiply(sh.split()[3],m.split()[3])); L.alpha_composite(sh)
    return L
def cta(label,col,icon,t,pulse=1.0):
    w,h=860,112; L=lay(w+40,h+40); d=ImageDraw.Draw(L); o=(10,6,26)
    d.rounded_rectangle((20,28,w+20,h+28),30,fill=(0,0,0,110)); d.rounded_rectangle((20,20,w+20,h+20),30,fill=col,outline=o,width=7)
    cx,cy=20+66,20+h//2; d.ellipse((cx-40,cy-40,cx+40,cy+40),fill=icon[0],outline=o,width=6)
    if icon[1]=='chat': d.rounded_rectangle((cx-22,cy-18,cx+22,cy+12),8,fill=(255,255,255)); d.polygon([(cx-8,cy+10),(cx-18,cy+26),(cx+4,cy+10)],fill=(255,255,255))
    elif icon[1]=='share':
        for (a,b) in ((-14,0),(12,-16),(12,16)): d.ellipse((cx+a-8,cy+b-8,cx+a+8,cy+b+8),fill=(255,255,255))
        d.line((cx-14,cy,cx+12,cy-16),fill=(255,255,255),width=4); d.line((cx-14,cy,cx+12,cy+16),fill=(255,255,255),width=4)
    else: d.line((cx-22,cy,cx+22,cy),fill=(255,255,255),width=9); d.line((cx,cy-22,cx,cy+22),fill=(255,255,255),width=9)
    F=fitfont(d,label,w-200,58); d.text((20+w//2+60,20+h//2),label,font=F,fill=(10,6,26),anchor='mm')
    return L
def card_bg(t):
    bg=Image.new('RGB',(W,H),(3,3,10)); g=Image.radial_gradient('L').resize((W*2,H*2)); 
    base=np.asarray(Image.new('RGB',(W,H),(3,3,10)),dtype=np.float32)
    yy,xx=np.mgrid[0:H,0:W]; r=np.sqrt(((xx-540)/540)**2+((yy-H*0.4)/(H*0.55))**2); k=np.clip(1-r,0,1)[...,None]
    base=base+k*np.array([46,10,28])*1.0
    im=Image.fromarray(np.clip(base,0,255).astype(np.uint8)).convert('RGBA'); ov=lay(W,H); d=ImageDraw.Draw(ov)
    for i,(x0,y0,col,ph) in enumerate(((-40,1960,(255,255,255),0),(1120,1960,(90,240,255),1.7),(540,-60,(255,70,190),3.1))):
        ang=math.radians(-68+8*math.sin(t*1.3+ph)) if i==0 else math.radians(-112-8*math.sin(t*1.1+ph)) if i==1 else math.radians(90+12*math.sin(t*1.9))
        L=2300; wdt=240; dx,dy=math.cos(ang),math.sin(ang); px,py=-dy,dx
        d.polygon([(x0+px*8,y0+py*8),(x0-px*8,y0-py*8),(x0+dx*L-px*wdt,y0+dy*L-py*wdt),(x0+dx*L+px*wdt,y0+dy*L+py*wdt)],fill=col+(26,))
    im.alpha_composite(ov.filter(ImageFilter.GaussianBlur(26)))
    sp=lay(W,H); d=ImageDraw.Draw(sp); r_=random.Random(5)
    for i in range(46):
        x=r_.random()*W; y=((t*(26+(i%7)*8)+r_.random()*2400)%2200)-100; tw=0.5+0.5*math.sin(t*3+i); c=(255,230,160) if i%2 else (150,240,255); R=2+3*r_.random()
        d.ellipse((x-R,y-R,x+R,y+R),fill=c+(int(60+160*tw),))
    im.alpha_composite(sp.filter(ImageFilter.GaussianBlur(1)))
    return im
def vote_card(t):
    im=card_bg(t); u=t-CARD0; o=(10,6,26)
    # insignia
    b=lay(760,70); d=ImageDraw.Draw(b); d.rounded_rectangle((0,0,759,69),35,fill=(255,70,190),outline=o,width=6); d.text((380,36),'TEMPORADA 2 · EUPHORIA · DÍA 1',font=fitfont(d,'TEMPORADA 2 · EUPHORIA · DÍA 1',700,38),fill=(255,255,255),anchor='mm'); put(im,b,540,330,pop(t,CARD0+0.1),1)
    # pregunta (por palabras del narrador)
    lines=[('¿QUÉ HARÁ',66.45,(255,255,255),104),('LAZY CON',66.75,(255,176,64),104),('LA LLAMADA?',67.05,(255,255,255),100)]
    for i,(txt,t0,col,fs) in enumerate(lines):
        p=pop(t,t0,0.4)
        if p<=0: continue
        L=lay(1000,170); d=ImageDraw.Draw(L); F=fitfont(d,txt,940,fs); d.text((500,86),txt,font=F,fill=col,anchor='mm',stroke_width=14,stroke_fill=o); put(im,L,540,520+i*115+20*(1-min(1,p)),min(1.08,p),min(1,p))
    pa=pop(t,66.56,0.35); pb=pop(t,68.63,0.35)
    if pa>0: put(im,pill('A','CONTESTA LA LLAMADA',(52,211,153),'yes',t),540,980,pa,min(1,pa))
    if pb>0: put(im,pill('B','LA IGNORA Y SE VA',(248,113,113),'no',t),540,1180,pb,min(1,pb))
    c1,c2,c3=pop(t,71.2,0.3),pop(t,72.6,0.3),pop(t,74.3,0.3)
    if c1>0: put(im,cta('COMENTA A O B',(255,225,77),((255,150,40),'chat'),t),540,1370,c1,min(1,c1))
    if c2>0: put(im,cta('COMPARTE ESTE VIDEO',(125,255,207),((31,208,160),'share'),t),540,1490,c2*(1+0.04*math.sin(t*8)),min(1,c2))
    if c3>0: put(im,cta('SÍGUEME PARA EL DÍA 2',(255,255,255),((255,77,141),'plus'),t),540,1610,c3,min(1,c3))
    ex=ease((t-72.6)/0.5)
    if ex>0:
        rg=lay(W,H); d=ImageDraw.Draw(rg)
        for i in range(3):
            ph=((t*0.7+i/3)%1); R=80+ph*150; d.ellipse((540-R,1790-R,540+R,1790+R),outline=(125,255,207,int(180*(1-ph)*ex)),width=int(8*(1-ph)+1))
        im.alpha_composite(rg)
    return im.convert('RGB')
