import sys; sys.argv=['x']
src=open('comp5.py').read().split('def scene')[0]; exec(src)
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont
import numpy as np, math
bg=apartment('neon').convert('RGB').filter(ImageFilter.GaussianBlur(7)).convert('RGBA')
# oscurecer con degradado cine
a=np.asarray(bg).astype(np.float32); yy=np.linspace(0,1,H)[:,None,None]; a[...,:3]*=0.55+0.25*np.sin(yy*3.1); bg=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
for x0,col in ((-100,(255,70,190)),(1180,(90,240,255))):
    d.polygon([(x0,1900),(x0+(380 if x0<0 else -380),-50),(x0+(900 if x0<0 else -900),-50),(x0,1900)],fill=col+(40,))
bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(50)))
bokeh(bg,22,[(255,80,180),(80,230,255),(255,230,120)],20,60,200,1500,blur=10,op=90)
def chara(n,h,flip=False):
    im=Image.open(n).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb); k=h/im.height; ax=(650-bb[0])*k; return fit(im,h),ax
(Lz,axL)=chara('cover_lazy.png',860); (Mr,axM)=chara('cover_mari.png',860)
def light(im,side):
    im=rim(im,(90,240,255),-4,0,5,1.6); im=rim(im,(255,70,190),4,0,5,1.3); return shade_dark(tint_side(im,(255,60,180),0.25,False),0.35,False)
Lz=light(Lz,0); Mr=light(Mr,1)
# sombras traseras
glow=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(glow).ellipse((60,600,1020,1500),fill=(255,70,190,70)); bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))
bg.alpha_composite(Lz,(int(350-axL),590)); bg.alpha_composite(Mr,(int(730-axM),620))
# degradado inferior para el titulo
g=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g)
for y in range(1120,1720): gd.line((0,y,W,y),fill=(6,3,16,int(240*min(1,(y-1120)/260))))
bg.alpha_composite(g)
# logo (zona segura: y>=240)
lg=Image.open('../logo_lazydawns.png').convert('RGBA'); lg=lg.crop(lg.getbbox()); lw=640; lg=lg.resize((lw,int(lg.height*lw/lg.width)),Image.LANCZOS)
sh=Image.new('RGBA',lg.size,(0,0,0,0)); sh.putalpha(lg.split()[3].filter(ImageFilter.GaussianBlur(10))); bg.alpha_composite(sh,(540-lw//2,262)); bg.alpha_composite(lg,(540-lw//2,252))
d=ImageDraw.Draw(bg)
FB=ImageFont.truetype(FONT,230); FS=ImageFont.truetype(FONT,84)
o=(10,6,26)
F=FB
while d.textlength('¿TEMPORADA 2?',font=F)>940: F=ImageFont.truetype(FONT,F.size-6)
for off,col in (((-8,0),(255,70,190)),((8,0),(90,240,255))): d.text((540+off[0],1395),'¿TEMPORADA 2?',font=F,fill=col,anchor='mm')
d.text((540,1395),'¿TEMPORADA 2?',font=F,fill=(255,255,255),anchor='mm',stroke_width=10,stroke_fill=o)
d.text((540,1545),'COMENTA SÍ O NO',font=fitfont if False else ImageFont.truetype(FONT,64),fill=(255,225,77),anchor='mm',stroke_width=6,stroke_fill=o)
bg=vignette(bg,150) or bg
# grano + glitch ligero
arr=np.clip(np.asarray(bg.convert('RGB')).astype(np.float32)+np.random.RandomState(3).normal(0,7,(H,W,1)),0,255).astype(np.uint8)
Image.fromarray(arr).save('Portada_T2.png'); print('ok')
