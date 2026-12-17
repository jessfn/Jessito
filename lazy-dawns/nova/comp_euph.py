import sys; sys.argv=['x']
src=open('comp5.py').read().split('def scene')[0]; exec(src)
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np, random, math
def sp(n,h=1560):
    im=Image.open(n).convert('RGBA'); return fit(im,h)
def lit(im,warm=False):
    im=rim(im,(255,220,160) if warm else (90,240,255),-3,0,4,1.3); im=rim(im,(255,70,190),3,0,4,1.0); return shade_dark(tint_side(im,(255,60,180),0.2,False),0.3,False)
# ---- panel 1: pasarela
random.seed(3); bg=vgrad((12,8,28),(30,14,50)).convert('RGBA'); d=ImageDraw.Draw(bg)
# fondo LED
d.rectangle((160,150,920,480),fill=(20,12,44),outline=(255,200,110),width=6); text(d,(540,265),'FASHION',120,(255,255,255),'mm',6,(10,6,26)); text(d,(540,395),'WEEK',120,(255,200,110),'mm',6,(10,6,26))
# publico
for i in range(60):
    x=i*19+random.randint(-6,6); y=1120+random.randint(0,30); r=random.randint(26,38); d.ellipse((x-r,y-r,x+r,y+r),fill=(8,6,16)); d.rounded_rectangle((x-r-6,y+r-6,x+r+6,y+170),14,fill=(8,6,16))
# pasarela en perspectiva
d.polygon([(380,820),(700,820),(1040,1920),(40,1920)],fill=(230,225,240)); d.polygon([(380,820),(700,820),(720,860),(360,860)],fill=(190,180,210))
for k in range(1,8):
    y=820+(1920-820)*(k/8)**1.7; d.line((380-(340*((y-820)/1100)),y,700+(340*((y-820)/1100)),y),fill=(170,160,190),width=2)
# focos
L=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(L)
for x0 in (120,420,720,980): ld.polygon([(x0,0),(x0-210,1900),(x0+210,1900)],fill=(255,240,210,38))
bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(26)))
bokeh(bg,26,[(255,230,150),(255,120,200),(120,230,255)],12,40,1000,1500,blur=6,op=120)
# flashes
F=Image.new('RGBA',(W,H),(0,0,0,0)); fd=ImageDraw.Draw(F)
for (x,y) in ((90,1130),(300,1100),(610,1125),(850,1105),(990,1140)):
    for rr,a in ((90,60),(44,140),(14,255)): fd.ellipse((x-rr,y-rr,x+rr,y+rr),fill=(255,255,255,a))
bg.alpha_composite(F.filter(ImageFilter.GaussianBlur(6)))
g=sp('e_gown.png',1560); g=lit(g,True); cast_shadow(bg,g,300,1900,0.9,0.14,120,16); bg.alpha_composite(g,(190,1880-g.height+40))
p1=vignette(bg,170) or bg; p1=p1.convert('RGB')
# ---- panel 2: depa con Sue
apt=apartment('neon').convert('RGBA')
for n,x in (('e_lazy.png',200),('e_sue.png',540),('e_mari.png',880)):
    im=lit(sp(n,1500)); cast_shadow(apt,im,x-350-30,1900,0.9,0.16,150,16); apt.alpha_composite(im,(x-350,1880-im.height+40))
d=ImageDraw.Draw(apt)
p2=vignette(apt,170) or apt; p2=p2.convert('RGB')
sheet=Image.new('RGB',(2200,1920),(10,8,22)); sheet.paste(p1,(0,0)); sheet.paste(p2,(1120,0)); d=ImageDraw.Draw(sheet)
text(d,(540,1840),'1 · DESFILE (Lazy, vestido dorado)',52,(255,216,107),'mm',4,(0,0,0)); text(d,(1660,1840),'2 · DEPA: Lazy, Sue y Mari',52,(255,216,107),'mm',4,(0,0,0))
sheet.resize((1100,960)).save('euphoria_diseno.png'); print('ok')
