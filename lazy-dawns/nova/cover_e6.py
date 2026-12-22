import sys; ARGV=sys.argv[:]
import e6_comp as C
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, math
W,H=1080,1920
t=81.0; f=int(t*60)
orig=C.put_char
C.put_char=lambda base,*a,**k: base          # sala vacía
bg=C.vip(t,f).convert('RGBA'); C.put_char=orig
a=np.array(bg).astype(float); a[...,0]*=0.8; a[...,1]*=0.7; bg=Image.fromarray(np.clip(a,0,255).astype('uint8'))
# luz morada de fondo
ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
hx,hy=540-191*0.82,1640-1566*0.82+618*0.82+25
d.ellipse([hx-520,hy-520,hx+520,hy+520],fill=(170,70,255,150)); ov=ov.filter(ImageFilter.GaussianBlur(90)); bg.alpha_composite(ov)
# Lazy al centro
bg=orig(bg,'l',f,540,0.82,1640,refl=False)
d=ImageDraw.Draw(bg); g=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g)
gd.ellipse([hx-230,hy-230,hx+230,hy+230],fill=(200,110,255,210)); g=g.filter(ImageFilter.GaussianBlur(40)); bg.alpha_composite(g)
d=ImageDraw.Draw(bg); r=52; d.ellipse([hx-r,hy-r,hx+r,hy+r],fill=(225,190,255,255),outline=(255,255,255,255),width=5); d.ellipse([hx-r//2,hy-r*2//3,hx-r//8,hy-r//5],fill=(255,255,255,235))
# logo y panel
logoI=Image.open('../logo_lazydawns_euphoria.png').convert('RGBA'); L=logoI.resize((340,int(logoI.height*340/logoI.width)),Image.LANCZOS); bg.alpha_composite(L,(540-L.width//2,190))
yy=np.linspace(0,1,H)[:,None]; a=np.array(bg).astype(float); a[...,:3]*=(1-0.45*np.clip((yy-0.72)/0.28,0,1))[...,None]; bg=Image.fromarray(a.astype('uint8'))
ov=Image.new('RGBA',bg.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
od.rounded_rectangle((250,1430,830,1680),44,fill=(16,8,36,215),outline=(255,226,77,255),width=5)
od.rounded_rectangle((350,1405,730,1465),30,fill=(255,60,170,255),outline=(255,255,255,255),width=4)
bg=Image.alpha_composite(bg,ov); d=ImageDraw.Draw(bg)
d.text((540,1435),'TEMPORADA 2',font=ImageFont.truetype(C.FONT,36),fill=(255,255,255),anchor='mm')
d.text((540,1577),'DÍA 6',font=ImageFont.truetype(C.FONT,150),fill=(255,226,77),anchor='mm')
bg.convert('RGB').save('Portada_E6.png')
