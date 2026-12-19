import sys; ARGV=sys.argv[:]
import e3_comp as C
from PIL import Image, ImageDraw, ImageFont
W,H=1080,1920
t=48.0; f=int(t*60)
bg=C.cafe(t,f).convert('RGBA')
# viñeta oscura abajo para el panel
import numpy as np
a=np.array(bg).astype(float); yy=np.linspace(0,1,H)[:,None]; a[...,:3]*=(1-0.45*np.clip((yy-0.6)/0.4,0,1))[...,None]; bg=Image.fromarray(a.astype('uint8'))
logoI=Image.open('../logo_lazydawns_euphoria.png').convert('RGBA'); L=logoI.resize((340,int(logoI.height*340/logoI.width)),Image.LANCZOS); bg.alpha_composite(L,(540-L.width//2,190))
ov=Image.new('RGBA',bg.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
od.rounded_rectangle((250,1430,830,1680),44,fill=(16,8,36,215),outline=(255,226,77,255),width=5)
od.rounded_rectangle((350,1405,730,1465),30,fill=(255,60,170,255),outline=(255,255,255,255),width=4)
bg=Image.alpha_composite(bg,ov); d=ImageDraw.Draw(bg)
d.text((540,1435),'TEMPORADA 2',font=ImageFont.truetype(C.FONT,36),fill=(255,255,255),anchor='mm')
d.text((540,1577),'DÍA 3',font=ImageFont.truetype(C.FONT,150),fill=(255,226,77),anchor='mm')
bg.convert('RGB').save('Portada_E3.png')
