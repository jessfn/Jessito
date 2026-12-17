import sys; sys.argv=['x']
src=open('comp5.py').read().split('def apartment')[0]; exec(src)
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import numpy as np, math, random
FA=lambda s: ImageFont.truetype(FONT,s)
o=(10,6,26)
def fitf(d,txt,maxw,size):
    while size>20 and d.textlength(txt,font=FA(size))>maxw: size-=2
    return FA(size)
logo=Image.open('../logo_lazydawns.png').convert('RGBA'); logo=logo.crop(logo.getbbox())
def put_logo(im,w,y):
    l=logo.resize((w,int(logo.height*w/logo.width)),Image.LANCZOS); im.alpha_composite(l,(540-w//2,y))
def sparkles(im,n,seed,cols):
    r=random.Random(seed); L=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    for i in range(n):
        x,y=r.random()*W,r.random()*H; R=2+r.random()*4; c=r.choice(cols); d.ellipse((x-R,y-R,x+R,y+R),fill=c+(int(80+r.random()*170),))
    im.alpha_composite(L.filter(ImageFilter.GaussianBlur(1)))
# A: claqueta de cine
def A():
    bg=vgrad((18,12,40),(6,4,16)).convert('RGBA'); L=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(L).polygon([(540,-50),(-100,1900),(1180,1900)],fill=(255,235,200,40)); bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(40)))
    sparkles(bg,60,1,[(255,230,160),(255,255,255)]); d=ImageDraw.Draw(bg)
    put_logo(bg,560,250)
    x0,y0,w,h=90,600,900,930
    d.rounded_rectangle((x0,y0+150,x0+w,y0+h),26,fill=(24,22,34),outline=(245,245,250),width=8)
    # barra superior inclinada
    bar=Image.new('RGBA',(w+40,170),(0,0,0,0)); bd=ImageDraw.Draw(bar); bd.rounded_rectangle((0,0,w+39,169),18,fill=(20,18,28),outline=(245,245,250),width=8)
    for i in range(-2,12): bd.polygon([(i*110,8),(i*110+60,8),(i*110+140,162),(i*110+80,162)],fill=(245,245,250))
    bar=bar.rotate(8,expand=True,resample=Image.BICUBIC); bg.alpha_composite(bar,(x0-30,y0-130))
    d=ImageDraw.Draw(bg)
    rows=[('SERIE','LAZY · EUPHORIA'),('TEMPORADA','2'),('DÍA','1'),('TÍTULO','Siete años después')]
    for i,(k,v) in enumerate(rows):
        yy=y0+175+i*175; d.line((x0+30,yy+160,x0+w-30,yy+160),fill=(245,245,250),width=3)
        d.text((x0+50,yy+8),k,font=FA(34),fill=(170,170,190)); d.text((x0+50,yy+140),v,font=fitf(d,v,800,84),fill=(255,255,255) if k!='TEMPORADA' else (255,216,107),anchor='ls')
    return bg
# B: neon glitch REC
def B():
    bg=apartment_free=vgrad((22,10,50),(8,6,24)).convert('RGBA')
    L=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(L)
    for i in range(10): ld.line((0,300+i*160,W,300+i*160-120),fill=(80,230,255,26),width=3)
    bg.alpha_composite(L); bokeh(bg,22,[(255,80,180),(80,230,255),(255,230,120)],16,50,200,1700,blur=9,op=100); d=ImageDraw.Draw(bg)
    # visor
    for (a,b,c,e) in ((60,60,200,60),(60,60,60,200),(880,60,1020,60),(1020,60,1020,200),(60,1860,60,1720),(60,1860,200,1860),(1020,1860,1020,1720),(1020,1860,880,1860)): d.line((a,b,c,e),fill=(255,255,255),width=8)
    d.ellipse((90,100,122,132),fill=(255,40,60)); d.text((140,116),'REC',font=FA(44),fill=(255,255,255),anchor='lm')
    G=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(G)
    t1=fitf(gd,'TEMPORADA 2',900,200); 
    for off,col in ((-7,(255,70,190,255)),(7,(80,240,255,255))): gd.text((540+off,700),'TEMPORADA 2',font=t1,fill=col,anchor='mm')
    gd.text((540,700),'TEMPORADA 2',font=t1,fill=(255,255,255,255),anchor='mm',stroke_width=8,stroke_fill=o+(255,))
    gd.text((540,900),'EUPHORIA',font=fitf(gd,'EUPHORIA',900,210),fill=(255,90,200,255),anchor='mm',stroke_width=8,stroke_fill=o+(255,))
    gl=G.filter(ImageFilter.GaussianBlur(18)); bg.alpha_composite(gl); bg.alpha_composite(G)
    d=ImageDraw.Draw(bg); d.rounded_rectangle((330,1060,750,1230),85,fill=(255,225,77),outline=o,width=9); d.text((540,1145),'DÍA 1',font=FA(120),fill=o,anchor='mm')
    put_logo(bg,520,300); return bg
# C: titulo de pelicula
def C():
    bg=vgrad((40,14,50),(6,4,14)).convert('RGBA')
    L=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(L)
    for i,x in enumerate((100,540,980)): ld.polygon([(x,-50),(x-260,1900),(x+260,1900)],fill=((255,200,120,34) if i!=1 else (255,255,255,40)))
    bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(34))); sparkles(bg,80,4,[(255,215,140),(255,255,255)]); d=ImageDraw.Draw(bg)
    d.rectangle((0,0,W,170),fill=(0,0,0)); d.rectangle((0,H-170,W,H),fill=(0,0,0))
    put_logo(bg,520,300)
    d.text((540,720),'TEMPORADA 2',font=fitf(d,'TEMPORADA 2',860,120),fill=(255,230,170),anchor='mm',stroke_width=5,stroke_fill=o)
    t=fitf(d,'EUPHORIA',940,260)
    tx=Image.new('RGBA',(W,400),(0,0,0,0)); td=ImageDraw.Draw(tx); td.text((540,200),'EUPHORIA',font=t,fill=(255,255,255,255),anchor='mm')
    grad=Image.new('RGBA',(W,400)); gp=np.zeros((400,W,4),dtype=np.uint8)
    for y in range(400):
        k=y/400; gp[y,:,:3]=(int(255-60*k),int(236-110*k),int(170-90*k)); gp[y,:,3]=255
    grad=Image.fromarray(gp); m=tx.split()[3]; gold=Image.new('RGBA',(W,400),(0,0,0,0)); gold.paste(grad,(0,0),m)
    sh=Image.new('RGBA',(W,400),(0,0,0,0)); sh.paste((10,6,26,255),(6,8),m); bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3)),(0,850)); bg.alpha_composite(gold,(0,850))
    d=ImageDraw.Draw(bg); d.line((200,1180,880,1180),fill=(255,216,107),width=4)
    d.text((540,1270),'DÍA 1',font=FA(150),fill=(255,255,255),anchor='mm',stroke_width=7,stroke_fill=o)
    return bg
a=A().convert('RGBA'); sc=0.72
bgA=vgrad((18,12,40),(6,4,16)).convert('RGBA'); 
crop=a.crop((0,230,W,1560)); crop=crop.resize((int(W*sc),int(crop.height*sc)),Image.LANCZOS)
bgA.alpha_composite(a.crop((0,0,W,H)).resize((W,H)).point(lambda v:v*0) if False else bgA)
sparkles(bgA,60,1,[(255,230,160),(255,255,255)])
m=Image.new('L',crop.size,0); ImageDraw.Draw(m).rectangle((60,60,crop.width-60,crop.height-60),fill=255); m=m.filter(ImageFilter.GaussianBlur(35))
bgA.paste(crop,((W-crop.width)//2,(H-crop.height)//2),m)
bgA.convert('RGB').save('claqueta_A_final.png')
import sys; sys.exit()
imgs=[X().convert('RGB') for X in (A,B,C)]
S=Image.new('RGB',(W*3+80,H),(10,8,22))
for i,im in enumerate(imgs): S.paste(im,(i*(W+40),0))
d=ImageDraw.Draw(S)
for i,n in enumerate(['A · Claqueta de cine','B · Neón glitch REC','C · Título de película']): text(d,(i*(W+40)+540,H-95),n,56,(255,216,107),'mm',4,(0,0,0))
S.resize((1620,960)).save('claquetas_t2.png'); print('ok')
