import math, random, sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W,H,FPS,DUR=540,960,30,4.6
FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'
F=lambda s: ImageFont.truetype(FONT,int(s))
LOGO=Image.open('../logo_lazydawns_euphoria.png').convert('RGBA'); LOGO=LOGO.crop(LOGO.getbbox())
def logo(w): return LOGO.resize((w,int(LOGO.height*w/LOGO.width)),Image.LANCZOS)
cl=lambda x:max(0.0,min(1.0,x))
def oc(x): x=cl(x); return 1-(1-x)**3
def ob(x):
    x=cl(x); c=1.70158; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def vg(a,b):
    y=np.linspace(0,1,H)[:,None,None]; arr=(np.array(a)*(1-y)+np.array(b)*y)*np.ones((H,W,3)); return Image.fromarray(arr.astype('uint8')).convert('RGBA')
def lay(): return Image.new('RGBA',(W,H),(0,0,0,0))
def glow(im,r,k=1.0):
    g=im.filter(ImageFilter.GaussianBlur(r)); 
    if k!=1: g.putalpha(g.split()[3].point(lambda v:min(255,int(v*k))))
    return g
def sparks(t,n,seed,cols,rise=0):
    r=random.Random(seed); L=lay(); d=ImageDraw.Draw(L)
    for i in range(n):
        x=r.random()*W; y=(r.random()*H - rise*t*40*(0.5+r.random()))%H; R=1+r.random()*2.2; tw=0.5+0.5*math.sin(t*(2+r.random()*4)+i)
        d.ellipse((x-R,y-R,x+R,y+R),fill=r.choice(cols)+(int(60+160*tw),))
    return L.filter(ImageFilter.GaussianBlur(0.6))
def rays(t,cols):
    L=lay(); d=ImageDraw.Draw(L)
    for i,x in enumerate((90,270,450)):
        a=math.sin(t*1.5+i*1.9)*0.18; d.polygon([(x,-30),(x-150+a*700,960),(x+150+a*700,960)],fill=cols[i%len(cols)])
    return L.filter(ImageFilter.GaussianBlur(20))
def flash(im,a,col=(255,255,255)):
    if a>0.01: L=Image.new('RGBA',(W,H),col+(int(255*cl(a)),)); im.alpha_composite(L)
def clapper(im,ang,cx0,y0,w,col_bar,col_stripe,edge,boardcol,label_rows,reveal,t,accent,txtcol,glowk=None):
    """board + top bar pivoting at left. returns nothing"""
    bh=380; d=ImageDraw.Draw(im)
    bx,by=cx0,y0+60
    d.rounded_rectangle((bx,by,bx+w,by+bh),16,fill=boardcol,outline=edge,width=4)
    rh=(bh-76)/len(label_rows)
    for i,(k,v,hot) in enumerate(label_rows):
        u=oc((reveal-i*0.18)/0.35)
        if u<=0: continue
        yy=by+68+i*rh; dx=(1-u)*60
        d.line((bx+16,yy+rh-4,bx+w-16,yy+rh-4),fill=edge,width=2)
        d.text((bx+24+dx,yy+10),k,font=F(15),fill=(150,150,175))
        fs=46 if hot else 40; txt=v
        while d.textlength(txt,font=F(fs))>w-60 and fs>18: fs-=2
        d.text((bx+24+dx,yy+rh-12),txt,font=F(fs),fill=accent if hot else txtcol,anchor='ls')
    # bottom stick (fixed)
    st=Image.new('RGBA',(w+40,64),(0,0,0,0)); sd=ImageDraw.Draw(st); sd.rounded_rectangle((0,0,w+39,63),8,fill=col_bar,outline=edge,width=4)
    for i in range(-2,12): sd.polygon([(i*60,5),(i*60+32,5),(i*60+62,58),(i*60+30,58)],fill=col_stripe)
    # fixed lower bar slightly rotated 0 ; upper bar rotates
    im.alpha_composite(st,(bx-20,by-6))
    up=st.copy()
    pad=Image.new('RGBA',(w+200,260),(0,0,0,0)); pad.alpha_composite(up,(100,150))
    pivot=(100+20,150+60)
    r=pad.rotate(-ang,center=pivot,resample=Image.BICUBIC)
    im.alpha_composite(r,(bx-20-100+20-20+0,by-6-150-0+0-0)) if False else im.alpha_composite(r,(bx-120,by-156-60+60-0))
def title_lines(day,title):
    return [('SERIE','LAZY · EUPHORIA',False),('TEMPORADA','2',False),('DÍA',str(day),True),('TÍTULO',title,False)]

# ---------- STYLE 1: cine clasico ----------
def s1(t,day,title):
    bg=vg((20,12,42),(6,4,16)); bg.alpha_composite(rays(t,[(255,214,140,34),(255,245,225,44),(255,214,140,34)]))
    bg.alpha_composite(sparks(t,60,1,[(255,230,170),(255,255,255)],rise=1))
    # camera flashes
    r=random.Random(int(t*8)); fl=lay(); fd=ImageDraw.Draw(fl)
    for _ in range(3):
        if r.random()<0.3:
            x,y=r.randint(30,510),r.randint(780,930)
            for rr,a in ((36,50),(15,140),(5,255)): fd.ellipse((x-rr,y-rr,x+rr,y+rr),fill=(255,255,255,a))
    bg.alpha_composite(fl.filter(ImageFilter.GaussianBlur(3)))
    lw=logo(300); ly=int(60+(1-ob(t/0.7))*-300); bg.alpha_composite(lw,(270-lw.width//2,ly))
    tC=1.9
    ang=-38*(1-oc((t-0.5)/0.7)) if t<tC-0.25 else (-38*(1-oc((t-0.5)/0.7)) if False else 0)
    if t<tC: ang=-40*(1-ob((t-0.3)/0.8))*1.0 - 6*(1-oc((t-1.2)/0.7)) if False else -34+4*math.sin(t*5)*oc((t-1.1)/0.4)
    if t>=tC-0.18: ang=-34*(1-oc((t-(tC-0.18))/0.18))
    if t>=tC: ang=4*math.exp(-(t-tC)*16)*math.cos((t-tC)*38)
    sl=lay(); 
    slide=oc(t/0.6); oy=int((1-slide)*600)
    clapper(sl,ang,70,300+oy,400,(22,20,30),(245,245,250),(245,245,250),(26,24,36),title_lines(day,title),max(0,t-0.9),t,(255,216,107),(255,255,255))
    bg.alpha_composite(sl)
    if tC<=t<tC+0.3: flash(bg,0.55*(1-(t-tC)/0.3))
    if t>=tC:
        u=t-tC; ring=lay(); ImageDraw.Draw(ring).ellipse((270-u*500,560-u*500,270+u*500,560+u*500),outline=(255,216,107,int(200*max(0,1-u*1.6))),width=5); bg.alpha_composite(ring)
        for i in range(26):
            a=i*2.4; v=120+(i*53%160); px=270+math.cos(a)*v*u*2; py=520+math.sin(a)*v*u*2+u*u*120
            if u<1.2: ImageDraw.Draw(bg).ellipse((px-3,py-3,px+3,py+3),fill=(255,226,120,int(255*max(0,1-u/1.2))))
    return bg
# ---------- STYLE 2: neon moderno ----------
def s2(t,day,title):
    bg=vg((24,8,54),(6,4,22))
    g=lay(); gd=ImageDraw.Draw(g)
    sc=(t*60)%60
    for i in range(-6,12): gd.line((0,520+i*60+sc,W,520+i*60+sc),fill=(80,230,255,40),width=1)
    for i in range(-10,11): gd.line((270+i*30,520,270+i*180,960),fill=(255,80,190,40),width=1)
    bg.alpha_composite(g); bg.alpha_composite(sparks(t,50,3,[(255,120,210),(110,240,255)]))
    tC=1.9
    # scanline glitch intro
    lw=logo(300); jit=int(14*math.sin(t*90)) if t<0.7 else 0
    a=oc(t/0.5); lg_=lw.copy(); lg_.putalpha(lg_.split()[3].point(lambda v:int(v*a)))
    bg.alpha_composite(lg_,(270-lw.width//2+jit,70))
    sl=lay(); slide=oc((t-0.1)/0.6); oy=int((1-slide)*700)
    ang=-34*(1-oc((t-0.4)/0.8)); 
    if t<tC: ang=-34+3*math.sin(t*6)*oc((t-1.0)/0.4)
    if t>=tC-0.18: ang=-34*(1-oc((t-(tC-0.18))/0.18))
    if t>=tC: ang=4*math.exp(-(t-tC)*16)*math.cos((t-tC)*38)
    clapper(sl,ang,70,300+oy,400,(14,10,34),(255,70,190),(110,240,255),(14,10,34),title_lines(day,title),max(0,t-0.9),t,(255,230,90),(240,250,255))
    # neon glow
    p=0.6+0.4*math.sin(t*6)+(1.5*math.exp(-(t-tC)*5) if t>tC else 0)
    bg.alpha_composite(glow(sl,10,1.4+p)); bg.alpha_composite(sl)
    if t>=tC:
        u=t-tC; ring=lay(); ImageDraw.Draw(ring).rounded_rectangle((70-u*160,360-u*160,470+u*160,740+u*160),30+int(u*60),outline=(110,240,255,int(220*max(0,1-u*1.5))),width=4); bg.alpha_composite(ring.filter(ImageFilter.GaussianBlur(1)))
        flash(bg,0.35*max(0,1-(t-tC)/0.2),(255,100,200))
    # scanlines
    sc=lay(); sd=ImageDraw.Draw(sc)
    for y in range(0,H,4): sd.line((0,y,W,y),fill=(0,0,0,40))
    bg.alpha_composite(sc); return bg
# ---------- STYLE 3: premium dorado ----------
def s3(t,day,title):
    bg=vg((38,14,48),(5,3,12)); bg.alpha_composite(rays(t,[(255,200,120,30),(255,255,255,40),(255,200,120,30)]))
    bg.alpha_composite(sparks(t,90,5,[(255,215,140),(255,255,255)],rise=1.5))
    d=ImageDraw.Draw(bg)
    bar=int(85*oc(t/0.5)); d.rectangle((0,0,W,bar),fill=(0,0,0)); d.rectangle((0,H-bar,W,H),fill=(0,0,0))
    # lens flare streak
    fx=-200+(W+400)*oc((t-0.3)/1.2); fl=lay(); fd=ImageDraw.Draw(fl); a=int(200*math.sin(math.pi*cl((t-0.3)/1.2)))
    fd.ellipse((fx-260,470-3,fx+260,470+3),fill=(255,230,170,a)); fd.ellipse((fx-24,470-24,fx+24,470+24),fill=(255,255,255,a))
    bg.alpha_composite(fl.filter(ImageFilter.GaussianBlur(4)))
    lw=logo(300); s=ob((t-0.5)/0.7); lw2=lw.resize((max(1,int(lw.width*s)),max(1,int(lw.height*s)))); bg.alpha_composite(lw2,(270-lw2.width//2,120+(lw.height-lw2.height)//2))
    tx=lay(); td=ImageDraw.Draw(tx)
    u1=oc((t-1.0)/0.5); td.text((270,380),'TEMPORADA 2',font=F(34),fill=(255,230,170,int(255*u1)),anchor='mm')
    u2=oc((t-1.2)/0.6); fs=int(104*(0.8+0.2*u2)); td.text((270,480),'EUPHORIA',font=F(fs),fill=(255,255,255,int(255*u2)),anchor='mm')
    # gold gradient + shimmer
    m=tx.split()[3]; gp=np.zeros((H,W,4),dtype=np.uint8); yy=np.linspace(0,1,H)[:,None]
    gp[...,0]=255-60*yy; gp[...,1]=236-110*yy; gp[...,2]=170-90*yy; gp[...,3]=255
    xs=np.arange(W)[None,:]; sx=-100+(W+300)*cl((t-1.6)/1.0); sh=np.exp(-((xs-sx-(np.arange(H)[:,None])*0.3)/40.0)**2)
    gp[...,:3]=np.clip(gp[...,:3]+sh[...,None]*160,0,255).astype('uint8')
    gold=Image.fromarray(gp); gl=lay(); gl.paste(gold,(0,0),m); bg.alpha_composite(glow(gl,8,0.7)); bg.alpha_composite(gl)
    # numero DIA flip
    d=ImageDraw.Draw(bg)
    ln=oc((t-1.5)/0.5); d.line((270-150*ln,560,270+150*ln,560),fill=(255,216,107),width=3)
    pv=day-1; tt=cl((t-2.3)/0.5)
    if t<1.7: pass
    else:
        lab=lay(); ld=ImageDraw.Draw(lab)
        ld.text((270,650),'DÍA',font=F(60),fill=(255,255,255,255),anchor='mm',stroke_width=3,stroke_fill=(10,6,26,255))
        # number flips from pv to day
        def num(n,sy,al):
            nl=lay(); nd=ImageDraw.Draw(nl); nd.text((270,770),str(n),font=F(150),fill=(255,216,107,al),anchor='mm',stroke_width=5,stroke_fill=(10,6,26,al))
            hh=max(2,int(nl.height*sy)); r=nl.resize((W,hh)); out=lay(); out.alpha_composite(r,(0,770-int(770*sy)+(0) )); return out
        a_=oc((t-1.7)/0.4)
        if tt<=0:
            n=num(pv,1.0,int(255*a_)); lab.alpha_composite(n)
        elif tt<0.5:
            n=num(pv,1-tt*2,255); lab.alpha_composite(n)
        else:
            n=num(day,(tt-0.5)*2,255); lab.alpha_composite(n)
        bg.alpha_composite(lab)
    if t>=2.5:
        u=t-2.5
        if u<0.3: flash(bg,0.45*(1-u/0.3),(255,220,150))
    d=ImageDraw.Draw(bg)
    if t>=2.9:
        u=oc((t-2.9)/0.5); d.text((270,860),title.upper(),font=F(30),fill=(255,230,170,int(255*u)) if False else (255,230,170),anchor='mm')
    return bg
STY={1:s1,2:s2,3:s3}
if __name__=='__main__':
    k=int(sys.argv[1]); out=sys.argv[2]; day=int(sys.argv[3]) if len(sys.argv)>3 else 2; title=sys.argv[4] if len(sys.argv)>4 else 'La llamada'
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',out],stdin=subprocess.PIPE)
    for f in range(int(DUR*FPS)):
        p.stdin.write(STY[k](f/FPS,day,title).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
