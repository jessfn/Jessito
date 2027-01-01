import sys; ARGV=sys.argv[:]; sys.argv=['x']
import ny_comp as C
from PIL import Image, ImageDraw, ImageFont
import numpy as np
W,H=1080,1920; t=C.T_FEL+0.95; f=int(t*60)
g,_=C.world(t,f); bg=Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).convert('RGBA')
yy=np.linspace(0,1,H)[:,None]; a=np.array(bg).astype(float); a[...,:3]*=(1-0.45*np.clip((yy-0.72)/0.28,0,1))[...,None]; bg=Image.fromarray(a.astype('uint8'))
logoI=Image.open('../logo_lazydawns_euphoria.png').convert('RGBA'); L=logoI.resize((340,int(logoI.height*340/logoI.width)),Image.LANCZOS); bg.alpha_composite(L,(540-L.width//2,190))
ov=Image.new('RGBA',bg.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
od.rounded_rectangle((250,1430,830,1680),44,fill=(16,8,36,215),outline=(255,226,77,255),width=5); od.rounded_rectangle((350,1405,730,1465),30,fill=(255,60,170,255),outline=(255,255,255,255),width=4)
bg=Image.alpha_composite(bg,ov); d=ImageDraw.Draw(bg)
d.text((540,1435),'TEMPORADA 2',font=ImageFont.truetype(C.FONT,36),fill=(255,255,255),anchor='mm'); d.text((540,1510),'ESPECIAL',font=ImageFont.truetype(C.FONT,62),fill=(255,255,255),anchor='mm'); d.text((540,1608),'AÑO NUEVO',font=ImageFont.truetype(C.FONT,118),fill=(255,226,77),anchor='mm')
bg.convert('RGB').save('Portada_Especial_AnoNuevo.png'); print('cover ok')
