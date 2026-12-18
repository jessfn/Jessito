import math, random, sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
from slate_anim import W,H,FPS,DUR,F,logo,cl,oc,ob,vg,lay,glow,sparks,flash
CW,CH=820,1100; BX0,BX1=50,770; BY0,BY1=380,1000; BARH=90
PINK=(255,70,190); CY=(110,240,255); GOLD=(255,226,100)
def fit(d,txt,maxw,size):
    while size>16 and d.textlength(txt,font=F(size))>maxw: size-=2
    return F(size)
def flat(t,day,title,ang,reveal):
    im=Image.new('RGBA',(CW,CH),(0,0,0,0)); d=ImageDraw.Draw(im)
    # cuerpo con degradado vidrioso
    body=Image.new('RGBA',(BX1-BX0,BY1-BY0)); bp=np.zeros((BY1-BY0,BX1-BX0,4),dtype=np.uint8)
    yy=np.linspace(0,1,BY1-BY0)[:,None]; bp[...,0]=(30-14*yy); bp[...,1]=(22-12*yy); bp[...,2]=(62-26*yy); bp[...,3]=255
    body=Image.fromarray(bp); m=Image.new('L',body.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,body.width-1,body.height-1),30,fill=255)
    im.paste(body,(BX0,BY0),m); d.rounded_rectangle((BX0,BY0,BX1,BY1),30,outline=CY+(255,),width=6)
    rows=[('SERIE','LAZY · EUPHORIA',False),('TEMPORADA','2',False),('DÍA',str(day),True),('TÍTULO',title,False)]
    rh=(BY1-BY0-30)/4
    for i,(k,v,hot) in enumerate(rows):
        u=oc((reveal-i*0.16)/0.3)
        y0=BY0+15+i*rh
        if i: d.line((BX0+34,y0,BX1-34,y0),fill=(110,240,255,90),width=2)
        if u<=0: continue
        dx=int((1-u)*70); al=int(255*u)
        d.text((BX0+40+dx,y0+18),k,font=F(26),fill=(150,170,210,al))
        col=GOLD+(al,) if hot else (255,255,255,al)
        d.text((BX0+40+dx,y0+rh-22),v,font=fit(d,v,BX1-BX0-90,92 if hot else 76),fill=col,anchor='ls')
    # barra fija inferior + movil
    def bar():
        b=Image.new('RGBA',(BX1-BX0+30,BARH),(0,0,0,0)); bd=ImageDraw.Draw(b)
        bd.rounded_rectangle((0,0,b.width-1,BARH-1),16,fill=(12,8,30,255),outline=CY+(255,),width=6)
        for i in range(-2,14): bd.polygon([(i*70+8,10),(i*70+44,10),(i*70+80,BARH-10),(i*70+44,BARH-10)],fill=PINK+(255,))
        mm=Image.new('L',b.size,0); ImageDraw.Draw(mm).rounded_rectangle((0,0,b.width-1,BARH-1),16,fill=255)
        out=Image.new('RGBA',b.size,(0,0,0,0)); out.paste(b,(0,0),mm); return out
    up=Image.new('RGBA',(CW,CH),(0,0,0,0)); up.alpha_composite(bar(),(BX0-15,BY0-BARH+8))
    im.alpha_composite(up.rotate(ang,center=(BX0-15+16,BY0+8),resample=Image.BICUBIC))
    return im
def extrude(im,depth=10):
    a=im.split()[3]; out=Image.new('RGBA',im.size,(0,0,0,0))
    for k in range(depth,0,-1):
        col=Image.new('RGBA',im.size,(20-k,8,40-2*k,255)); lay_=Image.new('RGBA',im.size,(0,0,0,0)); lay_.paste(col,(k,k),a.transform(a.size,Image.AFFINE,(1,0,-k,0,1,-k)) if False else ImageChops.offset(a,k,k)); out.alpha_composite(lay_)
    out.alpha_composite(im); return out
def homog(dst,src):
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,src):
        A.append([x,y,1,0,0,0,-u*x,-u*y]); A.append([0,0,0,x,y,1,-v*x,-v*y]); B+= [u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float)).tolist()
def yaw(im,deg):
    w,h=im.size; a=math.radians(deg); c=math.cos(a); s=math.sin(a)
    hw=w/2*abs(c); k=0.22*s  # perspectiva
    tl=(w/2-hw, h*(0.5*k*0)+h*0.0 + h*0.5*(-k)*(1 if c>=0 else -1)) 
    # alturas izq/der
    hl=h*(1+k); hr=h*(1-k)
    cx=w/2; cy=h/2
    dst=[(cx-hw,cy-hl/2),(cx+hw,cy-hr/2),(cx+hw,cy+hr/2),(cx-hw,cy+hl/2)]
    src=[(0,0),(w,0),(w,h),(0,h)]
    co=homog(dst,src); return im.transform((w,h),Image.PERSPECTIVE,co,Image.BICUBIC)
def frame(t,day,title):
    bg=vg((26,8,58),(5,3,20)); g=lay(); gd=ImageDraw.Draw(g); sc=(t*40)%40
    for i in range(-4,14): gd.line((0,620+i*40+sc*1.0,W,620+i*40+sc),fill=(110,240,255,34),width=1)
    for i in range(-12,13): gd.line((270+i*26,600,270+i*150,960),fill=(255,80,190,34),width=1)
    bg.alpha_composite(g); bg.alpha_composite(sparks(t,45,3,[(255,120,210),(110,240,255)],rise=1))
    tC=2.0
    # logo pequeño, arriba, sin solaparse
    a=oc(t/0.5); lw=logo(190); lw.putalpha(lw.split()[3].point(lambda v:int(v*a))); jit=int(10*math.sin(t*90)) if t<0.6 else 0
    bg.alpha_composite(lw,(270-lw.width//2+jit,52))
    # tapa
    open_=20
    if t<tC-0.2: ang=open_+3*math.sin(t*5)*oc((t-1.2)/0.4)
    else: ang=open_*(1-oc((t-(tC-0.2))/0.2))
    if t>=tC: ang=3*math.exp(-(t-tC)*14)*math.cos((t-tC)*40)
    fl=flat(t,day,title,ang,max(0,t-1.0)); fl=extrude(fl,10)
    ya=80*(1-ob((t-0.1)/0.9)) if t<1.0 else 0
    idle=7*math.sin(t*1.7)*oc((t-0.9)/0.5)-(5*math.exp(-(t-tC)*8) if t>tC else 0)
    s3=yaw(fl,ya+idle)
    sm=s3.resize((CW//2,CH//2),Image.LANCZOS)
    drop=(1-oc(t/0.7))*-500+ (14*math.sin(t*2.2) if t>0.9 else 0)
    X=270-sm.width//2; Y=int(200+drop)
    # sombra / brillo suelo
    fg=lay(); fd=ImageDraw.Draw(fg); fd.ellipse((90,Y+sm.height-30,450,Y+sm.height+20),fill=(255,60,190,70)); bg.alpha_composite(fg.filter(ImageFilter.GaussianBlur(14)))
    # reflejo
    refl=sm.transpose(Image.FLIP_TOP_BOTTOM); ra=np.zeros((refl.height,1),dtype=float); ra[:,0]=np.linspace(0.28,0,refl.height)
    rr=np.array(refl).astype(float); rr[...,3]*=ra; refl=Image.fromarray(rr.astype('uint8'))
    bg.alpha_composite(refl,(X,Y+sm.height-6))
    # neon glow de la claqueta
    p=0.7+0.3*math.sin(t*6)+(1.6*math.exp(-(t-tC)*5) if t>tC else 0)
    gg=Image.new('RGBA',(W,H),(0,0,0,0)); gg.alpha_composite(sm,(X,Y)); bg.alpha_composite(glow(gg,9,0.9+p*0.8)); bg.alpha_composite(gg)
    # brillo diagonal tras el clap
    if tC+0.05<=t<=tC+0.75:
        u=(t-tC-0.05)/0.7; sw=Image.new('L',sm.size,0); sd=ImageDraw.Draw(sw); cx=-80+u*(sm.width+200)
        sd.polygon([(cx,0),(cx+50,0),(cx-30,sm.height),(cx-80,sm.height)],fill=140); sw=sw.filter(ImageFilter.GaussianBlur(6))
        sw=ImageChops.multiply(sw,sm.split()[3]); wh=Image.new('RGBA',sm.size,(255,255,255,0)); wh.putalpha(sw); bg.alpha_composite(wh,(X,Y))
    if t>=tC:
        u=t-tC; fl_=lay(); ImageDraw.Draw(fl_).ellipse((270-u*300,Y+sm.height-u*60,270+u*300,Y+sm.height+u*60),outline=CY+(int(230*max(0,1-u*1.5)),),width=4); bg.alpha_composite(fl_)
        flash(bg,0.3*max(0,1-u/0.18),(255,100,200))
    sc=lay(); sd=ImageDraw.Draw(sc)
    for y in range(0,H,4): sd.line((0,y,W,y),fill=(0,0,0,30))
    bg.alpha_composite(sc); return bg
if __name__=='__main__':
    out=sys.argv[1]; day=int(sys.argv[2]); title=sys.argv[3]; only=float(sys.argv[4]) if len(sys.argv)>4 else None
    if only is not None: frame(only,day,title).convert('RGB').save(out); sys.exit()
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',out],stdin=subprocess.PIPE)
    for f in range(int(DUR*FPS)): p.stdin.write(frame(f/FPS,day,title).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
