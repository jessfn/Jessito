import math, random, numpy as np, subprocess, os
from PIL import Image, ImageDraw, ImageFilter
W,H=1080,1920; random.seed(7)
def grad(c1,c2,h=H):
    a=np.linspace(0,1,h)[:,None,None]; return (np.array(c1)*(1-a)+np.array(c2)*a)*np.ones((1,W,1))
def blur(im,r): return im.filter(ImageFilter.GaussianBlur(r))
S=2
# ---- capa 1: pared de ladrillo + lámparas + ventana (lejana, desenfocada)
bg=Image.fromarray(grad((58,34,30),(92,56,40)).astype('uint8')).convert('RGBA'); d=ImageDraw.Draw(bg)
for r in range(0,1100,44):
    for c in range(-60+(r//44%2)*60,W,120):
        v=random.randint(-10,10); d.rectangle([c,r,c+112,r+36],fill=(112+v,62+v,48+v,255))
# ventana grande a la derecha con ciudad
d.rounded_rectangle([600,260,1030,900],18,fill=(28,20,24,255))
win=Image.new('RGBA',(400,610),(0,0,0,0)); wd=ImageDraw.Draw(win)
g=grad((255,176,96),(120,80,130),610)[:, :400].astype('uint8'); win=Image.fromarray(g).convert('RGBA'); wd=ImageDraw.Draw(win)
for _ in range(14):
    x=random.randint(0,360); w=random.randint(30,70); h=random.randint(120,380); wd.rectangle([x,610-h,x+w,610],fill=(60+random.randint(0,30),40,70,255))
win=blur(win,3); bg.alpha_composite(win,(615,275))
d=ImageDraw.Draw(bg); d.rectangle([810,260,820,900],fill=(28,20,24,255)); d.rectangle([600,560,1030,570],fill=(28,20,24,255))
# estante y cuadros a la izquierda
for i,(x,y) in enumerate([(70,300),(70,470)]):
    d.rectangle([x,y,x+330,y+14],fill=(40,24,18,255))
    for k in range(7):
        cc=random.choice([(214,120,70),(80,150,140),(230,190,90),(170,70,90)]); hh=random.randint(70,120); d.rounded_rectangle([x+14+k*44,y-hh,x+14+k*44+34,y],6,fill=cc+(255,))
bg=blur(bg,2.2)
# lámparas colgantes con halo
glow=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
for x in (180,420,660,900):
    y=210+(x%3)*20; gd.line([x,0,x,y-40],fill=(20,14,12,255),width=4); gd.ellipse([x-90,y-90,x+90,y+90],fill=(255,200,110,50)); gd.ellipse([x-34,y-34,x+34,y+34],fill=(255,226,160,255)); gd.pieslice([x-48,y-60,x+48,y+36],180,360,fill=(40,28,24,255))
bg.alpha_composite(blur(glow,10)); bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(1)))
BG=bg
# ---- capa 2: barra con barista y máquina (media distancia, un poco desenfocada)
def counter():
    L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rectangle([0,800,W,1010],fill=(70,40,30,255)); d.rectangle([0,790,W,812],fill=(150,100,70,255))
    for x in range(0,W,90): d.rectangle([x+6,830,x+82,1000],fill=(84,50,38,255))
    d.rounded_rectangle([90,640,330,800],14,fill=(190,196,204,255)); d.rectangle([120,600,300,640],fill=(150,156,166,255)); d.ellipse([150,690,190,730],fill=(60,70,80,255)); d.ellipse([230,690,270,730],fill=(60,70,80,255))
    d.rounded_rectangle([390,300,620,470],10,fill=(26,28,30,255)); 
    for i,t in enumerate([300,336,372,408]): d.rectangle([410,t+20,600-i*40,t+28],fill=(240,230,200,255))
    return blur(L,1.6)
CTR=counter()
# ---- gente de fondo (siluetas con color, se mueven)
COL=[(220,90,110),(80,170,200),(240,190,80),(130,200,120),(170,110,220),(235,130,70),(90,110,210),(230,120,170)]
people=[]
for i in range(7): # sentados en mesitas al fondo
    people.append(dict(kind='sit',x=60+i*150+random.randint(-20,20),y=770,c=COL[i%8],ph=random.random()*6,s=random.uniform(.85,1.0)))
for i in range(5): # caminando frente a la barra
    people.append(dict(kind='walk',x=random.randint(0,W),y=1000,c=COL[(i+3)%8],ph=random.random()*6,v=random.choice([-1,1])*random.uniform(35,70),s=random.uniform(0.9,1.0)))
def draw_person(d,p,t):
    s=p['s']*S; x=p['x']*S; y=p['y']*S; c=p['c']; dk=tuple(int(v*.55) for v in c)
    if p['kind']=='walk':
        x=((p['x']+p['v']*t)%(W+200)-100)*S; bob=abs(math.sin(t*7+p['ph']))*8*S
        y-=bob; sw=math.sin(t*7+p['ph'])
        for k in (-1,1): d.rounded_rectangle([x+k*14*s-10*s,y-150*s,x+k*14*s+10*s,y+90*s+ k*sw*18*s],8*s,fill=dk+(255,))
        d.rounded_rectangle([x-34*s,y-330*s,x+34*s,y-130*s],24*s,fill=c+(255,))
        d.ellipse([x-24*s,y-392*s,x+24*s,y-338*s],fill=(232,190,160,255)); d.pieslice([x-27*s,y-398*s,x+27*s,y-352*s],180,360,fill=dk+(255,))
        d.line([x+30*s,y-310*s,x+44*s+sw*22*s,y-210*s],fill=c+(255,),width=int(14*s))
    else:
        by=y+math.sin(t*2+p['ph'])*3*S
        d.rectangle([x-60*s,by+20*s,x+60*s,by+34*s],fill=(120,80,52,255)); d.rectangle([x-4*s,by+34*s,x+4*s,by+160*s],fill=(90,60,40,255))
        d.rounded_rectangle([x-32*s,by-160*s,x+32*s,by+20*s],22*s,fill=c+(255,))
        d.ellipse([x-23*s,by-222*s,x+23*s,by-170*s],fill=(232,190,160,255)); d.pieslice([x-26*s,by-228*s,x+26*s,by-184*s],180,360,fill=dk+(255,))
        up=max(0,math.sin(t*1.3+p['ph']*2)); d.line([x+22*s,by-120*s,x+50*s,by-60*s-up*70*s],fill=c+(255,),width=int(13*s)); d.ellipse([x+40*s-6*s,by-72*s-up*72*s-6*s,x+40*s+14*s,by-52*s-up*72*s+10*s],fill=(240,240,240,255))
def crowd(t):
    L=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(L)
    for p in sorted(people,key=lambda q:q['y']): draw_person(d,p,t)
    return blur(L.resize((W,H),Image.LANCZOS),1.2)
# ---- personajes (sprites) y primer plano
import sys
Ls=Image.open('../build/cast/lazy.png').convert('RGBA'); Ws=Image.open('../build/cast/will.png').convert('RGBA')
def fg(t):
    L=Image.new('RGBA',(W,H),(0,0,0,0))
    for im,cx,k,flip in ((Ls,330,0.82,False),(Ws,760,0.82,True)):
        f=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS)
        if flip: f=f.transpose(Image.FLIP_LEFT_RIGHT)
        L.alpha_composite(f,(cx-f.width//2,1640-f.height+int(math.sin(t*2.2)*3)))
    d=ImageDraw.Draw(L)
    d.rounded_rectangle([20,1400,1060,1470],20,fill=(150,98,64,255)); d.rectangle([40,1470,1040,1920],fill=(96,60,40,255)); d.rectangle([40,1400,1040,1414],fill=(200,140,96,255))
    for x in (230,800):
        d.rounded_rectangle([x-48,1340,x+48,1402],14,fill=(246,242,232,255)); d.arc([x+30,1348,x+80,1392],-90,90,fill=(246,242,232,255),width=8); d.ellipse([x-46,1336,x+46,1352],fill=(92,52,30,255)); d.ellipse([x-90,1394,x+90,1412],fill=(236,230,218,255))
    return L
# planta desenfocada en primer plano (profundidad de campo)
pl=Image.new('RGBA',(W,H),(0,0,0,0)); pd=ImageDraw.Draw(pl)
for k in range(9):
    a=-60+k*16; pd.ellipse([-120+k*20,1500-k*70,60+k*20,1560-k*70],fill=(40,110+k*6,60,255)); 
pd.ellipse([-80,1700,200,2000],fill=(120,70,48,255)); PLANT=blur(pl,10)
bok=Image.new('RGBA',(W,H),(0,0,0,0)); bd=ImageDraw.Draw(bok)
for _ in range(16):
    x=random.randint(0,W);y=random.randint(0,700);r=random.randint(14,40);bd.ellipse([x-r,y-r,x+r,y+r],fill=(255,210,130,random.randint(30,70)))
BOK=blur(bok,4)
def frame(t):
    sway=math.sin(t*0.9)*10
    im=Image.new('RGBA',(W,H),(0,0,0,255))
    im.alpha_composite(BG.transform((W,H),Image.AFFINE,(1,0,sway*0.4,0,1,0)))
    im.alpha_composite(CTR.transform((W,H),Image.AFFINE,(1,0,sway*0.8,0,1,0)))
    im.alpha_composite(crowd(t).transform((W,H),Image.AFFINE,(1,0,sway*1.0,0,1,0)))
    im.alpha_composite(BOK)
    im.alpha_composite(fg(t).transform((W,H),Image.AFFINE,(1,0,sway*1.6,0,1,0)))
    im.alpha_composite(PLANT.transform((W,H),Image.AFFINE,(1,0,sway*2.6,0,1,0)))
    a=np.array(im.convert('RGB')).astype(float); yy,xx=np.mgrid[0:H,0:W]
    v=1-0.5*(((xx-W/2)/(W/2))**2*.55+((yy-H*.45)/(H/2))**2*.5); a*=np.clip(v,0,1)[...,None]; a[...,0]*=1.04; a[...,2]*=.96
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
os.makedirs('../build/cafe',exist_ok=True)
frame(1.0).save('../nova/Cafe_prueba.png')
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','../build/cafe/Cafe_prueba.mp4'],stdin=subprocess.PIPE)
for i in range(120): p.stdin.write(frame(i/30).tobytes())
p.stdin.close(); p.wait()
