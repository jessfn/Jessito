import sys, json, math, subprocess, random; ARGV=sys.argv[:]
src=open('comp5.py').read().split('def scene')[0]; exec(src)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont
FPS=60; DATA=json.load(open('../audio_t2intro/lines.json')); TOT=DATA['total']; TR=None
NEON=apartment('neon').convert('RGB')
def load_static():
    v=Image.new('L',(W,H),0); ImageDraw.Draw(v).ellipse((-W*0.25,-H*0.12,W*1.25,H*1.12),fill=255); v=v.filter(ImageFilter.GaussianBlur(220)); inv=ImageChops.invert(v).point(lambda x:int(x*190/255))
    vig=Image.new('RGBA',(W,H),(4,2,12,0)); vig.putalpha(inv)
    sc=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(sc)
    for y in range(0,H,6): d.line((0,y,W,y),fill=(0,0,0,26))
    vig.alpha_composite(sc); return vig
OVER=load_static(); F_CAP=ImageFont.truetype(FONT,62); F_HUD=ImageFont.truetype(FONT,44); F_BIG=ImageFont.truetype(FONT,150); F_MID=ImageFont.truetype(FONT,74)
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
GL=[(0.0,1.3,0.9),(1.0,1.35,0.55),(24.3,24.4,0.25),(40.3,41.1,0.6),(44.0,44.1,0.3),(47.0,47.5,0.6),(54.6,59.4,0.5)]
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
def frame(f):
    t=f/FPS; img=NEON.copy()
    # oscuridad al apagarse las luces
    dk=0
    if t>=40.3: dk=min(1,(t-40.3)/0.15)*0.55
    if 40.3<=t<41.0: dk*=0.5+0.5*(1 if int(t*18)%2 else 0.3)
    base=img
    for k,x in (('l',275),('m',745)):
        im=prep(sprite(k,f),k=='l'); base=base.convert('RGBA'); cast_shadow(base,im,x-350-40,1900,0.9,0.16,150,16); base.alpha_composite(im,(x-350,1880-1566))
    base=base.convert('RGB')
    if dk>0:
        a=np.asarray(base).astype(np.float32); a*=np.array([1-dk*0.75,1-dk*0.7,1-dk*0.35]); base=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    if 41.0<=t<44.2:
        pulse=0.55+0.25*math.sin(t*9); g=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(g).ellipse((95,560,455,1010),fill=(90,200,255,int(110*pulse))); base=Image.alpha_composite(base.convert('RGBA'),g.filter(ImageFilter.GaussianBlur(70))).convert('RGB')
    base=Image.alpha_composite(base.convert('RGBA'),OVER).convert('RGB')
    z,cx,cy=cam(t); sh=0
    if 41.0<=t<41.4: sh=14*(1 if int(t*60)%2 else -1)
    if 26.0<=t<27.4: sh=5*math.sin(t*50)
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    base=base.transform((W,H),Image.AFFINE,(1/z,0,cx-540/z+sh,0,1/z,cy-960/z+sh*0.6),Image.BICUBIC)
    ga=gl_amt(t)
    if ga>0.02: base=glitch(base,ga,f//3)
    if t<1.0:
        v=Image.new('RGB',(W,H),(0,0,0)); u=max(0,(t-0.55)/0.45); base=Image.blend(v,base,u*u)
    d=ImageDraw.Draw(base)
    if int(t*2)%2==0 or t<1.0: d.ellipse((56,76,88,108),fill=(255,40,60))
    d.text((120,92),f"REC  00:00:{int(t):02d}",font=F_HUD,fill=(255,255,255),anchor='lm',stroke_width=2,stroke_fill=(0,0,0))
    d.rounded_rectangle((900,74,990,108),6,outline=(255,255,255),width=4); d.rectangle((906,80,960,102),fill=(255,255,255)); d.rectangle((990,84,998,98),fill=(255,255,255))
    c=words_at(t)
    if c and t<54.4:
        txt=' '.join(w[0] for w in c); wd=d.textlength(txt,font=F_CAP)
        while wd>980: F=ImageFont.truetype(FONT,int(F_CAP.size*980/wd)-1); wd=d.textlength(txt,font=F)
        x=540-wd/2
        for w in c:
            on=w[1]<=t<=w[2]+0.12; col=(255,224,90) if on else (255,255,255)
            d.text((x,1740),w[0],font=F_CAP,fill=col,anchor='ls',stroke_width=7,stroke_fill=(10,6,26)); x+=d.textlength(w[0]+' ',font=F_CAP)
    if t>=54.6:
        u=min(1,(t-54.6)/0.5); b=Image.new('RGB',(W,H),(6,4,18)); base=Image.blend(base,b,0.78*u); d=ImageDraw.Draw(base)
        for off,col in ((-5,(255,70,190)),(5,(90,240,255)),(0,(255,255,255))): d.text((540+off,860),'TEMPORADA 2',font=F_BIG,fill=col,anchor='mm')
        d.text((540,1010),'PRÓXIMAMENTE',font=F_MID,fill=(255,224,90),anchor='mm',stroke_width=3,stroke_fill=(10,6,26))
    if t>TOT-0.35: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.35))/0.35))
    n=np.random.RandomState(f).normal(0,8,(H,W,1)); a=np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
    return a
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
