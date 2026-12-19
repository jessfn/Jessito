import sys, json, math, subprocess, random, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ARGV=sys.argv[:]; sys.argv=['x']
import slate3d, vote_layout3 as VL
sys.argv=ARGV
W,H,FPS=1080,1920,60; FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'
DATA=json.load(open('../audio_e3/lines.json')); BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
TOT=DATA['total']-0.3; TR=json.load(open('../build/e3/tracks.json'))
def ease(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def lay(w=W,h=H): return Image.new('RGBA',(w,h),(0,0,0,0))
def blur(im,r): return im.filter(ImageFilter.GaussianBlur(r))
random.seed(7)
T_SL=2.1; T_CAFE=ST('w1')-0.5; CARD0=ST('n2')-0.25
T_DUS=ST('x1')-1.2; T_MAN=ST('h1')-1.1; T_OUT=EN('h1')+0.05; T_ENV=ST('h1')+2.6; T_OPEN=ST('l4')-0.15; T_OPEN_END=EN('l4')+0.2
# ============ CAFETERIA (capas) ============
src=open('cafe_test.py').read(); src=src[:src.index('# ---- personajes')]
exec(src)  # BG, CTR, people, draw_person
def grad(c1,c2,h=H):
    a=np.linspace(0,1,h)[:,None,None]; return (np.array(c1)*(1-a)+np.array(c2)*a)*np.ones((1,W,1))
CR0,CR1=520,1120
def crowd(t):
    L=Image.new('RGBA',(W*S,(CR1-CR0)*S),(0,0,0,0)); d=ImageDraw.Draw(L)
    import types
    for p in sorted(people,key=lambda q:q['y']):
        q=dict(p); q['y']=p['y']-CR0; draw_person(d,q,t)
    L=blur(L.resize((W,CR1-CR0),Image.LANCZOS),1.2); out=lay(); out.alpha_composite(L,(0,CR0)); return out
pl=Image.new('RGBA',(W,H),(0,0,0,0)); pd=ImageDraw.Draw(pl)
for k in range(9): pd.ellipse([-120+k*20,1500-k*70,60+k*20,1560-k*70],fill=(40,110+k*6,60,255))
pd.ellipse([-80,1700,200,2000],fill=(120,70,48,255)); PLANT=blur(pl,10)
bok=Image.new('RGBA',(W,H),(0,0,0,0)); bd=ImageDraw.Draw(bok)
for _ in range(16):
    x=random.randint(0,W);y=random.randint(0,700);r=random.randint(14,40);bd.ellipse([x-r,y-r,x+r,y+r],fill=(255,210,130,random.randint(30,70)))
BOK=blur(bok,4)
def aff(im,dx): return im.transform((W,H),Image.AFFINE,(1,0,dx,0,1,0))
def table_fg(t,env):
    L=lay(); d=ImageDraw.Draw(L)
    d.rounded_rectangle([20,1400,1060,1470],20,fill=(150,98,64,255)); d.rectangle([40,1470,1040,1920],fill=(96,60,40,255)); d.rectangle([40,1400,1040,1414],fill=(200,140,96,255))
    for x in (250,640):
        d.rounded_rectangle([x-48,1340,x+48,1402],14,fill=(246,242,232,255)); d.arc([x+30,1348,x+80,1392],-90,90,fill=(246,242,232,255),width=8); d.ellipse([x-46,1336,x+46,1352],fill=(92,52,30,255)); d.ellipse([x-90,1394,x+90,1412],fill=(236,230,218,255))
    if env is not None:
        e=lay(260,190); ed=ImageDraw.Draw(e); ed.polygon([(10,30),(250,30),(250,170),(10,170)],fill=(190,22,40,255),outline=(60,0,10,255)); ed.polygon([(10,30),(130,110),(250,30)],fill=(150,14,30,255),outline=(60,0,10,255)); ed.ellipse([110,90,150,130],fill=(240,200,90,255))
        e=e.rotate(-6,expand=True); yy=1400-60-max(0,(1-env)*260)
        L.alpha_composite(e,(int(450-e.width/2),int(yy-e.height/2+20)))
    return L
def spr(key): return Image.open(f'../build/e3/spr/{key}.png').convert('RGBA')
def put_char(base,k,f,x,sc,feet,flip=False,shadow=True):
    im=spr(TR[min(f,len(TR)-1)][k])
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    # luz calida
    a=np.array(im).astype(np.float32); a[...,0]*=1.04; a[...,2]*=0.93; im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    fr=1566*sc
    base.alpha_composite(im,(int(x-350*sc),int(feet-fr))); return base
def cafe(t,f):
    sway=math.sin(t*0.9)*10
    im=Image.new('RGBA',(W,H),(0,0,0,255))
    im.alpha_composite(aff(BG,sway*0.4)); im.alpha_composite(aff(CTR,sway*0.8)); im.alpha_composite(aff(crowd(t),sway*1.0)); im.alpha_composite(BOK)
    # Mari (mesa de al lado, atras)
    bt=lay(); bd=ImageDraw.Draw(bt); bd.ellipse([20,1275,300,1330],fill=(120,80,52,255)); bd.rectangle([150,1320,170,1420],fill=(90,60,40,255)); im.alpha_composite(aff(bt,sway*1.1))
    im=put_char(im,'m',f,150+sway*1.1,0.56,1330)
    # Lazy y Will en la mesa
    im=put_char(im,'l',f,360+sway*1.6,0.8,1640+int(math.sin(t*2.2)*3))
    im=put_char(im,'w',f,720+sway*1.6,0.8,1640,flip=True)
    if t>=T_DUS and t<T_MAN+9:
        u=ease((t-T_DUS)/1.0); x=1300+(965-1300)*u; im=put_char(im,'x',f,x+sway*1.6,0.74,1640,flip=True)
    env=None
    if T_ENV<=t<T_OPEN: env=min(1,(t-T_ENV)/0.25)
    im.alpha_composite(aff(table_fg(t,env),sway*1.6))
    if T_MAN<=t<T_OUT+1.0:
        if t<T_MAN+1.0: x=1350+(560-1350)*ease(t-T_MAN)
        elif t<T_OUT: x=560
        else: x=560+(1400-560)*ease((t-T_OUT)/0.9)
        im=put_char(im,'h',f,x+sway*1.8,0.88,1800)
    im.alpha_composite(aff(PLANT,sway*2.6))
    a=np.array(im.convert('RGB')).astype(np.float32); yy,xx=np.mgrid[0:H,0:W]
    v=1-0.5*(((xx-W/2)/(W/2))**2*.55+((yy-H*.45)/(H/2))**2*.5); a*=np.clip(v,0,1)[...,None]; a[...,0]*=1.04; a[...,2]*=.96
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
# ============ CALLE (capas con scroll) ============
def tile(drawfn,wd=3240,hh=H):
    L=Image.new('RGBA',(wd,hh),(0,0,0,0)); drawfn(ImageDraw.Draw(L),wd); return L
def scroll(L,off):
    off=int(off)%L.width; out=lay()
    out.alpha_composite(L.crop((off,0,min(off+W,L.width),H)),(0,0))
    if off+W>L.width: out.alpha_composite(L.crop((0,0,off+W-L.width,H)),(L.width-off,0))
    return out
SKY=Image.fromarray(grad((255,176,100),(96,64,134)).astype('uint8')).convert('RGBA')
def far(d,wd):
    r=random.Random(3); x=0
    while x<wd:
        w=r.randint(120,260); h=r.randint(380,760); d.rectangle([x,1180-h,x+w,1180],fill=(120,74,120,255)); x+=w-10
def mid(d,wd):
    r=random.Random(4); x=0
    while x<wd:
        w=r.randint(260,420); h=r.randint(620,1000); c=r.choice([(70,42,70),(84,50,64),(60,40,84)]); d.rectangle([x,1380-h,x+w,1380],fill=c+(255,))
        for wy in range(1380-h+50,1340,90):
            for wx in range(x+30,x+w-50,80):
                if r.random()<0.55: d.rectangle([wx,wy,wx+38,wy+54],fill=(255,206,120,255))
        x+=w+r.randint(0,30)
def lamps(d,wd):
    for x in range(200,wd,720):
        d.rectangle([x-8,780,x+8,1500],fill=(26,20,30,255)); d.line([x,790,x+90,790],fill=(26,20,30,255),width=12); d.ellipse([x+60,790,x+120,850],fill=(255,226,150,255))
        d.polygon([(x-30,1500),(x+30,1500),(x+10,1460),(x-10,1460)],fill=(26,20,30,255))
def trees(d,wd):
    for x in range(380,wd,540):
        d.rectangle([x-14,1100,x+14,1500],fill=(60,36,30,255)); d.ellipse([x-150,760,x+150,1140],fill=(46,110,80,255)); d.ellipse([x-100,700,x+120,1000],fill=(62,140,96,255))
def side(d,wd):
    d.rectangle([0,1500,wd,1920],fill=(120,110,128,255)); d.rectangle([0,1500,wd,1520],fill=(190,180,196,255))
    for x in range(0,wd,300): d.line([x,1520,x-60,1920],fill=(96,88,104,255),width=5)
FAR=blur(tile(far),5); MID=blur(tile(mid),1.8); LAMP=tile(lamps); TREE=blur(tile(trees),2.5); SIDE=tile(side)
walkers=[dict(x=random.randint(0,W),c=random.choice(COL),ph=random.random()*6,v=random.choice([-1,1])*random.uniform(60,110),s=random.uniform(.7,.85),y=1500) for _ in range(6)]
def street(t,f):
    im=SKY.copy(); im.alpha_composite(scroll(FAR,t*16)); im.alpha_composite(scroll(MID,t*45)); im.alpha_composite(scroll(TREE,t*95))
    glw=lay(); gd=ImageDraw.Draw(glw)
    for x in range(200,3240,720):
        sx=(x-int(t*150))%3240
        if sx<W+200: gd.ellipse([sx+60-120,790-120+60,sx+120+120,850+120],fill=(255,210,130,70))
    im.alpha_composite(blur(glw,18)); im.alpha_composite(scroll(LAMP,t*150)); im.alpha_composite(scroll(SIDE,t*230))
    wl=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); wd_=ImageDraw.Draw(wl)
    for p in walkers:
        q=dict(p,kind='walk',y=p['y'],s=p['s']); q['x']=p['x']; draw_person(wd_,q,t)
    im.alpha_composite(blur(wl.resize((W,H),Image.LANCZOS),1.4))
    bk=lay(); bk.alpha_composite(BOK)
    im.alpha_composite(bk)
    bob=abs(math.sin(t*5.2))*10
    im=put_char(im,'l',f,300,0.78,1830-bob); im=put_char(im,'m',f,740,0.76,1830-abs(math.sin(t*5.2+1))*10)
    a=np.array(im.convert('RGB')).astype(np.float32); yy,xx=np.mgrid[0:H,0:W]; v=1-0.45*(((xx-W/2)/(W/2))**2*.55+((yy-H*.45)/(H/2))**2*.5); a*=np.clip(v,0,1)[...,None]
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
# ============ subtitulos ============
WHO={'K':('LAZY',(255,200,90)),'M':('MARI',(80,220,255)),'Y':('WILL',(120,255,170)),'X':('DUSTIN',(255,160,110)),'D':('HOMBRE DE NEGRO',(190,190,205)),'N':('NARRADORA',(255,200,80))}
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
    return [(0,1,540,960),(T_CAFE-0.01,1.0,540,960),(T_CAFE,1.0,540,960),(ST('w1')-0.2,1.25,560,900),(ST('w1'),1.35,700,900),(ST('l1'),1.35,360,900),(ST('w2'),1.35,700,900),(ST('l2'),1.35,360,900),(ST('w3'),1.35,700,900),(ST('l3'),1.35,360,900),(ST('x1'),1.3,820,900),(ST('m2'),1.4,230,1000),(EN('m2'),1.1,540,960),(ST('h1')-0.2,1.3,640,940),(ST('l4'),1.15,360,940),(ST('m3'),1.4,230,1000),(ST('w4'),1.35,720,920),(CARD0,1.0,540,960)]
CAMK=CK(); STREET_K=[(0,1.0,540,960),(T_CAFE-0.2,1.18,540,900)]
def cam(t):
    if t<T_CAFE:
        a,b=STREET_K; u=ease((t-a[0])/(b[0]-a[0])); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    ks=CAMK
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            u=ease((t-a[0])/max(1e-6,(b[0]-a[0])*0.8)); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:]
# tarjeta de invitacion (insert)
def invite(base,t):
    u=ease((t-T_OPEN)/0.35); 
    if t>T_OPEN_END: u=1-ease((t-T_OPEN_END)/0.25)
    if u<=0: return base
    base=Image.blend(base.convert('RGB'),Image.new('RGB',(W,H),(0,0,0)),0.7*u).convert('RGBA')
    c=lay(760,480); d=ImageDraw.Draw(c); d.rounded_rectangle([6,6,753,473],26,fill=(12,10,14,255),outline=(224,180,80,255),width=10); d.rounded_rectangle([34,34,725,445],16,outline=(224,180,80,255),width=3)
    F=ImageFont.truetype(FONT,64)
    for i,tx in enumerate(['LOS ESPERO','A LOS CUATRO','ESTA NOCHE.']): d.text((380,150+i*90),tx,font=F,fill=(240,200,100,255),anchor='mm')
    c=c.rotate(-4+2*math.sin(t*2),expand=True,resample=Image.BICUBIC); sc=0.6+0.4*u
    c=c.resize((int(c.width*sc),int(c.height*sc))); gl=lay(); ImageDraw.Draw(gl).ellipse([140,640,940,1300],fill=(224,180,80,int(60*u))); base.alpha_composite(blur(gl,60))
    base.alpha_composite(c,(540-c.width//2,960-c.height//2)); return base
def frame(f):
    t=f/FPS
    if t<T_SL:
        s=slate3d.frame(t*2.2,3,'La cafetería').resize((W,H),Image.LANCZOS).convert('RGBA'); base=Image.new('RGBA',(W,H),(0,0,0,255)); base.paste(s,(0,-70)); z,cx,cy=1,540,960
    elif t>=CARD0+0.3: base=Image.new('RGBA',(W,H),(0,0,0,255)); z,cx,cy=1,540,960
    else:
        base=street(t,f) if t<T_CAFE else cafe(t,f); z,cx,cy=cam(t)
        if T_OPEN-0.1<=t<T_OPEN_END+0.3: z,cx,cy=1,540,960
        if t>=CARD0-0.01: z,cx,cy=1,540,960
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    if z!=1.0 or cx!=540 or cy!=960: base=base.convert('RGB').transform((W,H),Image.AFFINE,(1/z,0,cx-540/z,0,1/z,cy-960/z),Image.BICUBIC).convert('RGBA')
    if T_SL<=t<CARD0:
        base=invite(base.convert('RGBA'),t)
        L=speaker(t)
        if L: base=subbox(base.convert('RGBA'),t,L)
    if t>=CARD0:
        u=ease((t-CARD0)/0.25); base=Image.blend(base.convert('RGB'),VL.vote2(t-CARD0,2,VL.Q,VL.A_,VL.B_,VL.CT,0.0)[0],u).convert('RGBA')
    base=base.convert('RGB')
    if t<0.15: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.15))
    if t>TOT-0.4: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.4))/0.4))
    n=np.random.RandomState(f).normal(0,6,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
_ws=BY['n2']['words']
def _wt(*ks):
    for w in _ws:
        if w[0].strip(',.¿?').lower() in ks and w[1]>ST('n2')+0.3: return w[1]-CARD0
    return 0.5
VL.TON=dict(q=[0.15,0.5,0.9],A=_wt('cuatro')+0.0,B=_wt('ignoran','ignora'),c=[_wt('comenta'),_wt('comparte'),_wt('sígueme')])
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
